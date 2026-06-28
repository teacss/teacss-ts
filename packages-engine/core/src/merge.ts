/**
 * Built-in class merger — the generic half of class-name resolution.
 *
 * Core owns this algorithm (clsx-style join + semantic conflict merge); presets
 * own the vocabulary via `ConflictMeta` (see config `conflicts`). It reuses
 * core's own `parseClassToken` / `expandGroups`, so there is no duplicated parse
 * logic. Spec: docs/specs/v00.48-class-resolution.md.
 *
 * Merge rule: among tokens sharing a condition set, a token is dropped when a
 * later token "covers" its property footprint and wins the cascade (important
 * beats non-important regardless of order; otherwise the later token wins).
 * Overlap coverage defaults to asymmetric-precise (set containment, §5.4).
 */
import { expandGroups } from "./group";
import { parseClassToken } from "./token";
import type { ConflictMeta } from "./types";

export type ClassDict = Record<string, unknown>;
export type ClassValue = string | number | bigint | null | undefined | boolean | ClassValue[] | ClassDict;

export type OverlapMode = "precise" | "symmetric";

export interface MergeTokenView {
  raw: string;
  prefix: string;
  keyword: boolean;
  conditions: string[];
  important: boolean;
}

export interface MergePlugin {
  name: string;
  /** Rewrite / filter the token list after `{}` expansion + split. */
  tokens?: (tokens: string[]) => string[];
  /** Override a token's conflict atom(s); return null to fall through to defaults. */
  group?: (token: MergeTokenView) => string | string[] | null;
}

export interface MergeOptions {
  /** Keyword + overlap tables (a preset's `conflicts`). Absent → same-prefix merge only. */
  conflicts?: ConflictMeta;
  /** Overlap coverage rule. Default `"precise"` (asymmetric containment). */
  overlap?: OverlapMode;
  plugins?: MergePlugin[];
  /** LRU bound for the input→output cache. Default 1500; `false` disables. */
  cache?: { max?: number } | false;
}

export interface Merge {
  (strings: TemplateStringsArray, ...exprs: ClassValue[]): string;
  (...inputs: ClassValue[]): string;
}

// --- clsx-style flatten -------------------------------------------------------

function toClassString(inputs: ClassValue[]): string {
  let str = "";
  for (const input of inputs) {
    const part = resolveValue(input);
    if (part) str += (str && " ") + part;
  }
  return str;
}

function resolveValue(input: ClassValue): string {
  if (!input) return ""; // false / null / undefined / 0 / "" / 0n / NaN
  if (typeof input === "string") return input;
  if (typeof input === "number" || typeof input === "bigint") return String(input);
  if (Array.isArray(input)) return toClassString(input);
  if (typeof input === "object") {
    let str = "";
    for (const key in input) {
      if (input[key]) str += (str && " ") + key;
    }
    return str;
  }
  return "";
}

// --- merge --------------------------------------------------------------------

interface Ranked {
  raw: string;
  i: number;
  condKey: string;
  important: boolean;
  props: Set<string>;
}

function view(raw: string): MergeTokenView {
  const t = parseClassToken(raw);
  return { raw, prefix: t.property ?? t.body, keyword: t.keyword, conditions: t.conditions, important: t.important };
}

function propsOf(t: MergeTokenView, conflicts: ConflictMeta | undefined, plugins: MergePlugin[]): Set<string> {
  for (const plugin of plugins) {
    if (!plugin.group) continue;
    const g = plugin.group(t);
    if (g != null) return new Set(Array.isArray(g) ? g : [g]);
  }
  if (t.keyword) {
    const prop = conflicts?.keywords[t.prefix];
    return new Set([prop ?? `kw:${t.prefix}`]);
  }
  const set = conflicts?.overlaps[t.prefix];
  return new Set(set ?? [`g:${t.prefix}`]);
}

function covers(a: Set<string>, b: Set<string>, overlap: OverlapMode): boolean {
  if (overlap === "symmetric") {
    for (const x of b) if (a.has(x)) return true;
    return false;
  }
  for (const x of b) if (!a.has(x)) return false;
  return true;
}

function overrides(tj: Ranked, ti: Ranked, j: number, i: number, overlap: OverlapMode): boolean {
  if (!covers(tj.props, ti.props, overlap)) return false;
  if (tj.important !== ti.important) return tj.important; // important wins regardless of order
  return j > i; // same importance → later wins
}

function mergeTokens(tokens: string[], conflicts: ConflictMeta | undefined, overlap: OverlapMode, plugins: MergePlugin[]): string[] {
  let list = tokens;
  for (const plugin of plugins) {
    if (plugin.tokens) list = plugin.tokens(list);
  }

  const ranked: Ranked[] = list.map((raw, i) => {
    const t = view(raw);
    return {
      raw,
      i,
      condKey: t.conditions.length ? [...t.conditions].sort().join(" ") : "",
      important: t.important,
      props: propsOf(t, conflicts, plugins),
    };
  });

  const dropped = new Set<number>();
  for (let a = 0; a < ranked.length; a++) {
    const ti = ranked[a];
    for (let b = 0; b < ranked.length; b++) {
      if (a === b) continue;
      const tj = ranked[b];
      if (tj.condKey !== ti.condKey) continue;
      if (overrides(tj, ti, b, a, overlap)) {
        dropped.add(a);
        break;
      }
    }
  }

  return ranked.filter((r) => !dropped.has(r.i)).map((r) => r.raw);
}

// --- public -------------------------------------------------------------------

function isTemplateStringsArray(x: unknown): x is TemplateStringsArray {
  return Array.isArray(x) && Object.hasOwn(x, "raw");
}

/** Build a `merge` bound to a conflict table / overlap mode / plugins / cache. */
export function createMerge(options: MergeOptions = {}): Merge {
  const { conflicts, plugins = [] } = options;
  const overlap = options.overlap ?? "precise";
  const max = options.cache === false ? 0 : (options.cache?.max ?? 1500);
  const cache = max > 0 ? new Map<string, string>() : null;

  function run(input: string): string {
    if (cache) {
      const hit = cache.get(input);
      if (hit !== undefined) {
        cache.delete(input);
        cache.set(input, hit);
        return hit;
      }
    }
    const tokens = expandGroups(input).split(/\s+/).filter(Boolean);
    const out = mergeTokens(tokens, conflicts, overlap, plugins).join(" ");
    if (cache) {
      cache.set(input, out);
      if (cache.size > max) cache.delete(cache.keys().next().value as string);
    }
    return out;
  }

  function merge(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      const exprs = args.slice(1) as ClassValue[];
      const inputs: ClassValue[] = [];
      for (let i = 0; i < first.length; i++) {
        inputs.push(first[i]);
        if (i < exprs.length) inputs.push(exprs[i]);
      }
      return run(toClassString(inputs));
    }
    return run(toClassString(args as ClassValue[]));
  }

  return merge as Merge;
}

/** Zero-config class merge (structural only — no keyword/overlap tables). */
export const merge = createMerge();
