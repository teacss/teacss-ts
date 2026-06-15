import { fileURLToPath } from "node:url";
import { INCLUDE_COMMENT_IDE, isCssId } from "@teacss/shared";
import type { Connection, SemanticTokens, SemanticTokensLegend, TextDocuments } from "vscode-languageserver";
import { SemanticTokensBuilder } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { getMatchedPositionsFromDoc } from "../core/cache";
import type { ContextManager } from "../core/context";
import type { ServerSettings } from "../types";
import { getTokenSegments, tokenSegmentModifiers, tokenSegmentTypes } from "../utils/tokenSegments";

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

/** Legend mapping the segment categories to stable semantic-token indices. */
export const semanticTokensLegend: SemanticTokensLegend = {
  tokenTypes: [...tokenSegmentTypes],
  tokenModifiers: [...tokenSegmentModifiers],
};

const typeIndex = new Map(tokenSegmentTypes.map((type, i) => [type, i]));
const modifierBit = new Map(tokenSegmentModifiers.map((modifier, i) => [modifier, 1 << i]));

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

      for (const [start, end] of positions) {
        // Decompose the original source slice so segment offsets always align
        // with the document, even for attributify/arbitrary tokens.
        const tokenText = code.slice(start, end);

        for (const segment of getTokenSegments(tokenText, start)) {
          const pos = doc.positionAt(segment.start);
          let modifiers = 0;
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
