import { fileURLToPath } from "node:url";
import type { TeacssGenerator } from "@teacss/core";
import { INCLUDE_COMMENT_IDE, isCssId } from "@teacss/shared";
import type { Connection, SemanticTokens, SemanticTokensLegend, TextDocuments } from "vscode-languageserver";
import { SemanticTokensBuilder } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { getMatchedPositionsFromDoc } from "@teacss/language-service";
import type { ContextManager } from "@teacss/language-service";
import type { ServerSettings } from "@teacss/language-service";
import { getTokenSegments, type SegmentClassifier, tokenSegmentModifiers, tokenSegmentTypes } from "@teacss/language-service";

/**
 * Master-CSS-style token syntax highlighting.
 *
 * For each TeaCSS token the generator confirms in a document, emit LSP semantic
 * tokens that color the token's grammatical parts (property, value, separator,
 * important flag, conditions) distinctly — so an atomic class reads as structured
 * code rather than one opaque identifier. Highlighting is driven by the same
 * matched-position source as hover/color, so it can never disagree with what the
 * generator actually produces.
 */

/**
 * Marker modifier carried by *every* TeaCSS token. It lets editors color TeaCSS
 * tokens (via `*.teacss` rules) without touching the standard `property` /
 * `keyword` / … colors of other languages, since those rules only match tokens
 * that also have this modifier.
 */
export const TEACSS_MODIFIER = "teacss";

const tokenModifiers = [...tokenSegmentModifiers, TEACSS_MODIFIER];

/** Legend mapping the segment categories to stable semantic-token indices. */
export const semanticTokensLegend: SemanticTokensLegend = {
  tokenTypes: [...tokenSegmentTypes],
  tokenModifiers,
};

const typeIndex = new Map(tokenSegmentTypes.map((type, i) => [type, i]));
const modifierBit = new Map(tokenModifiers.map((modifier, i) => [modifier, 1 << i]));
const teacssBit = modifierBit.get(TEACSS_MODIFIER) ?? 0;

const colorLiteralRE = /^#(?:[0-9a-f]{3,8})$/i;
const colorFunctionRE = /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\(/i;
const atRuleConditionRE = /^(?:media|supports|container)\b/;

// One classifier per generator; rebuilt automatically when the config reloads
// (a reload produces a fresh generator instance).
const classifierCache = new WeakMap<TeacssGenerator, SegmentClassifier>();

/**
 * Build a preset-driven classifier from the resolved config — the same source of
 * truth the generator uses — so color values and breakpoints are recognized from
 * the user's theme rather than a hard-coded list.
 */
function getClassifier(generator: TeacssGenerator): SegmentClassifier {
  const cached = classifierCache.get(generator);
  if (cached) return cached;

  const theme = (generator.config?.theme ?? {}) as Record<string, any>;
  const colorFamilies = new Set(Object.keys(theme.colors ?? {}));
  const breakpoints = new Set(Object.keys(theme.breakpoint ?? theme.breakpoints ?? {}));

  const classifier: SegmentClassifier = {
    isColorValue(value) {
      let v = value.trim();
      if (v.startsWith("[") && v.endsWith("]")) v = v.slice(1, -1);
      if (!v) return false;
      if (v === "current" || v === "transparent") return true;
      if (colorLiteralRE.test(v) || colorFunctionRE.test(v)) return true;
      // Theme palette value, e.g. `red-06`, `gray-08/50`.
      const family = v.split("/")[0].split("-")[0];
      return colorFamilies.has(family);
    },
    isBreakpoint(condition) {
      if (atRuleConditionRE.test(condition)) return true;
      const name = condition.replace(/^(?:max|min)-/, "").split(/[^a-z0-9]/i)[0];
      return breakpoints.has(name);
    },
  };

  classifierCache.set(generator, classifier);
  return classifier;
}

export function registerSemanticTokens(connection: Connection, documents: TextDocuments<TextDocument>, getContextManager: () => ContextManager | undefined, getSettings: () => ServerSettings) {
  connection.languages.semanticTokens.on(async (params): Promise<SemanticTokens> => {
    const empty = { data: [] };

    const settings = getSettings();
    if (!settings.syntaxHighlight) return empty;

    const contextManager = getContextManager();
    if (!contextManager) return empty;

    const doc = documents.get(params.textDocument.uri);
    if (!doc) return empty;

    const id = fileURLToPath(params.textDocument.uri);
    if (!contextManager.isTarget(id)) return empty;

    const code = doc.getText();
    if (!code) return empty;

    const ctx = await contextManager.resolveClosestContext(code, id);
    if (!ctx) return empty;

    const isTarget = ctx.filter(code, id) || code.includes(INCLUDE_COMMENT_IDE) || contextManager.configSources.includes(id) || isCssId(id);
    if (!isTarget) return empty;

    try {
      const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);
      const builder = new SemanticTokensBuilder();
      const classify = getClassifier(ctx.generator);

      for (const [start, end] of positions) {
        // Decompose the original source slice so segment offsets always align
        // with the document, even for attributify/arbitrary tokens.
        const tokenText = code.slice(start, end);

        for (const segment of getTokenSegments(tokenText, start, classify)) {
          const pos = doc.positionAt(segment.start);
          // Every TeaCSS token carries the `teacss` marker modifier.
          let modifiers = teacssBit;
          for (const modifier of segment.modifiers) modifiers |= modifierBit.get(modifier) ?? 0;
          builder.push(pos.line, pos.character, segment.length, typeIndex.get(segment.type) ?? 0, modifiers);
        }
      }

      return builder.build();
    } catch {
      return empty;
    }
  });
}
