/**
 * Class merger — the generic class-name resolution algorithm.
 *
 * Pure algorithm (clsx-style join + semantic conflict merge); the conflict table
 * (`ConflictMeta`) is supplied by the caller / preset. Reuses @teacss/core's pure
 * `parseClassToken` / `expandGroups` — no generator or rule engine is bundled.
 *
 * Merge rule: among tokens sharing a condition set, a token is dropped when a
 * later token "covers" its property footprint and wins the cascade (important
 * beats non-important regardless of order; otherwise the later token wins).
 * Overlap coverage defaults to asymmetric-precise (set containment).
 */
import { expandGroups, parseClassToken } from "@teacss/core";

export type ClassDict = Record<string, unknown>;
export type ClassValue = string | number | bigint | null | undefined | boolean | ClassValue[] | ClassDict;

export type ConflictAtoms = string | readonly string[];

export interface ConflictMeta {
  keywords: Record<string, ConflictAtoms>;
  overlaps: Record<string, string[]>;
}

export interface MergerTokenView {
  raw: string;
  prefix: string;
  body: string;
  value?: string;
  keyword: boolean;
  conditions: string[];
  important: boolean;
}

export type ResolveVerdict = "earlier" | "later" | "none";

export interface MergerPlugin {
  name: string;
  tokens?: (tokens: string[], context: { viewToken(raw: string): MergerTokenView }) => string[];
  group?: (token: MergerTokenView) => string | string[] | null;
  resolve?: (earlier: MergerTokenView, later: MergerTokenView, context: { covers: boolean; defaultDrop: ResolveVerdict }) => ResolveVerdict | null;
}

export type OverlapMode = "precise" | "symmetric";

export interface MergerOptions {
  /** Keyword + overlap tables (a preset's `conflicts`). Absent → same-prefix merge only. */
  conflicts?: ConflictMeta;
  /** Overlap coverage rule. Default `"precise"` (asymmetric containment). */
  overlap?: OverlapMode;
  plugins?: MergerPlugin[];
  /** LRU bound for the input→output cache. Default 1500; `false` disables. */
  cache?: { max?: number } | false;
}

export interface Merger {
  (strings: TemplateStringsArray, ...expressions: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

function toClassString(inputs: ClassValue[]): string {
  let value = "";
  for (const input of inputs) {
    const part = resolveValue(input);
    if (part) value += (value && " ") + part;
  }
  return value;
}

function resolveValue(input: ClassValue): string {
  if (!input) return "";
  if (typeof input === "string") return input;
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  if (Array.isArray(input)) return toClassString(input);
  if (typeof input === "object") {
    let value = "";
    for (const key of Object.keys(input)) {
      if (input[key]) value += (value && " ") + key;
    }
    return value;
  }
  return "";
}

interface RankedToken {
  raw: string;
  index: number;
  conditionKey: string;
  important: boolean;
  properties: Set<string>;
  view: MergerTokenView;
}

function viewToken(raw: string): MergerTokenView {
  const token = parseClassToken(raw);
  return {
    raw,
    prefix: token.property ?? token.body,
    body: token.body,
    value: token.value,
    keyword: token.keyword,
    conditions: token.conditions,
    important: token.important,
  };
}

function toProperties(value: ConflictAtoms | undefined, fallback: string): Set<string> {
  if (value == null) return new Set([fallback]);
  return new Set(Array.isArray(value) ? value : [value]);
}

function propertiesOf(token: MergerTokenView, conflicts: ConflictMeta | undefined, plugins: MergerPlugin[]): Set<string> {
  for (const plugin of plugins) {
    if (!plugin.group) continue;
    const group = plugin.group(token);
    if (group != null) return new Set(Array.isArray(group) ? group : [group]);
  }
  if (token.keyword) return toProperties(conflicts?.keywords[token.prefix], `kw:${token.prefix}`);
  return toProperties(conflicts?.overlaps[token.prefix], `g:${token.prefix}`);
}

function covers(left: Set<string>, right: Set<string>, overlap: OverlapMode): boolean {
  if (overlap === "symmetric") {
    for (const property of right) if (left.has(property)) return true;
    return false;
  }
  for (const property of right) if (!left.has(property)) return false;
  return true;
}

function intersects(left: Set<string>, right: Set<string>): boolean {
  for (const property of right) if (left.has(property)) return true;
  return false;
}

function overridesPair(overriding: RankedToken, overridden: RankedToken, overlap: OverlapMode): boolean {
  if (!covers(overriding.properties, overridden.properties, overlap)) return false;
  if (overriding.important !== overridden.important) return overriding.important;
  return overriding.index > overridden.index;
}

function decide(earlier: RankedToken, later: RankedToken, overlap: OverlapMode, plugins: MergerPlugin[]): ResolveVerdict {
  const defaultDrop: ResolveVerdict = overridesPair(later, earlier, overlap) ? "earlier" : overridesPair(earlier, later, overlap) ? "later" : "none";
  for (const plugin of plugins) {
    if (!plugin.resolve) continue;
    const verdict = plugin.resolve(earlier.view, later.view, {
      covers: covers(later.properties, earlier.properties, overlap),
      defaultDrop,
    });
    if (verdict != null) return verdict;
  }
  return defaultDrop;
}

function mergeTokens(tokens: string[], conflicts: ConflictMeta | undefined, overlap: OverlapMode, plugins: MergerPlugin[]): string[] {
  let list = tokens;
  for (const plugin of plugins) {
    if (plugin.tokens) list = plugin.tokens(list, { viewToken });
  }

  const ranked: RankedToken[] = list.map((raw, index) => {
    const token = viewToken(raw);
    return {
      raw,
      index,
      conditionKey: token.conditions.length ? [...token.conditions].sort().join(" ") : "",
      important: token.important,
      properties: propertiesOf(token, conflicts, plugins),
      view: token,
    };
  });

  const dropped = new Set<number>();
  for (let earlierIndex = 0; earlierIndex < ranked.length; earlierIndex++) {
    const earlier = ranked[earlierIndex];
    for (let laterIndex = earlierIndex + 1; laterIndex < ranked.length; laterIndex++) {
      const later = ranked[laterIndex];
      if (earlier.conditionKey !== later.conditionKey) continue;
      if (!intersects(earlier.properties, later.properties)) continue;
      const verdict = decide(earlier, later, overlap, plugins);
      if (verdict === "earlier") dropped.add(earlier.index);
      else if (verdict === "later") dropped.add(later.index);
    }
  }

  return ranked.filter((token) => !dropped.has(token.index)).map((token) => token.raw);
}

function isTemplateStringsArray(value: unknown): value is TemplateStringsArray {
  return Array.isArray(value) && Object.hasOwn(value, "raw");
}

function buildTemplateInput(strings: TemplateStringsArray, expressions: ClassValue[]): string {
  const inputs: ClassValue[] = [];
  for (let index = 0; index < strings.length; index++) {
    inputs.push(strings[index]);
    if (index < expressions.length) inputs.push(expressions[index]);
  }
  return toClassString(inputs);
}

/** Build a merger bound to a conflict table, overlap mode, plugins, and cache. */
export function createMerger(options: MergerOptions = {}): Merger {
  const { conflicts, plugins = [] } = options;
  const overlap = options.overlap ?? "precise";
  const max = options.cache === false ? 0 : (options.cache?.max ?? 1500);
  const cache = max > 0 ? new Map<string, string>() : null;
  const callSites = cache ? new WeakMap<TemplateStringsArray, Map<string, string>>() : null;

  function run(input: string): string {
    if (cache) {
      const cached = cache.get(input);
      if (cached !== undefined) {
        cache.delete(input);
        cache.set(input, cached);
        return cached;
      }
    }

    const tokens = expandGroups(input).split(/\s+/).filter(Boolean);
    const output = mergeTokens(tokens, conflicts, overlap, plugins).join(" ");

    if (cache) {
      cache.set(input, output);
      if (cache.size > max) cache.delete(cache.keys().next().value as string);
    }
    return output;
  }

  function merger(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      const expressions = args.slice(1) as ClassValue[];
      if (callSites) {
        const expressionKey = toClassString(expressions);
        let site = callSites.get(first);
        if (!site) callSites.set(first, (site = new Map()));
        const cached = site.get(expressionKey);
        if (cached !== undefined) return cached;
        const output = run(buildTemplateInput(first, expressions));
        if (site.size >= 256) site.clear();
        site.set(expressionKey, output);
        return output;
      }
      return run(buildTemplateInput(first, expressions));
    }
    return run(toClassString(args as ClassValue[]));
  }

  return merger as Merger;
}
