import type { DynamicRule } from "./types";

// Internal (not re-exported from the package barrel): the match-time dispatch
// index for dynamic rules. A `prop:value` token scans only the rules that could
// match it — its property-prefix bucket plus the prefix-less fallback — instead
// of linearly scanning all ~300 dynamic rules. This is the engine's hottest path
// (see the generator), so the index is kept pure + independently testable here.

/** A dynamic rule's prefix bucket map plus the fallback (prefix-less) bucket. */
export interface DynamicRuleIndex<Theme extends object> {
  /** Property prefix → the rules that can match a `prefix:…` token, in scan order. */
  map: Map<string, DynamicRule<Theme>[]>;
  /** Rules without a clean literal prefix — scanned for every token. */
  fallback: DynamicRule<Theme>[];
}

/**
 * A dynamic rule's literal property prefix: the literal `<prop>` of a `^<prop>:…`
 * matcher (e.g. `^p:` → `p`, `^bg-color:` → `bg-color`). Returns `null` for rules
 * without a clean literal-then-`:` anchor (alternations like `^(?:backdrop-)?filter…`,
 * optional segments like `^rounded(?:-…)?:`) or rules carrying a `meta.prefix` —
 * those go to the fallback bucket. Conservative by design: only bucket when the
 * anchor is unambiguous.
 */
export function dynamicRuleKey<Theme extends object>(rule: DynamicRule<Theme>): string | null {
  if (rule[2]?.prefix) return null; // prefix-stripping rules: keep in the fallback
  const [matcher] = rule;
  if (!(matcher instanceof RegExp)) return null;
  const m = /^\^([a-z0-9-]+):/i.exec(matcher.source);
  return m ? m[1] : null;
}

/**
 * Index dynamic rules by their property prefix. Each bucket is an order-preserving
 * subsequence of `rulesDynamic`, so first-match-wins priority is identical to a
 * full linear scan.
 */
export function buildDynamicIndex<Theme extends object>(rulesDynamic: readonly DynamicRule<Theme>[]): DynamicRuleIndex<Theme> {
  const keyed = rulesDynamic.map((rule) => [rule, dynamicRuleKey(rule)] as const);
  const fallback = keyed.filter(([, k]) => k === null).map(([rule]) => rule);
  const map = new Map<string, DynamicRule<Theme>[]>();
  for (const key of new Set(keyed.map(([, k]) => k))) {
    if (key === null) continue;
    // A bucket holds every rule that could match a `key:…` token — its own prefix
    // rules plus the fallback — in the original scan order.
    map.set(
      key,
      keyed.filter(([, k]) => k === null || k === key).map(([rule]) => rule),
    );
  }
  return { map, fallback };
}
