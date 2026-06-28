/**
 * Class merger — the generic class-name resolution algorithm.
 *
 * Pure algorithm (clsx-style join + semantic conflict merge); the conflict table
 * (`ConflictMeta`) is supplied by the caller / preset. Reuses @teacss/core's pure
 * `parseClassToken` / `expandGroups` (no copies); no generator, no rule engine —
 * so the runtime bundle is engine-free. Spec: docs/specs/v00.48-class-resolution.md.
 *
 * Merge rule: among tokens sharing a condition set, a token is dropped when a
 * later token "covers" its property footprint and wins the cascade (important
 * beats non-important regardless of order; otherwise the later token wins).
 * Overlap coverage defaults to asymmetric-precise (set containment, §5.4).
 */
import { expandGroups, parseClassToken } from "@teacss/core";

export type ClassDict = Record<string, unknown>;
export type ClassValue = string | number | bigint | null | undefined | boolean | ClassValue[] | ClassDict;

export type OverlapMode = "precise" | "symmetric";

/**
 * The conflict table a preset supplies. Tiny by design — the prefix↔property
 * bijection groups every `property:value` token by its prefix for free, so only
 * bare keywords and shorthand/longhand overlaps need entries here. O(1) lookup.
 */
export interface ConflictMeta {
  /** Bare keyword → the property it sets (`flex` → `"display"`). */
  keywords: Record<string, string>;
  /** Prefix → canonical longhand set (logical/physical normalized to one axis). */
  overlaps: Record<string, string[]>;
}

export interface MergerTokenView {
  raw: string;
  prefix: string;
  keyword: boolean;
  conditions: string[];
  important: boolean;
}

/** Verdict for a conflicting pair: drop the earlier / later token, keep both, or defer. */
export type ResolveVerdict = "earlier" | "later" | "none";

export interface MergerPlugin {
  name: string;
  /** Rewrite / filter the token list after `{}` expansion + split. */
  tokens?: (tokens: string[]) => string[];
  /** Override a token's conflict atom(s); return null to fall through to defaults. */
  group?: (token: MergerTokenView) => string | string[] | null;
  /**
   * Custom verdict for one conflicting pair (same condition set, footprints
   * intersect). `earlier`/`later` drops that side; `none` keeps both; `null`
   * falls through to the default (§5.2/§5.4). Pairwise comparator — see §14.3.
   */
  resolve?: (earlier: MergerTokenView, later: MergerTokenView, ctx: { covers: boolean; defaultDrop: ResolveVerdict }) => ResolveVerdict | null;
}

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
  view: MergerTokenView;
}

function view(raw: string): MergerTokenView {
  const t = parseClassToken(raw);
  return { raw, prefix: t.property ?? t.body, keyword: t.keyword, conditions: t.conditions, important: t.important };
}

function propsOf(t: MergerTokenView, conflicts: ConflictMeta | undefined, plugins: MergerPlugin[]): Set<string> {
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

function intersects(a: Set<string>, b: Set<string>): boolean {
  for (const x of b) if (a.has(x)) return true;
  return false;
}

/** Does `x` override `y`? (covers y's footprint, and wins the cascade.) */
function overridesPair(x: Ranked, y: Ranked, overlap: OverlapMode): boolean {
  if (!covers(x.props, y.props, overlap)) return false;
  if (x.important !== y.important) return x.important; // important wins regardless of order
  return x.i > y.i; // same importance → later wins
}

/** Verdict for an ordered (earlier `p`, later `q`) conflicting pair, with plugin override. */
function decide(p: Ranked, q: Ranked, overlap: OverlapMode, plugins: MergerPlugin[]): ResolveVerdict {
  const def: ResolveVerdict = overridesPair(q, p, overlap) ? "earlier" : overridesPair(p, q, overlap) ? "later" : "none";
  for (const plugin of plugins) {
    if (!plugin.resolve) continue;
    const r = plugin.resolve(p.view, q.view, { covers: covers(q.props, p.props, overlap), defaultDrop: def });
    if (r != null) return r;
  }
  return def;
}

function mergeTokens(tokens: string[], conflicts: ConflictMeta | undefined, overlap: OverlapMode, plugins: MergerPlugin[]): string[] {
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
      view: t,
    };
  });

  const dropped = new Set<number>();
  for (let a = 0; a < ranked.length; a++) {
    const p = ranked[a];
    for (let b = a + 1; b < ranked.length; b++) {
      const q = ranked[b];
      if (p.condKey !== q.condKey) continue;
      if (!intersects(p.props, q.props)) continue; // disjoint → no conflict, plugins not consulted
      const verdict = decide(p, q, overlap, plugins);
      if (verdict === "earlier") dropped.add(p.i);
      else if (verdict === "later") dropped.add(q.i);
    }
  }

  return ranked.filter((r) => !dropped.has(r.i)).map((r) => r.raw);
}

// --- public -------------------------------------------------------------------

function isTemplateStringsArray(x: unknown): x is TemplateStringsArray {
  return Array.isArray(x) && Object.hasOwn(x, "raw");
}

/** Interleave a tagged template's static strings with its expressions → class string. */
function buildTemplateInput(strings: TemplateStringsArray, exprs: ClassValue[]): string {
  const inputs: ClassValue[] = [];
  for (let i = 0; i < strings.length; i++) {
    inputs.push(strings[i]);
    if (i < exprs.length) inputs.push(exprs[i]);
  }
  return toClassString(inputs);
}

/** Build a merger bound to a conflict table / overlap mode / plugins / cache. */
export function createMerger(options: MergerOptions = {}): Merger {
  const { conflicts, plugins = [] } = options;
  const overlap = options.overlap ?? "precise";
  const max = options.cache === false ? 0 : (options.cache?.max ?? 1500);
  const cache = max > 0 ? new Map<string, string>() : null;
  // Call-site cache: a tagged template at one source position yields the SAME
  // `strings` reference every render, so we key on its identity (no join/hash)
  // and only vary by the dynamic expressions. WeakMap → no leak (§14.2).
  const callSites = cache ? new WeakMap<TemplateStringsArray, Map<string, string>>() : null;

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

  function merger(...args: unknown[]): string {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      const exprs = args.slice(1) as ClassValue[];
      // Static parts are fixed per call-site, so the result depends only on the
      // dynamic expressions — key the site cache on their flattened form.
      if (callSites) {
        const dynKey = toClassString(exprs);
        let site = callSites.get(first);
        if (!site) callSites.set(first, (site = new Map()));
        const hit = site.get(dynKey);
        if (hit !== undefined) return hit;
        const out = run(buildTemplateInput(first, exprs));
        if (site.size >= 256) site.clear(); // bound per call-site growth
        site.set(dynKey, out);
        return out;
      }
      return run(buildTemplateInput(first, exprs));
    }
    return run(toClassString(args as ClassValue[]));
  }

  return merger as Merger;
}
