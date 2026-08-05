import type { StaticRule } from "../types";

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
const MAX_SUGGESTIONS = 3;
const MAX_EDIT_DISTANCE = 2;
const MIN_SHARED_AFFIX = 4;

/**
 * Strip trailing `@…` condition chains: the base ends at the first `@` that
 * sits outside brackets, parentheses, and quotes.
 */
export function tokenConditionBase(token: string): string {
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
    else if (character === "@" && depth === 0) return token.slice(0, index);
  }
  return token;
}

/**
 * Extracted source text is mostly not TeaCSS. Only candidates that read as a
 * `prefix:value` token (optionally behind a condition chain) are diagnosed —
 * plain words and framework class names never are.
 */
export function isTokenShaped(token: string): boolean {
  const base = tokenConditionBase(token);
  if (!base || base.startsWith("$") || base.startsWith("[")) return false;
  const separator = base.indexOf(":");
  if (separator <= 0 || separator === base.length - 1) return false;
  return TOKEN_PREFIX_RE.test(base.slice(0, separator));
}

interface SuggestionIndex {
  /** prefix → known static values under that prefix */
  prefixValues: Map<string, Set<string>>;
  /** prefixes reachable only through dynamic rules */
  dynamicPrefixes: Set<string>;
}

/** Literal `^prefix:` extraction, mirroring the autocomplete-facing shape of dynamic rules. */
function literalRulePrefix(matcher: RegExp): string | undefined {
  if (matcher.flags) return;
  const source = matcher.source;
  if (!source.startsWith("^")) return;
  let end = 1;
  while (end < source.length && /[A-Za-z0-9_-]/.test(source[end])) end++;
  return source[end] === ":" && end > 1 ? source.slice(1, end) : undefined;
}

const suggestionIndexes = new WeakMap<object, SuggestionIndex>();

export function suggestionIndexFor(config: SuggestionSource): SuggestionIndex {
  const cached = suggestionIndexes.get(config);
  if (cached) return cached;

  const prefixValues = new Map<string, Set<string>>();
  const dynamicPrefixes = new Set<string>();

  for (const key of Object.keys(config.rulesStaticMap)) {
    const separator = key.indexOf(":");
    if (separator <= 0) continue;
    const prefix = key.slice(0, separator);
    let values = prefixValues.get(prefix);
    if (!values) {
      values = new Set();
      prefixValues.set(prefix, values);
    }
    values.add(key.slice(separator + 1));
  }
  for (const rule of config.rulesDynamic) {
    const prefix = literalRulePrefix(rule[0]);
    if (prefix != null && !prefixValues.has(prefix)) dynamicPrefixes.add(prefix);
  }

  const index: SuggestionIndex = { prefixValues, dynamicPrefixes };
  suggestionIndexes.set(config, index);
  return index;
}

/** Bounded Levenshtein distance; returns Infinity beyond `limit`. */
export function boundedEditDistance(a: string, b: string, limit: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return Number.POSITIVE_INFINITY;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (current[j] < rowMin) rowMin = current[j];
    }
    if (rowMin > limit) return Number.POSITIVE_INFINITY;
    previous = current;
  }
  return previous[b.length] <= limit ? previous[b.length] : Number.POSITIVE_INFINITY;
}

function sharedPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let length = 0;
  while (length < max && a[length] === b[length]) length++;
  return length;
}

/** Near-miss score, lower is better; undefined when the pair is unrelated. */
function nearMissScore(written: string, candidate: string, minAffix: number): number | undefined {
  const distance = boundedEditDistance(written, candidate, MAX_EDIT_DISTANCE);
  if (distance !== Number.POSITIVE_INFINITY) return distance;
  const shorter = written.length <= candidate.length ? written : candidate;
  const longer = written.length <= candidate.length ? candidate : written;
  if (shorter.length >= minAffix && (longer.startsWith(shorter) || longer.endsWith(shorter) || longer.includes(shorter))) return 3 + (longer.length - shorter.length) / 100;
  if (sharedPrefixLength(written, candidate) >= minAffix) return 5 + Math.abs(written.length - candidate.length) / 100;
  return undefined;
}

export function suggestForToken(token: string, config: SuggestionSource): string[] {
  const base = tokenConditionBase(token);
  const separator = base.indexOf(":");
  if (separator <= 0) return [];
  const prefix = base.slice(0, separator);
  const value = base.slice(separator + 1);
  const { prefixValues, dynamicPrefixes } = suggestionIndexFor(config);

  const ranked: { suggestion: string; score: number }[] = [];

  if (prefixValues.has(prefix) || dynamicPrefixes.has(prefix)) {
    // Known prefix, unmatched value: suggest the nearest known values.
    for (const known of prefixValues.get(prefix) ?? []) {
      const score = nearMissScore(value, known, 3);
      if (score !== undefined) ranked.push({ suggestion: `${prefix}:${known}`, score });
    }
  } else {
    // Unknown prefix: suggest near-miss prefixes, preferring ones that carry
    // the written value.
    const candidates = new Set([...prefixValues.keys(), ...dynamicPrefixes]);
    for (const candidate of candidates) {
      const score = nearMissScore(prefix, candidate, MIN_SHARED_AFFIX);
      if (score === undefined) continue;
      const carriesValue = prefixValues.get(candidate)?.has(value) || dynamicPrefixes.has(candidate);
      ranked.push({ suggestion: `${candidate}:${value}`, score: carriesValue ? score : score + 10 });
    }
  }

  ranked.sort((a, b) => a.score - b.score || (a.suggestion < b.suggestion ? -1 : 1));
  const seen = new Set<string>();
  const suggestions: string[] = [];
  for (const { suggestion } of ranked) {
    if (seen.has(suggestion)) continue;
    seen.add(suggestion);
    suggestions.push(suggestion);
    if (suggestions.length === MAX_SUGGESTIONS) break;
  }
  return suggestions;
}
