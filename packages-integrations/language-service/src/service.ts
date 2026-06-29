import type { TeacssAutocomplete } from "@teacss/autocomplete";
import { createAutocomplete } from "@teacss/autocomplete";
import { diagnoseCustom } from "@teacss/config";
import type { SuggestResult, TeacssGenerator, TeacssPluginContext, UserConfig } from "@teacss/core";
import { INCLUDE_COMMENT_IDE, isCssId } from "@teacss/core";
import type { TextDocument } from "vscode-languageserver-textdocument";
import type { ColorInformation, ColorPresentation, CompletionItem, CompletionList, Diagnostic, Hover, Location, Position, SemanticTokens, SemanticTokensLegend } from "vscode-languageserver-types";
import { CompletionItemKind, DiagnosticSeverity } from "vscode-languageserver-types";
import { getMatchedPositionsFromDoc } from "./core/cache";
import type { ContextLogger } from "./core/context";
import { ContextManager } from "./core/context";
import { defaultSettings, type MatchedPosition, type ServerSettings, type UnoContext } from "./settings";
import { getColorString, parseColorToRGBA } from "./utils/color";
import { getCSS, getPrettiedCSS, getPrettiedMarkdown } from "./utils/css";
import { isVueWithPug, shouldProvideAutocomplete, uriToFsPath } from "./utils/position";
import { getTokenSegments, type SegmentClassifier, type TokenSegmentType, tokenSegmentModifiers, tokenSegmentTypes } from "./utils/tokenSegments";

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
const numericValueRE = /^-?(?:\d+\.?\d*|\.\d+)[a-z%]*$/i;
const atRuleConditionRE = /^(?:media|supports|container)\b/;
const customBlockRE = /@custom(?![\w-])[^{}]*\{([^}]*)\}/g;
const customDeclRE = /(--[A-Za-z0-9-]+)(\s*:\s*)([^;}]*)/g;

// One classifier per generator; rebuilt automatically when the config reloads
// (a reload produces a fresh generator instance).
const classifierCache = new WeakMap<TeacssGenerator, SegmentClassifier>();

async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const result = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      result[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return result;
}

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
      // Theme palette value, e.g. `red-500`, `gray-700/50`.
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

/** LSP delta-encode a flat list of positioned semantic tokens. */
function encodeSemanticTokens(tokens: { line: number; char: number; length: number; type: number; modifiers: number }[]): SemanticTokens {
  tokens.sort((a, b) => a.line - b.line || a.char - b.char);
  const data: number[] = [];
  let prevLine = 0;
  let prevChar = 0;
  for (const t of tokens) {
    const deltaLine = t.line - prevLine;
    const deltaChar = deltaLine === 0 ? t.char - prevChar : t.char;
    data.push(deltaLine, deltaChar, t.length, t.type, t.modifiers);
    prevLine = t.line;
    prevChar = t.char;
  }
  return { data };
}

function tokenAt(doc: TextDocument, start: number, length: number, type: TokenSegmentType, modifiers = teacssBit) {
  const pos = doc.positionAt(start);
  return { line: pos.line, char: pos.character, length, type: typeIndex.get(type) ?? 0, modifiers };
}

function customValueType(value: string, classify: SegmentClassifier): TokenSegmentType {
  if (classify.isColorValue?.(value)) return "enumMember";
  if (numericValueRE.test(value)) return "number";
  return "string";
}

function isCustomBlockGroup(code: string, start: number, end: number) {
  if (code[start] !== "{" || code[end - 1] !== "}") return false;
  return /@custom(?![\w-])[^{}]*$/.test(code.slice(Math.max(0, start - 120), start));
}

function getCustomSemanticTokens(doc: TextDocument, code: string, classify: SegmentClassifier) {
  const tokens: { line: number; char: number; length: number; type: number; modifiers: number }[] = [];

  for (const block of code.matchAll(customBlockRE)) {
    const body = block[1];
    const bodyStart = (block.index ?? 0) + block[0].indexOf("{") + 1;
    tokens.push(tokenAt(doc, bodyStart - 1, 1, "operator", teacssBit | (modifierBit.get("group") ?? 0)));

    for (const decl of body.matchAll(customDeclRE)) {
      const property = decl[1];
      const separator = decl[2];
      const rawValue = decl[3];
      const declStart = bodyStart + (decl.index ?? 0);
      const propertyNameStart = declStart + 2;
      const colonStart = declStart + property.length + separator.indexOf(":");
      const valueLeadingSpace = rawValue.length - rawValue.trimStart().length;
      const value = rawValue.trim();
      const valueStart = declStart + property.length + separator.length + valueLeadingSpace;

      tokens.push(tokenAt(doc, declStart, 2, "operator", teacssBit | (modifierBit.get("variable") ?? 0)));
      tokens.push(tokenAt(doc, propertyNameStart, property.length - 2, "property"));
      tokens.push(tokenAt(doc, colonStart, 1, "operator"));
      if (value) tokens.push(tokenAt(doc, valueStart, value.length, customValueType(value, classify)));
    }

    const closeOffset = (block.index ?? 0) + block[0].length - 1;
    tokens.push(tokenAt(doc, closeOffset, 1, "operator", teacssBit | (modifierBit.get("group") ?? 0)));
  }

  return tokens;
}

export interface TeacssLanguageServiceOptions {
  /** Project root used to discover the TeaCSS config. */
  rootPath: string;
  /** All workspace folder roots (defaults to `[rootPath]`). */
  folderPaths?: string[];
  /** Logger sink for config diagnostics (defaults to a no-op). */
  logger?: ContextLogger;
  /** Live settings accessor (defaults to the shipped defaults). */
  getSettings?: () => ServerSettings;
}

/**
 * Transport-agnostic editor intelligence for TeaCSS.
 *
 * Owns the {@link ContextManager} (config/generator resolution) and computes
 * every editor feature from a plain {@link TextDocument} + {@link Position},
 * returning LSP *data* types (`vscode-languageserver-types`) with no dependency
 * on the LSP connection. An LSP server, a web playground, or a test can all
 * drive the same logic.
 */
export class TeacssLanguageService {
  readonly contextManager: ContextManager;
  private readonly getSettings: () => ServerSettings;
  private readonly autoCompletes = new Map<TeacssPluginContext, TeacssAutocomplete>();
  private readonly semanticTokensCache = new Map<string, { code: string; generator: TeacssGenerator; strictAnnotationMatch: boolean; result: SemanticTokens }>();

  constructor(options: TeacssLanguageServiceOptions) {
    this.getSettings = options.getSettings ?? (() => defaultSettings);
    const folderPaths = options.folderPaths?.length ? options.folderPaths : [options.rootPath];
    this.contextManager = new ContextManager(options.rootPath, options.logger, folderPaths);

    // A reloaded/unloaded context invalidates its cached autocomplete instance.
    this.contextManager.events.on("contextReload", (ctx) => this.resetFeatureCaches(ctx));
    this.contextManager.events.on("contextUnload", (ctx) => this.resetFeatureCaches(ctx));
    this.contextManager.events.on("unload", (ctx) => this.resetFeatureCaches(ctx));
  }

  get events() {
    return this.contextManager.events;
  }

  get ready() {
    return this.contextManager.ready;
  }

  resetAutoCompleteCache(ctx?: TeacssPluginContext<UserConfig<any>>) {
    if (ctx) this.autoCompletes.delete(ctx);
    else this.autoCompletes.clear();
  }

  private resetFeatureCaches(ctx?: TeacssPluginContext<UserConfig<any>>) {
    this.resetAutoCompleteCache(ctx);
    this.semanticTokensCache.clear();
  }

  private getAutocomplete(ctx: TeacssPluginContext, matchType: "prefix" | "fuzzy") {
    const cached = this.autoCompletes.get(ctx);
    if (cached) return cached;

    const autocomplete = createAutocomplete(ctx.generator, { matchType, throwErrors: false });
    this.autoCompletes.set(ctx, autocomplete);
    return autocomplete;
  }

  /**
   * Resolve the closest context for a document and confirm the document is a
   * target for IDE features. Returns `null` when the document is out of scope.
   */
  private async resolveTargetContext(doc: TextDocument): Promise<{ ctx: UnoContext; id: string; code: string } | null> {
    const id = uriToFsPath(doc.uri);
    if (!this.contextManager.isTarget(id)) return null;

    const code = doc.getText();
    if (!code) return null;

    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx) return null;

    const isTarget = ctx.filter(code, id) || code.includes(INCLUDE_COMMENT_IDE) || this.contextManager.configSources.includes(id) || isCssId(id);
    if (!isTarget) return null;

    return { ctx, id, code };
  }

  /** Master-CSS-style token highlighting as LSP semantic tokens. */
  async getSemanticTokens(doc: TextDocument): Promise<SemanticTokens> {
    const empty: SemanticTokens = { data: [] };

    const settings = this.getSettings();
    if (!settings.syntaxHighlight) return empty;

    const target = await this.resolveTargetContext(doc);
    if (!target) return empty;

    const { ctx, id, code } = target;
    const strictAnnotationMatch = settings.strictAnnotationMatch;
    const cached = this.semanticTokensCache.get(id);
    if (cached && cached.code === code && cached.generator === ctx.generator && cached.strictAnnotationMatch === strictAnnotationMatch) {
      return cached.result;
    }

    try {
      const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, strictAnnotationMatch);
      const classify = getClassifier(ctx.generator);
      const tokens: { line: number; char: number; length: number; type: number; modifiers: number }[] = [];
      const segmentCache = new Map<string, ReturnType<typeof getTokenSegments>>();

      for (const [start, end] of positions) {
        if (isCssId(id) && isCustomBlockGroup(code, start, end)) continue;

        // Decompose the original source slice so segment offsets always align
        // with the document, even for attributify/arbitrary tokens.
        const tokenText = code.slice(start, end);
        let segments = segmentCache.get(tokenText);
        if (!segments) {
          segments = getTokenSegments(tokenText, 0, classify);
          segmentCache.set(tokenText, segments);
        }

        for (const segment of segments) {
          const segmentStart = start + segment.start;
          const pos = doc.positionAt(segmentStart);
          // Every TeaCSS token carries the `teacss` marker modifier.
          let modifiers = teacssBit;
          for (const modifier of segment.modifiers) modifiers |= modifierBit.get(modifier) ?? 0;
          tokens.push({ line: pos.line, char: pos.character, length: segment.length, type: typeIndex.get(segment.type) ?? 0, modifiers });
        }
      }

      if (isCssId(id)) tokens.push(...getCustomSemanticTokens(doc, code, classify));

      const result = encodeSemanticTokens(tokens);
      this.semanticTokensCache.set(id, { code, generator: ctx.generator, strictAnnotationMatch, result });
      return result;
    } catch {
      return empty;
    }
  }

  /**
   * Diagnostics for a CSS entry: flag `@custom` vars that won't register —
   * unknown namespace prefix or an illegal color step (v00.40 decision 11). The
   * registry comes from the resolved preset theme, so the editor agrees with the
   * build. Non-CSS documents yield nothing.
   */
  async getDiagnostics(doc: TextDocument): Promise<Diagnostic[]> {
    const target = await this.resolveTargetContext(doc);
    if (!target) return [];

    const { ctx, id, code } = target;
    if (!isCssId(id)) return [];

    try {
      const theme = (ctx.generator.config?.theme ?? {}) as Record<string, unknown>;
      const themeKeys = Object.keys(theme).filter((k) => k !== "modes" && k !== "defaultMode" && theme[k] != null && typeof theme[k] === "object");

      return diagnoseCustom(code, themeKeys).map((d) => ({
        range: { start: doc.positionAt(d.start), end: doc.positionAt(d.end) },
        message: d.message,
        severity: DiagnosticSeverity.Warning,
        source: "teacss",
        code: d.reason,
      }));
    } catch {
      return [];
    }
  }

  /** Hover documentation (rendered CSS) for the token under `position`. */
  async getHover(doc: TextDocument, position: Position): Promise<Hover | null> {
    if (isCssId(uriToFsPath(doc.uri))) return null;

    const settings = this.getSettings();
    const target = await this.resolveTargetContext(doc);
    if (!target) return null;

    const { ctx, id, code } = target;
    const offset = doc.offsetAt(position);
    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);

    const matched = positions.find(([start, end]) => offset >= start && offset <= end);
    if (!matched) return null;

    const remToPxRatio = settings.remToPxPreview ? settings.remToPxRatio : -1;

    try {
      const md = await getPrettiedMarkdown(ctx.generator, matched[2], remToPxRatio);
      return {
        contents: { kind: "markdown", value: md },
        range: { start: doc.positionAt(matched[0]), end: doc.positionAt(matched[1]) },
      };
    } catch {
      return null;
    }
  }

  /** Document colors for every color-valued token (used for swatches). */
  async getDocumentColors(doc: TextDocument): Promise<ColorInformation[]> {
    const settings = this.getSettings();
    if (!settings.colorPreview) return [];

    const target = await this.resolveTargetContext(doc);
    if (!target) return [];

    const { ctx, id, code } = target;
    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);

    const colors: ColorInformation[] = [];
    for (const [start, end, className] of positions) {
      try {
        const css = await getCSS(ctx.generator, className);
        const colorString = getColorString(css);
        if (!colorString) continue;

        const rgba = parseColorToRGBA(colorString);
        if (!rgba) continue;

        colors.push({ range: { start: doc.positionAt(start), end: doc.positionAt(end) }, color: rgba });
      } catch {}
    }

    return colors;
  }

  /** Presentation strings for a picked color (color picker commit). */
  getColorPresentations(color: { red: number; green: number; blue: number }): ColorPresentation[] {
    const r = Math.round(color.red * 255);
    const g = Math.round(color.green * 255);
    const b = Math.round(color.blue * 255);
    return [{ label: `rgb(${r} ${g} ${b})` }];
  }

  /** Matched TeaCSS token positions (annotations / decorations source). */
  async getMatchedPositions(doc: TextDocument): Promise<MatchedPosition[]> {
    const settings = this.getSettings();
    const target = await this.resolveTargetContext(doc);
    if (!target) return [];

    const { ctx, id, code } = target;
    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);
    return positions.map(([start, end, text]) => ({ start, end, text }));
  }

  /** All references to the token under `position` (incl. alias matches). */
  async getReferences(doc: TextDocument, position: Position): Promise<Location[] | null> {
    const id = uriToFsPath(doc.uri);
    const code = doc.getText();
    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx?.filter(code, id)) return null;

    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id);
    const offset = doc.offsetAt(position);
    const matched = positions.find((i) => i[0] <= offset && i[1] >= offset);

    if (!matched?.[2]) return null;

    const name = matched[2];

    // The generator may expose a parse cache used here for alias resolution; its
    // exact shape is internal, so treat entries loosely.
    // @ts-expect-error optional generator cache
    const cacheMap = (ctx.generator.cache || ctx.generator._cache || new Map()) as Map<string, any[] | undefined>;
    const target = cacheMap.get(name);

    if (!target) {
      return positions.filter((i) => i[2] === name).map((i) => ({ uri: doc.uri, range: { start: doc.positionAt(i[0]), end: doc.positionAt(i[1]) } }));
    }

    // Find all names that match the record (alias).
    const names = new Set([
      name,
      ...[...cacheMap.entries()]
        .filter(([_, utils]) => {
          if (!utils) return false;
          if (utils.length !== target.length) return false;
          return utils.every((item, index) => item[2] === target[index][2]);
        })
        .map((i) => i[0]),
    ]);

    return positions.filter((i) => names.has(i[2])).map((i) => ({ uri: doc.uri, range: { start: doc.positionAt(i[0]), end: doc.positionAt(i[1]) } }));
  }

  /** Completion list for the cursor `position`. */
  async getCompletions(doc: TextDocument, position: Position): Promise<CompletionList | null> {
    const settings = this.getSettings();
    const id = uriToFsPath(doc.uri);
    if (!this.contextManager.isTarget(id)) return null;

    const code = doc.getText();
    if (!code) return null;

    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx) return null;

    const offset = doc.offsetAt(position);
    if (settings.autocompleteStrict && !shouldProvideAutocomplete(code, id, offset)) return null;

    try {
      const result = await this.getSuggestionResult({ ctx, code, id, offset, matchType: settings.autocompleteMatchType });
      if (!result?.suggestions.length) return null;

      const suggestions = result.suggestions.slice(0, settings.autocompleteMaxItems);
      const colorStrings = await mapLimit(suggestions, 32, async ([value]) => getColorString(await getCSS(ctx.generator, value)));
      const items: CompletionItem[] = [];

      for (let i = 0; i < suggestions.length; i++) {
        const [value, label] = suggestions[i];
        const colorString = colorStrings[i];
        const resolved = result.resolveReplacement(value);

        const item: CompletionItem = {
          label,
          kind: colorString ? CompletionItemKind.Color : CompletionItemKind.EnumMember,
          sortText: colorString ? (/-\d$/.test(label) ? "1" : "2") : undefined,
          data: { value, uri: doc.uri },
          textEdit: {
            range: { start: doc.positionAt(resolved.start), end: doc.positionAt(resolved.end) },
            newText: resolved.replacement,
          },
        };

        if (colorString) item.documentation = colorString;
        items.push(item);
      }

      return { isIncomplete: true, items };
    } catch {
      return null;
    }
  }

  /** Lazily fill in the detail/documentation for a chosen completion item. */
  async resolveCompletion(item: CompletionItem, doc: TextDocument | undefined): Promise<CompletionItem> {
    if (!item.data?.uri || !item.data?.value || !doc) return item;

    const settings = this.getSettings();
    const id = uriToFsPath(item.data.uri);
    const code = doc.getText();
    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx) return item;

    const remToPxRatio = settings.remToPxPreview ? settings.remToPxRatio : -1;

    if (item.kind === CompletionItemKind.Color) {
      item.detail = await (await getPrettiedCSS(ctx.generator, item.data.value, remToPxRatio)).prettified;
    } else {
      item.documentation = { kind: "markdown", value: await getPrettiedMarkdown(ctx.generator, item.data.value, remToPxRatio) };
    }

    return item;
  }

  private async getSuggestionResult({ ctx, code, id, offset, matchType }: { ctx: UnoContext; code: string; id: string; offset: number; matchType: "prefix" | "fuzzy" }) {
    const isPug = isVueWithPug(code, id);
    if (!ctx.filter(code, id) && !isCssId(id) && !isPug) return null;

    const autoComplete = this.getAutocomplete(ctx, matchType);
    let result: SuggestResult | undefined;

    if (isPug) {
      const textBeforeCursor = code.substring(0, offset);
      const dotMatch = textBeforeCursor.match(/\.[-\w]*$/);

      if (dotMatch) {
        const matched = dotMatch[0].substring(1);
        const suggestions = await autoComplete.suggest(matched || "");

        if (suggestions.length) {
          result = {
            suggestions: suggestions.map((v) => [v, v] as [string, string]),
            resolveReplacement: (suggestion: string) => ({ start: offset - (matched?.length || 0), end: offset, replacement: suggestion }),
          };
        }
      } else {
        result = await autoComplete.suggestInFile(code, offset);
      }
    } else {
      result = await autoComplete.suggestInFile(code, offset);
    }

    return result;
  }
}
