import { createRequire } from "node:module";
import { consola } from "consola";
import { version } from "../package.json";
import { ownArrayValues } from "./array-internal";
import { addBoundedSetValue, BoundedMap, BoundedSet, MAX_RUNTIME_CACHE_ENTRIES, setBoundedMapValue } from "./bounded-cache";
import { isConditionVariantHandler, mergeConditionVariantHandlers, registerVariantContextConfig } from "./condition-variant-metadata";
import { resolveConfig } from "./config";
import { validateResolvedConfig } from "./config-validation";
import { LAYER_PREFLIGHTS, LAYER_UTILITIES } from "./constants";
import { buildDynamicIndex, type DynamicRuleIndex } from "./dynamic-index";
import { extensionValue } from "./extension-internal";
import { extractorSplit } from "./extractors";
import { expandClassGroups } from "./group";
import { splitClassTokens } from "./literal";
import { appendOwnArrayValue as appendOwn } from "./literal-internal";
import { defineOwnValue } from "./property-internal";
import { intrinsicRegExpFlags, intrinsicRegExpSource, matchRegex, nativeRegExpExec } from "./regexp";
import { refreshRuleIndex } from "./rule-index";
import { observeRuleCollections } from "./rule-observation";
import { parseClassToken } from "./token";
import type {
  BlocklistMeta,
  BlocklistValue,
  ControlSymbols,
  ControlSymbolsEntry,
  CSSEntries,
  CSSEntriesInput,
  CSSObjectInput,
  CSSValueInput,
  DynamicExpansionMatcher,
  EngineMode,
  ExpansionInlineValue,
  ExpansionValue,
  ExtendedTokenInfo,
  ExtractorContext,
  GenerateDiagnostics,
  GenerateOptions,
  GenerateResult,
  ParsedUtil,
  PreflightContext,
  PreparedRule,
  RawUtil,
  ResolvedConfig,
  Rule,
  RuleContext,
  RuleMeta,
  SafeListContext,
  Shortcut,
  StringifiedUtil,
  UnmatchedTokenDiagnostic,
  UserConfig,
  UserConfigDefaults,
  UtilObject,
  Variant,
  VariantContext,
  VariantHandler,
  VariantHandlerContext,
  VariantMatchedResult,
} from "./types";
import { BetterMap, CountableSet, clone, e, entriesToCss, expandVariantGroup, isCountableSet, isRawUtil, isStaticRule, isString, noop, normalizeCSSEntries, normalizeCSSValues, notNull, toArray, uniq, VirtualKey, warnOnce } from "./utils";
import { createNanoEvents } from "./utils/events";
import { decodeIdentifier } from "./utils/selector-target";
import { diagnoseUnmatchedToken, isTokenShaped } from "./utils/unmatched-diagnostics";

export const symbols: ControlSymbols = Object.freeze({
  shortcutsNoMerge: Symbol.for("@teacss/core/shortcut-no-merge") as unknown as ControlSymbols["shortcutsNoMerge"],
  noMerge: Symbol.for("@teacss/core/no-merge") as unknown as ControlSymbols["noMerge"],
  noScope: Symbol.for("@teacss/core/no-scope") as unknown as ControlSymbols["noScope"],
  variants: Symbol.for("@teacss/core/variants") as unknown as ControlSymbols["variants"],
  parent: Symbol.for("@teacss/core/parent") as unknown as ControlSymbols["parent"],
  selector: Symbol.for("@teacss/core/selector") as unknown as ControlSymbols["selector"],
  layer: Symbol.for("@teacss/core/layer") as unknown as ControlSymbols["layer"],
  sort: Symbol.for("@teacss/core/sort") as unknown as ControlSymbols["sort"],
  body: Symbol.for("@teacss/core/body") as unknown as ControlSymbols["body"],
});

type ExpansionEntry<Theme extends object = object> = Shortcut<Theme>;
type ExpansionResult = [(string | ExpansionInlineValue)[], RuleMeta | undefined];
type ExpansionPrefixes = readonly (string | undefined)[];
type InternalExpansionResult = [...ExpansionResult, matchedPrefixes: ExpansionPrefixes];
interface ExpansionAuthority<Theme extends object> {
  config: ResolvedConfig<Theme>;
  /** Captured only when a shortcut selects a body, avoiding work for ordinary tokens. */
  shortcuts?: IndexedRuleSnapshot<Theme>[];
}

interface StaticExpansionHit<Theme extends object> {
  entry: ExpansionEntry<Theme>;
  /** Position of the candidate this hit stands for within its entry's candidate list. */
  candidateRank: number;
  /** The matched prefix this hit reports: its own fixed prefix, or the caller's inherited one. */
  kind: "fixed" | "inherited";
  order: number;
  prefix: string | undefined;
  /** For a prefixed entry's whole-input candidate: valid only when the inherited prefix is one of these. */
  requiresPrefixes?: readonly string[];
}

interface DynamicExpansionIndexEntry<Theme extends object> {
  entry: ExpansionEntry<Theme>;
  order: number;
}

interface ExpansionIndex<Theme extends object> {
  dynamics: DynamicExpansionIndexEntry<Theme>[];
  entries: readonly ExpansionEntry<Theme>[];
  /** The entry list as indexed, slot by slot; any drift rebuilds the index. */
  slots: readonly (ExpansionEntry<Theme> | undefined)[];
  statics: Map<string, StaticExpansionHit<Theme>[]>;
}

function sameExpansionSlots<Theme extends object>(slots: readonly (ExpansionEntry<Theme> | undefined)[], entries: readonly ExpansionEntry<Theme>[]): boolean {
  if (slots.length !== entries.length) return false;
  for (let index = 0; index < slots.length; index++) {
    if (slots[index] !== entries[index]) return false;
  }
  return true;
}

export interface PreparedGeneratorConfig<Theme extends object = object> {
  readonly config: ResolvedConfig<Theme>;
  readonly defaults: UserConfigDefaults<Theme>;
  /** Isolated generator for validating work against `config` before commit. */
  readonly generator: TeacssGenerator<Theme>;
  readonly userConfig: UserConfig<Theme>;
  readonly version: number;
}

/** A width reduced to the scale it can be compared on. @see {@link comparableWidth} */
export interface ComparableWidth {
  /** `"px"` for every unit with a fixed pixel ratio, else the unit as authored. */
  unit: string;
  /** The width on that scale. Negative reverses the direction within it. */
  value: number;
}

/**
 * Units that convert to a pixel count nothing at render time can change, so widths
 * written in any of them compare against each other. The absolute ratios are the ones
 * CSS Values 4 fixes; `rem` and `em` join them because a media query resolves a
 * relative unit against the *initial* `font-size` — never a declaration on the page —
 * which makes them one unit here and 16 the only ratio available.
 */
const PX_PER_UNIT: Record<string, number> = {
  px: 1,
  rem: 16,
  em: 16,
  in: 96,
  pt: 96 / 72,
  pc: 16,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
};

/**
 * Units whose pixel value depends on the viewport, the font, or a query container.
 * Each orders against its own kind and against nothing else.
 */
const RELATIVE_UNIT_PATTERN = "[sld]?v(?:[whib]|min|max)|cq(?:[whib]|min|max)|r?(?:ch|ex|cap|ic|lh)|%";

/**
 * The unit set is closed on purpose. An open one reads any trailing letters as a unit,
 * which turns a typo into a width query, lets a prototype key such as `constructor`
 * answer the ratio lookup with a function, and stops the media-query scan below from
 * walking past a bound it cannot read to one it can.
 */
// Use CSS whitespace and an absolute end check: `$` also matches before a
// trailing JavaScript line separator, which is not CSS whitespace.
const WIDTH_RE = new RegExp(`^[ \\t\\n\\r\\f]*([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?)(${Object.keys(PX_PER_UNIT).join("|")}|${RELATIVE_UNIT_PATTERN})?[ \\t\\n\\r\\f]*(?![\\s\\S])`, "i");

/**
 * A CSS width reduced to a comparable scale, or `null` when it cannot be represented
 * as a finite number — including conversion overflow, `calc()`, `var()`, unknown
 * units, and malformed values such as `..`. A
 * non-length must never yield a number: `NaN` compares equal to everything, which marks
 * two unequal parents equal and skips the tiebreak {@link compareParentAtRules} relies
 * on.
 *
 * Widths only compare within one scale. Everything with a fixed pixel ratio shares the
 * `px` scale; a viewport- or font-relative unit gets its own, because nothing here
 * knows the viewport or the font it would resolve against. Exported so a consumer that
 * has to order the same widths — the `@screen` range resolver reads them straight from
 * `theme.breakpoint` — asks generation rather than keeping a copy that drifts.
 */
export function comparableWidth(size: string): ComparableWidth | null {
  const length = WIDTH_RE.exec(size);
  if (!length) return null;
  let value = Number.parseFloat(length[1]);
  let unit = (length[2] ?? "px").toLowerCase();
  if (Object.hasOwn(PX_PER_UNIT, unit)) {
    value *= PX_PER_UNIT[unit];
    unit = "px";
  }
  if (!Number.isFinite(value)) return null;
  // Round before anyone compares. The metric ratios do not divide evenly in binary,
  // so `1cm` and `10mm` — one width written two ways — otherwise land a single ULP
  // apart and order as though one were wider than the other.
  const rounded = unit === "px" ? Math.round(value * 1e6) / 1e6 : value;
  return { unit, value: Number.isFinite(rounded) ? rounded : value };
}

/**
 * Sort key for a width media query, so at-rule blocks cascade mobile-first regardless
 * of unit or digit count: `min-width` ascending (larger overrides), `max-width`
 * descending (smaller, more specific, last). Returns `null` for anything that is not a
 * width media query, so those parents keep their existing (lexicographic) ordering.
 */
function mediaWidthSortKey(parent: string): ComparableWidth | null {
  // Only the block's own prelude decides where it sits. A chain carries its
  // descendants' at-rules too, and a nested `@container (min-width: …)` must not
  // place the `@media` wrapping it — the container's width is not the viewport's.
  // Reuse the structural chain splitter: a delimiter in a comment or string
  // is not a nested parent. Mask non-query text before looking for widths or
  // `not`; neither commented bounds nor quoted feature values affect ordering.
  let negated = false;
  let head = splitParentChain(parent)[0];
  // Ordinary width queries have no identity or opaque text to scan.
  if (/["'\\/]|not/i.test(head)) {
    head = head.replace(/"(?:\\[\s\S]|[^"\\])*(?:"|$)|'(?:\\[\s\S]|[^'\\])*(?:'|$)|\/\*[\s\S]*?(?:\*\/|$)|((?:[-\w\u0080-\uffff]|\\(?:[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?|[^\n\r\f]))+)|\\[\s\S]/gi, (_match, identifier: string | undefined) => {
      if (!identifier) return " ";
      if (decodeIdentifier(identifier).toLowerCase() === "not") negated = true;
      // Keep escape data opaque to width parsing: an escaped '(' is not a block,
      // and an escaped leading digit is an identifier, not a numeric dimension.
      return identifier.includes("\\") ? "_" : identifier;
    });
  }
  // `@container (min-width: …)` is not a media query, and `@media not (…)` matches
  // the complement of its width, so ordering either one by that number places it
  // wrong — and mixing them into the numeric group is what let the comparison cycle.
  if (!/^@media(?=[ \t\n\r\f(])/i.test(head) || negated) return null;
  // A prelude can carry several bounds, only some of them readable. Take the first
  // width that resolves rather than letting an unreadable one hide the rest.
  let maximum: ComparableWidth | null = null;
  for (const match of head.matchAll(/\([ \t\n\r\f]*(min|max)-width[ \t\n\r\f]*:([^)]*)\)/gi)) {
    const width = comparableWidth(match[2]);
    if (!width) continue;
    if (/min/i.test(match[1])) return width;
    // Minimums take precedence even when a maximum appears first.
    maximum ??= { unit: width.unit, value: -width.value };
  }
  return maximum;
}

function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function comparePresentCodeUnits(left: string | undefined, right: string | undefined): number {
  return compareCodeUnits(left ?? "", right ?? "");
}

function appendOwnValues<T>(target: T[], values: Iterable<T>): void {
  for (const value of values) appendOwn(target, value);
}

function prependOwn<T>(target: T[], value: T): void {
  for (let index = target.length; index > 0; index--) {
    if (Object.hasOwn(target, index - 1)) {
      Object.defineProperty(target, index, { configurable: true, enumerable: true, value: target[index - 1], writable: true });
    } else {
      delete target[index];
    }
  }
  defineOwnValue(target, 0, value);
}

function copyCountableSet<T>(input: CountableSet<T>): CountableSet<T> {
  const copied = new CountableSet<T>();
  for (const key of input) copied.setCount(key, input.getCount(key));
  return copied;
}

function copyExtractedSet<T>(input: Set<T> | CountableSet<T>): Set<T> | CountableSet<T> {
  return isCountableSet<T>(input) ? copyCountableSet(input) : new Set(input);
}

function applyExtractedSetDelta<T>(target: Set<T> | CountableSet<T>, baseline: Set<T> | CountableSet<T>, source: Set<T> | CountableSet<T>): void {
  if (isCountableSet<T>(target) && isCountableSet<T>(baseline) && isCountableSet<T>(source)) {
    for (const key of new Set([...baseline, ...source])) {
      const sourceCount = source.getCount(key);
      const baselineCount = baseline.getCount(key);
      // Subtracting unchanged infinities or NaN does not produce a zero delta.
      if (Object.is(sourceCount, baselineCount) && source.has(key) === baseline.has(key)) continue;
      const nextCount = target.getCount(key) + (sourceCount - baselineCount);
      if (nextCount > 0 || (nextCount === 0 && sourceCount === 0 && source.has(key))) target.setCount(key, nextCount);
      else target.delete(key);
    }
    return;
  }
  for (const key of baseline) {
    if (!source.has(key)) target.delete(key);
  }
  for (const key of source) {
    if (!baseline.has(key)) target.add(key);
  }
}

function* positiveTokenPayloads<Theme extends object>(tokens: readonly string[], payloads: readonly (StringifiedUtil<Theme>[] | null | undefined)[]): IterableIterator<readonly [string, StringifiedUtil<Theme>[]]> {
  for (let index = 0; index < tokens.length; index++) {
    const payload = payloads[index];
    if (payload != null) yield [tokens[index], payload];
  }
}

function validateTokenConcurrency(concurrency: number | undefined) {
  if (concurrency !== undefined && (!Number.isSafeInteger(concurrency) || concurrency < 1)) {
    throw new RangeError("tokenConcurrency must be a positive integer");
  }
}

function ownValue<T>(source: object, key: PropertyKey): T | undefined {
  return Object.hasOwn(source, key) ? (Reflect.get(source, key) as T) : undefined;
}

function classExtensionValue<T>(source: object, key: PropertyKey): T | undefined {
  if (Object.hasOwn(source, key)) return Reflect.get(source, key) as T;
  let owner = Object.getPrototypeOf(source);
  if (owner === null || owner === Object.prototype) return;
  const constructor = Object.getOwnPropertyDescriptor(owner, "constructor")?.value;
  if (typeof constructor !== "function" || constructor === Object) return;
  while (owner !== null && owner !== Object.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(source, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

function ruleMetaValue<Key extends keyof RuleMeta>(meta: RuleMeta | undefined, key: Key): RuleMeta[Key] | undefined {
  return meta ? extensionValue<RuleMeta[Key]>(meta, key) : undefined;
}

function ownGenerateOption<Key extends keyof GenerateOptions<boolean>>(options: GenerateOptions<boolean>, key: Key): GenerateOptions<boolean>[Key] | undefined {
  return ownValue<GenerateOptions<boolean>[Key]>(options, key);
}

interface VariantHandlerSnapshot {
  body: VariantHandler["body"];
  handle: VariantHandler["handle"];
  layer: VariantHandler["layer"];
  order: VariantHandler["order"];
  parent: string | undefined;
  parentOrder: number | undefined;
  selector: VariantHandler["selector"];
  sort: VariantHandler["sort"];
  source: VariantHandler;
}

function snapshotVariantHandler(source: VariantHandler): VariantHandlerSnapshot {
  const parent = extensionValue<VariantHandler["parent"]>(source, "parent");
  return {
    body: extensionValue(source, "body"),
    handle: extensionValue(source, "handle"),
    layer: extensionValue(source, "layer"),
    order: extensionValue(source, "order"),
    parent: Array.isArray(parent) ? ownValue<string>(parent, 0) : parent,
    parentOrder: Array.isArray(parent) ? ownValue<number>(parent, 1) : undefined,
    selector: extensionValue(source, "selector"),
    sort: extensionValue(source, "sort"),
    source,
  };
}

/** Capture then once, keeping synchronous values off the promise assimilation path. */
function snapshotThenable<T>(value: T): PromiseLike<Awaited<T>> | undefined {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) return;
  const then: unknown = Reflect.get(value, "then");
  if (typeof then !== "function") return;
  return {
    then(onFulfilled, onRejected) {
      return Reflect.apply(then, value, [onFulfilled, onRejected]);
    },
  };
}

async function mapWithConcurrency<Input, Output>(values: readonly Input[], concurrency: number | undefined, transform: (value: Input) => Promise<Output>): Promise<Output[]> {
  if (concurrency === undefined || concurrency >= values.length) return await Promise.all(values.map(transform));

  const results = new Array<Output>(values.length);
  let nextIndex = 0;
  let stopped = false;
  const workers = Array.from({ length: Math.min(concurrency, values.length) }, async () => {
    while (!stopped && nextIndex < values.length) {
      const index = nextIndex++;
      try {
        const value = await transform(values[index]);
        defineOwnValue(results, index, value);
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  });
  await Promise.all(workers);
  return results;
}

function normalizedSelector(selector: string | undefined, raw: string) {
  if (selector === undefined) return;
  const subject = toEscapedSelector(raw);
  const attributeSubject = subject.startsWith("[");
  let brackets = 0;
  let quote: string | undefined;
  let cursor = 0;
  let normalized = "";

  // Compare whole selector atoms, never class prefixes, escaped dots, or
  // class-shaped text inside strings/comments/attribute values.
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && selector[index + 1] === "*") {
      const end = selector.indexOf("*/", index + 2);
      if (end === -1) break;
      index = end + 1;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (brackets === 0 && char === subject[0] && selector.startsWith(subject, index)) {
      const next = selector[index + subject.length];
      const continued = next !== undefined && (/[\w-]/.test(next) || next === "\\" || next.charCodeAt(0) >= 0x80);
      if (attributeSubject || !continued) {
        normalized += `${selector.slice(cursor, index)}&`;
        cursor = index + subject.length;
        index = cursor - 1;
        continue;
      }
    }
    if (char === "[") brackets++;
    else if (char === "]" && brackets > 0) brackets--;
  }
  return normalized + selector.slice(cursor);
}

function sameStringifiedUtils<Theme extends object>(left: readonly StringifiedUtil<Theme>[], leftRaw: string, right: readonly StringifiedUtil<Theme>[], rightRaw: string) {
  const leftItems = toArray(left as StringifiedUtil<Theme>[]).filter(isStringifiedUtilTuple);
  const rightItems = toArray(right as StringifiedUtil<Theme>[]).filter(isStringifiedUtilTuple);
  if (leftItems.length !== rightItems.length) return false;
  for (let index = 0; index < leftItems.length; index++) {
    const item = leftItems[index];
    const other = rightItems[index];
    if (
      item[2] !== other[2] ||
      normalizedSelector(item[1], leftRaw) !== normalizedSelector(other[1], rightRaw) ||
      item[3] !== other[3] ||
      ruleMetaValue(item[4], "layer") !== ruleMetaValue(other[4], "layer") ||
      ruleMetaValue(item[4], "sort") !== ruleMetaValue(other[4], "sort") ||
      !!ruleMetaValue(item[4], "noScope") !== !!ruleMetaValue(other[4], "noScope") ||
      !!(item[6] ?? ruleMetaValue(item[4], "noMerge")) !== !!(other[6] ?? ruleMetaValue(other[4], "noMerge"))
    )
      return false;
  }
  return true;
}

function isStringifiedUtilTuple<Theme extends object>(value: unknown): value is StringifiedUtil<Theme> {
  return Array.isArray(value) && Object.hasOwn(value, 0) && Object.hasOwn(value, 1) && Object.hasOwn(value, 2) && Object.hasOwn(value, 3) && Object.hasOwn(value, 4) && Object.hasOwn(value, 5) && Object.hasOwn(value, 6);
}

function isShortcutNoMergeEntry(entry: CSSEntriesInput[number]): boolean {
  return Object.hasOwn(entry, 0) && (entry as unknown as ControlSymbolsEntry)[0] === symbols.shortcutsNoMerge;
}

function lastShortcutNoMergeValue(entries: CSSEntriesInput): unknown {
  for (let index = entries.length - 1; index >= 0; index--) {
    if (!Object.hasOwn(entries, index)) continue;
    const entry = entries[index];
    if (isShortcutNoMergeEntry(entry)) return Object.hasOwn(entry, 1) ? (entry as unknown as ControlSymbolsEntry)[1] : undefined;
  }
}

function mergeShortcutVariantHandlers(innerHandlers: VariantHandler[], outerHandlers: VariantHandler[]): VariantHandler[] {
  const combined = [...innerHandlers, ...outerHandlers];
  const conditionHandlers: VariantHandler[] = [];
  for (let index = outerHandlers.length - 1; index >= 0; index--) {
    if (isConditionVariantHandler(outerHandlers[index])) appendOwn(conditionHandlers, outerHandlers[index]);
  }
  // Recursive expansions accumulate handlers from the leaf outward. Fold the
  // structured condition roles in the opposite, semantic outer-to-inner order.
  for (let index = innerHandlers.length - 1; index >= 0; index--) {
    if (isConditionVariantHandler(innerHandlers[index])) appendOwn(conditionHandlers, innerHandlers[index]);
  }
  if (conditionHandlers.length < 2) return combined;

  let mergedCondition = conditionHandlers[0];
  for (let index = 1; index < conditionHandlers.length; index++) {
    mergedCondition = mergeConditionVariantHandlers(mergedCondition, conditionHandlers[index]) ?? mergedCondition;
  }

  const result: VariantHandler[] = [];
  let insertedCondition = false;
  for (const handler of combined) {
    if (!isConditionVariantHandler(handler)) {
      appendOwn(result, handler);
    } else if (!insertedCondition) {
      appendOwn(result, mergedCondition);
      insertedCondition = true;
    }
  }
  return result;
}

/**
 * Expand group syntax (`{a;b}@cond`) in explicit token-list inputs so
 * `generate()` validates the same forms the source scanner builds — a string
 * that works in a build must not report "no match" through the API. These are
 * complete class tokens rather than host source, so the class-list expander is
 * the one that reads them: it keeps an attached `[…]` literal whole and has no
 * host block to mistake a group for.
 */
function expandInputGroups<T extends Set<string> | CountableSet<string>>(tokens: T): T {
  let expanded: string[] | undefined;
  for (const token of tokens) {
    if (!token.includes("{")) continue;
    expanded ??= [];
    appendOwn(expanded, token);
  }
  if (!expanded) return tokens;
  for (const token of expanded) {
    const parts = splitClassTokens(expandClassGroups(token));
    if (parts.length === 1 && parts[0] === token) continue;
    const count = isCountableSet(tokens) ? tokens.getCount(token) : 1;
    tokens.delete(token);
    for (const part of parts) {
      if (isCountableSet(tokens)) tokens.setCount(part, tokens.getCount(part) + count);
      else tokens.add(part);
    }
  }
  return tokens;
}

// A selector list is discarded in full when any selector fails to parse, and
// browsers reject other vendors' pseudos — merging a vendor-prefixed selector
// with a plain one silently drops the plain rule. Such selectors never merge.
// Scan escapes, strings, and comments as whole tokens. Only the first two
// decoded characters after a real colon matter: a hyphen and an ASCII letter.
// Comments may precede the identifier, but cannot join its characters.
function hasFragileVendorPseudo(selector: string): boolean {
  let state = 0; // 1: colon, 2: leading hyphen
  for (const [token, hex] of selector.matchAll(/\\(?:([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?|.)|(["'])(?:\\.|(?!\2)[^\\])*\2|\/\*.*?(?:\*\/|$)|[^:\\/"'-]+|./gis)) {
    if (token.startsWith("/*") && state !== 2) continue;
    const code = hex ? Number.parseInt(hex, 16) : token.charCodeAt(token[0] === "\\" ? 1 : 0);
    if (state === 2 && (code | 32) >= 97 && (code | 32) <= 122) return true;
    state = token === ":" ? 1 : state === 1 && code === 45 ? 2 : 0;
  }
  return false;
}

function mergeIdenticalRuleBodies(ascendingRules: PreparedRule[]): void {
  const targetsWithSelectors = new Map<string, PreparedRule>();
  const targetsWithoutSelectors = new Map<string, PreparedRule>();
  let writeIndex = 0;
  let previousBody: string | undefined;

  for (const current of ascendingRules) {
    const [selectorSortPair, body, noMerge] = current;
    if (previousBody !== undefined && body !== previousBody) {
      targetsWithSelectors.clear();
      targetsWithoutSelectors.clear();
    }
    previousBody = body;

    if (noMerge) {
      ascendingRules[writeIndex++] = current;
      continue;
    }

    const hasSelectors = selectorSortPair.length > 0;
    const targets = hasSelectors ? targetsWithSelectors : targetsWithoutSelectors;
    const target = targets.get(body);
    if (!target) {
      targets.set(body, current);
      ascendingRules[writeIndex++] = current;
      continue;
    }

    if (hasSelectors) appendOwnValues(target[0], selectorSortPair);
  }
  ascendingRules.length = writeIndex;
}

/**
 * Order two parent (at-rule) selectors for the emitted sheet: an explicit
 * `parentOrders` delta wins; otherwise width media queries cascade numerically
 * (`min-width` ascending, `max-width` descending, via {@link mediaWidthSortKey}),
 * each against the widths sharing its scale, and everything else falls back to
 * lexicographic order.
 *
 * Exported so tooling that re-serializes parsed utilities outside `generate()` —
 * the language service derives completion colors that way — orders parent blocks
 * exactly as generation does, instead of keeping a copy that drifts.
 */
export function compareParentAtRules(parentOrders: ReadonlyMap<string, number>, a: string, b: string): number {
  const explicit = (parentOrders.get(a) ?? 0) - (parentOrders.get(b) ?? 0);
  if (explicit) return explicit;
  const ka = mediaWidthSortKey(a);
  const kb = mediaWidthSortKey(b);
  // Comparing a width query against a non-width parent lexically made this
  // relation intransitive: A could precede B numerically while B preceded C and
  // C preceded A lexically. `Array#sort` is then free to return different orders
  // for different insertion orders, and since blocks are collected in token
  // order, the emitted cascade depended on where class names sat in the scanned
  // source. Keeping the two groups apart is what makes this a strict weak
  // ordering — and width queries come last, so the mobile-first cascade they
  // exist to express has the final word.
  if ((ka == null) !== (kb == null)) return ka == null ? -1 : 1;
  if (ka != null && kb != null) {
    // Two widths compare only on a shared scale. Ordering the scales by name
    // rather than interleaving them keeps this a strict weak ordering: `50vw`
    // and `640px` have no static answer, so any relation that claimed one
    // would be the same intransitivity described above, wearing a unit.
    if (ka.unit !== kb.unit) return compareCodeUnits(ka.unit, kb.unit);
    if (ka.value !== kb.value) return ka.value - kb.value;
  }
  return compareCodeUnits(a, b);
}

function wrapWithParents(parent: string, css: string, nl = ""): string {
  const parents = splitParentChain(parent);
  return `${parents.join("{")}{${nl}${css}${nl}${"}".repeat(parents.length)}`;
}

function splitParentChain(parent: string): string[] {
  const parents: string[] = [];
  let brackets = 0;
  let comment = false;
  let parentheses = 0;
  let quote: string | undefined;
  let start = 0;
  for (let index = 0; index < parent.length; index++) {
    const char = parent[index];
    if (comment) {
      if (char === "*" && parent[index + 1] === "/") {
        comment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "\\") {
      // Escaped punctuation is identifier data, not a quote, block, or comment.
      // Hex digits carry no structural meaning; leave the appended chain
      // separator visible even when the preceding name ends in a hex escape.
      index++;
    } else if (char === "/" && parent[index + 1] === "*") {
      comment = true;
      index++;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(") {
      parentheses++;
    } else if (char === ")") {
      if (parentheses > 0) parentheses--;
    } else if (char === "[") {
      brackets++;
    } else if (char === "]") {
      if (brackets > 0) brackets--;
    } else if (brackets === 0 && parentheses === 0 && parent.startsWith(" $$ ", index)) {
      appendOwn(parents, parent.slice(start, index));
      index += 3;
      start = index + 1;
    }
  }
  appendOwn(parents, parent.slice(start));
  return parents;
}

function findScopePlaceholders(css: string): Array<readonly [start: number, end: number]> {
  const ranges: Array<readonly [number, number]> = [];
  // Every placeholder carries a literal `$$`, so text without one — nearly all of
  // it — never needs the comment/quote state machine below.
  if (!css.includes("$$")) return ranges;
  let comment = false;
  let quote: string | undefined;

  for (let index = 0; index < css.length; index++) {
    const char = css[index];
    if (comment) {
      if (char === "*" && css[index + 1] === "/") {
        comment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && css[index + 1] === "*") {
      comment = true;
      index++;
      continue;
    }
    if (char === "\\") {
      index++;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (!/\s/.test(char) || css[index + 1] !== "$" || css[index + 2] !== "$" || !/\s/.test(css[index + 3] ?? "")) continue;

    let end = index + 4;
    while (end < css.length && /\s/.test(css[end])) end++;
    appendOwn(ranges, [index, end]);
    // Revisit the last whitespace: it may also introduce the next placeholder.
    // Adjacent ranges then share that one character, but never a '$'.
    index = end - 2;
  }

  return ranges;
}

function resolveScopePlaceholders(css: string, scope?: string): string {
  const ranges = findScopePlaceholders(css);
  if (!ranges.length) return css;

  let cursor = 0;
  let resolved = "";
  for (const [start, end] of ranges) {
    resolved += css.slice(cursor, start);
    // Each input is already one selector arm. Preserve interior separation:
    // a preceding comma or brace may be escaped identifier data, not syntax.
    // An overlapping range already received its leading space from the prior one.
    resolved += start === 0 || start < cursor ? (scope ? `${scope} ` : "") : scope ? ` ${scope} ` : " ";
    cursor = end;
  }
  return resolved + css.slice(cursor);
}

interface MutableObjectSnapshot {
  complete: boolean;
  kind: "object";
  properties: MutablePropertySnapshot[];
  prototype: object | null;
  regexpFlags?: string;
  regexpSource?: string;
  value: object;
}

interface MutablePropertySnapshot {
  configurable: boolean;
  enumerable: boolean;
  get?: (() => unknown) | undefined;
  key: PropertyKey;
  observedValue?: MutableValueSnapshot;
  set?: ((value: unknown) => void) | undefined;
  value?: MutableValueSnapshot;
  writable?: boolean;
}

interface MutablePrimitiveSnapshot {
  kind: "primitive";
  value: unknown;
}

interface MutableIdentitySnapshot {
  complete: boolean;
  kind: "identity";
  value: object;
}

interface RegExpExecSnapshot {
  configurable: boolean;
  enumerable: boolean;
  get?: (() => RegExp["exec"]) | undefined;
  owner: object;
  set?: ((value: RegExp["exec"]) => void) | undefined;
  value?: RegExp["exec"];
  writable?: boolean;
}

interface MutableRegExpIdentitySnapshot {
  complete: boolean;
  exec: RegExpExecSnapshot | undefined;
  flags: string;
  kind: "regexp-identity";
  source: string;
  value: RegExp;
}

interface MutableSnapshotOptions {
  functionsByIdentity?: boolean;
  ignoreRegExpLastIndex?: boolean;
}

/**
 * A dense ordinary array whose own properties are exactly its indices (plain
 * writable, enumerable, configurable data holding primitives) plus a writable
 * `length`. It records what the generic object snapshot would, without one
 * nested snapshot per element: shortcut bodies are arrays of class strings.
 */
interface MutablePrimitiveArraySnapshot {
  complete: true;
  items: unknown[];
  kind: "primitive-array";
  value: unknown[];
}

type MutableValueSnapshot = MutableIdentitySnapshot | MutableObjectSnapshot | MutablePrimitiveArraySnapshot | MutablePrimitiveSnapshot | MutableRegExpIdentitySnapshot;

function isPrimitive(value: unknown): boolean {
  return value === null || (typeof value !== "object" && typeof value !== "function");
}

function isPlainIndexDescriptor(descriptor: PropertyDescriptor | undefined): descriptor is PropertyDescriptor & { value: unknown } {
  return !!descriptor && Object.hasOwn(descriptor, "value") && descriptor.writable === true && descriptor.enumerable === true && descriptor.configurable === true;
}

function isPlainLengthDescriptor(descriptor: PropertyDescriptor | undefined, length: number): boolean {
  return !!descriptor && Object.hasOwn(descriptor, "value") && descriptor.value === length && descriptor.writable === true && descriptor.enumerable === false && descriptor.configurable === false;
}

/**
 * Read the elements of an ordinary dense array of primitives, or return
 * undefined when any property differs from that shape. Reads go through
 * descriptors first so an accessor is never invoked, and each observed read,
 * `length` included, must agree with its descriptor, as the generic snapshot
 * requires.
 */
function readPrimitiveArray(value: unknown[]): unknown[] | undefined {
  if (Object.getPrototypeOf(value) !== Array.prototype) return undefined;
  const keys = Reflect.ownKeys(value);
  const length = keys.length - 1;
  if (length < 0 || keys[length] !== "length" || !isPlainLengthDescriptor(Object.getOwnPropertyDescriptor(value, "length"), length)) return undefined;
  // A Proxy can report a `length` from its get trap that differs from the
  // descriptor; the generic snapshot records that as incomplete, so must this.
  try {
    if (!Object.is(Reflect.get(value, "length"), length)) return undefined;
  } catch {
    return undefined;
  }
  const items = new Array<unknown>(length);
  for (let index = 0; index < length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, index);
    if (!isPlainIndexDescriptor(descriptor) || !isPrimitive(descriptor.value)) return undefined;
    let observed: unknown;
    try {
      observed = Reflect.get(value, index);
    } catch {
      return undefined;
    }
    if (!Object.is(observed, descriptor.value)) return undefined;
    items[index] = descriptor.value;
  }
  return items;
}

const intrinsicFunctionPrototypes = new Set<object>([Function.prototype, Object.getPrototypeOf(async () => {}), Object.getPrototypeOf(function* () {}), Object.getPrototypeOf(async function* () {})]);
const standardFunctionKeys = new Set<PropertyKey>(["arguments", "caller", "length", "name", "prototype"]);

function hasOnlyStandardFunctionKeys(value: object): boolean {
  return Reflect.ownKeys(value).every((key) => standardFunctionKeys.has(key));
}

function captureRegExpExec(value: RegExp): RegExpExecSnapshot | undefined {
  let owner: object | null = value;
  while (owner !== null) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, "exec");
    if (descriptor) {
      return {
        configurable: !!descriptor.configurable,
        enumerable: !!descriptor.enumerable,
        get: "get" in descriptor ? (descriptor.get as (() => RegExp["exec"]) | undefined) : undefined,
        owner,
        set: "set" in descriptor ? (descriptor.set as ((value: RegExp["exec"]) => void) | undefined) : undefined,
        value: "value" in descriptor ? (descriptor.value as RegExp["exec"]) : undefined,
        writable: "value" in descriptor ? !!descriptor.writable : undefined,
      };
    }
    owner = Object.getPrototypeOf(owner);
  }
}

function isRegExpExecCurrent(value: RegExp, snapshot: RegExpExecSnapshot | undefined): boolean {
  const current = captureRegExpExec(value);
  return current?.owner === snapshot?.owner && current?.configurable === snapshot?.configurable && current?.enumerable === snapshot?.enumerable && current?.get === snapshot?.get && current?.set === snapshot?.set && current?.value === snapshot?.value && current?.writable === snapshot?.writable;
}

function hasOnlyStandardRegExpKeys(value: RegExp): boolean {
  return Reflect.ownKeys(value).every((key) => key === "lastIndex");
}

function captureMutableValue(value: unknown, seen = new WeakMap<object, MutableObjectSnapshot>(), options: MutableSnapshotOptions = {}): MutableValueSnapshot {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) return { kind: "primitive", value };
  if (options.functionsByIdentity && typeof value === "function") {
    return { complete: hasOnlyStandardFunctionKeys(value), kind: "identity", value };
  }
  if (options.ignoreRegExpLastIndex && value instanceof RegExp) {
    const exec = captureRegExpExec(value);
    return {
      complete: exec?.owner === RegExp.prototype && exec.value === nativeRegExpExec && Object.getPrototypeOf(value) === RegExp.prototype && hasOnlyStandardRegExpKeys(value),
      exec,
      flags: intrinsicRegExpFlags(value),
      kind: "regexp-identity",
      source: intrinsicRegExpSource(value),
      value,
    };
  }

  const existing = seen.get(value);
  if (existing) return existing;

  if (Array.isArray(value)) {
    const items = readPrimitiveArray(value);
    if (items) return { complete: true, items, kind: "primitive-array", value };
  }

  const prototype = Object.getPrototypeOf(value);
  const regexp = prototype === RegExp.prototype ? (value as RegExp) : undefined;
  const snapshot: MutableObjectSnapshot = {
    complete: prototype === null || prototype === Object.prototype || prototype === Array.prototype || intrinsicFunctionPrototypes.has(prototype) || prototype === RegExp.prototype,
    kind: "object",
    properties: [],
    prototype,
    regexpFlags: regexp && intrinsicRegExpFlags(regexp),
    regexpSource: regexp && intrinsicRegExpSource(regexp),
    value,
  };
  seen.set(value, snapshot);
  for (const key of Reflect.ownKeys(value)) {
    if (options.ignoreRegExpLastIndex && regexp && key === "lastIndex") continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor) continue;
    const property: MutablePropertySnapshot = {
      configurable: !!descriptor.configurable,
      enumerable: !!descriptor.enumerable,
      key,
    };
    if ("value" in descriptor) {
      property.value = captureMutableValue(descriptor.value, seen, options);
      if (!isMutableSnapshotComplete(property.value)) snapshot.complete = false;
      try {
        const observedValue = Reflect.get(value, key);
        property.observedValue = captureMutableValue(observedValue, seen, options);
        if (!Object.is(observedValue, descriptor.value) || !isMutableSnapshotComplete(property.observedValue)) snapshot.complete = false;
      } catch {
        // A Proxy can expose state that is not represented by its target's
        // property descriptors. Treat an unreadable observation as uncacheable.
        snapshot.complete = false;
      }
      property.writable = !!descriptor.writable;
    } else {
      snapshot.complete = false;
      property.get = descriptor.get;
      property.set = descriptor.set;
    }
    appendOwn(snapshot.properties, property);
  }
  return snapshot;
}

function isMutableValueCurrent(value: unknown, snapshot: MutableValueSnapshot, seen = new Map<MutableObjectSnapshot, object>()): boolean {
  if (snapshot.kind === "primitive") return Object.is(value, snapshot.value);
  if (snapshot.kind === "identity") return value === snapshot.value && (!snapshot.complete || hasOnlyStandardFunctionKeys(snapshot.value));
  if (snapshot.kind === "regexp-identity") {
    return value === snapshot.value && value instanceof RegExp && isRegExpExecCurrent(value, snapshot.exec) && intrinsicRegExpSource(value) === snapshot.source && intrinsicRegExpFlags(value) === snapshot.flags && (!snapshot.complete || hasOnlyStandardRegExpKeys(value));
  }
  if (snapshot.kind === "primitive-array") {
    if (value !== snapshot.value) return false;
    const items = readPrimitiveArray(snapshot.value);
    if (!items || items.length !== snapshot.items.length) return false;
    for (let index = 0; index < items.length; index++) if (!Object.is(items[index], snapshot.items[index])) return false;
    return true;
  }
  if (value !== snapshot.value || value === null || (typeof value !== "object" && typeof value !== "function") || Object.getPrototypeOf(value) !== snapshot.prototype) return false;
  if (snapshot.regexpSource !== undefined && (intrinsicRegExpSource(value as RegExp) !== snapshot.regexpSource || intrinsicRegExpFlags(value as RegExp) !== snapshot.regexpFlags)) return false;

  const previous = seen.get(snapshot);
  if (previous) return previous === value;
  seen.set(snapshot, value);

  const keys = Reflect.ownKeys(value).filter((key) => !(snapshot.regexpSource !== undefined && key === "lastIndex" && !snapshot.properties.some((property) => property.key === key)));
  if (keys.length !== snapshot.properties.length) return false;
  for (let index = 0; index < keys.length; index++) {
    const property = snapshot.properties[index];
    const key = keys[index];
    if (key !== property.key) return false;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !!descriptor.configurable !== property.configurable || !!descriptor.enumerable !== property.enumerable) return false;
    if ("value" in descriptor) {
      if (property.value === undefined || !!descriptor.writable !== property.writable || !isMutableValueCurrent(descriptor.value, property.value, seen)) return false;
      if (property.observedValue !== undefined) {
        let observedValue: unknown;
        try {
          observedValue = Reflect.get(value, key);
        } catch {
          return false;
        }
        if (!isMutableValueCurrent(observedValue, property.observedValue, seen)) return false;
      }
    } else if (property.value !== undefined || descriptor.get !== property.get || descriptor.set !== property.set) {
      return false;
    }
  }
  return true;
}

function isMutableSnapshotComplete(snapshot: MutableValueSnapshot): boolean {
  return snapshot.kind === "primitive" || snapshot.complete;
}

interface IndexedRuleSnapshot<Theme extends object> {
  body: Rule<Theme>[1];
  bodySnapshot: MutableValueSnapshot;
  matcherFlags: string | undefined;
  matcherSnapshot: MutableValueSnapshot;
  matcherSource: string | undefined;
  matcher: Rule<Theme>[0];
  meta: RuleMeta | undefined;
  metaOwn: boolean;
  metaSnapshot: MutableValueSnapshot;
  rule: Rule<Theme>;
}

function captureRuleSnapshot<Theme extends object>(rules: readonly Rule<Theme>[]): IndexedRuleSnapshot<Theme>[] {
  const snapshots = new Array<IndexedRuleSnapshot<Theme>>(rules.length);
  for (let index = 0; index < rules.length; index++) {
    if (!Object.hasOwn(rules, index)) continue;
    const rule = rules[index];
    const metaOwn = Object.hasOwn(rule, 2);
    const meta = metaOwn ? rule[2] : undefined;
    const matcherSnapshot = captureMutableValue(rule[0], undefined, { functionsByIdentity: true, ignoreRegExpLastIndex: true });
    const snapshot: IndexedRuleSnapshot<Theme> = {
      body: rule[1],
      bodySnapshot: captureMutableValue(rule[1], undefined, { functionsByIdentity: true, ignoreRegExpLastIndex: true }),
      matcherFlags: rule[0] instanceof RegExp ? intrinsicRegExpFlags(rule[0]) : undefined,
      matcherSnapshot,
      matcherSource: rule[0] instanceof RegExp ? intrinsicRegExpSource(rule[0]) : undefined,
      matcher: rule[0],
      meta,
      metaOwn,
      metaSnapshot: captureMutableValue(meta, undefined, { functionsByIdentity: true, ignoreRegExpLastIndex: true }),
      rule,
    };
    defineOwnValue(snapshots, index, snapshot);
  }
  return snapshots;
}

function isRuleSnapshotCurrent<Theme extends object>(rules: readonly Rule<Theme>[], snapshots: readonly IndexedRuleSnapshot<Theme>[]): boolean {
  if (rules.length !== snapshots.length) return false;
  for (let index = 0; index < rules.length; index++) {
    const ruleOwn = Object.hasOwn(rules, index);
    if (ruleOwn !== Object.hasOwn(snapshots, index)) return false;
    if (!ruleOwn) continue;
    const rule = rules[index];
    const snapshot = snapshots[index];
    const metaOwn = Object.hasOwn(rule, 2);
    const meta = metaOwn ? rule[2] : undefined;
    if (!Object.hasOwn(rule, 0) || !Object.hasOwn(rule, 1) || metaOwn !== snapshot.metaOwn) return false;
    if (
      rule !== snapshot.rule ||
      rule[0] !== snapshot.matcher ||
      rule[1] !== snapshot.body ||
      meta !== snapshot.meta ||
      !isMutableValueCurrent(rule[0], snapshot.matcherSnapshot) ||
      (rule[0] instanceof RegExp && (intrinsicRegExpSource(rule[0]) !== snapshot.matcherSource || intrinsicRegExpFlags(rule[0]) !== snapshot.matcherFlags))
    )
      return false;
    if (!isMutableValueCurrent(rule[1], snapshot.bodySnapshot) || !isMutableValueCurrent(meta, snapshot.metaSnapshot)) return false;
  }
  return true;
}

function isRuleSnapshotComplete<Theme extends object>(snapshots: readonly IndexedRuleSnapshot<Theme>[]): boolean {
  for (let index = 0; index < snapshots.length; index++) {
    if (!Object.hasOwn(snapshots, index)) continue;
    const { bodySnapshot, matcherSnapshot, metaSnapshot } = snapshots[index];
    if (!isMutableSnapshotComplete(bodySnapshot) || !isMutableSnapshotComplete(matcherSnapshot) || !isMutableSnapshotComplete(metaSnapshot)) return false;
  }
  return true;
}

const preparedCacheConfigKeys = ["blocklist", "details", "envMode", "extractors", "layers", "mergeSelectors", "outputToCssLayers", "postprocess", "preflights", "preprocess", "safelist", "separators", "shortcuts", "shortcutsLayer", "sortLayers", "theme", "unmatched", "variants", "warn"] as const;
type PreparedCacheConfigKey = (typeof preparedCacheConfigKeys)[number];
interface PreparedCacheFieldSnapshot<Theme extends object> {
  complete: boolean;
  isCurrent: (config: ResolvedConfig<Theme>) => boolean;
  key: PreparedCacheConfigKey;
}
type PreparedCacheSnapshot<Theme extends object = object> = PreparedCacheFieldSnapshot<Theme>[];

function captureMutablePreparedField<Theme extends object>(config: ResolvedConfig<Theme>, key: PreparedCacheConfigKey, options: MutableSnapshotOptions = {}): PreparedCacheFieldSnapshot<Theme> {
  const snapshot = captureMutableValue(config[key], undefined, options);
  return {
    complete: isMutableSnapshotComplete(snapshot),
    isCurrent: (current) => isMutableValueCurrent(current[key], snapshot),
    key,
  };
}

interface ExtensionFieldSnapshot {
  complete: boolean;
  configurable?: boolean;
  enumerable?: boolean;
  get?: (() => unknown) | undefined;
  owner?: object;
  set?: ((value: unknown) => void) | undefined;
  value?: MutableValueSnapshot;
  writable?: boolean;
}

function extensionProperty(source: object, key: PropertyKey): { descriptor: PropertyDescriptor; owner: object } | undefined {
  let owner: object | null = source;
  while (owner !== null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(owner, key);
    if (descriptor) return { descriptor, owner };
    owner = Object.getPrototypeOf(owner);
  }
}

function captureExtensionField(source: object, key: PropertyKey): ExtensionFieldSnapshot {
  const property = extensionProperty(source, key);
  if (!property) {
    const value = captureMutableValue(undefined);
    return { complete: true, value };
  }
  const { descriptor, owner } = property;
  if (!("value" in descriptor)) {
    return {
      complete: false,
      configurable: !!descriptor.configurable,
      enumerable: !!descriptor.enumerable,
      get: descriptor.get,
      owner,
      set: descriptor.set,
    };
  }
  const value = captureMutableValue(descriptor.value, undefined, { functionsByIdentity: true, ignoreRegExpLastIndex: true });
  return {
    complete: isMutableSnapshotComplete(value),
    configurable: !!descriptor.configurable,
    enumerable: !!descriptor.enumerable,
    owner,
    value,
    writable: !!descriptor.writable,
  };
}

function isExtensionFieldCurrent(source: object, key: PropertyKey, snapshot: ExtensionFieldSnapshot): boolean {
  const property = extensionProperty(source, key);
  if (!property) return snapshot.owner === undefined && snapshot.value !== undefined && isMutableValueCurrent(undefined, snapshot.value);
  const { descriptor, owner } = property;
  if (owner !== snapshot.owner || !!descriptor.configurable !== snapshot.configurable || !!descriptor.enumerable !== snapshot.enumerable) return false;
  if (!("value" in descriptor)) return snapshot.value === undefined && descriptor.get === snapshot.get && descriptor.set === snapshot.set;
  return snapshot.value !== undefined && !!descriptor.writable === snapshot.writable && isMutableValueCurrent(descriptor.value, snapshot.value);
}

function captureKnownArrayPreparedField<Theme extends object>(config: ResolvedConfig<Theme>, key: PreparedCacheConfigKey, fields: readonly PropertyKey[]): PreparedCacheFieldSnapshot<Theme> {
  const source = config[key];
  if (!Array.isArray(source)) return captureMutablePreparedField(config, key, { functionsByIdentity: true, ignoreRegExpLastIndex: true });
  const entries = Array.from({ length: source.length }, (_, index) => {
    const own = Object.hasOwn(source, index);
    const entry = own ? source[index] : undefined;
    const values = own && entry != null && (typeof entry === "object" || typeof entry === "function") ? fields.map((field) => captureExtensionField(entry, field)) : fields.map(() => captureExtensionField(Object.create(null), ""));
    return { entry, own, values };
  });
  const knownFields = new Set(fields);
  const complete = entries.every(({ entry, own, values }) => {
    if (!own || entry == null || (typeof entry !== "object" && typeof entry !== "function")) return true;
    const prototype = Object.getPrototypeOf(entry);
    return (prototype === Object.prototype || prototype === null) && Reflect.ownKeys(entry).every((field) => knownFields.has(field)) && values.every((valueSnapshot) => valueSnapshot.complete);
  });
  return {
    complete,
    isCurrent(current) {
      const value = current[key];
      if (value !== source || !Array.isArray(value) || value.length !== entries.length) return false;
      for (let index = 0; index < entries.length; index++) {
        const snapshot = entries[index];
        if (Object.hasOwn(value, index) !== snapshot.own) return false;
        if (!snapshot.own) continue;
        const entry = value[index];
        if (entry !== snapshot.entry) return false;
        if (entry != null && (typeof entry === "object" || typeof entry === "function")) {
          if (complete && ((Object.getPrototypeOf(entry) !== Object.prototype && Object.getPrototypeOf(entry) !== null) || !Reflect.ownKeys(entry).every((field) => knownFields.has(field)))) return false;
          for (let fieldIndex = 0; fieldIndex < fields.length; fieldIndex++) {
            if (!isExtensionFieldCurrent(entry, fields[fieldIndex], snapshot.values[fieldIndex])) return false;
          }
        }
      }
      return true;
    },
    key,
  };
}

function captureKnownObjectPreparedField<Theme extends object>(config: ResolvedConfig<Theme>, key: PreparedCacheConfigKey, fields: readonly PropertyKey[]): PreparedCacheFieldSnapshot<Theme> {
  const source = config[key];
  if (source == null || (typeof source !== "object" && typeof source !== "function")) {
    return {
      complete: true,
      isCurrent: (current) => Object.is(current[key], source),
      key,
    };
  }
  const values = fields.map((field) => captureExtensionField(source, field));
  const knownFields = new Set(fields);
  const prototype = Object.getPrototypeOf(source);
  const complete = (prototype === Object.prototype || prototype === null) && Reflect.ownKeys(source).every((field) => knownFields.has(field)) && values.every((snapshot) => snapshot.complete);
  return {
    complete,
    isCurrent(current) {
      const value = current[key];
      if (value !== source || value == null || (typeof value !== "object" && typeof value !== "function")) return false;
      if (complete && ((Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) || !Reflect.ownKeys(value).every((field) => knownFields.has(field)))) return false;
      return fields.every((field, index) => isExtensionFieldCurrent(value, field, values[index]));
    },
    key,
  };
}

function capturePreparedCacheSnapshot<Theme extends object>(config: ResolvedConfig<Theme>): PreparedCacheSnapshot<Theme> {
  return preparedCacheConfigKeys.map((key) => {
    switch (key) {
      case "extractors":
        return captureKnownArrayPreparedField(config, key, ["name", "order", "extract"]);
      case "preflights":
        return captureKnownArrayPreparedField(config, key, ["getCSS", "layer"]);
      case "variants":
        // Every public VariantObject field; an omitted one marks Standard's named
        // variants incomplete and disables prepared caching for setConfig users.
        return captureKnownArrayPreparedField(config, key, ["autocomplete", "match", "multiPass", "name", "order"]);
      case "outputToCssLayers":
        return captureKnownObjectPreparedField(config, key, ["allLayers", "cssLayerName"]);
      case "shortcuts": {
        const shortcuts = config.shortcuts as unknown as Rule<Theme>[];
        const snapshot = captureRuleSnapshot(shortcuts);
        return {
          complete: isRuleSnapshotComplete(snapshot),
          isCurrent: (current) => current.shortcuts === config.shortcuts && isRuleSnapshotCurrent(current.shortcuts as unknown as Rule<Theme>[], snapshot),
          key,
        };
      }
      case "sortLayers":
        return captureMutablePreparedField(config, key, { functionsByIdentity: true, ignoreRegExpLastIndex: true });
      case "blocklist":
      case "postprocess":
      case "preprocess":
      case "safelist":
        return captureMutablePreparedField(config, key, { functionsByIdentity: true, ignoreRegExpLastIndex: true });
      default:
        return captureMutablePreparedField(config, key);
    }
  });
}

function isPreparedCacheSnapshotCurrent<Theme extends object>(config: ResolvedConfig<Theme>, snapshots: PreparedCacheSnapshot<Theme>): boolean {
  return snapshots.every((snapshot) => snapshot.isCurrent(config));
}

function isPreparedCacheSnapshotComplete<Theme extends object>(snapshots: PreparedCacheSnapshot<Theme>): boolean {
  return snapshots.every(({ complete }) => complete);
}

interface GenerateResultOptions<Theme extends object, Matched> {
  authoredOutputOrders: WeakMap<object, AuthoredOutputOrder>;
  config: ResolvedConfig<Theme>;
  currentSelectors: WeakMap<object, string>;
  layerSet: Set<string>;
  matched: Matched;
  minify: boolean;
  parentOrders: Map<string, number>;
  preflights: boolean;
  preflightsMap: Record<string, string>;
  scope: string | undefined;
  sheet: Map<string, StringifiedUtil<Theme>[]>;
  shortcutMergeOrders: WeakMap<object, ShortcutMergeOrder<Theme>>;
  resolveUnmatched: () => UnmatchedTokenDiagnostic[];
}

interface AuthoredOutputOrder {
  group: object;
  index: number;
}

interface ConstructedCSSPart {
  body: string;
  layer: string | undefined;
  noMerge: boolean | undefined;
  parent: string | undefined;
  parentOrder: number | undefined;
  selector: string;
  sort: number | undefined;
}

interface ShortcutMergeOrder<Theme extends object> {
  components?: readonly StringifiedUtil<Theme>[];
  flatten: boolean;
  group: object;
  original?: StringifiedUtil<Theme>;
}

function createGenerateResult<Theme extends object, Matched>({ authoredOutputOrders, config, currentSelectors, layerSet, matched, minify, parentOrders, preflights, preflightsMap, scope, sheet, shortcutMergeOrders, resolveUnmatched }: GenerateResultOptions<Theme, Matched>): GenerateResult<Matched> {
  const nl = minify ? "" : "\n";
  const scopes = scope ? (scope.includes(",") ? splitTopLevelSelectors(scope) : [scope]) : undefined;
  if (scopes?.some((selector) => !/[^ \t\n\r\f]/.test(selector.replace(/\/\*[\s\S]*?\*\//g, "")))) {
    throw new TypeError("[Teacss] scope selector list must not contain empty selectors");
  }
  const configuredLayers = { ...config.layers };
  const mergeSelectors = config.mergeSelectors;
  const sortLayerNames = config.sortLayers;
  const layerOrder = (layer: string) => (Object.hasOwn(configuredLayers, layer) ? (configuredLayers[layer] ?? 0) : 0);
  const sortLayers = (layers: string[]) => Array.from(ownArrayValues<string>(Reflect.apply(sortLayerNames, config, [layers.sort((a, b) => layerOrder(a) - layerOrder(b) || compareCodeUnits(a, b))])));
  const orderedLayers = sortLayers(Array.from(layerSet));
  const layerCache: Record<string, string> = Object.create(null);
  const singleSheetLayer = layerSet.size === 1 ? layerSet.values().next().value : undefined;
  let singleLayerSheet: [string, StringifiedUtil<Theme>[]][] | undefined;
  let sheetByLayer: Map<string, [string, StringifiedUtil<Theme>[]][]> | undefined;
  const outputCssLayers = config.outputToCssLayers;
  const cssLayerName = typeof outputCssLayers === "object" ? classExtensionValue<NonNullable<(typeof outputCssLayers)["cssLayerName"]>>(outputCssLayers, "cssLayerName") : undefined;
  const outputAllCssLayers = typeof outputCssLayers === "object" ? classExtensionValue<boolean>(outputCssLayers, "allLayers") : undefined;
  const allCssLayers = outputAllCssLayers ? sortLayers(uniq([...Object.keys(configuredLayers), ...orderedLayers])) : undefined;
  const layerAliasCache = new Map<string, string | null>();
  const getLayerAlias = (layer: string) => {
    const cached = layerAliasCache.get(layer);
    if (cached !== undefined) return cached;
    let alias: string | undefined | null = layer;
    if (cssLayerName && typeof outputCssLayers === "object") alias = Reflect.apply(cssLayerName, outputCssLayers, [layer]);
    const resolved = alias === null ? null : (alias ?? layer);
    layerAliasCache.set(layer, resolved);
    return resolved;
  };
  if (outputCssLayers) {
    for (const layer of uniq([...orderedLayers, ...(allCssLayers ?? [])])) getLayerAlias(layer);
  }

  const sortUtilities = (items: StringifiedUtil<Theme>[]): StringifiedUtil<Theme>[] => {
    interface SortRecord {
      authored: AuthoredOutputOrder | undefined;
      body: string;
      currentSelector: string | undefined;
      item: StringifiedUtil<Theme>;
      noMerge: boolean;
      noScope: boolean;
      ruleIndex: number;
      selector: string | undefined;
      sort: number;
    }
    interface SortBlock {
      authoredGroup: object | undefined;
      records: SortRecord[];
      representative: SortRecord;
    }

    const compareRecords = (a: SortRecord, b: SortRecord) =>
      a.ruleIndex - b.ruleIndex || a.sort - b.sort || comparePresentCodeUnits(a.currentSelector, b.currentSelector) || Number(b.noScope) - Number(a.noScope) || Number(b.noMerge) - Number(a.noMerge) || comparePresentCodeUnits(a.selector, b.selector) || comparePresentCodeUnits(a.body, b.body) || 0;
    const sameAuthoredPriority = (a: SortRecord, b: SortRecord) => a.ruleIndex === b.ruleIndex && a.sort === b.sort;
    const blocks: SortBlock[] = [];
    const authoredBlocks = new Map<object, SortBlock[]>();

    // Flatten shortcut declaration bundles before sorting. Components that stay
    // adjacent are folded back together below, while any genuinely interleaved
    // utility naturally keeps the bundle split. This uses the complete ordering
    // relation (including selector metadata and ties) without an O(n²) barrier scan.
    const sortableItems = items.flatMap((item) => shortcutMergeOrders.get(item)?.components ?? [item]);
    for (const item of sortableItems) {
      const record: SortRecord = {
        authored: authoredOutputOrders.get(item),
        body: item[2],
        currentSelector: currentSelectors.get(item) ?? item[5]?.currentSelector,
        item,
        noMerge: !!(item[6] ?? ruleMetaValue(item[4], "noMerge")),
        noScope: !!ruleMetaValue(item[4], "noScope"),
        ruleIndex: item[0],
        selector: item[1],
        sort: ruleMetaValue(item[4], "sort") || 0,
      };
      const group = record.authored?.group;
      if (!group) {
        appendOwn(blocks, { authoredGroup: undefined, records: [record], representative: record });
        continue;
      }

      const candidates = authoredBlocks.get(group);
      // Authored order is a tie-breaker, not a replacement for rule/sort
      // priority. Multi-output rules remain stable within one priority only.
      const block = candidates?.find((candidate) => sameAuthoredPriority(candidate.records[0], record));
      if (block) {
        appendOwn(block.records, record);
        if (compareRecords(record, block.representative) < 0) block.representative = record;
      } else {
        const created = { authoredGroup: group, records: [record], representative: record };
        appendOwn(blocks, created);
        if (candidates) appendOwn(candidates, created);
        else authoredBlocks.set(group, [created]);
      }
    }

    for (const block of blocks) {
      if (block.authoredGroup) block.records.sort((a, b) => a.authored!.index - b.authored!.index || compareRecords(a, b));
    }
    blocks.sort((a, b) => {
      const representative = compareRecords(a.representative, b.representative);
      if (representative) return representative;
      const aCanonical = [...a.records].sort(compareRecords);
      const bCanonical = [...b.records].sort(compareRecords);
      const length = Math.min(aCanonical.length, bCanonical.length);
      for (let index = 0; index < length; index++) {
        const compared = compareRecords(aCanonical[index], bCanonical[index]);
        if (compared) return compared;
      }
      if (aCanonical.length !== bCanonical.length) return aCanonical.length - bCanonical.length;
      for (let index = 0; index < a.records.length; index++) {
        const compared = compareRecords(a.records[index], b.records[index]);
        if (compared) return compared;
      }
      return 0;
    });
    const sortedItems = blocks.flatMap((block) => block.records.map((record) => record.item));

    const globalPositions = new Map<object, number>();
    for (let index = 0; index < sortedItems.length; index++) {
      const item = sortedItems[index];
      globalPositions.set(item, index);
    }

    const restorableGroups = new Set<object>();
    for (const item of sortedItems) {
      const order = shortcutMergeOrders.get(item);
      const components = order?.components;
      if (!order?.flatten || !order.original || !components?.length || restorableGroups.has(order.group)) continue;
      const firstGlobalPosition = globalPositions.get(components[0]);
      if (firstGlobalPosition === undefined) continue;
      // Selector overlap (and shorthand/longhand interaction) is undecidable
      // here. Re-fold only a strictly contiguous, unchanged component run.
      if (components.every((component, index) => sortedItems[firstGlobalPosition + index] === component)) restorableGroups.add(order.group);
    }

    const emittedGroups = new Set<object>();
    const result: StringifiedUtil<Theme>[] = [];
    for (const item of sortedItems) {
      const order = shortcutMergeOrders.get(item);
      if (!order || !restorableGroups.has(order.group)) {
        appendOwn(result, item);
        continue;
      }
      if (!emittedGroups.has(order.group)) {
        emittedGroups.add(order.group);
        appendOwn(result, order.original!);
      }
    }
    return result;
  };

  const getSheetByLayer = () => {
    if (sheetByLayer) return sheetByLayer;

    const indexed = new Map<string, [string, StringifiedUtil<Theme>[]][]>();
    const sortedSheet = Array.from(sheet).sort((a, b) => compareParentAtRules(parentOrders, a[0] || "", b[0] || ""));
    for (const [parent, items] of sortedSheet) {
      for (const item of items) {
        const layer = ruleMetaValue(item[4], "layer") || LAYER_UTILITIES;
        const parents = indexed.get(layer);
        const latest = parents?.[parents.length - 1];
        if (latest?.[0] === parent) appendOwn(latest[1], item);
        else if (parents) appendOwn(parents, [parent, [item]]);
        else indexed.set(layer, [[parent, [item]]]);
      }
    }
    sheet.clear();
    sheetByLayer = indexed;
    return indexed;
  };

  const getLayerSheet = (layer: string) => {
    if (singleSheetLayer === undefined) return getSheetByLayer().get(layer) || [];
    if (layer !== singleSheetLayer) return [];
    if (singleLayerSheet) return singleLayerSheet;

    const sorted = Array.from(sheet).sort((a, b) => compareParentAtRules(parentOrders, a[0] || "", b[0] || ""));
    sheet.clear();
    singleLayerSheet = sorted;
    return sorted;
  };

  const getLayer = (layer: string = LAYER_UTILITIES) => {
    if (Object.hasOwn(layerCache, layer)) return layerCache[layer];

    let css = getLayerSheet(layer)
      .map(([parent, items]) => {
        const sorted: PreparedRule[] = [];
        for (const [, selector, body, , meta, , variantNoMerge] of sortUtilities(items)) {
          if (selector === "") continue;
          const effectiveScope = ruleMetaValue(meta, "noScope") ? undefined : scopes;
          const scopedSelector = selector ? applyScope(selector, effectiveScope) : selector;
          const selectorSortPair: [string, number][] = scopedSelector == null ? [] : [[scopedSelector, ruleMetaValue(meta, "sort") ?? 0]];
          appendOwn(sorted, [selectorSortPair, body, !!(variantNoMerge ?? ruleMetaValue(meta, "noMerge")) || (scopedSelector != null && hasFragileVendorPseudo(scopedSelector))]);
        }
        if (!sorted.length) return undefined;
        if (mergeSelectors) mergeIdenticalRuleBodies(sorted);
        const ruleLines: string[] = [];
        for (let index = sorted.length - 1; index >= 0; index--) {
          const [selectorSortPair, body] = sorted[index];
          let selectorText = selectorSortPair.length === 1 ? selectorSortPair[0][0] : "";
          if (selectorSortPair.length > 1) {
            selectorSortPair.sort((a, b) => a[1] - b[1] || comparePresentCodeUnits(a[0], b[0]));
            const seen = new Set<string>();
            const selectors: string[] = [];
            for (const [selector] of selectorSortPair) {
              if (!selector || seen.has(selector)) continue;
              seen.add(selector);
              appendOwn(selectors, selector);
            }
            selectorText = selectors.join(`,${nl}`);
          }
          const line = selectorText ? `${selectorText}{${body}}` : body;
          if (line) appendOwn(ruleLines, line);
        }

        const rules = Array.from(new Set(ruleLines)).reverse().join(nl);
        if (!parent) return rules;

        return wrapWithParents(parent, rules, nl);
      })
      .filter(Boolean)
      .join(nl);

    if (preflights) css = [preflightsMap[layer], css].filter(Boolean).join(nl);

    let alias;
    if (outputCssLayers && css) {
      alias = getLayerAlias(layer);
      if (alias !== null) css = `@layer ${alias}{${nl}${css}${nl}}`;
    }

    const layerMark = minify ? "" : `/* layer: ${layer}${alias && alias !== layer ? `, alias: ${alias}` : ""} */${nl}`;
    return (layerCache[layer] = css ? layerMark + css : "");
  };

  const getLayers = (includes = orderedLayers, excludes?: string[]) => {
    const includedLayers = Array.from(ownArrayValues(includes));
    const excludedLayers = new Set(ownArrayValues(excludes));
    const selectedLayers = includedLayers.filter((layer) => !excludedLayers.has(layer));
    const css = selectedLayers.map(getLayer).filter(Boolean);

    if (outputCssLayers) {
      const cssLayerNames = uniq((allCssLayers ?? selectedLayers).map(getLayerAlias).filter(notNull));
      if (cssLayerNames.length > 0) prependOwn(css, `@layer ${cssLayerNames.join(", ")};`);
    }
    return css.join(nl);
  };

  const setLayer = async (layer: string, callback: (content: string) => string | Promise<string>) => {
    const content = await callback(getLayer(layer));
    layerCache[layer] = content;
    return content;
  };

  let diagnostics: GenerateDiagnostics | undefined;
  return {
    get css() {
      return getLayers();
    },
    layers: [...orderedLayers],
    matched,
    getLayers,
    getLayer,
    setLayer,
    // Suggestions are computed on first read only — the non-diagnostic path
    // pays nothing beyond carrying the unmatched token list.
    get diagnostics() {
      diagnostics ??= { unmatched: resolveUnmatched() };
      return diagnostics;
    },
  };
}

/** A token whose shortcut expansion would produce more members than this matches nothing (shared with the Rust engine). */
const MAX_EXPANSION_LEAVES = 10_000;
/**
 * Counts the members one token's expansion has produced so far. Members are only deduplicated within one
 * body, before descending, so every member counted here appears in the final list exactly once.
 */
interface ExpansionBudget<Theme extends object = object> {
  leaves: number;
  exceeded: boolean;
  /** Compacting and indexing an entry list is linear in its length; one token reuses the result at every level. */
  prepared: Map<readonly ExpansionEntry<Theme>[], { index: ExpansionIndex<Theme> | undefined }>;
}
const EXPANSION_LEAF_LIMIT = Symbol("expansion-leaf-limit");
function countExpansionLeaves(budget: Pick<ExpansionBudget, "leaves" | "exceeded">, count: number): void {
  budget.leaves += count;
  if (budget.leaves > MAX_EXPANSION_LEAVES) budget.exceeded = true;
  if (budget.exceeded) throw EXPANSION_LEAF_LIMIT;
}
function expansionLeafLimitMessage(shortcut: string): string {
  return `shortcut "${shortcut}" expands to more than ${MAX_EXPANSION_LEAVES} members (repeats included) and matches nothing`;
}

class TeacssGeneratorInternal<Theme extends object = object> {
  public readonly version = version;
  public readonly events = createNanoEvents<{
    config: (config: ResolvedConfig<Theme>) => void;
  }>();

  public config: ResolvedConfig<Theme> = undefined!;
  public cache: Map<string, StringifiedUtil<Theme>[] | null> = new BoundedMap(MAX_RUNTIME_CACHE_ENTRIES, undefined, true);
  public blocked: Set<string> = new BoundedSet(MAX_RUNTIME_CACHE_ENTRIES, undefined, true);
  /** Unmatched tokens already warned about; per generator, reset with runtime caches. */
  private _warnedUnmatched = new BoundedSet<string>(MAX_RUNTIME_CACHE_ENTRIES);
  public parentOrders = new Map<string, number>();
  public activatedRules = new Set<Rule<Theme>>();

  /** Property-prefix dispatch index for `config.rulesDynamic`, rebuilt when the config changes. */
  private _dynamicIndex?: DynamicRuleIndex<Theme> & { config: ResolvedConfig<Theme> };
  private _expansionIndex?: ExpansionIndex<Theme>;
  private _contextConfigs = new WeakMap<RuleContext<Theme>, ResolvedConfig<Theme>>();
  private _expansionPrefixes = new WeakMap<object, ExpansionPrefixes>();
  /** Only engine-produced, unchanged leaves may complete a stripped declaration prefix. */
  private _expansionOwnership = new WeakMap<
    object,
    {
      authority: ExpansionAuthority<Theme>;
      leaves: readonly (string | ExpansionInlineValue)[];
      prefixes: ExpansionPrefixes;
    }
  >();
  private _generationContexts = new WeakSet<RuleContext<Theme>>();
  private _matchedStaticContexts = new WeakSet<RuleContext<Theme>>();
  /** Tagged empty cache payloads retain match evidence without retaining contexts or raw token keys. */
  private _emptyStaticPayloads = new WeakSet<StringifiedUtil<Theme>[]>();
  private _configVersion = 0;
  private _collectionGeneration = 0;
  private _preparedConfigs = new WeakSet<PreparedGeneratorConfig<Theme>>();
  private _indexedRules?: readonly Rule<Theme>[];
  private _indexedRuleSnapshot?: IndexedRuleSnapshot<Theme>[];
  private _ruleObservation?: ReturnType<typeof observeRuleCollections<Theme>>;
  private _indexedShortcuts?: readonly Shortcut<Theme>[];
  private _indexedShortcutSnapshot?: IndexedRuleSnapshot<Theme>[];
  private _preparedCacheSnapshot?: PreparedCacheSnapshot<Theme>;
  private _preparedConfigMutable = false;
  private _authorityShortcutSnapshot?: { complete: boolean; shortcuts: readonly Rule<Theme>[]; snapshot: IndexedRuleSnapshot<Theme>[] };
  private _preparedCacheReliable = true;
  private _startingGenerationParse = 0;
  private _startingInputCheck: (() => void) | undefined;
  private _contextInputChecks = new WeakMap<RuleContext<Theme>, () => void>();
  private _runtimeRevision = 0;
  private _variantCacheOwner: object = {};
  private _constructedCSSResults = new WeakMap<RuleContext<Theme>, Map<string, ConstructedCSSPart[]>>();
  private _constructedCSSSequence = 0;
  private _parsedOutputOrders = new WeakMap<object, AuthoredOutputOrder>();
  private _rawUtilMetadata = new WeakMap<RawUtil, ConstructedCSSPart>();
  private _stringifiedCurrentSelectors = new WeakMap<object, string>();
  private _stringifiedOutputOrders = new WeakMap<object, AuthoredOutputOrder>();
  private _stringifiedParentOrders = new WeakMap<StringifiedUtil<Theme>, number>();
  private _shortcutMergeOrders = new WeakMap<object, ShortcutMergeOrder<Theme>>();
  private _utilParentOrders = new WeakMap<UtilObject, number>();

  private reportConfigObserverErrors(errors: unknown[]) {
    try {
      console.error("[@teacss/core] Configuration observer failed:", new AggregateError(errors, "Configuration observers failed"));
    } catch {
      // Post-commit diagnostics must not turn a successful commit into a failure
      // or orphan a rejected async observer when a custom logging sink throws.
    }
  }

  private dispatchConfig(config: ResolvedConfig<Theme>) {
    const errors: unknown[] = [];
    try {
      const eventStore = this.events.events;
      const listeners = Array.from(ownArrayValues(Object.hasOwn(eventStore, "config") ? eventStore.config : undefined));
      for (const listener of listeners) {
        try {
          const result = listener(config) as unknown;
          const pending = snapshotThenable(result);
          if (pending) {
            void Promise.resolve(pending).catch((error) => {
              this.reportConfigObserverErrors([error]);
            });
          }
        } catch (error) {
          appendOwn(errors, error);
        }
      }
    } catch (error) {
      appendOwn(errors, error);
    }
    if (!errors.length) return;
    this.reportConfigObserverErrors(errors);
  }

  private clearRuntimeCaches(invalidateInFlight: boolean) {
    if (invalidateInFlight) this._runtimeRevision++;
    this._expansionIndex = undefined;
    this._variantCacheOwner = {};
    this.blocked.clear();
    this._warnedUnmatched.clear();
    this.parentOrders.clear();
    this.activatedRules.clear();
    this.cache.clear();
  }

  /**
   * Snapshot the shortcut list an expansion is about to read. Each expansion
   * used to capture the whole list; reusing the last snapshot once it still
   * validates as current is equivalent, because a complete current snapshot
   * describes exactly the state a fresh capture would record. An incomplete
   * snapshot (accessors, Proxies, unreadable observations) can validate while
   * a fresh capture would record more, so it is never reused.
   */
  private currentShortcutSnapshot(config: ResolvedConfig<Theme>): IndexedRuleSnapshot<Theme>[] {
    const shortcuts = config.shortcuts as unknown as Rule<Theme>[];
    const cached = this._authorityShortcutSnapshot;
    if (cached?.complete && cached.shortcuts === shortcuts && isRuleSnapshotCurrent(shortcuts, cached.snapshot)) return cached.snapshot;
    const snapshot = captureRuleSnapshot(shortcuts);
    this._authorityShortcutSnapshot = { complete: isRuleSnapshotComplete(snapshot), shortcuts, snapshot };
    return snapshot;
  }

  private ensureRuleIndexesCurrent(force = false) {
    const observedRulesCurrent = !this._preparedConfigMutable && this._ruleObservation?.isCurrent();
    let cacheReset = false;
    let invalidateInFlight = false;
    let preparedSnapshotComplete = true;

    if (this._preparedConfigMutable && force && this._preparedCacheSnapshot) {
      const isCurrent = isPreparedCacheSnapshotCurrent(this.config, this._preparedCacheSnapshot);
      if (!isCurrent) {
        // Incomplete snapshots disable shared caching, but stable incomplete
        // values are not synthetic configuration revisions. Only an observable
        // identity/known-field change invalidates work already in flight.
        invalidateInFlight = true;
        this._preparedCacheSnapshot = capturePreparedCacheSnapshot(this.config);
        cacheReset = true;
      }
      preparedSnapshotComplete = isPreparedCacheSnapshotComplete(this._preparedCacheSnapshot);
    }

    if (force && (this._indexedShortcuts !== this.config.shortcuts || !this._indexedShortcutSnapshot || !isRuleSnapshotCurrent(this.config.shortcuts as unknown as Rule<Theme>[], this._indexedShortcutSnapshot))) {
      invalidateInFlight ||= !!this._indexedShortcuts;
      this._indexedShortcuts = this.config.shortcuts;
      this._indexedShortcutSnapshot = captureRuleSnapshot(this.config.shortcuts as unknown as Rule<Theme>[]);
      cacheReset = true;
    }

    const sameRules = this._indexedRules === this.config.rules;
    if (!force && sameRules) return;
    // Observed writes must refresh even when their current values compare equal:
    // a new getter can change later without going through another proxy trap.
    const ruleSnapshotCurrent = sameRules && (this._ruleObservation && !this._preparedConfigMutable ? observedRulesCurrent : !!this._indexedRuleSnapshot && isRuleSnapshotCurrent(this.config.rules, this._indexedRuleSnapshot));
    const refresh = !sameRules || !ruleSnapshotCurrent;
    if (refresh) {
      invalidateInFlight ||= !!this._indexedRules;
      refreshRuleIndex(this.config);
      this._ruleObservation?.refresh();
      this._indexedRules = this.config.rules;
      this._indexedRuleSnapshot = captureRuleSnapshot(this.config.rules);
      this._dynamicIndex = undefined;
      cacheReset = true;
    }

    if (this._preparedConfigMutable) {
      preparedSnapshotComplete = preparedSnapshotComplete && !!this._indexedRuleSnapshot && isRuleSnapshotComplete(this._indexedRuleSnapshot);
      this._preparedCacheReliable = preparedSnapshotComplete;
    }
    if (cacheReset) this.clearRuntimeCaches(invalidateInFlight);
    this._ruleObservation?.refresh();
  }

  private collectValidatedParentOrders(payload: readonly StringifiedUtil<Theme>[], target: Map<string, number>) {
    for (const item of payload) {
      const parent = item[3];
      const order = this._stringifiedParentOrders.get(item);
      if (parent != null && order != null) {
        const current = target.get(parent);
        if (current === undefined || order < current) target.set(parent, order);
      }
    }
  }

  private transferOutputOrder(source: object, target: object) {
    const order = this._parsedOutputOrders.get(source);
    if (order) this._stringifiedOutputOrders.set(target, order);
  }

  private recordStringifiedContext(target: StringifiedUtil<Theme>, context: RuleContext<Theme> | undefined) {
    if (context?.currentSelector !== undefined) this._stringifiedCurrentSelectors.set(target, context.currentSelector);
  }

  private copyStringifiedUtil(item: StringifiedUtil<Theme>, transferMetadata: boolean, materializeMeta = false, shareContext = false, snapshots: Map<unknown, unknown> = new Map()): StringifiedUtil<Theme> {
    const sourceMeta = item[4];
    let meta: RuleMeta | undefined;
    if (sourceMeta) {
      const sourceDescriptors = Object.getOwnPropertyDescriptors(sourceMeta) as Record<PropertyKey, PropertyDescriptor>;
      const keys = Reflect.ownKeys(sourceDescriptors);
      // Engine- and preset-built metas carry only plain data properties, and for
      // those the descriptor rebuild below — `materializeMeta`'s writable rewrite
      // included — reproduces exactly what plain assignment creates. The own
      // `value` probe keeps an accessor descriptor out even when a polluted
      // Object.prototype answers its missing flags.
      let plain = true;
      for (const key of keys) {
        const descriptor = sourceDescriptors[key];
        if (descriptor.writable !== true || descriptor.enumerable !== true || descriptor.configurable !== true || !Object.hasOwn(descriptor, "value")) {
          plain = false;
          break;
        }
      }
      if (plain) {
        const copy = Object.create(null) as Record<PropertyKey, unknown>;
        for (const key of keys) {
          const value: unknown = sourceDescriptors[key].value;
          copy[key] = (key === "prefix" || key === "autocomplete") && Array.isArray(value) ? [...ownArrayValues(value)] : value;
        }
        meta = copy as RuleMeta;
      } else {
        const descriptors = Object.create(null) as Record<PropertyKey, PropertyDescriptor>;
        for (const key of keys) {
          let descriptor = sourceDescriptors[key];
          if (materializeMeta) {
            descriptor = {
              configurable: !!descriptor.configurable,
              enumerable: !!descriptor.enumerable,
              value: Object.hasOwn(descriptor, "value") ? descriptor.value : Reflect.get(sourceMeta, key),
              writable: true,
            };
          }
          if ((key === "prefix" || key === "autocomplete") && Object.hasOwn(descriptor, "value") && Array.isArray(descriptor.value)) {
            descriptor = { ...descriptor, value: [...ownArrayValues(descriptor.value)] };
          }
          descriptors[key] = Object.assign(Object.create(null), descriptor);
        }
        meta = Object.defineProperties(Object.create(null), descriptors);
      }
    }

    const sourceContext = item[5];
    // Generation itself only ever reads `context.currentSelector`, so the sheet
    // copy shares the context; every consumer-facing copy — parseToken results,
    // details data, the preflight payload — still deep-copies it from here.
    if (shareContext) {
      const shared: StringifiedUtil<Theme> = [item[0], item[1], item[2], item[3], meta, sourceContext, item[6]];
      if (transferMetadata) this.transferStringifiedMetadata(item, shared);
      return shared;
    }
    const context = sourceContext
      ? {
          ...sourceContext,
          variantHandlers: [...ownArrayValues(sourceContext.variantHandlers)],
          variantMatch: [sourceContext.variantMatch[0], sourceContext.variantMatch[1], [...ownArrayValues(sourceContext.variantMatch[2])], new Set(sourceContext.variantMatch[3])] as VariantMatchedResult<Theme>,
        }
      : undefined;
    if (sourceContext && context) {
      // A payload can hold thousands of utilities, so clone each source theme,
      // rule, shortcut and variant once per batch: copies stay isolated from the
      // generator and from other payloads, while utilities within one payload
      // share those snapshots. Per-utility clones made a dev-mode generate
      // (details on) deep-copy every matched rule again for the preflights.
      const snapshot = <T>(source: T): T => {
        if (source === null || typeof source !== "object") return source;
        let copy = snapshots.get(source) as T | undefined;
        if (copy === undefined && !snapshots.has(source)) {
          copy = clone(source);
          snapshots.set(source, copy);
        }
        return copy as T;
      };
      const snapshotList = <T>(source: T | T[]): T[] => {
        const list = toArray(source) as T[];
        return Array.from({ length: list.length }, (_, index): T => (Object.hasOwn(list, index) ? snapshot(list[index]) : (undefined as T)));
      };
      defineOwnValue(context, "theme", snapshot(sourceContext.theme));
      this._contextConfigs.set(context, this.getContextConfig(sourceContext));
      if (Object.hasOwn(sourceContext, "rules")) context.rules = sourceContext.rules ? snapshotList(sourceContext.rules) : sourceContext.rules;
      else delete context.rules;
      if (Object.hasOwn(sourceContext, "shortcuts")) context.shortcuts = sourceContext.shortcuts ? snapshotList(sourceContext.shortcuts) : sourceContext.shortcuts;
      else delete context.shortcuts;
      if (Object.hasOwn(sourceContext, "variants")) context.variants = sourceContext.variants ? snapshotList(sourceContext.variants) : sourceContext.variants;
      else delete context.variants;
    }
    const copied: StringifiedUtil<Theme> = [item[0], item[1], item[2], item[3], meta, context, item[6]];
    if (transferMetadata) this.transferStringifiedMetadata(item, copied);
    return copied;
  }

  private transferStringifiedMetadata(source: StringifiedUtil<Theme>, target: StringifiedUtil<Theme>) {
    const currentSelector = this._stringifiedCurrentSelectors.get(source);
    if (currentSelector !== undefined) this._stringifiedCurrentSelectors.set(target, currentSelector);
    const outputOrder = this._stringifiedOutputOrders.get(source);
    if (outputOrder) this._stringifiedOutputOrders.set(target, outputOrder);
    const parentOrder = this._stringifiedParentOrders.get(source);
    if (parentOrder !== undefined) this._stringifiedParentOrders.set(target, parentOrder);
  }

  private copyValidatedStringifiedUtils(items: readonly StringifiedUtil<Theme>[], transferMetadata: boolean, materializeMeta = false, shareContext = false): StringifiedUtil<Theme>[] {
    const sources = items;
    const snapshots = new Map<unknown, unknown>();
    const copies = sources.map((item) => this.copyStringifiedUtil(item, transferMetadata, materializeMeta, shareContext, snapshots));
    if (transferMetadata) {
      // Merge orders exist only for shortcut members, so plain utils — the bulk
      // of every payload — skip building the transfer maps entirely.
      let copiedBySource: Map<StringifiedUtil<Theme>, StringifiedUtil<Theme>> | undefined;
      let copiedOrders: Map<object, ShortcutMergeOrder<Theme>> | undefined;
      for (let index = 0; index < sources.length; index++) {
        const order = this._shortcutMergeOrders.get(sources[index]);
        if (!order) continue;
        if (!copiedBySource || !copiedOrders) {
          copiedBySource = new Map();
          for (let sourceIndex = 0; sourceIndex < sources.length; sourceIndex++) copiedBySource.set(sources[sourceIndex], copies[sourceIndex]);
          copiedOrders = new Map();
        }
        const membersBySource = copiedBySource;
        let copiedOrder = copiedOrders.get(order.group);
        if (!copiedOrder) {
          const copyMember = (member: StringifiedUtil<Theme>) => {
            let copied = membersBySource.get(member);
            if (!copied) {
              copied = this.copyStringifiedUtil(member, true, materializeMeta, shareContext, snapshots);
              membersBySource.set(member, copied);
            }
            return copied;
          };
          const components = order.components?.map(copyMember);
          const original = order.original ? copyMember(order.original) : undefined;
          copiedOrder = { ...order, components, group: {}, original };
          copiedOrders.set(order.group, copiedOrder);
          for (const member of components ?? []) this._shortcutMergeOrders.set(member, copiedOrder);
          if (original) this._shortcutMergeOrders.set(original, copiedOrder);
        }
        this._shortcutMergeOrders.set(copies[index], copiedOrder);
      }
    }
    return copies;
  }

  /**
   * Index one expansion-entry list so a lookup replaces the per-token scan:
   * static names — with each configured prefix folded into the key — resolve
   * through one map read, and only regex entries still walk in order. Bodies
   * and metas are read from the live tuples at match time. Only config-owned
   * lists participate in cache invalidation; external lists must be reindexed
   * on every lookup and must not replace the cached config index. Cached lists
   * are also revalidated slot by slot, because registration flows such as
   * compile-class splice entries into the live array between parses.
   */
  private getExpansionIndex(entries: readonly ExpansionEntry<Theme>[], cacheable: boolean): ExpansionIndex<Theme> {
    const cached = cacheable ? this._expansionIndex : undefined;
    if (cached && cached.entries === entries && sameExpansionSlots(cached.slots, entries)) return cached;
    const statics = new Map<string, StaticExpansionHit<Theme>[]>();
    const dynamics: DynamicExpansionIndexEntry<Theme>[] = [];
    const addHit = (key: string, hit: StaticExpansionHit<Theme>) => {
      const hits = statics.get(key);
      if (hits) appendOwn(hits, hit);
      else statics.set(key, [hit]);
    };
    for (let order = 0; order < entries.length; order++) {
      if (!Object.hasOwn(entries, order)) continue;
      const entry = entries[order];
      if (!Array.isArray(entry) || !Object.hasOwn(entry, 0) || !Object.hasOwn(entry, 1)) continue;
      const entryMeta = Object.hasOwn(entry, 2) ? entry[2] : undefined;
      if (!isString(entry[0])) {
        appendOwn(dynamics, { entry, order });
        continue;
      }
      const name = entry[0];
      const entryPrefix = ruleMetaValue(entryMeta, "prefix");
      const prefixes = entryPrefix ? toArray(entryPrefix) : undefined;
      if (!prefixes) {
        addHit(name, { candidateRank: 0, entry, kind: "inherited", order, prefix: undefined });
        continue;
      }
      for (let rank = 0; rank < prefixes.length; rank++) {
        addHit(prefixes[rank] + name, { candidateRank: rank, entry, kind: "fixed", order, prefix: prefixes[rank] });
      }
      addHit(name, { candidateRank: prefixes.length, entry, kind: "inherited", order, prefix: undefined, requiresPrefixes: prefixes });
    }
    const index = { dynamics, entries, slots: Array.from(entries), statics };
    if (cacheable) this._expansionIndex = index;
    return index;
  }

  private getDynamicIndex(config: ResolvedConfig<Theme>) {
    if (this._dynamicIndex?.config !== config) {
      this._dynamicIndex = { config, ...buildDynamicIndex(config.rulesDynamic) };
    }
    return this._dynamicIndex;
  }

  private constructor(
    public userConfig: UserConfig<Theme> = {},
    public defaults: UserConfigDefaults<Theme> = {},
  ) {}

  static async create<Theme extends object = object>(userConfig: UserConfig<Theme> = {}, defaults: UserConfigDefaults<Theme> = {}): Promise<TeacssGeneratorInternal<Theme>> {
    const config = await resolveConfig(userConfig, defaults);
    const tea = new TeacssGeneratorInternal(userConfig, defaults);
    tea.config = config;
    tea._ruleObservation = observeRuleCollections(config);
    tea._indexedRules = config.rules;
    tea._indexedRuleSnapshot = captureRuleSnapshot(config.rules);
    tea._indexedShortcuts = config.shortcuts;
    tea._indexedShortcutSnapshot = captureRuleSnapshot(config.shortcuts as unknown as Rule<Theme>[]);
    return tea;
  }

  async setConfig(userConfig?: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<void> {
    // No-op on a falsy config (HMR/reload convenience): keep the current config
    // rather than resetting to an empty one.
    if (userConfig) this.commitConfig(await this.prepareConfig(userConfig, defaults));
  }

  /** Resolve a candidate configuration without mutating this live generator. */
  async prepareConfig(userConfig: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<PreparedGeneratorConfig<Theme>> {
    // Assign request versions after the async entrypoint boundary.
    await Promise.resolve();
    const version = ++this._configVersion;
    const nextDefaults = defaults ?? this.defaults;
    const config = await resolveConfig(userConfig, nextDefaults);
    const candidate = new TeacssGeneratorInternal(userConfig, nextDefaults);
    candidate.config = config;
    candidate._indexedRules = config.rules;
    candidate._indexedRuleSnapshot = captureRuleSnapshot(config.rules);
    candidate._indexedShortcuts = config.shortcuts;
    candidate._indexedShortcutSnapshot = captureRuleSnapshot(config.shortcuts as unknown as Rule<Theme>[]);
    candidate._preparedCacheSnapshot = capturePreparedCacheSnapshot(config);
    candidate._preparedConfigMutable = true;
    candidate._preparedCacheReliable = isPreparedCacheSnapshotComplete(candidate._preparedCacheSnapshot) && isRuleSnapshotComplete(candidate._indexedRuleSnapshot);
    const prepared: PreparedGeneratorConfig<Theme> = Object.freeze({
      config,
      defaults: nextDefaults,
      generator: candidate as TeacssGenerator<Theme>,
      userConfig,
      version,
    });
    this._preparedConfigs.add(prepared);
    return prepared;
  }

  /** Commit a prepared configuration if no newer configuration request superseded it. */
  commitConfig(prepared: PreparedGeneratorConfig<Theme>): boolean {
    if (!this._preparedConfigs.delete(prepared) || prepared.version !== this._configVersion) return false;

    const candidate = prepared.generator as TeacssGeneratorInternal<Theme>;
    const config = prepared.config;
    if (candidate.config !== config) return false;
    candidate.ensureRuleIndexesCurrent(true);
    validateResolvedConfig(config);
    // Validation can invoke getters that reconfigure the candidate itself.
    if (candidate.config !== config) return false;
    this.defaults = prepared.defaults;
    this.userConfig = prepared.userConfig;
    this.clearRuntimeCaches(true);
    this.config = config;
    this._ruleObservation = candidate._ruleObservation;
    this._indexedRules = candidate._indexedRules;
    this._indexedRuleSnapshot = candidate._indexedRuleSnapshot;
    this._indexedShortcuts = candidate._indexedShortcuts;
    this._indexedShortcutSnapshot = candidate._indexedShortcutSnapshot;
    this._preparedCacheSnapshot = candidate._preparedCacheSnapshot;
    this._preparedConfigMutable = candidate._preparedConfigMutable;
    this._preparedCacheReliable = candidate._preparedCacheReliable;
    this._dynamicIndex = undefined;
    this.dispatchConfig(this.config);
    return true;
  }

  applyExtractors(code: string, id: string | undefined, extracted: CountableSet<string>): Promise<CountableSet<string>>;
  applyExtractors(code: string, id?: string, extracted?: Set<string>): Promise<Set<string>>;
  async applyExtractors(code: string, id?: string, extracted: Set<string> | CountableSet<string> = new Set<string>()): Promise<Set<string> | CountableSet<string>> {
    return this.applyExtractorsCurrent(code, id, extracted);
  }

  private async applyExtractorsCurrent(code: string, id: string | undefined, extracted: Set<string> | CountableSet<string>): Promise<Set<string> | CountableSet<string>> {
    // Async entrypoints yield before sampling mutable configuration.
    await Promise.resolve();
    // Extraction reads only the extractors, so it does not deep-compare a prepared configuration's
    // rules per module; generation still forces that comparison before it produces CSS.
    this.ensureRuleIndexesCurrent();
    const config = this.config;
    const runtimeRevision = this._runtimeRevision;
    const baseline = copyExtractedSet(extracted);
    const working = copyExtractedSet(baseline);
    let result: Set<string> | CountableSet<string>;
    try {
      result = await this.applyExtractorsForConfig(config, code, id, working);
    } catch (error) {
      if (this.config !== config || this._runtimeRevision !== runtimeRevision) return this.applyExtractorsCurrent(code, id, extracted);
      throw error;
    }
    if (this.config !== config || this._runtimeRevision !== runtimeRevision) return this.applyExtractorsCurrent(code, id, extracted);
    applyExtractedSetDelta(extracted, baseline, result);
    return extracted;
  }

  private async applyExtractorsForConfig(config: ResolvedConfig<Theme>, code: string, id: string | undefined, extracted: Set<string> | CountableSet<string>): Promise<Set<string> | CountableSet<string>> {
    const context: ExtractorContext = {
      original: code,
      code,
      id,
      extracted,
      envMode: config.envMode,
    };

    for (const extractor of ownArrayValues(config.extractors)) {
      const extract = extensionValue<NonNullable<(typeof extractor)["extract"]>>(extractor, "extract");
      const result = await (extract == null ? undefined : Reflect.apply(extract, extractor, [context]));

      if (!result || result === extracted) continue;

      if (isCountableSet(result) && isCountableSet(extracted)) {
        for (const token of result) extracted.setCount(token, extracted.getCount(token) + result.getCount(token));
      } else {
        for (const token of Array.isArray(result) ? ownArrayValues(result) : result) extracted.add(token);
      }
    }

    return extracted;
  }

  private makeContextForConfig(raw: string, applied: VariantMatchedResult<Theme>, config: ResolvedConfig<Theme>): RuleContext<Theme> {
    const context: RuleContext<Theme> = {
      rawSelector: raw,
      currentSelector: applied[1],
      theme: config.theme,
      generator: this,
      symbols,
      variantHandlers: applied[2],
      constructCSS: (...args) => this.constructCustomCSS(context, ...args),
      variantMatch: applied,
    };
    this._contextConfigs.set(context, config);
    return context;
  }

  makeContext(raw: string, applied: VariantMatchedResult<Theme>): RuleContext<Theme> {
    return this.makeContextForConfig(raw, applied, this.config);
  }

  private getContextConfig(context?: Readonly<RuleContext<Theme>>): ResolvedConfig<Theme> {
    return (context && this._contextConfigs.get(context as RuleContext<Theme>)) || this.config;
  }

  async parseToken(raw: string, alias?: string): Promise<StringifiedUtil<Theme>[] | undefined | null> {
    const generationCall = this._startingGenerationParse > 0;
    const result = await this.parseTokenInternal(raw, alias, generationCall, this._startingInputCheck);
    if (!generationCall && result?.length === 0 && this._emptyStaticPayloads.has(result)) return undefined;
    return result && !generationCall ? this.copyValidatedStringifiedUtils(result, true) : result;
  }

  private async parseTokenInternal(raw: string, alias: string | undefined, generationCall: boolean, checkInput?: () => void): Promise<StringifiedUtil<Theme>[] | undefined | null> {
    await Promise.resolve();
    checkInput?.();
    this.ensureRuleIndexesCurrent(!generationCall);
    const config = this.config;
    const runtimeRevision = this._runtimeRevision;
    const cacheReliable = !this._preparedConfigMutable || this._preparedCacheReliable;
    const sharedCache = cacheReliable && !alias;
    const isStale = () => this.config !== config || this._runtimeRevision !== runtimeRevision;
    const isStaleAfterError = () => {
      if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      return isStale();
    };
    const retry = () => this.parseTokenInternal(raw, alias, generationCall, checkInput);

    if (cacheReliable && this.blocked.has(raw)) {
      addBoundedSetValue(this.blocked, raw);
      return;
    }

    const cacheKey = raw;

    // use caches if possible
    const cached = sharedCache ? this.cache.get(cacheKey) : undefined;
    if (sharedCache && (cached !== undefined || this.cache.has(cacheKey))) {
      setBoundedMapValue(this.cache, cacheKey, cached);
      const compactItems = cached ? toArray(cached) : cached;
      if (!compactItems || compactItems.length === 0) return compactItems;
      // The cache holds engine-built tuples, so a fresh filter copy per read is
      // waste; reuse the cached array unless something in it fails validation.
      let allTuples = true;
      for (let index = 0; index < compactItems.length; index++) {
        if (!isStringifiedUtilTuple(compactItems[index])) {
          allTuples = false;
          break;
        }
      }
      const cachedItems = allTuples ? compactItems : compactItems.filter(isStringifiedUtilTuple);
      if (cachedItems.length > 0) {
        if (!generationCall) this.collectValidatedParentOrders(cachedItems, this.parentOrders);
        return cachedItems;
      }
      this.cache.delete(cacheKey);
    }

    const source = raw;
    let current = source;
    for (const preprocess of ownArrayValues(config.preprocess)) {
      let processed: string | undefined;
      try {
        processed = preprocess(current);
      } catch (error) {
        if (isStaleAfterError()) return retry();
        throw error;
      }
      if (isStale()) return retry();
      if (!processed) {
        if (sharedCache) {
          addBoundedSetValue(this.blocked, raw);
          setBoundedMapValue(this.cache, cacheKey, null);
        }
        return;
      }
      current = processed;
    }

    let currentBlocked: boolean;
    try {
      currentBlocked = this.isBlocked(current);
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    if (currentBlocked) {
      if (sharedCache) {
        addBoundedSetValue(this.blocked, raw);
        setBoundedMapValue(this.cache, cacheKey, null);
      }
      return;
    }

    let variantResults: readonly VariantMatchedResult<Theme>[];
    try {
      variantResults = await this.matchVariantsForConfig(source, current, config);
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();

    try {
      variantResults = variantResults.filter((i) => i && !this.isBlocked(i[1]));
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    if (!variantResults.length) {
      if (sharedCache) {
        addBoundedSetValue(this.blocked, raw);
        setBoundedMapValue(this.cache, cacheKey, null);
      }
      return;
    }

    const handleVariantResult = async (matched: VariantMatchedResult<Theme>) => {
      const context = this.makeContextForConfig(source, [alias || matched[0], matched[1], matched[2], matched[3]], config);
      if (generationCall) this._generationContexts.add(context);
      if (checkInput) this._contextInputChecks.set(context, checkInput);

      try {
        if (config.details) context.variants = [...matched[3]];

        const expandedShortcut = await this.expandMatchedShortcut(context);
        if (expandedShortcut === EXPANSION_LEAF_LIMIT) {
          if (config.warn) warnOnce(expansionLeafLimitMessage(matched[1]));
          return { direct: true, utils: undefined, staticMatched: false };
        }
        const utils = expandedShortcut
          ? await this.stringifyShortcuts(context.variantMatch, context, expandedShortcut[0], expandedShortcut[1], expandedShortcut[2])
          : (await this.parseUtilWithOwnership(context.variantMatch, context, false, undefined, source))?.flatMap((i) => this.stringifyUtil(i, context)).filter(notNull);

        return { direct: !expandedShortcut, utils, staticMatched: (config.unmatched === "warn" || config.unmatched === "error") && this._matchedStaticContexts.has(context) };
      } finally {
        // Extension hooks may retain a context; later public calls must no
        // longer rely on the completed generation's config-boundary checks.
        if (generationCall) this._generationContexts.delete(context);
        this._contextInputChecks.delete(context);
      }
    };

    let handledResults: Awaited<ReturnType<typeof handleVariantResult>>[];
    try {
      handledResults = variantResults.length === 1 ? [await handleVariantResult(variantResults[0])] : await Promise.all(variantResults.map((i) => handleVariantResult(i)));
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    if (this._preparedConfigMutable && !generationCall) {
      this.ensureRuleIndexesCurrent(true);
      if (isStale()) return retry();
    }
    const result: StringifiedUtil<Theme>[] = [];
    const directOutputGroup = {};
    let directOutputIndex = 0;
    for (const { direct, utils } of handledResults) {
      for (const util of utils ?? []) {
        if (direct) this._stringifiedOutputOrders.set(util, { group: directOutputGroup, index: directOutputIndex++ });
        appendOwn(result, util);
      }
    }
    if (result?.length) {
      if (!generationCall) this.collectValidatedParentOrders(result, this.parentOrders);
      if (sharedCache) setBoundedMapValue(this.cache, cacheKey, result);
      return result;
    }

    // A resolved public static rule can intentionally emit nothing. Keep that
    // evidence with its cache payload, including after preprocess/variant rewrites.
    if (handledResults.some(({ direct, staticMatched }) => direct && staticMatched)) {
      this._emptyStaticPayloads.add(result);
      if (sharedCache) setBoundedMapValue(this.cache, cacheKey, result);
      return result;
    }

    // set null cache for unmatched result
    if (sharedCache) setBoundedMapValue(this.cache, cacheKey, null);
  }

  private parseTokenForGeneration(raw: string, checkInput?: () => void): Promise<StringifiedUtil<Theme>[] | undefined | null> {
    const previousInputCheck = this._startingInputCheck;
    this._startingInputCheck = checkInput;
    this._startingGenerationParse++;
    try {
      return this.parseToken(raw);
    } finally {
      this._startingGenerationParse--;
      this._startingInputCheck = previousInputCheck;
    }
  }

  /**
   * Returns cached token names that currently emit the same declaration bodies as
   * `raw`. Tooling uses this after generation has populated the parse cache, so
   * references can include aliases without reading the cache's tuple shape.
   */
  getCachedEquivalentTokens(raw: string): string[] {
    if (this.config && this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
    const target = this.cache.get(raw);
    if (!target?.length) return [raw];

    const names = new Set<string>([raw]);
    for (const [name, utils] of this.cache.entries()) {
      if (utils && !name.endsWith(" -") && sameStringifiedUtils(utils, name, target, raw)) names.add(name);
    }
    return [...names];
  }

  generate(input: string | Set<string> | CountableSet<string> | string[], options?: GenerateOptions<false>): Promise<GenerateResult<Set<string>>>;
  generate(input: string | Set<string> | CountableSet<string> | string[], options: GenerateOptions<true> & { extendedInfo: true }): Promise<GenerateResult<Map<string, ExtendedTokenInfo<Theme>>>>;
  generate(input: string | Set<string> | CountableSet<string> | string[], options?: GenerateOptions<boolean>): Promise<GenerateResult<Set<string> | Map<string, ExtendedTokenInfo<Theme>>>>;
  async generate(input: string | Set<string> | CountableSet<string> | string[], options: GenerateOptions<boolean> = {}): Promise<GenerateResult<unknown>> {
    const collectionGeneration = isString(input) ? undefined : ++this._collectionGeneration;
    const isInputCurrent = ownGenerateOption(options, "isInputCurrent");
    if (isInputCurrent !== undefined && typeof isInputCurrent !== "function") throw new TypeError("[@teacss/core] isInputCurrent must be a function.");
    let inputFailure: { error: unknown } | undefined;
    const checkInput =
      isInputCurrent === undefined
        ? undefined
        : () => {
            if (inputFailure) throw inputFailure.error;
            try {
              const current = isInputCurrent();
              if (typeof current !== "boolean") {
                // Reject async checks without leaving their eventual failures
                // unobserved after generation has reported the contract error.
                void Promise.resolve(current).catch(noop);
                throw new TypeError("[@teacss/core] isInputCurrent must return a boolean synchronously.");
              }
              if (!current) throw new Error("[@teacss/core] Generation input is no longer current.");
            } catch (error) {
              inputFailure = { error };
              throw error;
            }
          };
    return this.generateInternal(input, options, collectionGeneration, checkInput);
  }

  private async generateInternal(input: string | Set<string> | CountableSet<string> | string[], options: GenerateOptions<boolean>, collectionGeneration: number | undefined, checkInput?: () => void): Promise<GenerateResult<unknown>> {
    await Promise.resolve();
    checkInput?.();
    this.ensureRuleIndexesCurrent(true);
    const config = this.config;
    const runtimeRevision = this._runtimeRevision;
    const cacheReliable = !this._preparedConfigMutable || this._preparedCacheReliable;
    const isStale = () => {
      checkInput?.();
      return this.config !== config || this._runtimeRevision !== runtimeRevision;
    };
    const isStaleAfterError = () => {
      if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      return isStale();
    };
    const generationParentOrders = new Map<string, number>();
    const generationCache = !cacheReliable || collectionGeneration === undefined || !(this.cache instanceof BoundedMap) ? undefined : this.cache;
    const cacheRevision = generationCache?.revision;
    const id = ownGenerateOption(options, "id");
    const scope = ownGenerateOption(options, "scope");
    const preflightsOption = ownGenerateOption(options, "preflights");
    const safelistOption = ownGenerateOption(options, "safelist");
    const minifyOption = ownGenerateOption(options, "minify");
    const extendedInfoOption = ownGenerateOption(options, "extendedInfo");
    const tokenConcurrency = ownGenerateOption(options, "tokenConcurrency");
    const preflights = preflightsOption === undefined ? true : preflightsOption;
    const safelist = safelistOption === undefined ? true : safelistOption;
    const minify = minifyOption === undefined ? false : minifyOption;
    const extendedInfo = extendedInfoOption === undefined ? false : extendedInfoOption;
    const retry = () => this.generateInternal(input, options, collectionGeneration, checkInput);
    validateTokenConcurrency(tokenConcurrency);

    let tokens: Set<string> | CountableSet<string>;
    try {
      tokens = isString(input)
        ? await this.applyExtractorsForConfig(config, input, id, extendedInfo ? new CountableSet<string>() : new Set<string>())
        : Array.isArray(input)
          ? expandInputGroups(new Set<string>(ownArrayValues(input)))
          : isCountableSet(input)
            ? expandInputGroups(copyCountableSet(input))
            : expandInputGroups(new Set(input));
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();

    try {
      if (safelist) {
        const safelistContext: SafeListContext<Theme> = {
          generator: this,
          theme: config.theme,
        };

        for (let index = 0; index < config.safelist.length; index++) {
          if (!Object.hasOwn(config.safelist, index)) continue;
          const configured = config.safelist[index];
          const resolved = typeof configured === "function" ? configured(safelistContext) : configured;
          for (const s of ownArrayValues(toArray(resolved))) {
            const trimmedS = s.trim();
            if (!trimmedS) continue;
            const members = trimmedS.includes("{") ? expandInputGroups(new Set([trimmedS])) : [trimmedS];
            for (const member of members) {
              // Safelist guarantees presence; it must not inflate source occurrence counts.
              if (!tokens.has(member)) tokens.add(member);
            }
          }
        }
      }
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();

    const nl = minify ? "" : "\n";

    const layerSet = new Set<string>([LAYER_UTILITIES]);
    const matched = extendedInfo ? new Map<string, ExtendedTokenInfo<Theme>>() : new Set<string>();

    const sheet = new Map<string, StringifiedUtil<Theme>[]>();
    const generated: StringifiedUtil<Theme>[] = [];
    const parentOrderUpdates = new Map<string, number>();
    let preflightsMap: Record<string, string> = Object.create(null);

    const tokenValues = Array.from(tokens);
    let tokenPayloads: (StringifiedUtil<Theme>[] | null | undefined)[];
    try {
      tokenPayloads = await mapWithConcurrency(tokenValues, tokenConcurrency, (raw) => this.parseTokenForGeneration(raw, checkInput));
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    let positivePayloadCount = 0;
    let retainedKeysUnchanged = generationCache !== undefined;
    // Diagnostics are strictly opt-in: with the default `unmatched: "off"`,
    // unmatched tokens stay silent and this path costs nothing.
    const collectUnmatched = config.unmatched === "warn" || config.unmatched === "error";
    const unmatchedTokens: string[] = [];

    try {
      // Token handlers may resolve in any order. Commit their results in input
      // order so matched iteration and the preflight context stay deterministic.
      for (let index = 0; index < tokenValues.length; index++) {
        const raw = tokenValues[index];
        const payload = tokenPayloads[index];
        if (payload?.length === 0 && this._emptyStaticPayloads.has(payload)) {
          // Empty matches are neither emitted utilities nor retained positive cache entries.
          tokenPayloads[index] = null;
          continue;
        }
        if (payload == null) {
          // Diagnose only token-shaped candidates: extracted source text is
          // mostly not TeaCSS. Deliberately excluded tokens (blocklist,
          // preprocess, blocked variants — all recorded in `this.blocked`)
          // are not "unmatched". Empty static matches were handled above using
          // actual parse evidence, not a lookup derived from the original token.
          if (collectUnmatched && isTokenShaped(raw) && !this.blocked.has(raw) && !this.isBlocked(raw)) appendOwn(unmatchedTokens, raw);
          continue;
        }
        const generationPayload = this.copyValidatedStringifiedUtils(payload, true, true, true);
        positivePayloadCount++;
        if (retainedKeysUnchanged && !generationCache!.isRetained(raw)) retainedKeysUnchanged = false;

        if (matched instanceof Map) {
          matched.set(raw, {
            data: this.copyValidatedStringifiedUtils(generationPayload, false),
            count: isCountableSet(tokens) ? tokens.getCount(raw) : -1,
          });
        } else {
          matched.add(raw);
        }

        this.collectValidatedParentOrders(generationPayload, parentOrderUpdates);
        for (const item of generationPayload) {
          appendOwn(generated, item);
          const parent = item[3] || "";
          const layer = ruleMetaValue(item[4], "layer");
          if (!sheet.has(parent)) sheet.set(parent, []);
          appendOwn(sheet.get(parent)!, item);
          if (layer) layerSet.add(layer);
        }
      }
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    for (const [parent, order] of parentOrderUpdates) {
      generationParentOrders.set(parent, order);
      const current = this.parentOrders.get(parent);
      if (current === undefined || order < current) this.parentOrders.set(parent, order);
    }

    // Keep the outer await as a final checkpoint before accepting this config.
    // Synchronous materialization can schedule a config commit in a microtask.
    try {
      await (async () => {
        if (!preflights) return;
        const configuredPreflights = toArray(config.preflights);
        if (!configuredPreflights.length) return;

        const preflightContext: PreflightContext<Theme> = {
          generator: this,
          generated: this.copyValidatedStringifiedUtils(generated, false),
          theme: config.theme,
        };

        const preflightLayerSet = new Set<string>();
        const preflightsByLayer = new Map<string, typeof configuredPreflights>();
        for (const preflight of ownArrayValues(configuredPreflights)) {
          const configuredLayer = extensionValue<string>(preflight, "layer");
          const effectiveLayer = configuredLayer || LAYER_PREFLIGHTS;
          layerSet.add(effectiveLayer);
          preflightLayerSet.add(effectiveLayer);
          const grouped = preflightsByLayer.get(effectiveLayer);
          if (grouped) appendOwn(grouped, preflight);
          else preflightsByLayer.set(effectiveLayer, [preflight]);
        }

        preflightsMap = Object.assign(
          Object.create(null),
          Object.fromEntries(
            await Promise.all(
              Array.from(preflightLayerSet).map(async (layer) => {
                const preflights = await Promise.all(
                  toArray(preflightsByLayer.get(layer) || []).map(async (preflight) => {
                    const getCSS = extensionValue<NonNullable<(typeof preflight)["getCSS"]>>(preflight, "getCSS");
                    return getCSS ? await Reflect.apply(getCSS, preflight, [preflightContext]) : undefined;
                  }),
                );
                const css = preflights.filter(Boolean).join(nl);
                return [layer, css];
              }),
            ),
          ),
        );
      })();
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    let resolvedUnmatched: UnmatchedTokenDiagnostic[] | undefined;
    let publishWarnings: (() => void) | undefined;
    const resolveUnmatched = () => {
      resolvedUnmatched ??= unmatchedTokens.flatMap((token) => {
        const suggestions = diagnoseUnmatchedToken(token, config);
        return suggestions === undefined ? [] : [{ token, suggestions }];
      });
      return resolvedUnmatched;
    };
    if (unmatchedTokens.length && config.unmatched !== "off" && config.unmatched !== undefined) {
      let diagnosed: UnmatchedTokenDiagnostic[];
      try {
        // Diagnostic matchers are callbacks too: observe their queued commits
        // before publishing warnings or errors from this config snapshot.
        diagnosed = await Promise.resolve().then(resolveUnmatched);
        if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      } catch (error) {
        if (isStaleAfterError()) return retry();
        throw error;
      }
      if (isStale()) return retry();
      const describe = ({ token, suggestions }: UnmatchedTokenDiagnostic) => (suggestions.length ? `"${token}" (did you mean ${suggestions.map((s) => `"${s}"`).join(", ")}?)` : `"${token}"`);
      if (config.unmatched === "error") {
        if (diagnosed.length) throw new Error(`[@teacss/core] ${diagnosed.length} token${diagnosed.length === 1 ? "" : "s"} matched no rule: ${diagnosed.map(describe).join("; ")}`);
      } else if (config.warn) {
        publishWarnings = () => {
          // Deduped per generator (not per process) so a token fixed and
          // reintroduced after a config change warns again in watch mode.
          for (const entry of diagnosed) {
            checkInput?.();
            if (this._warnedUnmatched.has(entry.token)) continue;
            console.warn("[Teacss]", `unmatched token ${describe(entry)}`);
            if (isStale()) return;
            addBoundedSetValue(this._warnedUnmatched, entry.token);
          }
        };
      }
    }
    let result: GenerateResult<unknown>;
    try {
      result = createGenerateResult({
        authoredOutputOrders: this._stringifiedOutputOrders,
        config,
        currentSelectors: this._stringifiedCurrentSelectors,
        layerSet,
        matched,
        minify,
        parentOrders: generationParentOrders,
        preflights,
        preflightsMap,
        scope,
        sheet,
        shortcutMergeOrders: this._shortcutMergeOrders,
        resolveUnmatched,
      });
      // Let a callback-scheduled commit run before accepting this materialization.
      await Promise.resolve();
      if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
    } catch (error) {
      if (isStaleAfterError()) return retry();
      throw error;
    }
    if (isStale()) return retry();
    // Result construction can commit or schedule a config change through layer hooks.
    // Do not publish warnings or consume their deduplication until it has succeeded.
    if (publishWarnings) {
      try {
        publishWarnings();
        // A custom warning sink can also schedule a configuration commit.
        await Promise.resolve();
        if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      } catch (error) {
        if (isStaleAfterError()) return retry();
        throw error;
      }
      if (isStale()) return retry();
    }
    if (generationCache && cacheRevision !== undefined && this.cache === generationCache && collectionGeneration === this._collectionGeneration) {
      if (!retainedKeysUnchanged || positivePayloadCount !== generationCache.retainedSize) {
        generationCache.replaceRetained(positiveTokenPayloads(tokenValues, tokenPayloads), cacheRevision);
      }
    }
    return result;
  }

  async matchVariants(raw: string, current?: string): Promise<readonly VariantMatchedResult<Theme>[]> {
    return this.matchVariantsCurrent(raw, current);
  }

  private async matchVariantsCurrent(raw: string, current: string | undefined): Promise<readonly VariantMatchedResult<Theme>[]> {
    await Promise.resolve();
    this.ensureRuleIndexesCurrent(this._preparedConfigMutable);
    const config = this.config;
    const runtimeRevision = this._runtimeRevision;
    let result: readonly VariantMatchedResult<Theme>[];
    try {
      result = await this.matchVariantsForConfig(raw, current, config);
    } catch (error) {
      if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      if (this.config !== config || this._runtimeRevision !== runtimeRevision) return this.matchVariantsCurrent(raw, current);
      throw error;
    }
    if (this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
    if (this.config !== config || this._runtimeRevision !== runtimeRevision) return this.matchVariantsCurrent(raw, current);
    return result;
  }

  private async matchVariantsForConfig(raw: string, current: string | undefined, config: ResolvedConfig<Theme>): Promise<readonly VariantMatchedResult<Theme>[]> {
    const context: VariantContext<Theme> = {
      rawSelector: raw,
      theme: config.theme,
      generator: this,
    };
    // Retained contexts can still parse a retired config after a reload. Their
    // descriptors must neither read nor populate the live revision's cache.
    registerVariantContextConfig(context, config === this.config ? this._variantCacheOwner : config);
    const configuredVariants = config.variants;

    const match = async (result: VariantMatchedResult<Theme>): Promise<VariantMatchedResult<Theme>[]> => {
      let applied = true;
      const [, , handlers, variants] = result;
      while (applied) {
        applied = false;
        const processed = result[1];
        for (const v of ownArrayValues(configuredVariants)) {
          const multiPass = extensionValue<boolean>(v, "multiPass") ?? false;
          if (!multiPass && variants.has(v)) continue;
          // Sync fast path: only await variants that actually return a thenable.
          const variantMatch = extensionValue<NonNullable<(typeof v)["match"]>>(v, "match");
          if (!variantMatch) continue;
          const matched = Reflect.apply(variantMatch, v, [processed, context]);
          const pending = snapshotThenable(matched);
          let handler = pending ? await pending : (matched as Awaited<typeof matched>);
          if (!handler) continue;
          if (isString(handler)) {
            if (handler === processed) continue;
            handler = { matcher: handler };
          }

          // If variant return an array of handlers,
          // we clone the matched result and branch the matching items
          if (Array.isArray(handler)) {
            const branchHandlers = Array.from(ownArrayValues(handler));
            if (!branchHandlers.length) continue;
            if (branchHandlers.length === 1) {
              handler = branchHandlers[0];
            } else {
              if (multiPass) throw new Error("multiPass can not be used together with array return variants");

              const clones = branchHandlers.map((h): VariantMatchedResult<Theme> => {
                const _processed = extensionValue<string>(h, "matcher") ?? processed;
                const _handlers = [h, ...handlers];
                const _variants = new Set(variants);
                _variants.add(v);
                return [result[0], _processed, _handlers, _variants];
              });
              return (await Promise.all(clones.map((c) => match(c)))).flat();
            }
          }

          result[1] = extensionValue<string>(handler, "matcher") ?? processed;
          prependOwn(handlers, handler);
          variants.add(v);
          applied = true;
          break;
        }
        if (!applied) break;

        if (handlers.length > 500) throw new Error(`Too many variants applied to "${raw}"`);
      }

      return [result];
    };

    return await match([raw, current || raw, [], new Set<Variant<Theme>>()]);
  }

  private applyVariants(parsed: ParsedUtil, variantHandlers = parsed[4], raw = parsed[1], selector = toEscapedSelector(raw), context?: Readonly<RuleContext<Theme>>): UtilObject[] {
    // Order by `order` only when there's more than one — a 0/1-length list is
    // already sorted, so skip the slice + sort allocations (the common case).
    const capturedHandlers = Array.from(ownArrayValues(variantHandlers), snapshotVariantHandler);
    const ordered = capturedHandlers.length > 1 ? capturedHandlers.sort((a, b) => (a.order || 0) - (b.order || 0)) : capturedHandlers;
    const config = this.getContextConfig(context);
    const postprocessors = toArray(config.postprocess);
    const initialVariantContext: VariantHandlerContext = {
      prefix: "",
      selector,
      pseudo: "",
      // Extension callbacks may edit tuples in place; rule bodies can be shared
      // across tokens, generators, or repeated constructCSS calls.
      entries: ordered.length || postprocessors.length ? clone(toArray(parsed[2])) : parsed[2],
    };
    const variantContextResult = ordered.length
      ? ordered.reduceRight(
          (previous, v) => (input: VariantHandlerContext) => {
            const inputEntries = extensionValue<CSSEntriesInput>(input, "entries") ?? [];
            const inputParent = extensionValue<string>(input, "parent");
            const inputParentOrder = extensionValue<number>(input, "parentOrder");
            const inputSelector = extensionValue<string>(input, "selector") ?? "";
            const entries = (v.body == null ? undefined : Reflect.apply(v.body, v.source, [inputEntries])) || inputEntries;
            const nextParent = v.parent || inputParent;

            const selector = v.selector == null ? undefined : Reflect.apply(v.selector, v.source, [inputSelector, entries]);

            return Reflect.apply(v.handle ?? defaultVariantHandler, v.source, [
              {
                ...input,
                entries,
                selector: selector ?? inputSelector,
                parent: nextParent,
                parentOrder: v.parentOrder ?? (nextParent === inputParent ? inputParentOrder : undefined),
                layer: v.layer || extensionValue(input, "layer"),
                sort: v.sort ?? extensionValue(input, "sort"),
              },
              previous,
            ]);
          },
          (input: VariantHandlerContext) => input,
        )(initialVariantContext)
      : initialVariantContext;

    const parent = extensionValue<string>(variantContextResult, "parent");
    const parentOrder = extensionValue<number>(variantContextResult, "parentOrder");

    const obj: UtilObject = {
      selector: [extensionValue<string>(variantContextResult, "prefix") ?? "", extensionValue<string>(variantContextResult, "selector") ?? "", extensionValue<string>(variantContextResult, "pseudo") ?? ""].join(""),
      entries: extensionValue<CSSEntriesInput>(variantContextResult, "entries") ?? [],
      parent,
      layer: extensionValue(variantContextResult, "layer"),
      sort: extensionValue(variantContextResult, "sort"),
      noMerge: extensionValue(variantContextResult, "noMerge"),
    };
    if (parent != null && parentOrder != null) this._utilParentOrders.set(obj, parentOrder);

    let utilities: UtilObject[] = [obj];
    for (const p of ownArrayValues(postprocessors)) {
      const result: UtilObject[] = [];
      for (const util of utilities) {
        const parentOrder = this._utilParentOrders.get(util);
        const originalParent = util.parent;
        if (parentOrder != null) this._utilParentOrders.delete(util);
        const processed = p(util);
        if (Array.isArray(processed)) {
          for (const item of ownArrayValues(processed)) {
            if (item == null) continue;
            if (parentOrder != null && item.parent === originalParent) this._utilParentOrders.set(item, parentOrder);
            appendOwn(result, item);
          }
        } else {
          const item = processed || util;
          if (parentOrder != null && item.parent === originalParent) this._utilParentOrders.set(item, parentOrder);
          appendOwn(result, item);
        }
      }
      utilities = result;
    }
    return utilities;
  }

  constructCustomCSS(context: Readonly<RuleContext<Theme>>, body: CSSObjectInput | CSSEntriesInput, overrideSelector?: string): string {
    const normalizedBody = normalizeCSSEntries(body);
    return this.constructNormalizedCSS(context, normalizedBody, overrideSelector);
  }

  private constructNormalizedCSS(context: Readonly<RuleContext<Theme>>, normalizedBody: CSSEntriesInput | string, overrideSelector?: string): string {
    if (isString(normalizedBody)) return normalizedBody;

    const declarations: CSSEntries = [];
    for (let index = 0; index < normalizedBody.length; index++) {
      if (!Object.hasOwn(normalizedBody, index)) continue;
      const entry = normalizedBody[index];
      if (!Object.hasOwn(entry, 0)) continue;
      const key = entry[0];
      if (typeof key === "string") appendOwn(declarations, entry as CSSEntries[number]);
      else if (key === symbols.body) appendOwn(declarations, [VirtualKey, Object.hasOwn(entry, 1) ? (entry[1] as string) : undefined]);
    }

    const parts = this.applyVariants([0, overrideSelector || context.rawSelector, declarations, undefined, context.variantHandlers], undefined, undefined, undefined, context)
      .map((util): ConstructedCSSPart => {
        const { selector, entries, parent, layer, sort, noMerge } = util;
        return {
          body: entriesToCss(entries),
          layer,
          noMerge,
          parent,
          parentOrder: this._utilParentOrders.get(util),
          selector,
          sort,
        };
      })
      .filter((part) => !!part.body);
    if (!parts.length) return "";
    const rendered = parts
      .map((part) => {
        const rule = `${part.selector}{${part.body}}`;
        return part.parent ? wrapWithParents(part.parent, rule) : rule;
      })
      .join("");
    const target = context as RuleContext<Theme>;
    let results = this._constructedCSSResults.get(target);
    if (!results) {
      results = new Map();
      this._constructedCSSResults.set(target, results);
    }
    let tracked = rendered;
    if (results.has(tracked)) {
      // Primitive strings cannot carry provenance. Add CSS-whitespace-only
      // identity when two constructCSS calls render identically so discarded
      // calls cannot donate metadata to a later returned value.
      const identity = (++this._constructedCSSSequence).toString(2).replaceAll("0", " ").replaceAll("1", "\t");
      tracked = `${rendered}\n${identity}\n`;
    }
    results.set(tracked, parts);
    return tracked;
  }

  async parseUtil(input: string | VariantMatchedResult<Theme>, context: RuleContext<Theme>, internal = false, shortcutPrefix?: string | string[] | undefined): Promise<(ParsedUtil | RawUtil)[] | undefined> {
    return this.parseUtilWithOwnership(input, context, internal, shortcutPrefix);
  }

  private async parseUtilWithOwnership(input: string | VariantMatchedResult<Theme>, context: RuleContext<Theme>, internal = false, shortcutPrefix?: string | string[], originalInput = isString(input) ? input : input[0], ownedPrefix?: string): Promise<(ParsedUtil | RawUtil)[] | undefined> {
    // Capture before callbacks or asynchronous variant matching can rewrite the input.
    const originalDeclaration = !parseClassToken((ownedPrefix ?? "") + originalInput).keyword;
    await Promise.resolve();
    const hadOwnContextRules = Object.hasOwn(context, "rules");
    const initialContextRules = context.rules;
    const initialContextRulesLength = initialContextRules?.length;
    const contextConfig = this.getContextConfig(context);
    if (contextConfig === this.config && !this._generationContexts.has(context)) this.ensureRuleIndexesCurrent(true);
    const config = this.getContextConfig(context);
    const tracksCurrentPreparedConfig = config === this.config && this._preparedConfigMutable && !this._generationContexts.has(context);
    const runtimeRevision = this._runtimeRevision;

    const parse = async (matched: VariantMatchedResult<Theme>): Promise<(ParsedUtil | RawUtil)[] | undefined> => {
      const [raw, processed, variantHandlers] = matched;
      if (!originalDeclaration || parseClassToken((ownedPrefix ?? "") + processed).keyword) return;
      if (config.details) context.rules = context.rules ?? [];

      // Avoid context pollution in loop with await
      const scopeContext: RuleContext<Theme> = {
        ...context,
        currentSelector: processed,
        variantHandlers,
        variantMatch: matched,
      };
      this._contextConfigs.set(scopeContext, config);
      let shortcutConstructContext: RuleContext<Theme> | undefined;
      scopeContext.constructCSS = (...args) => {
        if (!internal || !context.variantHandlers.length) return this.constructCustomCSS(scopeContext, ...args);
        const normalizedBody = normalizeCSSEntries(args[0]);
        if (!isString(normalizedBody) && lastShortcutNoMergeValue(normalizedBody)) {
          return this.constructNormalizedCSS(scopeContext, normalizedBody, args[1]);
        }
        if (!shortcutConstructContext) {
          shortcutConstructContext = {
            ...scopeContext,
            variantHandlers: mergeShortcutVariantHandlers(scopeContext.variantHandlers, context.variantHandlers),
          };
          this._contextConfigs.set(shortcutConstructContext, config);
        }
        const rendered = this.constructNormalizedCSS(shortcutConstructContext, normalizedBody, args[1]);
        const constructed = this._constructedCSSResults.get(shortcutConstructContext)?.get(rendered);
        if (constructed) {
          let results = this._constructedCSSResults.get(scopeContext);
          if (!results) {
            results = new Map();
            this._constructedCSSResults.set(scopeContext, results);
          }
          results.set(rendered, constructed);
        }
        return rendered;
      };

      // A shortcut expansion omits its preset prefix by design. Find the
      // highest-priority static rule whose own prefix overlaps the shortcut;
      // ordinary token matching keeps the O(1) exact lookup.
      let staticMatch = config.rulesStaticMap[processed];
      if (shortcutPrefix) {
        staticMatch = undefined;
        const shortcutPrefixes = toArray(shortcutPrefix);
        for (let index = config.rules.length - 1; index >= 0; index--) {
          const rule = config.rules[index];
          if (!isStaticRule(rule) || rule[0] !== processed) continue;
          const prefixes = ruleMetaValue(rule[2], "prefix");
          if (!prefixes || toArray(prefixes).some((prefix) => shortcutPrefixes.includes(prefix))) {
            staticMatch = rule;
            break;
          }
        }
      }
      let staticPending = staticMatch;
      const resolveStatic = () => {
        const rule = staticPending;
        staticPending = undefined;
        if (!rule?.[1] || (!internal && ruleMetaValue(rule[2], "internal"))) return undefined;
        if (!internal && (config.unmatched === "warn" || config.unmatched === "error")) this._matchedStaticContexts.add(context);
        return this.resolveCSSResult(raw, rule[1], rule, scopeContext, runtimeRevision);
      };

      // Dispatch by property prefix: a `prop:value` token only scans its prefix
      // bucket (+ the prefix-less fallback) instead of all ~300 dynamic rules.
      // Each bucket preserves scan order, so priority is identical to a full scan.
      const colon = processed.indexOf(":");
      const dynamicIndex = this.getDynamicIndex(config);
      const candidates = (colon > 0 && dynamicIndex.map.get(processed.slice(0, colon))) || dynamicIndex.fallback;

      // match rules
      for (const rule of candidates) {
        const [matcher, handler, meta] = rule;
        if ((ruleMetaValue(staticPending?.[2], "__index") ?? -1) > (ruleMetaValue(meta, "__index") ?? -1)) {
          const resolved = resolveStatic();
          if (resolved) return resolved;
        }

        // ignore internal rules
        if (ruleMetaValue(meta, "internal") && !internal) continue;

        // Match every applicable prefix in author order. Overlapping prefixes
        // such as `x` and `xy` may produce different matcher inputs.
        let unprefixedCandidates = [processed];
        const metaPrefix = ruleMetaValue(meta, "prefix");
        if (metaPrefix) {
          const prefixes = toArray(metaPrefix);
          if (shortcutPrefix) {
            const shortcutPrefixes = toArray(shortcutPrefix);
            if (!prefixes.some((i) => shortcutPrefixes.includes(i))) continue;
          } else {
            unprefixedCandidates = prefixes.filter((prefix) => processed.startsWith(prefix)).map((prefix) => processed.slice(prefix.length));
            if (!unprefixedCandidates.length) continue;
          }
        }

        for (const unprefixed of unprefixedCandidates) {
          // match rule
          const match = matchRegex(unprefixed, matcher);
          if (!match) continue;

          // Sync fast path: only await handlers that actually return a thenable.
          const handled = handler(match, scopeContext);
          const pending = snapshotThenable(handled);
          let result = pending ? await pending : (handled as Awaited<typeof handled>);
          if (!result) continue;

          // Handle generator result
          if (typeof result === "object" || typeof result === "function") {
            const asyncIterator = !Array.isArray(result) ? extensionValue<() => AsyncIterator<CSSValueInput | string>>(result, Symbol.asyncIterator) : undefined;
            if (asyncIterator) {
              const entries: (CSSValueInput | string)[] = [];
              // Native iteration captures next, validates steps, and reads each value once.
              for await (const value of { [Symbol.asyncIterator]: () => Reflect.apply(asyncIterator, result, []) }) {
                if (value) appendOwn(entries, value);
              }
              result = entries;
            } else {
              const iterator = !Array.isArray(result) ? extensionValue<() => Iterator<CSSValueInput | string>>(result, Symbol.iterator) : undefined;
              if (iterator) {
                const entries: (CSSValueInput | string)[] = [];
                for (const value of { [Symbol.iterator]: () => Reflect.apply(iterator, result, []) }) {
                  if (value != null) appendOwn(entries, value);
                }
                result = entries;
              }
            }
          }

          const resolvedResult = this.resolveCSSResult(raw, result as CSSValueInput | string | (CSSValueInput | string)[], rule, scopeContext, runtimeRevision);
          if (resolvedResult) {
            return resolvedResult;
          }
        }
      }

      return resolveStatic();
    };

    let parsed: (ParsedUtil | RawUtil)[] | undefined;
    // A wrapper distinguishes throwing undefined from successful parsing.
    let failure: [error: unknown] | undefined;
    try {
      const variantResults = isString(input) ? await this.matchVariantsForConfig(input, undefined, config) : [input];
      // Common case is a single variant result — skip the Promise.all/flat alloc.
      parsed = variantResults.length === 1 ? await parse(variantResults[0]) : (await Promise.all(variantResults.map(parse))).flat().filter(notNull);
    } catch (error) {
      // Obsolete failures need the same prepared-config retry as successful work.
      failure = [error];
    }
    if (tracksCurrentPreparedConfig) {
      this.ensureRuleIndexesCurrent(true);
      if (this.config === config && this._runtimeRevision !== runtimeRevision) {
        if (initialContextRules && initialContextRulesLength !== undefined) {
          initialContextRules.length = initialContextRulesLength;
          context.rules = initialContextRules;
        } else if (hadOwnContextRules) {
          context.rules = initialContextRules;
        } else {
          delete context.rules;
        }
        return this.parseUtilWithOwnership(input, context, internal, shortcutPrefix, originalInput, ownedPrefix);
      }
    }
    if (failure) throw failure[0];
    if (!parsed?.length) return undefined;

    return parsed;
  }

  private resolveCSSResult = (raw: string, result: CSSValueInput | string | (CSSValueInput | string)[], rule: Rule<Theme>, context: RuleContext<Theme>, runtimeRevision: number) => {
    const entries = normalizeCSSValues(result).filter((i) => i.length) as (string | CSSEntriesInput)[];
    if (entries.length) {
      const config = this.getContextConfig(context);
      // A failed parallel branch can trigger a retry while siblings still run.
      // Those obsolete siblings must not append to the retry's shared details.
      if (config.details && (config !== this.config || runtimeRevision === this._runtimeRevision)) appendOwn(context.rules!, rule);
      if (config === this.config && runtimeRevision === this._runtimeRevision) context.generator.activatedRules.add(rule);
      const meta = rule[2];
      const ruleIndex = ruleMetaValue(meta, "__index")!;
      const outputGroup = {};
      let outputIndex = 0;
      const recordOutput = <T extends ParsedUtil | RawUtil>(parsed: T): T => {
        this._parsedOutputOrders.set(parsed, { group: outputGroup, index: outputIndex++ });
        return parsed;
      };

      return entries.flatMap((css): (ParsedUtil | RawUtil)[] => {
        if (isString(css)) {
          const constructed = this._constructedCSSResults.get(context)?.get(css);
          if (constructed) {
            return constructed.map((part) => {
              const rawUtil: RawUtil = [ruleIndex, part.body, meta];
              this._rawUtilMetadata.set(rawUtil, part);
              return recordOutput(rawUtil);
            });
          }
          return [recordOutput<RawUtil>([ruleIndex, css, meta])];
        }

        // Extract variants from special symbols
        const resolvedEntries: CSSEntriesInput = [];
        let variants = context.variantHandlers;
        let entryMeta = meta;
        const setVariant = (variant: (typeof variants)[number]) => {
          variants = [variant, ...variants];
        };
        // A rule's selector transform describes how its declarations attach to
        // the styled element, so it has to receive that element last — after
        // the token's own conditions have shaped it. Prepended like the others
        // it would wrap first, and a suffix such as `:hover` would land on the
        // wrapper's target (`:where(.x>:not(:last-child)):hover`, the hovered
        // child) instead of the subject.
        const appendVariant = (variant: (typeof variants)[number]) => {
          variants = [...variants, variant];
        };
        const setMeta = (partial: Partial<RuleMeta>) => {
          entryMeta = {
            ...entryMeta,
            ...partial,
          };
        };
        for (let index = 0; index < css.length; index++) {
          if (!Object.hasOwn(css, index)) continue;
          const entry = css[index];
          const key = Object.hasOwn(entry, 0) ? entry[0] : undefined;
          const ownValue = () => (Object.hasOwn(entry, 1) ? entry[1] : undefined);
          switch (key) {
            case symbols.variants: {
              const value = ownValue() as VariantHandler[] | ((handlers: VariantHandler[]) => VariantHandler[]);
              if (typeof value === "function") {
                // List edits apply to this output only, not the context or
                // sibling outputs that still reference its matched handlers.
                const updated = value([...ownArrayValues(variants)]);
                if (updated) variants = [...ownArrayValues(updated)];
              } else {
                variants = [...ownArrayValues(value), ...variants];
              }
              break;
            }
            case symbols.parent:
              setVariant({ parent: ownValue() as string });
              break;
            case symbols.selector:
              appendVariant({ selector: ownValue() as (selector: string) => string });
              break;
            case symbols.layer:
              setVariant({ layer: ownValue() as string });
              break;
            case symbols.sort:
              setMeta({ sort: ownValue() as number });
              break;
            case symbols.noMerge:
              setMeta({ noMerge: ownValue() as boolean });
              break;
            case symbols.noScope:
              setMeta({ noScope: ownValue() as boolean });
              break;
            case symbols.shortcutsNoMerge:
              appendOwn(resolvedEntries, entry);
              break;
            case symbols.body:
              appendOwn(resolvedEntries, [VirtualKey, ownValue() as string]);
              break;
            default:
              if (isString(key)) appendOwn(resolvedEntries, entry as CSSEntries[number]);
          }
        }

        return [recordOutput<ParsedUtil>([ruleIndex, raw, resolvedEntries, entryMeta, variants])];
      });
    }
  };

  stringifyUtil(parsed?: ParsedUtil | RawUtil, context?: RuleContext<Theme>): StringifiedUtil<Theme>[] | undefined {
    if (!parsed) return;
    const config = this.getContextConfig(context);
    if (isRawUtil(parsed)) {
      const constructed = this._rawUtilMetadata.get(parsed);
      let ruleMeta = parsed[2];
      if (constructed?.layer !== undefined || constructed?.sort !== undefined) {
        const meta = { ...(parsed[2] ?? {}) };
        const metaLayer = ruleMetaValue(parsed[2], "layer");
        const metaSort = ruleMetaValue(parsed[2], "sort");
        delete meta.layer;
        delete meta.sort;
        ruleMeta = { ...meta, layer: constructed.layer ?? metaLayer, sort: constructed.sort ?? metaSort };
      }
      const stringified: StringifiedUtil<Theme> = [parsed[0], constructed?.selector, constructed?.body ?? parsed[1], constructed?.parent, ruleMeta, config.details ? context : undefined, constructed?.noMerge];
      this.transferOutputOrder(parsed, stringified);
      this.recordStringifiedContext(stringified, context);
      if (constructed?.parent != null && constructed.parentOrder != null) this._stringifiedParentOrders.set(stringified, constructed.parentOrder);
      return [stringified];
    }

    const utilities = this.applyVariants(parsed, undefined, undefined, undefined, context);
    const result: StringifiedUtil<Theme>[] = [];
    for (const util of utilities) {
      const { selector, entries, parent, layer: variantLayer, sort: variantSort, noMerge } = util;
      const body = entriesToCss(entries);

      if (!body) continue;

      // Reuse the rule's own meta when the variant chain contributes no layer/sort
      // override — the common case. `StringifiedUtil.meta` is read-only downstream,
      // so this avoids allocating a fresh meta object per util. Only rebuild (and
      // split out layer/sort) when a variant actually overrides one of them.
      let ruleMeta = parsed[3];
      if (variantLayer !== undefined || variantSort !== undefined) {
        const { layer: metaLayer, sort: metaSort, ...meta } = parsed[3] ?? {};
        ruleMeta = { ...meta, layer: variantLayer ?? metaLayer, sort: variantSort ?? metaSort };
      }
      const stringified: StringifiedUtil<Theme> = [parsed[0], selector, body, parent, ruleMeta, config.details ? context : undefined, noMerge];
      this.transferOutputOrder(parsed, stringified);
      this.recordStringifiedContext(stringified, context);
      const parentOrder = this._utilParentOrders.get(util);
      if (parent != null && parentOrder != null) this._stringifiedParentOrders.set(stringified, parentOrder);
      appendOwn(result, stringified);
    }
    return result;
  }

  async expandShortcut(input: string, context: RuleContext<Theme>, depth = 5): Promise<ExpansionResult | undefined> {
    await Promise.resolve();
    return this.expandConfiguredExpansions(input, context, depth, this.getContextConfig(context).shortcuts, "shortcut");
  }

  private async expandMatchedShortcut(context: RuleContext<Theme>, depth = 5): Promise<InternalExpansionResult | typeof EXPANSION_LEAF_LIMIT | undefined> {
    const config = this.getContextConfig(context);
    const authority: ExpansionAuthority<Theme> = { config };
    return this.withExpansionBudget((budget) => this.expandConfiguredExpansionsForInput(context.variantMatch, context, depth, config.shortcuts, "shortcut", undefined, undefined, authority, budget));
  }

  private async withExpansionBudget<T>(expand: (budget: ExpansionBudget<Theme>) => Promise<T>): Promise<T | typeof EXPANSION_LEAF_LIMIT> {
    const budget: ExpansionBudget<Theme> = { leaves: 0, exceeded: false, prepared: new Map() };
    try {
      return await expand(budget);
    } catch (error) {
      if (error === EXPANSION_LEAF_LIMIT) return EXPANSION_LEAF_LIMIT;
      throw error;
    }
  }

  async expandConfiguredExpansions(
    input: string,
    context: RuleContext<Theme>,
    depth: number,
    entries: ExpansionEntry<Theme>[],
    label: "shortcut",
    fallback?: (input: string, context: RuleContext<Theme>, depth: number) => Promise<ExpansionResult | undefined>,
    inheritedPrefix?: string,
  ): Promise<ExpansionResult | undefined> {
    await Promise.resolve();
    const config = this.getContextConfig(context);
    if (config === this.config && !this._generationContexts.has(context)) this.ensureRuleIndexesCurrent(true);
    const authority: ExpansionAuthority<Theme> | undefined = entries === config.shortcuts && inheritedPrefix === undefined ? { config } : undefined;
    const expanded = await this.withExpansionBudget((budget) => this.expandConfiguredExpansionsForInput(input, context, depth, entries, label, fallback, inheritedPrefix, authority, budget));
    if (!expanded || expanded === EXPANSION_LEAF_LIMIT) return;
    const result: ExpansionResult = [expanded[0], expanded[1]];
    this._expansionPrefixes.set(result, expanded[2]);
    this._expansionPrefixes.set(result[0], expanded[2]);
    return result;
  }

  private async expandConfiguredExpansionsForInput(
    input: string | VariantMatchedResult<Theme>,
    context: RuleContext<Theme>,
    depth: number,
    entries: ExpansionEntry<Theme>[],
    label: "shortcut",
    fallback?: (input: string, context: RuleContext<Theme>, depth: number) => Promise<ExpansionResult | undefined>,
    inheritedPrefix?: string,
    authority?: ExpansionAuthority<Theme>,
    budget: ExpansionBudget<Theme> = { leaves: 0, exceeded: false, prepared: new Map() },
  ): Promise<InternalExpansionResult | undefined> {
    if (budget.exceeded) throw EXPANSION_LEAF_LIMIT;
    if (depth <= 0) return;
    const config = this.getContextConfig(context);
    let prepared = budget.prepared.get(entries);
    if (!prepared) {
      const configured = toArray(entries);
      prepared = { index: configured.length ? this.getExpansionIndex(configured, entries === config.shortcuts) : undefined };
      budget.prepared.set(entries, prepared);
    }
    const { index } = prepared;
    if (!index) return;

    const normalizedInput = isString(input) ? input : input[1];
    const recordExpansion = config.details
      ? (entry: ExpansionEntry<Theme>) => {
          context.shortcuts = context.shortcuts ?? [];
          appendOwn(context.shortcuts, entry as Shortcut<Theme>);
        }
      : noop;

    let meta: RuleMeta | undefined;
    let result: string | ExpansionValue[] | undefined;
    let stringResult: Array<{ prefix: string | undefined; value: string }> | undefined;
    let inlineResult: ExpansionInlineValue[] | undefined;
    let matchedPrefix = inheritedPrefix;

    let staticHit: StaticExpansionHit<Theme> | undefined;
    const staticHits = index.statics.get(normalizedInput);
    if (staticHits) {
      for (const hit of staticHits) {
        if (hit.requiresPrefixes && !(inheritedPrefix && hit.requiresPrefixes.includes(inheritedPrefix))) continue;
        if (authority && !authority.shortcuts) authority.shortcuts = this.currentShortcutSnapshot(config);
        if (!hit.entry[1]) continue;
        staticHit = hit;
        break;
      }
    }
    const staticOrder = staticHit ? staticHit.order : Number.POSITIVE_INFINITY;

    // Entries without a prefix all try this same single candidate; sharing it
    // keeps the scan from allocating per entry. The prefix branch below builds
    // its own list and never mutates this one.
    const defaultCandidates: Array<{ prefix: string | undefined; value: string }> = [{ prefix: inheritedPrefix, value: normalizedInput }];
    expansionLoop: for (const { entry, order } of index.dynamics) {
      if (order >= staticOrder) break;
      const entryMeta = Object.hasOwn(entry, 2) ? entry[2] : undefined;
      let unprefixedCandidates = defaultCandidates;
      const entryPrefix = ruleMetaValue(entryMeta, "prefix");
      if (entryPrefix) {
        const prefixes = toArray(entryPrefix);
        unprefixedCandidates = prefixes.filter((prefix) => normalizedInput.startsWith(prefix)).map((prefix) => ({ prefix, value: normalizedInput.slice(prefix.length) }));
        if (inheritedPrefix && prefixes.includes(inheritedPrefix)) appendOwn(unprefixedCandidates, { prefix: inheritedPrefix, value: normalizedInput });
        if (!unprefixedCandidates.length) continue;
      }

      for (const candidate of unprefixedCandidates) {
        if (authority && !authority.shortcuts) authority.shortcuts = this.currentShortcutSnapshot(config);
        if (isString(entry[0])) {
          // The matcher mutated into a name after indexing; the next cache
          // reset re-buckets it. Until then, match it as the string it now is.
          if (entry[0] !== candidate.value) continue;
          result = entry[1] as string | ExpansionValue[];
        } else {
          const match = matchRegex(candidate.value, entry[0]);
          if (match) result = (entry[1] as DynamicExpansionMatcher<Theme>)(match, context);
        }
        if (!result) continue;
        matchedPrefix = candidate.prefix;
        meta = meta || entryMeta;
        recordExpansion(entry);
        break expansionLoop;
      }
    }

    if (!result && staticHit) {
      const entry = staticHit.entry;
      result = entry[1] as string | ExpansionValue[];
      if (result) {
        matchedPrefix = staticHit.kind === "fixed" ? staticHit.prefix : inheritedPrefix;
        meta = Object.hasOwn(entry, 2) ? (entry[2] as RuleMeta | undefined) : undefined;
        recordExpansion(entry);
      }
    }

    if (result) {
      const expansionValues = [...ownArrayValues(toArray(result))];
      stringResult = expansionValues
        .filter((value): value is string => isString(value))
        .flatMap((value) => splitClassTokens(expandVariantGroup(expandClassGroups(value.trim()), config.separators)))
        .map((value) => ({ prefix: matchedPrefix, value }));
      inlineResult = expansionValues.filter((value): value is Exclude<ExpansionValue, string> => !isString(value)).map((value) => ({ handles: [], value }));
      countExpansionLeaves(budget, inlineResult.length);
    }

    if (!result && isString(input)) {
      const matched = await this.matchVariantsForConfig(input, undefined, config);
      for (const match of matched) {
        const [raw, inputWithoutVariant, handles] = match;
        if (raw !== inputWithoutVariant) {
          // Its strings are expanded again below and counted there; only its inline members end here.
          const expanded = await this.expandConfiguredExpansionsForInput(inputWithoutVariant, context, depth - 1, entries, label, fallback, inheritedPrefix, authority, { leaves: 0, exceeded: false, prepared: budget.prepared });
          if (expanded) {
            const expandedPrefixes = this._expansionPrefixes.get(expanded) ?? [];
            // The grammar puts `!` before conditions, so `b!` over `d:flex@hover` must give `d:flex!@hover`;
            // a plain replace would append it after the member's own conditions, where nothing matches.
            const outer = parseClassToken(raw);
            const applyOuter =
              outer.important && outer.body === inputWithoutVariant
                ? (item: string) => {
                    const member = parseClassToken(item);
                    return `${member.body}!${[...member.conditions, ...outer.conditions].map((condition) => `@${condition}`).join("")}`;
                  }
                : // A function replacer keeps `$` sequences in the expansion literal.
                  (item: string) => raw.replace(inputWithoutVariant, () => item);
            stringResult = stringResult ?? [];
            for (let index = 0; index < expanded[0].length; index++) {
              const item = expanded[0][index];
              if (isString(item)) {
                appendOwn(stringResult, {
                  prefix: expandedPrefixes[index] ?? inheritedPrefix,
                  value: applyOuter(item),
                });
              }
            }
            inlineResult = inlineResult ?? [];
            const inherited = (expanded[0].filter((i) => !isString(i)) as ExpansionInlineValue[]).map((item) => {
              return { handles: [...item.handles, ...handles], value: item.value };
            });
            countExpansionLeaves(budget, inherited.length);
            appendOwnValues(inlineResult, inherited);
          }
        }
      }
    }

    if (!stringResult?.length && !inlineResult?.length) return;

    const seenStrings = new Map<string | undefined, Set<string>>();
    const uniqueStrings = (stringResult ?? []).filter(({ prefix, value }) => {
      let values = seenStrings.get(prefix);
      if (!values) {
        values = new Set();
        seenStrings.set(prefix, values);
      }
      if (values.has(value)) return false;
      values.add(value);
      return true;
    });
    // Depth first, one member at a time: the leaf count then stops a runaway token before its later
    // branches start, instead of after every branch has been expanded.
    const resolvedStrings: Array<{ prefix: string | undefined; value: string | ExpansionInlineValue }> = [];
    for (const { prefix, value } of uniqueStrings) {
      const nested = await this.expandConfiguredExpansionsForInput(value, context, depth - 1, entries, label, fallback, prefix, authority, budget);
      const fallbackResult = nested ? undefined : await fallback?.(value, context, depth - 1);
      const expanded = nested ?? fallbackResult;
      if (!nested) countExpansionLeaves(budget, fallbackResult ? fallbackResult[0].length : 1);
      if (!expanded) {
        appendOwn(resolvedStrings, { prefix, value });
        continue;
      }
      const expandedPrefixes = this._expansionPrefixes.get(expanded) ?? [];
      const fallbackOwnership = fallbackResult && this._expansionOwnership.get(fallbackResult[0]);
      const ownsFallback = fallbackOwnership?.authority.config === config && !!fallbackOwnership.authority.shortcuts && isRuleSnapshotCurrent(config.shortcuts as unknown as Rule<Theme>[], fallbackOwnership.authority.shortcuts);
      for (let index = 0; index < expanded[0].length; index++) {
        const expandedValue = expanded[0][index];
        appendOwn(resolvedStrings, {
          // A caller fallback can return declarations, but cannot donate the
          // enclosing shortcut's prefix to a handmade bare leaf.
          prefix: nested ? (expandedPrefixes[index] ?? prefix) : ownsFallback && fallbackOwnership.leaves[index] === expandedValue ? fallbackOwnership.prefixes[index] : undefined,
          value: expandedValue,
        });
      }
    }
    const resolved = [...resolvedStrings, ...(inlineResult ?? []).map((value) => ({ prefix: matchedPrefix, value }))].filter(({ value }) => !!value);
    const leaves = resolved.map(({ value }) => value);
    const prefixes = resolved.map(({ prefix }) => prefix);
    this._expansionPrefixes.set(leaves, prefixes);
    const expanded: InternalExpansionResult = [leaves, meta, prefixes];
    this._expansionPrefixes.set(expanded, prefixes);
    if (authority) this._expansionOwnership.set(leaves, { authority, leaves: [...leaves], prefixes: [...prefixes] });
    return expanded;
  }

  async stringifyShortcuts(parent: VariantMatchedResult<Theme>, context: RuleContext<Theme>, expanded: (string | ExpansionInlineValue)[], meta?: RuleMeta, _matchedPrefixes?: ExpansionPrefixes): Promise<StringifiedUtil<Theme>[] | undefined> {
    await Promise.resolve();
    const config = this.getContextConfig(context);
    const runtimeRevision = this._runtimeRevision;
    const pendingWarnings: Array<[number, string]> = [];
    meta = { ...meta, layer: ruleMetaValue(meta, "layer") ?? config.shortcutsLayer };
    const ownership = this._expansionOwnership.get(expanded);
    const ownsExpansion = this._contextConfigs.get(context) === config && ownership?.authority.config === config && !!ownership.authority.shortcuts && isRuleSnapshotCurrent(config.shortcuts as unknown as Rule<Theme>[], ownership.authority.shortcuts);
    // Public metadata is descriptive only. An external or edited list cannot
    // claim the prefix of a registered shortcut's original expansion.
    type SegmentEntry = [entries: CSSEntriesInput, noMerge: boolean, sort: number, ruleIndex: number];
    interface SelectorSegment {
      entries: SegmentEntry[];
      noScope: boolean;
      parent: string | undefined;
      parentOrder: number | undefined;
      selector: string;
    }
    interface LayerSegments {
      ordered: SelectorSegment[];
      streams: Map<string | undefined, SelectorSegment[]>;
    }
    const layerMap = new BetterMap<string | undefined, LayerSegments>();

    const parsed = (
      await Promise.all(
        expanded.map(async (i, index) => {
          const result = isString(i)
            ? // rule
              ((await this.parseUtilWithOwnership(i, context, true, ownsExpansion && ownership.leaves[index] === i ? ownership.prefixes[index] : undefined, i, ownsExpansion && ownership.leaves[index] === i ? ownership.prefixes[index] : undefined)) as (ParsedUtil | RawUtil)[])
            : // inline CSS value from an expansion
              [[Number.POSITIVE_INFINITY, "{inline}", normalizeCSSEntries(i.value), undefined, i.handles] as ParsedUtil];

          if (!result && config.warn) appendOwn(pendingWarnings, [index, `unmatched utility "${i}" in shortcut "${parent[1]}"`]);
          return result || [];
        }),
      )
    )
      .flat(1)
      .filter(Boolean)
      // Shortcut declaration grouping historically follows rule priority, not
      // the authored order of class names in the shortcut body.
      .sort((a, b) => a[0] - b[0]);

    // Async rule handlers above complete independently. Keep tooling details in
    // resolved rule order instead of exposing timing-dependent completion order.
    if (config.details && context.rules && context.rules.length > 1) {
      context.rules.sort((a, b) => (ruleMetaValue(a[2], "__index") ?? Number.POSITIVE_INFINITY) - (ruleMetaValue(b[2], "__index") ?? Number.POSITIVE_INFINITY));
    }

    const [raw, , parentVariants] = parent;
    const hasRawOutput = parsed.some(isRawUtil);
    const shortcutOutputGroup = {};
    let shortcutOutputIndex = 0;
    const directStringifiedUtil: StringifiedUtil<Theme>[] = [];
    const recordShortcutOutput = (stringified: StringifiedUtil<Theme>) => {
      const components = this._shortcutMergeOrders.get(stringified)?.components;
      if (!components?.length) {
        this._stringifiedOutputOrders.set(stringified, { group: shortcutOutputGroup, index: shortcutOutputIndex++ });
        return;
      }

      let firstOrder: AuthoredOutputOrder | undefined;
      for (const component of components) {
        const order = { group: shortcutOutputGroup, index: shortcutOutputIndex++ };
        firstOrder ??= order;
        this._stringifiedOutputOrders.set(component, order);
      }
      if (firstOrder) this._stringifiedOutputOrders.set(stringified, firstOrder);
    };

    for (const item of parsed) {
      if (isRawUtil(item)) {
        const constructed = this._rawUtilMetadata.get(item);
        const stringifiedMeta: RuleMeta = {
          ...item[2],
          ...meta,
          layer: constructed?.layer ?? ruleMetaValue(meta, "layer"),
          sort: constructed?.sort ?? ruleMetaValue(meta, "sort") ?? ruleMetaValue(item[2], "sort"),
        };
        const stringified: StringifiedUtil<Theme> = [item[0], constructed?.selector, constructed?.body ?? item[1], constructed?.parent, stringifiedMeta, config.details ? context : undefined, constructed?.noMerge];
        this.recordStringifiedContext(stringified, context);
        if (constructed?.parent != null && constructed.parentOrder != null) this._stringifiedParentOrders.set(stringified, constructed.parentOrder);
        recordShortcutOutput(stringified);
        appendOwn(directStringifiedUtil, stringified);
        continue;
      }

      const shortcutNoMerge = lastShortcutNoMergeValue(item[2]);
      const variants = shortcutNoMerge ? item[4] : mergeShortcutVariantHandlers(item[4], parentVariants);
      for (const util of this.applyVariants(item, variants, raw, undefined, context)) {
        const { selector, entries, parent, sort, noMerge, layer } = util;
        const effectiveNoMerge = !!(noMerge ?? ruleMetaValue(meta, "noMerge") ?? ruleMetaValue(item[3], "noMerge"));
        const effectiveNoScope = !!(ruleMetaValue(meta, "noScope") ?? ruleMetaValue(item[3], "noScope"));
        const metaSort = ruleMetaValue(meta, "sort");
        const metaLayer = ruleMetaValue(meta, "layer");
        const effectiveSort = shortcutNoMerge ? (metaSort ?? 0) : (sort ?? metaSort ?? ruleMetaValue(item[3], "sort") ?? 0);
        if (hasRawOutput) {
          const body = entriesToCss(entries);
          if (!body) continue;
          const stringified: StringifiedUtil<Theme> = [item[0], selector, body, parent, { ...meta, noMerge: effectiveNoMerge, noScope: effectiveNoScope, sort: effectiveSort, layer: layer ?? metaLayer }, config.details ? context : undefined, undefined];
          this.recordStringifiedContext(stringified, context);
          const parentOrder = this._utilParentOrders.get(util);
          if (parent != null && parentOrder != null) this._stringifiedParentOrders.set(stringified, parentOrder);
          recordShortcutOutput(stringified);
          appendOwn(directStringifiedUtil, stringified);
          continue;
        }
        const layerSegments = layerMap.getFallback(layer ?? metaLayer, { ordered: [], streams: new Map() });
        let stream = layerSegments.streams.get(parent);
        if (!stream) {
          stream = [];
          layerSegments.streams.set(parent, stream);
        }
        let segment = stream[stream.length - 1];
        if (!segment || segment.selector !== selector || segment.noScope !== effectiveNoScope) {
          segment = { entries: [], noScope: effectiveNoScope, parent, parentOrder: undefined, selector };
          appendOwn(stream, segment);
          appendOwn(layerSegments.ordered, segment);
        }
        appendOwn(segment.entries, [entries, effectiveNoMerge, effectiveSort, item[0]]);
        const parentOrder = this._utilParentOrders.get(util);
        if (parentOrder != null && (segment.parentOrder == null || parentOrder < segment.parentOrder)) segment.parentOrder = parentOrder;
      }
    }
    const groupedStringifiedUtil = layerMap.flatMap((layerSegments, layer) => {
      const grouped = layerSegments.ordered.map(({ entries: segmentEntries, noScope, parentOrder, selector, parent: joinedParents }) => {
        const stringify = (flatten: boolean, noMerge: boolean, entrySortPairs: Array<[CSSEntriesInput, number, number]>): (StringifiedUtil<Theme> | undefined)[] => {
          if (!entrySortPairs.length) return [];
          let maxSort = Number.NEGATIVE_INFINITY;
          let maxRuleIndex = Number.NEGATIVE_INFINITY;
          for (const [, sort, ruleIndex] of entrySortPairs) {
            maxSort = Math.max(maxSort, sort);
            maxRuleIndex = Math.max(maxRuleIndex, ruleIndex);
          }
          const stableEntrySortPairs = flatten && entrySortPairs.length > 1 ? entrySortPairs.map(([entries, sort, ruleIndex]) => [entries.map((entry) => [entry[0], entry[1]] as CSSEntriesInput[number]), sort, ruleIndex] as [CSSEntriesInput, number, number]) : entrySortPairs;
          const entriesList = stableEntrySortPairs.map((entry) => entry[0]);
          return (flatten ? [entriesList.flat(1)] : entriesList).map((entries: CSSEntriesInput, outputIndex): StringifiedUtil<Theme> | undefined => {
            const body = entriesToCss(entries);
            if (body) {
              const stringifiedMeta: RuleMeta = { ...meta, noMerge, noScope, sort: maxSort, layer };
              const stringified: StringifiedUtil<Theme> = [maxRuleIndex, selector, body, joinedParents, stringifiedMeta, config.details ? context : undefined, undefined];
              this.recordStringifiedContext(stringified, context);
              if (joinedParents != null && parentOrder != null) this._stringifiedParentOrders.set(stringified, parentOrder);

              const componentPairs = flatten ? stableEntrySortPairs : [stableEntrySortPairs[outputIndex]];
              const mergeOrder: ShortcutMergeOrder<Theme> = { flatten, group: {} };
              const needsComponents = flatten && componentPairs.length > 1;
              const components = needsComponents
                ? componentPairs
                    .map(([componentEntries, componentSort, componentRuleIndex]): StringifiedUtil<Theme> | undefined => {
                      const componentBody = flatten ? entriesToCss(componentEntries) : body;
                      if (!componentBody) return;
                      const componentMeta: RuleMeta = { ...stringifiedMeta, sort: componentSort };
                      const component: StringifiedUtil<Theme> = [componentRuleIndex, selector, componentBody, joinedParents, componentMeta, config.details ? context : undefined, undefined];
                      this.recordStringifiedContext(component, context);
                      if (joinedParents != null && parentOrder != null) this._stringifiedParentOrders.set(component, parentOrder);
                      this._shortcutMergeOrders.set(component, mergeOrder);
                      return component;
                    })
                    .filter(notNull)
                : undefined;
              mergeOrder.components = components;
              mergeOrder.original = stringified;
              this._shortcutMergeOrders.set(stringified, mergeOrder);
              return stringified;
            }
            return undefined;
          });
        };

        const noMergeSeparate: Array<[CSSEntriesInput, number, number]> = [];
        const noMergeFlatten: Array<[CSSEntriesInput, number, number]> = [];
        const mergeSeparate: Array<[CSSEntriesInput, number, number]> = [];
        const mergeFlatten: Array<[CSSEntriesInput, number, number]> = [];
        for (const [entries, noMerge, sort, ruleIndex] of segmentEntries) {
          const separate = toArray(entries).some(isShortcutNoMergeEntry);
          if (noMerge) appendOwn(separate ? noMergeSeparate : noMergeFlatten, [entries, sort, ruleIndex]);
          else appendOwn(separate ? mergeSeparate : mergeFlatten, [entries, sort, ruleIndex]);
        }

        const outputs = [...stringify(false, true, noMergeSeparate), ...stringify(true, true, noMergeFlatten), ...stringify(false, false, mergeSeparate), ...stringify(true, false, mergeFlatten)].filter(notNull);
        return outputs;
      });
      return grouped.flat(1).filter(Boolean) as StringifiedUtil<Theme>[];
    });
    for (const stringified of groupedStringifiedUtil) recordShortcutOutput(stringified);
    const result = directStringifiedUtil.concat(groupedStringifiedUtil);
    if (pendingWarnings.length) {
      // Parsing and stringification can fail or replace the config. Do not
      // publish those discarded attempts or consume warnOnce's deduplication.
      await Promise.resolve();
      if (config === this.config && this._preparedConfigMutable) this.ensureRuleIndexesCurrent(true);
      for (const [, message] of pendingWarnings.sort((a, b) => a[0] - b[0])) {
        this._contextInputChecks.get(context)?.();
        if (config !== this.config || runtimeRevision !== this._runtimeRevision) break;
        warnOnce(message);
      }
    }
    return result;
  }

  isBlocked(raw: string): boolean {
    if (!raw) return true;
    const { blocklist } = this.config;
    for (let index = 0; index < blocklist.length; index++) {
      if (!Object.hasOwn(blocklist, index)) continue;
      const entry = blocklist[index];
      const value = Array.isArray(entry) ? (Object.hasOwn(entry, 0) ? entry[0] : undefined) : entry;
      if (value !== undefined && this.matchesBlocklist(value, raw)) return true;
    }
    return false;
  }

  getBlocked(raw: string): [BlocklistValue, BlocklistMeta | undefined] | undefined {
    const { blocklist } = this.config;
    for (let index = 0; index < blocklist.length; index++) {
      if (!Object.hasOwn(blocklist, index)) continue;
      const entry = blocklist[index];
      const value = Array.isArray(entry) ? (Object.hasOwn(entry, 0) ? entry[0] : undefined) : entry;
      if (value === undefined || !this.matchesBlocklist(value, raw)) continue;
      return [value, Array.isArray(entry) && Object.hasOwn(entry, 1) ? entry[1] : undefined];
    }
  }

  private matchesBlocklist(value: BlocklistValue, raw: string): boolean {
    if (typeof value === "function") return !!value(raw);
    if (isString(value)) return value === raw;
    return matchRegex(raw, value) !== null;
  }
}

/** Generator instance type; create instances with `await createGenerator()`. */
export type TeacssGenerator<Theme extends object = object> = TeacssGeneratorInternal<Theme>;

const ENGINE_STATS = Symbol.for("@teacss/engine/stats");
type EngineStats = { rust: number; ts: number; fallbacks: Record<string, number> };
function engineStats(): EngineStats {
  const g = globalThis as { [ENGINE_STATS]?: EngineStats };
  return (g[ENGINE_STATS] ??= { rust: 0, ts: 0, fallbacks: Object.create(null) });
}

const VALID_MODES = new Set<EngineMode>(["auto", "rust", "ts"]);
/**
 * The requested engine: an explicit "ts" from either side wins, because tools that need a
 * TypeScript generator pin it in defaults and users opt out in config; otherwise the user's
 * config beats the host's defaults, and an unset option is "auto", which the engine package's
 * `engineCompat.defaultMode` resolves. Shared with @teacss/runtime, which resolves it again when
 * a reload changes the config.
 * @internal
 */
export function resolveEngineOption(config: UserConfig<any> | undefined, defaults: UserConfigDefaults<any> | undefined): EngineMode {
  if (config?.engine === "ts" || defaults?.engine === "ts") return "ts";
  return config?.engine ?? defaults?.engine ?? "auto";
}
/** TEACSS_ENGINE overrides the option, except an explicit "ts". */
function selectEngineMode(option: EngineMode): EngineMode {
  const env = process.env.TEACSS_ENGINE;
  if (env !== undefined && env !== "") {
    if (VALID_MODES.has(env as EngineMode)) return option === "ts" ? "ts" : (env as EngineMode);
    warnOnce(`[teacss] engine: ignoring TEACSS_ENGINE="${env}" (expected auto, rust or ts)`);
  }
  return option;
}

/**
 * Whether the installed @teacss/engine defaults "auto" to Rust, read from its package.json so a
 * missing native binding does not hide the answer. Unreadable means unknown, reported as opt-in.
 */
let installedEngineDefaultsToRust: boolean | undefined;
function engineDefaultsToRust(): boolean {
  if (installedEngineDefaultsToRust !== undefined) return installedEngineDefaultsToRust;
  try {
    const pkg = createRequire(import.meta.url)("@teacss/engine/package.json") as { engineCompat?: { defaultMode?: string } };
    // The engine's own rule: no engineCompat.defaultMode means "auto".
    installedEngineDefaultsToRust = (pkg.engineCompat?.defaultMode ?? "auto") === "auto";
  } catch {
    installedEngineDefaultsToRust = false;
  }
  return installedEngineDefaultsToRust;
}

/** Structural view of `@teacss/engine/facade` (v02.9 §2.2); typed locally so typechecking does not need the optional peer. */
interface FacadeModule {
  createGenerator(config: object, defaults: object, host: object): Promise<{ ok: true; generator: object } | { ok: false; reason: string; path: string }>;
  selectEngineRequest(args: { hostCoreVersion: string; option: unknown; env: string | undefined }): { engine: "rust" | "ts"; reason?: string; path?: string; invalidEnv?: string };
}
const FACADE_SPECIFIER = "@teacss/engine/facade";
/** Cached per process, including the failure (no retry on every createGenerator); each call decides how to report it. */
let facadePromise: Promise<FacadeModule | Error> | undefined;
function loadFacade(): Promise<FacadeModule | Error> {
  return (facadePromise ??= import(/* @vite-ignore */ FACADE_SPECIFIER).then(
    (m) => m as FacadeModule,
    (error: unknown) => (error instanceof Error ? error : new Error(String(error))),
  ));
}

const reported = new Set<string>();
/** Counts every fallback; "silent" prints only with TEACSS_ENGINE_DEBUG=1 (v02.9 rev 2 §8.1). */
function reportFallback(reason: string, path: string, level: "info" | "warn" | "silent") {
  const stats = engineStats();
  stats.fallbacks[reason] = (stats.fallbacks[reason] ?? 0) + 1;
  if (level === "silent" && process.env.TEACSS_ENGINE_DEBUG !== "1") return;
  const key = `${reason}\0${path}`;
  if (reported.has(key)) return;
  reported.add(key);
  consola[level === "warn" ? "warn" : "info"](`[teacss] engine: falling back to the TypeScript engine (${reason} at ${path})`);
}

if (process.env.TEACSS_ENGINE_STATS === "1") {
  process.on("exit", () => {
    const { rust, ts, fallbacks } = engineStats();
    const entries = Object.entries(fallbacks)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}=${v}`)
      .join(", ");
    process.stderr.write(`[teacss] engine stats: rust=${rust} ts=${ts} fallbacks: ${entries}\n`);
  });
}

export async function createGenerator<Theme extends object = object>(config?: UserConfig<Theme>, defaults?: UserConfigDefaults<Theme>): Promise<TeacssGenerator<Theme>> {
  const option = resolveEngineOption(config, defaults);
  const mode = selectEngineMode(option);
  // While the installed engine's defaultMode is opt-in, an option-level "auto" resolves to TS
  // without loading the native binding; only TEACSS_ENGINE=auto asks for Rust then.
  const optedIn = mode !== "auto" || process.env.TEACSS_ENGINE === "auto" || engineDefaultsToRust();
  if (mode !== "ts" && optedIn) {
    const facade = await loadFacade();
    if (facade instanceof Error) {
      if (mode === "rust") throw new Error(`[teacss] engine: engine "rust" was requested (config, defaults or TEACSS_ENGINE) but @teacss/engine is not available: ${facade.message}`);
      // A missing platform binding fails the facade import (v02.9 rev 2 §9).
      reportFallback("engine-unavailable", "@teacss/engine", "info");
    } else {
      const selection = facade.selectEngineRequest({ hostCoreVersion: version, option, env: process.env.TEACSS_ENGINE });
      const level = mode === "rust" ? "warn" : "info";
      if (selection.engine === "rust") {
        // The facade's TypeScript fallback bypasses this hook entirely (teacss-rs v02.9 §3.3).
        const createTsGenerator = (tsConfig?: UserConfig<Theme>, tsDefaults?: UserConfigDefaults<Theme>) => TeacssGeneratorInternal.create(tsConfig, tsDefaults);
        const host = { core: { version, createGenerator, createTsGenerator, extractorSplit, isCountableSet, isTokenShaped, toEscapedSelector }, report: reportFallback };
        const result = await facade.createGenerator(config ?? {}, defaults ?? {}, host);
        if (result.ok) {
          engineStats().rust++;
          return result.generator as unknown as TeacssGenerator<Theme>;
        }
        if (mode === "rust" && process.env.TEACSS_ENGINE_STRICT === "1") throw new Error(`[teacss] engine: unsupported configuration for the Rust engine (${result.reason} at ${result.path})`);
        reportFallback(result.reason, result.path, level);
      } else if (selection.reason) {
        reportFallback(selection.reason, selection.path ?? "@teacss/core", level);
      }
    }
  }
  engineStats().ts++;
  return await TeacssGeneratorInternal.create(config, defaults);
}

/** @internal Clears the per-process facade and fallback-report caches between tests. */
export function __resetEngineHookForTests() {
  facadePromise = undefined;
  installedEngineDefaultsToRust = undefined;
  reported.clear();
}

export const regexScopePlaceholder = /\s\$\$\s+/g;
export function hasScopePlaceholder(css: string) {
  return findScopePlaceholders(css).length > 0;
}

function splitTopLevelSelectors(selector: string): string[] {
  const selectors: string[] = [];
  let brackets = 0;
  let comment = false;
  let parentheses = 0;
  let quote: string | undefined;
  let start = 0;
  let end = 0;

  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (comment) {
      if (char === "*" && selector[index + 1] === "/") {
        comment = false;
        index++;
      }
    } else if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === "/" && selector[index + 1] === "*") {
      comment = true;
      index++;
    } else if (char === "\\") {
      // An escape's optional hex terminator (or directly escaped space) is
      // part of the identifier, not trailing selector-list padding.
      let escapeEnd = index + 1;
      while (escapeEnd < index + 7 && /[\da-f]/i.test(selector[escapeEnd] ?? "")) escapeEnd++;
      if (escapeEnd > index + 1) {
        if (/[ \t\n\r\f]/.test(selector[escapeEnd] ?? "")) {
          if (selector[escapeEnd] === "\r" && selector[escapeEnd + 1] === "\n") escapeEnd++;
          escapeEnd++;
        }
        index = escapeEnd - 1;
      } else index++;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "[") {
      brackets++;
    } else if (char === "]") {
      if (brackets > 0) brackets--;
    } else if (char === "(") {
      parentheses++;
    } else if (char === ")") {
      if (parentheses > 0) parentheses--;
    } else if (char === "," && brackets === 0 && parentheses === 0) {
      appendOwn(selectors, selector.slice(start, end).replace(/^[ \t\n\r\f]+/, ""));
      start = index + 1;
      end = start;
      continue;
    }
    if (comment || quote || !/[ \t\n\r\f]/.test(char)) end = index + 1;
  }
  appendOwn(selectors, selector.slice(start, end).replace(/^[ \t\n\r\f]+/, ""));
  return selectors;
}

function applyScope(css: string, scopes?: readonly string[]) {
  return splitTopLevelSelectors(css)
    .flatMap((selector) => {
      const scopeAwareSelector = selector.startsWith("$$") && /\s/.test(selector[2] ?? "") ? ` ${selector}` : selector;
      if (!scopes) return resolveScopePlaceholders(scopeAwareSelector);
      const hasPlaceholder = hasScopePlaceholder(scopeAwareSelector);
      return scopes.map((scope) => (hasPlaceholder ? resolveScopePlaceholders(scopeAwareSelector, scope) : `${scope} ${selector}`));
    })
    .join(",");
}

const attributifyRe = /^\[(.+?)(~?=)"(.*)"\]$/;

export function toEscapedSelector(raw: string) {
  if (attributifyRe.test(raw)) return raw.replace(attributifyRe, (_, n, s, i) => `[${e(n)}${s}"${e(i)}"]`);
  return `.${e(raw)}`;
}

function defaultVariantHandler(input: VariantHandlerContext, next: (input: VariantHandlerContext) => VariantHandlerContext) {
  return next(input);
}
