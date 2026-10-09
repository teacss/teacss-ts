import { glob, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { TeacssAutocomplete } from "@teacss/autocomplete";
import { createAutocomplete, searchAttrContext, searchAttrKey } from "@teacss/autocomplete";
import { diagnoseCustom, diagnoseEntry, EntryConfigError, findEntry, parseEntry, ROLE_DIRECTIVES, type RolePalettes, resolveCustomTheme, resolveEntryConfig, type ScannedCustomBlock, scaleThemeKeys, scanCustomBlocks, scanTopLevelAtRules } from "@teacss/config";
import type { SuggestResult, TeacssGenerator, TeacssPluginContext, UserConfig } from "@teacss/core";
import { diagnoseUnmatchedToken, expandClassGroups, extractorSplit, INCLUDE_COMMENT_IDE, isCssId, isTokenShaped, mergeDeep, resolveConfig, splitClassTokens, tokenConditionBase } from "@teacss/core";
import { defaultFilesystemGlobs } from "@teacss/runtime";
import { DEFAULT_SOURCE_IGNORE } from "@teacss/runtime/source-generation";
import { createFilter } from "unplugin-utils";
import { TextDocument } from "vscode-languageserver-textdocument";
import type { CodeAction, Color, ColorInformation, ColorPresentation, CompletionItem, CompletionList, Diagnostic, Hover, Location, Position, Range, SemanticTokens, SemanticTokensLegend, TextEdit } from "vscode-languageserver-types";
import { CodeActionKind, CompletionItemKind, DiagnosticSeverity } from "vscode-languageserver-types";
import { isContextAttributeValue } from "./context-attributes";
import { getMatchedPositionsFromDoc } from "./core/cache";
import type { ContextLogger } from "./core/context";
import { ContextManager } from "./core/context";
import { getIdeCommentRanges } from "./defaults-ide";
import { getMatchedPositions } from "./match-positions";
import { defaultSettings, type MatchedPosition, type ServerSettings, type UnoContext } from "./settings";
import { setBoundedMapValue } from "./utils/bounded-map";
import { createSegmentClassifier } from "./utils/classifier";
import { parseColorToRGBA } from "./utils/color";
import { getPrettiedCSS, getPrettiedMarkdown } from "./utils/css";
import { isVueWithPug, shouldProvideAutocomplete, uriToFsPath } from "./utils/position";
import { getTokenSegments, type SegmentClassifier, type TokenSegmentType, tokenSegmentModifiers, tokenSegmentTypes } from "./utils/tokenSegments";
import { getUtilityColor } from "./utils/utility-color";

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

const numericValueRE = /^-?(?:\d+\.?\d*|\.\d+)[a-z%]*$/i;
const classifierCache = new WeakMap<TeacssGenerator, { config: TeacssGenerator["config"]; classifier: SegmentClassifier }>();
const noopLogger: ContextLogger = { log() {}, warn() {} };
// Private cross-package metadata, populated only from parsed CSS entry lists.
const roleCandidatesKey = Symbol.for("@teacss/config/role-palettes");
const physicalPalettesKey = Symbol.for("@teacss/preset-standard/physical-palettes");
const colorAliasesKey = Symbol.for("@teacss/config/color-aliases");
const DOCUMENT_CACHE_LIMIT = 100;
const FEATURE_FAILURE_CACHE_LIMIT = 100;

function isClassAttributeAt(code: string, offset: number) {
  const key = searchAttrKey(code, offset)?.toLowerCase();
  return key?.endsWith("class") || key?.endsWith("classname");
}

function syntaxRepairCandidates(token: string) {
  const candidates: string[] = [];

  if (!token.includes(":")) {
    for (let index = token.indexOf("-"); index > 0; index = token.indexOf("-", index + 1)) {
      candidates.push(`${token.slice(0, index)}:${token.slice(index + 1)}`);
    }
  }

  const firstColon = token.indexOf(":");
  if (firstColon > 0 && token.indexOf(":", firstColon + 1) > firstColon) {
    candidates.push(`${token.slice(firstColon + 1)}@${token.slice(0, firstColon)}`);
  }

  return candidates;
}

function attributeValueEnd(code: string, valueStart: number) {
  const quote = code[valueStart - 1];
  if (quote === '"' || quote === "'") {
    for (let index = valueStart; index < code.length; index++) {
      if (code[index] === "\\") index++;
      else if (code[index] === quote) return index;
    }
    return code.length;
  }

  let end = valueStart;
  while (end < code.length && !/[\s>]/.test(code[end])) end++;
  return end;
}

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
/**
 * Whether a picked color may replace this value wholesale. A swatch is offered
 * for any token whose CSS holds a color anywhere, so a compound arbitrary value
 * — `border:[1px_solid_#3b82f6]` — gets one too, and swapping the whole value
 * would delete the width and style the user never touched. Only an arbitrary
 * value that is *entirely* a color is safe to replace; a bare value such as
 * `red-500` has no components to lose.
 */
function isWholeValueColor(value: string): boolean {
  if (!value.startsWith("[") || !value.endsWith("]")) return true;
  const decoded = value.slice(1, -1).replace(/\\?_/g, (match) => (match === "_" ? " " : "_"));
  return parseColorToRGBA(decoded.trim()) !== undefined;
}

function getClassifier(generator: TeacssGenerator): SegmentClassifier {
  const cached = classifierCache.get(generator);
  if (cached?.config === generator.config) return cached.classifier;

  const classifier = createSegmentClassifier((generator.config?.theme ?? {}) as Record<string, unknown>);

  classifierCache.set(generator, { config: generator.config, classifier });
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

function tokensForText(doc: TextDocument, start: number, text: string, type: TokenSegmentType, modifiers = teacssBit) {
  const tokens: ReturnType<typeof tokenAt>[] = [];
  let segmentStart = 0;

  for (let index = 0; index < text.length; index++) {
    if (text[index] !== "\r" && text[index] !== "\n") continue;
    if (index > segmentStart) tokens.push(tokenAt(doc, start + segmentStart, index - segmentStart, type, modifiers));
    if (text[index] === "\r" && text[index + 1] === "\n") index++;
    segmentStart = index + 1;
  }

  if (segmentStart < text.length) tokens.push(tokenAt(doc, start + segmentStart, text.length - segmentStart, type, modifiers));
  return tokens;
}

function customValueType(value: string, classify: SegmentClassifier): TokenSegmentType {
  if (classify.isColorValue?.(value)) return "enumMember";
  if (numericValueRE.test(value)) return "number";
  return "string";
}

function isCustomBlockGroup(blocks: ScannedCustomBlock[], start: number, end: number) {
  return blocks.some((block) => block.open === start && block.close === end - 1);
}

function getCustomSemanticTokens(doc: TextDocument, classify: SegmentClassifier, blocks: ScannedCustomBlock[]) {
  const tokens: { line: number; char: number; length: number; type: number; modifiers: number }[] = [];

  for (const block of blocks) {
    tokens.push(tokenAt(doc, block.open, 1, "operator", teacssBit | (modifierBit.get("group") ?? 0)));

    for (const decl of block.declarations) {
      const { property, start, colon, value, valueStart } = decl;

      tokens.push(tokenAt(doc, start, 2, "operator", teacssBit | (modifierBit.get("variable") ?? 0)));
      tokens.push(tokenAt(doc, start + 2, property.length - 2, "property"));
      tokens.push(tokenAt(doc, colon, 1, "operator"));
      if (value) tokens.push(...tokensForText(doc, valueStart, value, customValueType(value, classify)));
    }

    tokens.push(tokenAt(doc, block.close, 1, "operator", teacssBit | (modifierBit.get("group") ?? 0)));
  }

  return tokens;
}

export interface TeacssLanguageServiceOptions {
  /** Project root used to discover the TeaCSS config. */
  rootPath: string;
  /** All workspace folder roots (defaults to `[rootPath]`). */
  folderPaths?: string[];
  /** Logger sink for config and editor-feature diagnostics (defaults to a no-op). */
  logger?: ContextLogger;
  /** Live settings accessor (defaults to the shipped defaults). */
  getSettings?: () => ServerSettings;
}

export interface TeacssProjectStatus {
  root: string;
  entry: string | null;
  configSources: string[];
  presets: string[];
  sources: string[];
  rules: number;
  shortcuts: number;
  activeFile: string;
  activeFileCovered: boolean;
  matchedCount: number;
  unmatchedCount: number;
  issues: string[];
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
  private readonly logger: ContextLogger;
  private readonly autoCompletes = new Map<TeacssPluginContext, { matchType: "prefix" | "fuzzy"; autocomplete: TeacssAutocomplete }>();
  private readonly semanticTokensCache = new Map<string, { code: string; generator: TeacssGenerator; strictAnnotationMatch: boolean; result: SemanticTokens }>();
  private readonly featureFailures = new Map<string, string>();

  constructor(options: TeacssLanguageServiceOptions) {
    this.getSettings = options.getSettings ?? (() => defaultSettings);
    this.logger = options.logger ?? noopLogger;
    const folderPaths = options.folderPaths?.length ? options.folderPaths : [options.rootPath];
    this.contextManager = new ContextManager(options.rootPath, this.logger, folderPaths);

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
    this.featureFailures.clear();
  }

  private reportFeatureFailure(feature: string, uri: string, error: unknown) {
    const key = `${feature}\0${uri}`;
    const message = error instanceof Error ? error.message : String(error);
    if (this.featureFailures.get(key) === message) return;

    setBoundedMapValue(this.featureFailures, key, message, FEATURE_FAILURE_CACHE_LIMIT);
    this.logger.warn(`⚠️ Failed to provide ${feature} for ${uri}: ${message}`);
  }

  private clearFeatureFailure(feature: string, uri: string) {
    this.featureFailures.delete(`${feature}\0${uri}`);
  }

  private getAutocomplete(ctx: TeacssPluginContext, matchType: "prefix" | "fuzzy") {
    const cached = this.autoCompletes.get(ctx);
    if (cached?.matchType === matchType) return cached.autocomplete;

    const autocomplete = createAutocomplete(ctx.generator, { matchType, throwErrors: false });
    this.autoCompletes.set(ctx, { matchType, autocomplete });
    return autocomplete;
  }

  /**
   * Resolve the closest context for a document and confirm the document is a
   * target for IDE features. Returns `null` when the document is out of scope.
   */
  private async resolveTargetContext(doc: TextDocument): Promise<{ ctx: UnoContext; id: string; code: string; doc: TextDocument } | null> {
    const id = uriToFsPath(doc.uri);
    if (!this.contextManager.isTarget(id)) return null;

    const code = doc.getText();
    if (!code && !isCssId(id)) return null;

    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx) return null;

    const isTarget = ctx.filter(code, id) || code.includes(INCLUDE_COMMENT_IDE) || this.contextManager.configSources.includes(id) || isCssId(id);
    if (!isTarget) return null;

    // Offsets and positions must be computed against the same text the
    // matcher saw: `TextDocuments` mutates the live document in place when a
    // didChange arrives during the awaits above, so hand back an immutable
    // snapshot pinned to the captured `code`.
    const snapshot = doc.getText() === code ? doc : TextDocument.create(doc.uri, doc.languageId, doc.version, code);
    return { ctx, id, code, doc: snapshot };
  }

  /** TeaCSS token-part highlighting as LSP semantic tokens. */
  async getSemanticTokens(doc: TextDocument): Promise<SemanticTokens> {
    const empty: SemanticTokens = { data: [] };
    const feature = "semantic tokens";

    try {
      const settings = this.getSettings();
      if (!settings.syntaxHighlight) {
        this.clearFeatureFailure(feature, doc.uri);
        return empty;
      }

      const target = await this.resolveTargetContext(doc);
      if (!target) {
        this.clearFeatureFailure(feature, doc.uri);
        return empty;
      }

      const { ctx, id, code, doc: snapshot } = target;
      const strictAnnotationMatch = settings.strictAnnotationMatch;
      const cached = this.semanticTokensCache.get(id);
      if (cached && cached.code === code && cached.generator === ctx.generator && cached.strictAnnotationMatch === strictAnnotationMatch) {
        setBoundedMapValue(this.semanticTokensCache, id, cached, DOCUMENT_CACHE_LIMIT);
        this.clearFeatureFailure(feature, doc.uri);
        return cached.result;
      }

      const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, strictAnnotationMatch);
      const classify = getClassifier(ctx.generator);
      const tokens: { line: number; char: number; length: number; type: number; modifiers: number }[] = [];
      const segmentCache = new Map<string, ReturnType<typeof getTokenSegments>>();
      const customBlocks = isCssId(id) ? scanCustomBlocks(code) : [];

      for (const [start, end] of positions) {
        if (isCustomBlockGroup(customBlocks, start, end)) continue;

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
          const pos = snapshot.positionAt(segmentStart);
          // Every TeaCSS token carries the `teacss` marker modifier.
          let modifiers = teacssBit;
          for (const modifier of segment.modifiers) modifiers |= modifierBit.get(modifier) ?? 0;
          tokens.push({ line: pos.line, char: pos.character, length: segment.length, type: typeIndex.get(segment.type) ?? 0, modifiers });
        }
      }

      if (customBlocks.length) tokens.push(...getCustomSemanticTokens(snapshot, classify, customBlocks));
      if (isCssId(id))
        for (const { alias } of parseEntry(code).custom) {
          if (!alias) continue;
          tokens.push(tokenAt(snapshot, alias.nameRange.start, alias.nameRange.end - alias.nameRange.start, "property"));
          tokens.push(tokenAt(snapshot, alias.familyRange.start, alias.familyRange.end - alias.familyRange.start, "enumMember"));
        }

      const result = encodeSemanticTokens(tokens);
      setBoundedMapValue(this.semanticTokensCache, id, { code, generator: ctx.generator, strictAnnotationMatch, result }, DOCUMENT_CACHE_LIMIT);
      this.clearFeatureFailure(feature, doc.uri);
      return result;
    } catch (error) {
      this.reportFeatureFailure(feature, doc.uri, error);
      return empty;
    }
  }

  /** Diagnostics for invalid entry directives and unmatched confirmed class tokens. */
  async getDiagnostics(doc: TextDocument): Promise<Diagnostic[]> {
    try {
      const target = await this.resolveTargetContext(doc);
      if (!target) {
        this.clearFeatureFailure("diagnostics", doc.uri);
        return [];
      }

      const { ctx, id, code, doc: snapshot } = target;
      let diagnostics: Diagnostic[];

      if (isCssId(id)) {
        const theme = (ctx.generator.config?.theme ?? {}) as Record<string, unknown>;
        let themeKeys = scaleThemeKeys(theme);
        const entryDiagnostics = diagnoseEntry(code);
        diagnostics = entryDiagnostics.map((d) => ({ range: { start: snapshot.positionAt(d.start), end: snapshot.positionAt(d.end) }, message: d.message, severity: DiagnosticSeverity.Error, source: "teacss", code: "entry-config" }));
        const parsed = parseEntry(code, id);
        const entry = findEntry(ctx.root);
        const isConfigSource = entry !== undefined && (entry === id || ctx.getConfigFileList().includes(id));
        if (!entryDiagnostics.length && (isConfigSource || parsed.rolePalettes || parsed.custom.length)) {
          try {
            let entryConfig: UserConfig | undefined;
            if (isConfigSource) {
              // Substitute the current document in the whole entry graph. A patch
              // over the active theme cannot remove its old values or retain the
              // candidate lists declared by the other files in that graph.
              const entryCode = entry === id ? code : await readFile(entry, "utf8");
              entryConfig = (await resolveEntryConfig(entryCode, dirname(entry), entry, new Map([[id, code]]))).config;
            } else if (parsed.presets.length) {
              // Resolve an unsaved entry from its text, without retaining deleted
              // custom values or candidate carriers from the active snapshot.
              entryConfig = (await resolveEntryConfig(code, dirname(id), id)).config;
            } else {
              const metadata = ctx.generator.config as unknown as Record<symbol, readonly string[]>;
              const patch = resolveCustomTheme(parsed.custom, { theme, physicalPalettes: metadata[physicalPalettesKey], aliases: metadata[colorAliasesKey] }).theme;
              if (parsed.rolePalettes && !ctx.generator.config.presets.some((preset) => preset.name === "@teacss/preset-standard")) throw new TypeError("Role palette directives require an explicitly enabled Standard preset");
              const candidates = Object.freeze(Object.fromEntries(Object.entries(parsed.rolePalettes ?? {}).map(([role, names]) => [role, Object.freeze([...names])])));
              await resolveConfig({
                presets: ctx.generator.config.presets.filter((preset) => preset.name !== "@teacss/config/role-palettes"),
                theme: mergeDeep(mergeDeep({}, theme), patch),
                configResolved(config) {
                  Object.defineProperty(config, roleCandidatesKey, { value: candidates, configurable: true });
                },
              });
            }
            // Preset edits can add or remove custom-property namespaces. Resolve
            // the temporary configuration through Core before position-aware
            // diagnostics, just as a generator would, without committing it.
            if (entryConfig) themeKeys = scaleThemeKeys((await resolveConfig(entryConfig)).theme as Record<string, unknown>);
          } catch (error) {
            if (error instanceof EntryConfigError) {
              for (const d of error.diagnostics) {
                if (d.file && d.file !== id) continue;
                diagnostics.push({ range: { start: snapshot.positionAt(d.start), end: snapshot.positionAt(d.end) }, message: d.message, severity: DiagnosticSeverity.Error, source: "teacss", code: "entry-config" });
              }
            } else {
              const rules = scanTopLevelAtRules(code);
              const rule = rules.find((rule) => (ROLE_DIRECTIVES as readonly string[]).includes(rule.name)) ?? rules.find((rule) => rule.name === "custom") ?? rules[0];
              if (rule || isConfigSource) diagnostics.push({ range: { start: snapshot.positionAt(rule?.start ?? 0), end: snapshot.positionAt(rule?.end ?? code.length) }, message: (error as Error).message, severity: DiagnosticSeverity.Error, source: "teacss", code: "role-palettes" });
            }
          }
        }
        diagnostics.unshift(
          ...diagnoseCustom(code, themeKeys)
            .filter((d) => d.reason !== "removed-theme")
            .map((d) => ({
              range: { start: snapshot.positionAt(d.start), end: snapshot.positionAt(d.end) },
              message: d.message,
              severity: DiagnosticSeverity.Warning,
              source: "teacss",
              code: d.reason,
            })),
        );
      } else if (this.getSettings().unmatchedDiagnostics) {
        const extracted = (await extractorSplit.extract?.({ code, id, generator: ctx.generator } as never)) ?? [];
        const candidates = Array.from(new Set(extracted)).filter((token): token is string => typeof token === "string" && token.length > 0);
        const positions = getMatchedPositions(code, candidates, [], { excludeRanges: getIdeCommentRanges(code, id) }).filter(([start, end]) => isClassAttributeAt(code, Math.max(start + 1, end - 1)));
        const generated = await ctx.generator.generate(new Set(positions.map((position) => position[2])), { preflights: false, safelist: false });
        // A braced span is judged by its group expansion: the generator records
        // only the expanded pieces, so a group whose pieces all match generates
        // CSS and is fine, while one whose unmatched pieces are not even
        // token-shaped is host syntax — a JSX/Astro `class={expression}`
        // binding — rather than a mistyped TeaCSS group.
        const unmatched = positions.filter(([, , token]) => {
          if (generated.matched.has(token)) return false;
          if (!token.includes("{")) return true;
          const parts = splitClassTokens(expandClassGroups(token));
          if (parts.length === 1 && parts[0] === token) return true;
          if (parts.every((part) => generated.matched.has(part))) return false;
          return parts.some((part) => !generated.matched.has(part) && isTokenShaped(part));
        });
        const proposed = new Map<string, string[]>();

        for (const [, , token] of unmatched) {
          const base = tokenConditionBase(token);
          const suffix = token.slice(base.length);
          const nearMisses = diagnoseUnmatchedToken(token, ctx.generator.config, { confirmedIntent: true })?.map((suggestion) => `${suggestion}${suffix}`) ?? [];
          proposed.set(token, Array.from(new Set([...syntaxRepairCandidates(token), ...nearMisses])));
        }

        const possibleRepairs = Array.from(new Set(Array.from(proposed.values()).flat()));
        const validRepairs = possibleRepairs.length ? (await ctx.generator.generate(new Set(possibleRepairs), { preflights: false, safelist: false })).matched : new Set<string>();
        diagnostics = unmatched.flatMap(([start, end, token]) => {
          const suggestions = (proposed.get(token) ?? []).filter((suggestion) => validRepairs.has(suggestion)).slice(0, 3);
          // TeaCSS coexists with user-defined class names, so a plain word only
          // reads as a mistyped token when something proves TeaCSS intent: a
          // `prefix:value` shape, a condition chain, a group span, or a repair
          // the generator validated (the `p-4` -> `p:4` migration catch).
          if (!suggestions.length && !isTokenShaped(token) && tokenConditionBase(token) === token && !token.includes("{")) return [];
          return [
            {
              range: { start: snapshot.positionAt(start), end: snapshot.positionAt(end) },
              message: suggestions.length ? `Unmatched TeaCSS token \`${token}\`. Did you mean ${suggestions.map((suggestion) => `\`${suggestion}\``).join(", ")}?` : `Unmatched TeaCSS token \`${token}\` generates no CSS.`,
              severity: DiagnosticSeverity.Warning,
              source: "teacss",
              code: "unmatched-token",
              data: { token, suggestions },
            },
          ];
        });
      } else diagnostics = [];

      this.clearFeatureFailure("diagnostics", doc.uri);
      return diagnostics;
    } catch (error) {
      this.reportFeatureFailure("diagnostics", doc.uri, error);
      return [];
    }
  }

  /** Quick fixes for suggestions carried by TeaCSS unmatched-token diagnostics. */
  async getCodeActions(doc: TextDocument, diagnostics: Diagnostic[]): Promise<CodeAction[]> {
    const actions: CodeAction[] = [];
    for (const diagnostic of diagnostics) {
      if (diagnostic.source !== "teacss" || diagnostic.code !== "unmatched-token") continue;
      const data = diagnostic.data as { suggestions?: unknown } | undefined;
      if (!Array.isArray(data?.suggestions)) continue;
      const suggestions = data.suggestions.filter((suggestion): suggestion is string => typeof suggestion === "string");
      for (let index = 0; index < suggestions.length; index++) {
        const suggestion = suggestions[index];
        actions.push({
          title: `Replace with ${suggestion}`,
          kind: CodeActionKind.QuickFix,
          diagnostics: [diagnostic],
          isPreferred: index === 0,
          edit: { changes: { [doc.uri]: [{ range: diagnostic.range, newText: suggestion }] } },
        });
      }
    }
    return actions;
  }

  /** Resolved project facts used by editor status and troubleshooting views. */
  async getProjectStatus(doc: TextDocument): Promise<TeacssProjectStatus | null> {
    const target = await this.resolveTargetContext(doc);
    if (!target) return null;

    const { ctx, id, code } = target;
    const configSources = ctx.getConfigFileList();
    const entry = configSources.find((source) => isCssId(source)) ?? null;
    const presets = ctx.generator.config.presets.map((preset) => preset.name || "(anonymous)");
    const sources = [...(ctx.generator.config.content?.filesystem ?? [])];
    const activeFileCovered = ctx.filter(code, id) || code.includes(INCLUDE_COMMENT_IDE) || isCssId(id);
    const matchedCount = (await getMatchedPositionsFromDoc(ctx.generator, code, id, this.getSettings().strictAnnotationMatch)).length;
    const unmatchedCount = (await this.getDiagnostics(doc)).filter((diagnostic) => diagnostic.code === "unmatched-token").length;
    const issues: string[] = [];
    if (!entry) issues.push("No TeaCSS CSS entry was resolved.");
    if (!presets.length) issues.push("The active entry selects no preset.");
    if (!activeFileCovered) issues.push("The active file is outside the entry's @source coverage.");

    return {
      root: ctx.root,
      entry,
      configSources,
      presets,
      sources,
      rules: ctx.generator.config.rulesSize,
      shortcuts: ctx.generator.config.shortcuts.length,
      activeFile: id,
      activeFileCovered,
      matchedCount,
      unmatchedCount,
      issues,
    };
  }

  /** Canonical class-value edits ordered by the generator's actual CSS output. */
  async getClassNameEdits(doc: TextDocument): Promise<TextEdit[]> {
    const target = await this.resolveTargetContext(doc);
    if (!target) return [];

    const { ctx, id, code, doc: snapshot } = target;
    const extracted = (await extractorSplit.extract?.({ code, id, generator: ctx.generator } as never)) ?? [];
    const candidates = Array.from(new Set(extracted)).filter((token): token is string => typeof token === "string" && token.length > 0);
    const positions = getMatchedPositions(code, candidates, [], { excludeRanges: getIdeCommentRanges(code, id) });
    const values = new Map<number, number>();

    for (const [start, end] of positions) {
      const attribute = searchAttrContext(code, Math.max(start + 1, end - 1));
      const key = attribute?.key.toLowerCase();
      if (!attribute || !(key?.endsWith("class") || key?.endsWith("classname"))) continue;
      values.set(attribute.valueStart, attributeValueEnd(code, attribute.valueStart));
    }

    const ranges = Array.from(values, ([start, end]) => ({ end, start, tokens: code.slice(start, end).match(/\S+/g) ?? [] })).filter((value) => value.tokens.length > 1);
    const allTokens = Array.from(new Set(ranges.flatMap((value) => value.tokens)));
    if (!allTokens.length) return [];

    const generated = await ctx.generator.generate(new Set(allTokens), { extendedInfo: true, preflights: false, safelist: false });
    const css = generated.css;
    const order = new Map<string, number>();
    for (const [token, info] of generated.matched) {
      const cssPositions = info.data.map((item) => (item[1] ? css.indexOf(item[1]) : -1)).filter((index) => index >= 0);
      order.set(token, cssPositions.length ? Math.min(...cssPositions) : (info.data[0]?.[0] ?? Number.MAX_SAFE_INTEGER));
    }

    const edits: TextEdit[] = [];
    for (const value of ranges) {
      const recognized = value.tokens.filter((token) => generated.matched.has(token));
      if (recognized.length < 2) continue;
      recognized.sort((left, right) => (order.get(left) ?? Number.MAX_SAFE_INTEGER) - (order.get(right) ?? Number.MAX_SAFE_INTEGER) || (left < right ? -1 : left > right ? 1 : 0));
      let next = 0;
      const normalized = value.tokens.map((token) => (generated.matched.has(token) ? recognized[next++] : token)).join(" ");
      if (normalized === code.slice(value.start, value.end)) continue;
      edits.push({ range: { start: snapshot.positionAt(value.start), end: snapshot.positionAt(value.end) }, newText: normalized });
    }
    return edits;
  }

  /** Hover documentation (rendered CSS) for the token under `position`. */
  async getHover(doc: TextDocument, position: Position): Promise<Hover | null> {
    const feature = "hover";

    try {
      if (isCssId(uriToFsPath(doc.uri))) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const settings = this.getSettings();
      const target = await this.resolveTargetContext(doc);
      if (!target) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const { ctx, id, code, doc: snapshot } = target;
      const offset = snapshot.offsetAt(position);
      const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);

      const matched = positions.find(([start, end]) => offset >= start && offset < end);
      if (!matched) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const remToPxRatio = settings.remToPxPreview ? settings.remToPxRatio : -1;
      const md = await getPrettiedMarkdown(ctx.generator, matched[2], remToPxRatio);
      const hover: Hover = {
        contents: { kind: "markdown", value: md },
        range: { start: snapshot.positionAt(matched[0]), end: snapshot.positionAt(matched[1]) },
      };

      this.clearFeatureFailure(feature, doc.uri);
      return hover;
    } catch (error) {
      this.reportFeatureFailure(feature, doc.uri, error);
      return null;
    }
  }

  /** Document colors for every color-valued token (used for swatches). */
  async getDocumentColors(doc: TextDocument): Promise<ColorInformation[]> {
    const feature = "document colors";

    try {
      const settings = this.getSettings();
      if (!settings.colorPreview) {
        this.clearFeatureFailure(feature, doc.uri);
        return [];
      }

      const target = await this.resolveTargetContext(doc);
      if (!target) {
        this.clearFeatureFailure(feature, doc.uri);
        return [];
      }

      const { ctx, id, code, doc: snapshot } = target;
      const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);

      const colors: ColorInformation[] = [];
      let hadFailure = false;
      for (const [start, end, className] of positions) {
        try {
          const { color } = await getUtilityColor(ctx.generator, className);
          if (color) colors.push({ range: { start: snapshot.positionAt(start), end: snapshot.positionAt(end) }, color: { ...color } });
        } catch (error) {
          hadFailure = true;
          this.reportFeatureFailure(feature, doc.uri, error);
        }
      }

      if (!hadFailure) this.clearFeatureFailure(feature, doc.uri);
      return colors;
    } catch (error) {
      this.reportFeatureFailure(feature, doc.uri, error);
      return [];
    }
  }

  /**
   * Presentation strings for a picked color (color picker commit). The
   * document-color range covers the whole matched token, so a bare CSS color
   * label would replace the utility itself; with the token text available,
   * the edit keeps the prefix and condition chain and swaps only the value
   * (`bg-color:red-500@hover` -> `bg-color:[#4080bf]@hover`).
   */
  getColorPresentations(color: Color, range?: Range, tokenText?: string): ColorPresentation[] {
    const r = Math.round(color.red * 255);
    const g = Math.round(color.green * 255);
    const b = Math.round(color.blue * 255);
    const alpha = Math.min(1, Math.max(0, color.alpha));
    const hex = (component: number) => component.toString(16).padStart(2, "0");
    const cssColor = alpha < 1 ? `#${hex(r)}${hex(g)}${hex(b)}${hex(Math.round(alpha * 255))}` : `#${hex(r)}${hex(g)}${hex(b)}`;

    if (range && tokenText) {
      const conditionStart = findTokenConditionStart(tokenText);
      const base = tokenText.slice(0, conditionStart);
      const suffix = tokenText.slice(conditionStart);
      const separator = base.indexOf(":");
      if (separator > 0) {
        const important = base.endsWith("!") ? "!" : "";
        const value = base.slice(separator + 1, base.length - important.length);
        if (isWholeValueColor(value)) {
          const newText = `${base.slice(0, separator)}:[${cssColor}]${important}${suffix}`;
          return [{ label: newText, textEdit: { range, newText } }];
        }
      }
    }
    // Without token context, never offer a bare-CSS replacement over the
    // token range: an unchanged-label presentation keeps the picker harmless.
    return tokenText && range ? [{ label: tokenText, textEdit: { range, newText: tokenText } }] : [{ label: cssColor }];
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
    const settings = this.getSettings();
    const id = uriToFsPath(doc.uri);
    const code = doc.getText();
    const ctx = await this.contextManager.resolveClosestContext(code, id);
    if (!ctx?.filter(code, id)) return null;

    // Pin offsets/positions to the captured text: the live document may have
    // changed during the awaits above.
    const snapshot = doc.getText() === code ? doc : TextDocument.create(doc.uri, doc.languageId, doc.version, code);
    const positions = await getMatchedPositionsFromDoc(ctx.generator, code, id, settings.strictAnnotationMatch);
    const offset = snapshot.offsetAt(position);
    const matched = positions.find((i) => i[0] <= offset && offset < i[1]);

    if (!matched?.[2]) return null;

    const name = matched[2];

    const names = new Set(ctx.generator.getCachedEquivalentTokens(name));
    const entry = ctx.getConfigFileList().find((source) => isCssId(source));
    const configuredPatterns = ctx.generator.config.content?.filesystem;
    const patterns = configuredPatterns ?? defaultFilesystemGlobs;
    const includes = patterns.filter((pattern) => !pattern.startsWith("!"));
    const excludes = patterns.filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1));
    const sourceRoot = entry ? dirname(entry) : ctx.root;
    const excluded = configuredPatterns === undefined ? [...DEFAULT_SOURCE_IGNORE, ...excludes] : excludes;
    const sourceFilter = createFilter(undefined, excluded, { resolve: sourceRoot });
    const defaultIgnoredDirectories = configuredPatterns === undefined ? new Set(["node_modules", "dist", "build", "storybook-static"]) : undefined;
    const files: string[] = [];
    if (includes.length) {
      for await (const file of glob(includes, { cwd: sourceRoot, exclude: (file) => defaultIgnoredDirectories?.has(file) ?? false })) {
        const absolute = resolve(sourceRoot, file);
        if (sourceFilter(absolute)) files.push(absolute);
      }
    }
    if (!files.includes(id)) files.unshift(id);

    const locations = await mapLimit(Array.from(new Set(files)), 16, async (file) => {
      let fileCode: string;
      try {
        fileCode = file === id ? code : await readFile(file, "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw error;
      }
      const fileDoc = file === id ? snapshot : TextDocument.create(pathToFileURL(file).href, "", 0, fileCode);
      const filePositions = await getMatchedPositionsFromDoc(ctx.generator, fileCode, file, settings.strictAnnotationMatch);
      return filePositions.filter((item) => names.has(item[2])).map((item) => ({ uri: fileDoc.uri, range: { start: fileDoc.positionAt(item[0]), end: fileDoc.positionAt(item[1]) } }));
    });

    return locations.flat();
  }

  /** Completion list for the cursor `position`. */
  async getCompletions(doc: TextDocument, position: Position): Promise<CompletionList | null> {
    const feature = "completions";

    try {
      const settings = this.getSettings();
      const id = uriToFsPath(doc.uri);
      if (!this.contextManager.isTarget(id)) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const code = doc.getText();
      if (!code) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const ctx = await this.contextManager.resolveClosestContext(code, id);
      if (!ctx) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      // Pin offsets/positions to the captured text: the live document may
      // have changed during the awaits above.
      const snapshot = doc.getText() === code ? doc : TextDocument.create(doc.uri, doc.languageId, doc.version, code);
      const offset = snapshot.offsetAt(position);
      const roleAttribute = searchAttrKey(code, offset)?.match(/^data-css-(primary|neutral|success|warning|failure|general)$/)?.[1];
      if (roleAttribute && isContextAttributeValue(code, offset)) {
        const candidates = (ctx.generator.config as unknown as Record<symbol, RolePalettes>)[roleCandidatesKey];
        const palettes = candidates?.[roleAttribute as keyof RolePalettes] ?? [];
        return palettes.length ? { isIncomplete: false, items: [...new Set(palettes)].sort().map((label) => ({ label, kind: CompletionItemKind.Value, detail: "Global palette selection on html" })) } : null;
      }
      if (isCssId(id)) {
        const header = code.slice(0, offset).match(/@(primary|neutral|success|warning|failure|general)\s+["'][^"';]*$/);
        if (header) {
          const labels = (ctx.generator.config as unknown as Record<symbol, readonly string[]>)[physicalPalettesKey] ?? [];
          return { isIncomplete: false, items: [...labels].sort().map((label) => ({ label, kind: CompletionItemKind.Value })) };
        }
      }
      if (isContextAttributeValue(code, offset)) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }
      if (settings.autocompleteStrict && !shouldProvideAutocomplete(code, id, offset)) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const result = await this.getSuggestionResult({ ctx, code, id, offset, matchType: settings.autocompleteMatchType });
      if (!result?.suggestions.length) {
        this.clearFeatureFailure(feature, doc.uri);
        return null;
      }

      const suggestions = result.suggestions.slice(0, settings.autocompleteMaxItems);
      const colorStrings = settings.colorPreview
        ? await mapLimit(suggestions, 32, async ([value]) => {
            try {
              return (await getUtilityColor(ctx.generator, value)).colorString;
            } catch {
              return undefined;
            }
          })
        : [];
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
            range: { start: snapshot.positionAt(resolved.start), end: snapshot.positionAt(resolved.end) },
            newText: resolved.replacement,
          },
        };

        if (colorString) item.documentation = colorString;
        items.push(item);
      }

      this.clearFeatureFailure(feature, doc.uri);
      return { isIncomplete: true, items };
    } catch (error) {
      this.reportFeatureFailure(feature, doc.uri, error);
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

/** First top-level `@` (outside `[]`/`()`/quotes) — the condition chain start. */
function findTokenConditionStart(token: string): number {
  let depth = 0;
  let quote: string | undefined;
  for (let index = 0; index < token.length; index++) {
    const character = token[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === "\\") index++;
    else if (character === "[" || character === "(") depth++;
    else if (character === "]" || character === ")") depth--;
    else if (character === "@" && depth === 0) return index;
  }
  return token.length;
}
