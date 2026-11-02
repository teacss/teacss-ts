import { ownArrayValues } from "../array-internal";
import { appendOwnArrayValue as appendOwn } from "../literal-internal";
import { intrinsicRegExpFlags, intrinsicRegExpSource, matchRegex } from "../regexp";
import { parseClassToken } from "../token";
import type { RuleMeta, StaticRule } from "../types";
import { toArray } from "./basic";

/** The structural slice of a resolved config the suggestion index reads. */
export interface SuggestionSource {
  rulesStaticMap: Record<string, StaticRule | undefined>;
  rulesDynamic: readonly (readonly [RegExp, ...unknown[]])[];
}

export interface UnmatchedTokenDiagnostic {
  token: string;
  suggestions: string[];
}

export interface GenerateDiagnostics {
  unmatched: UnmatchedTokenDiagnostic[];
}

const TOKEN_PREFIX_RE = /^[a-z][a-z0-9-]*$/;
export const MAX_SUGGESTIONS = 3;
const MAX_EDIT_DISTANCE = 2;
const MIN_SHARED_AFFIX = 4;
/**
 * The unknown-prefix scan is where non-TeaCSS source text lands, and a known
 * prefix is the only thing that proves TeaCSS intent. Against Standard's ~1000
 * prefixes a distance of 2 puts every short English word next to something —
 * `use`→`rule`, `fix`→`flex`, `let`→`flex`, `word`→`rd` — so a prefix nobody
 * declared has to look structurally like one: long enough that a single edit
 * reads as a typo rather than a coincidence, or sharing a whole segment run.
 * The value scan behind a known prefix keeps the looser gate.
 */
const MIN_SINGLE_SEGMENT_AFFIX = 6;
const UNKNOWN_PREFIX_GATE: NearMissGate = { minAffix: MIN_SHARED_AFFIX, maxDistance: 1, minDistanceLength: 6, segmentAffix: true };
const CONFIRMED_UNKNOWN_PREFIX_GATE: NearMissGate = { minAffix: 3, maxDistance: 1, minDistanceLength: 0, segmentAffix: false };
const KNOWN_PREFIX_VALUE_GATE: NearMissGate = { minAffix: 3, maxDistance: MAX_EDIT_DISTANCE, minDistanceLength: 0, segmentAffix: false };
/** Unknown prefixes shorter than this never enter the near-miss scan: object
 * literals (`a:1`) and single-letter noise would otherwise match everything. */
const MIN_UNKNOWN_PREFIX_LENGTH = 3;
// Import specifiers and URL schemes are token-shaped but never TeaCSS.
const NON_TOKEN_SCHEMES = new Set(["about", "blob", "bun", "chrome", "data", "deno", "file", "ftp", "http", "https", "jsr", "mailto", "node", "npm", "tel", "urn", "vscode", "virtual", "ws", "wss"]);

/**
 * Strip trailing conditions using the shared token grammar, retaining `!`.
 */
export function tokenConditionBase(token: string): string {
  const { body, important } = parseClassToken(token);
  return important ? `${body}!` : body;
}

/**
 * Extracted source text is mostly not TeaCSS. Only candidates that read as a
 * `prefix:value` token (optionally behind a condition chain) are diagnosed —
 * plain words, framework class names, import specifiers, and URLs never are.
 */
export function isTokenShaped(token: string): boolean {
  const base = tokenConditionBase(token);
  if (!base || base.startsWith("$") || base.startsWith("[")) return false;
  const separator = base.indexOf(":");
  if (separator <= 0 || separator === base.length - 1) return false;
  const prefix = base.slice(0, separator);
  if (!TOKEN_PREFIX_RE.test(prefix)) return false;
  // `https://…`, `file://…` — any scheme followed by an authority.
  if (base.startsWith("//", separator + 1)) return false;
  return !NON_TOKEN_SCHEMES.has(prefix);
}

interface SuggestionIndex {
  /** prefix → known static values under that prefix */
  prefixValues: Map<string, Set<string>>;
  /** prefixes reachable only through dynamic rules */
  dynamicPrefixes: Set<string>;
  /** Internal vocabulary can identify invalid direct use, but never supplies repairs. */
  internalPrefixes: Set<string>;
}

/** More spellings than this reads as a pattern, not a list of names. */
const MAX_RULE_PREFIXES = 256;

/** Each spelling of a regex sequence up to a `:`, `|` or `)` at `start`, and the index after it. */
function expandPrefixSequence(source: string, start: number): { end: number; spellings: string[] } | undefined {
  let spellings = [""];
  let index = start;
  while (index < source.length && source[index] !== ":" && source[index] !== "|" && source[index] !== ")") {
    let options: string[];
    if (/[A-Za-z0-9_-]/.test(source[index])) {
      options = [source[index]];
      index++;
    } else if (source[index] === "[") {
      const close = source.indexOf("]", index);
      const body = close === -1 ? "" : source.slice(index + 1, close);
      if (!/^(?:[A-Za-z0-9](?:-[A-Za-z0-9])?)+$/.test(body)) return;
      options = [];
      for (const [, from, to = from] of body.matchAll(/(.)(?:-(.))?/g)) {
        for (let code = from.charCodeAt(0); code <= to.charCodeAt(0); code++) appendOwn(options, String.fromCharCode(code));
      }
      index = close + 1;
    } else if (source[index] === "(") {
      index += source.startsWith("(?:", index) ? 3 : 1;
      if (source[index] === "?") return;
      options = [];
      for (;;) {
        const alternative = expandPrefixSequence(source, index);
        if (!alternative) return;
        for (const spelling of alternative.spellings) appendOwn(options, spelling);
        index = alternative.end;
        if (source[index] !== "|") break;
        index++;
      }
      if (source[index] !== ")") return;
      index++;
    } else {
      return;
    }
    if (source[index] === "?") {
      appendOwn(options, "");
      index++;
    }
    if (spellings.length * options.length > MAX_RULE_PREFIXES) return;
    spellings = spellings.flatMap((spelling) => options.map((option) => spelling + option));
  }
  return { end: index, spellings };
}

/** The `prefix:` spellings of a dynamic rule, literal (`^w:`) or a list of names (`^(?:(min|max)-)?([wh]):`). */
function literalRulePrefixes(matcher: RegExp): string[] {
  if (intrinsicRegExpFlags(matcher)) return [];
  const source = intrinsicRegExpSource(matcher);
  if (!source.startsWith("^")) return [];
  const expanded = expandPrefixSequence(source, 1);
  return expanded && source[expanded.end] === ":" ? expanded.spellings.filter(Boolean) : [];
}

/** Mirror rule matching without consulting shared prototype metadata. */
function ruleMetadataValue<Key extends keyof RuleMeta>(rule: readonly unknown[], key: Key): RuleMeta[Key] | undefined {
  const meta = Object.hasOwn(rule, 2) ? (rule[2] as RuleMeta | undefined) : undefined;
  let owner: object | null | undefined = meta;
  while (owner != null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(meta!, key) as RuleMeta[Key];
    owner = Object.getPrototypeOf(owner);
  }
}

function configuredRulePrefixes(rule: SuggestionSource["rulesDynamic"][number]): Iterable<string> {
  return ownArrayValues(toArray(ruleMetadataValue(rule, "prefix") || ""));
}

/**
 * Whether any dynamic rule's matcher accepts the token base. The prefix index
 * above only reads literal `^prefix:` matchers, so a prefix spelled as an
 * alternation — `^(?:w|min-w|max-w):` — is invisible to it, and whether a bad
 * value got reported depended on how its rule happened to spell the matcher. A
 * base a matcher accepts whose handler then produced nothing is a known prefix
 * with a rejected value, however the matcher spells the prefix.
 */
function matchesAnyDynamicRule(base: string, rules: SuggestionSource["rulesDynamic"]): boolean {
  for (const rule of ownArrayValues(rules)) {
    for (const prefix of configuredRulePrefixes(rule)) {
      if (base.startsWith(prefix) && matchRegex(base.slice(prefix.length), rule[0])) return true;
    }
  }
  return false;
}

const suggestionIndexes = new WeakMap<object, SuggestionIndex>();

export function suggestionIndexFor(config: SuggestionSource): SuggestionIndex {
  // Keyed on the static rule map, not the config: mutable configs refresh
  // their rule indexes in place, replacing `rulesStaticMap` while the config
  // object identity stays the same.
  const rulesStaticMap = config.rulesStaticMap;
  const cached = suggestionIndexes.get(rulesStaticMap);
  if (cached) return cached;

  const prefixValues = new Map<string, Set<string>>();
  const dynamicPrefixes = new Set<string>();
  const internalPrefixes = new Set<string>();

  for (const key of Object.keys(rulesStaticMap)) {
    const separator = key.indexOf(":");
    if (separator <= 0) continue;
    const prefix = key.slice(0, separator);
    const rule = Object.hasOwn(rulesStaticMap, key) && rulesStaticMap[key];
    if (!rule) continue;
    if (ruleMetadataValue(rule, "internal")) {
      internalPrefixes.add(prefix);
      continue;
    }
    let values = prefixValues.get(prefix);
    if (!values) {
      values = new Set();
      prefixValues.set(prefix, values);
    }
    values.add(key.slice(separator + 1));
  }
  for (const rule of ownArrayValues(config.rulesDynamic)) {
    for (const prefix of literalRulePrefixes(rule[0])) {
      for (const configuredPrefix of configuredRulePrefixes(rule)) {
        // Diagnostic tokens split at their first colon, including one supplied by metadata.
        const qualified = (configuredPrefix + prefix).split(":", 1)[0];
        if (ruleMetadataValue(rule, "internal")) internalPrefixes.add(qualified);
        else if (!prefixValues.has(qualified)) dynamicPrefixes.add(qualified);
      }
    }
  }

  const index: SuggestionIndex = { prefixValues, dynamicPrefixes, internalPrefixes };
  suggestionIndexes.set(rulesStaticMap, index);
  return index;
}

/** The prefixes a suggestion may name. */
export function suggestedPrefixes(config: SuggestionSource): string[] {
  const { prefixValues, dynamicPrefixes } = suggestionIndexFor(config);
  return [...prefixValues.keys(), ...dynamicPrefixes];
}

/** CSS property → the prefixes that set it (`display` → `d`). */
export type PropertyPrefixes = ReadonlyMap<string, ReadonlySet<string>>;

/**
 * Group `[property, prefix]` pairs: `prefix` sets the CSS `property`. A property
 * that is itself a known prefix is left out, since a token written with it is
 * not unmatched for its name.
 */
export function createPropertyPrefixes(pairs: Iterable<readonly [property: string, prefix: string]>, config: SuggestionSource): PropertyPrefixes {
  const { prefixValues, dynamicPrefixes, internalPrefixes } = suggestionIndexFor(config);
  const result = new Map<string, Set<string>>();
  for (const [property, prefix] of pairs) {
    if (property === prefix || prefixValues.has(property) || dynamicPrefixes.has(property) || internalPrefixes.has(property)) continue;
    const prefixes = result.get(property);
    if (prefixes) prefixes.add(prefix);
    else result.set(property, new Set([prefix]));
  }
  return result;
}

/** Bounded Levenshtein distance; returns Infinity beyond `limit`. */
export function boundedEditDistance(a: string, b: string, limit: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return Number.POSITIVE_INFINITY;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  // Reuse two dense rows: updates cannot hit inherited numeric setters.
  let current = [...previous];
  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (current[j] < rowMin) rowMin = current[j];
    }
    if (rowMin > limit) return Number.POSITIVE_INFINITY;
    [previous, current] = [current, previous];
  }
  return previous[b.length] <= limit ? previous[b.length] : Number.POSITIVE_INFINITY;
}

function sharedPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let length = 0;
  while (length < max && a[length] === b[length]) length++;
  return length;
}

interface NearMissGate {
  /** Shortest shared affix worth scoring. */
  minAffix: number;
  /** Largest edit distance that still counts as a typo. */
  maxDistance: number;
  /** Below this length an edit-distance hit is coincidence, not a typo. */
  minDistanceLength: number;
  /** Require the shared affix to be a whole segment run, not four aligned letters. */
  segmentAffix: boolean;
}

/**
 * Whether `shorter` is a segment-aligned affix of `longer` substantial enough to
 * read as an attempt at the same name. `overscroll` of `overscroll-behavior` and
 * `decoration-line` of `text-decoration-line` do. `word` of `word-spacing`,
 * `name` of `anchor-name`, and `type` of `mask-type` do not — a short single
 * segment is an ordinary English word that happens to line up, which is exactly
 * the `word:word` noise the contract rules out.
 */
function isSegmentAffix(shorter: string, longer: string): boolean {
  const aligned = longer.startsWith(shorter) ? longer[shorter.length] === "-" : longer.endsWith(shorter) && longer[longer.length - shorter.length - 1] === "-";
  return aligned && (shorter.includes("-") || shorter.length >= MIN_SINGLE_SEGMENT_AFFIX);
}

/** Near-miss score, lower is better; undefined when the pair is unrelated. */
function nearMissScore(written: string, candidate: string, gate: NearMissGate): number | undefined {
  if (written.length >= gate.minDistanceLength) {
    const distance = boundedEditDistance(written, candidate, gate.maxDistance);
    if (distance !== Number.POSITIVE_INFINITY) return distance;
  }
  const shorter = written.length <= candidate.length ? written : candidate;
  const longer = written.length <= candidate.length ? candidate : written;
  if (shorter.length >= gate.minAffix) {
    const related = gate.segmentAffix ? isSegmentAffix(shorter, longer) : longer.startsWith(shorter) || longer.endsWith(shorter) || longer.includes(shorter);
    if (related) return 3 + (longer.length - shorter.length) / 100;
  }
  if (!gate.segmentAffix && sharedPrefixLength(written, candidate) >= gate.minAffix) return 5 + Math.abs(written.length - candidate.length) / 100;
  return undefined;
}

/**
 * Decide whether an unmatched, token-shaped candidate deserves a diagnostic
 * and rank every suggestion, each keeping the written `!` and conditions.
 * Returns `undefined` for candidates the vocabulary cannot say anything useful
 * about — extracted source text is full of `word:word` shapes, and silence
 * beats noise when no known or near-known prefix is involved.
 *
 * A token written with a CSS property name a prefix sets (`width:10`, which
 * `w:10` writes) suggests that prefix when the caller confirms it read a class
 * value. Otherwise it stays unreported: a whole-source scan also reads inline
 * `style` attributes (`style="width:10px"`).
 */
export function rankUnmatchedSuggestions(token: string, config: SuggestionSource, options: { confirmedIntent?: boolean; propertyPrefixes?: PropertyPrefixes } = {}): string[] | undefined {
  const { body: base } = parseClassToken(token);
  const suffix = token.slice(base.length);
  const separator = base.indexOf(":");
  if (separator <= 0) return undefined;
  const prefix = base.slice(0, separator);
  const value = base.slice(separator + 1);
  const { prefixValues, dynamicPrefixes, internalPrefixes } = suggestionIndexFor(config);

  const ranked: { suggestion: string; score: number }[] = [];
  const knownPrefix = prefixValues.has(prefix) || dynamicPrefixes.has(prefix) || internalPrefixes.has(prefix) || matchesAnyDynamicRule(base, config.rulesDynamic);

  const appendNearValues = (candidate: string) => {
    for (const known of prefixValues.get(candidate) ?? []) {
      if (known === value) continue;
      const score = nearMissScore(value, known, KNOWN_PREFIX_VALUE_GATE);
      if (score !== undefined) appendOwn(ranked, { suggestion: `${candidate}:${known}`, score });
    }
  };

  const aliases = options.propertyPrefixes?.get(prefix);
  if (aliases) {
    if (!options.confirmedIntent) return undefined;
    for (const alias of aliases) {
      appendOwn(ranked, { suggestion: `${alias}:${value}`, score: 0 });
      if (!prefixValues.get(alias)?.has(value)) appendNearValues(alias);
    }
  } else if (knownPrefix) {
    // Known prefix, unmatched value: suggest the nearest known values.
    appendNearValues(prefix);
  } else {
    if (!options.confirmedIntent && prefix.length < MIN_UNKNOWN_PREFIX_LENGTH) return undefined;
    // Unknown prefix: suggest near-miss prefixes, preferring ones that carry
    // the written value.
    const candidates = new Set([...prefixValues.keys(), ...dynamicPrefixes]);
    for (const candidate of candidates) {
      const score = nearMissScore(prefix, candidate, options.confirmedIntent ? CONFIRMED_UNKNOWN_PREFIX_GATE : UNKNOWN_PREFIX_GATE);
      if (score === undefined) continue;
      const carriesValue = prefixValues.get(candidate)?.has(value) || dynamicPrefixes.has(candidate);
      appendOwn(ranked, { suggestion: `${candidate}:${value}`, score: carriesValue ? score : score + 10 });
    }
    // An unknown prefix with no near-known candidate is not diagnosable.
    if (ranked.length === 0) return undefined;
  }

  ranked.sort((a, b) => a.score - b.score || (a.suggestion < b.suggestion ? -1 : 1));
  const seen = new Set<string>();
  const suggestions: string[] = [];
  for (const { suggestion } of ranked) {
    if (seen.has(suggestion) || suggestion === base) continue;
    seen.add(suggestion);
    appendOwn(suggestions, `${suggestion}${suffix}`);
  }
  return suggestions;
}

/**
 * The diagnostic for an unmatched candidate: at most three ranked suggestions
 * that `compiles` accepts. A known or near-known prefix is reported even when
 * none of its suggestions compiles.
 */
export function diagnoseUnmatchedToken(token: string, config: SuggestionSource, options: { compiles?: (suggestion: string) => boolean; confirmedIntent?: boolean; propertyPrefixes?: PropertyPrefixes } = {}): string[] | undefined {
  const compiles = options.compiles;
  return rankUnmatchedSuggestions(token, config, options)
    ?.filter((suggestion) => !compiles || compiles(suggestion))
    .slice(0, MAX_SUGGESTIONS);
}
