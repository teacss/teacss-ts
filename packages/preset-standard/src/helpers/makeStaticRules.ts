import type { RuleMeta, StaticRule } from "@teacss/core";

export type StaticRuleName = readonly string[];
export type StaticRuleValue = string | number;
export type StaticRuleProperty = string;
export type StaticRuleBody = StaticRule[1];
export type StaticRuleValueMapEntry = StaticRuleValue | StaticRuleBody;
export type StaticRuleValueMapStore = Readonly<Record<string, StaticRuleValueMapEntry>> | ReadonlyMap<string, StaticRuleValueMapEntry>;
export type StaticRuleValueMapResolver = (value: string) => StaticRuleValueMapEntry | undefined;
export type StaticRuleValueMap = StaticRuleValueMapStore | StaticRuleValueMapResolver;

export interface StaticRuleOptions {
  property?: StaticRuleProperty;
  valueMap?: StaticRuleValueMap;
  meta?: RuleMeta;
}

/** Shorthand alias(es) for a static rule: a single name, a list, or `false`/none. */
export type StaticRuleAlias = string | StaticRuleName | false | null | undefined;

export function propsToValueMap(arr: readonly StaticRuleValue[], transform?: (key: string) => StaticRuleValueMapEntry, options: { as?: "record" | "map"; dedupe?: boolean; ignores?: readonly StaticRuleValue[] } = {}): StaticRuleValueMapStore {
  const { as = "record", dedupe = true, ignores = [] } = options;
  const seen = new Set<string>();
  const ignoreSet = ignores.length ? new Set(ignores.map(String)) : undefined;
  const fn = transform ?? ((key: string) => key);

  if (as === "map") {
    const map = new Map<string, StaticRuleValueMapEntry>();
    for (const item of arr) {
      const key = String(item);
      if (ignoreSet?.has(key)) continue;
      if (dedupe && seen.has(key)) continue;
      seen.add(key);
      map.set(key, fn(key));
    }
    return map;
  }

  const record: Record<string, StaticRuleValueMapEntry> = {};
  for (const item of arr) {
    const key = String(item);
    if (ignoreSet?.has(key)) continue;
    if (dedupe && seen.has(key)) continue;
    seen.add(key);
    record[key] = fn(key);
  }
  return record;
}

export function hyphenToSpace(arr: readonly StaticRuleValue[], options: { as?: "record" | "map"; dedupe?: boolean; ignores?: readonly StaticRuleValue[] } = {}): StaticRuleValueMapStore {
  return propsToValueMap(arr, (key) => (key.includes("-") ? key.replaceAll("-", " ") : key), options);
}

function normalizeNames(name: StaticRuleName): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const item of name) {
    if (!item) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }

  return out;
}

function normalizeValues(values: readonly StaticRuleValue[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of values) {
    const value = String(item);
    if (seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

/** Resolve a `valueMap` (record / Map / function / absent) to a uniform lookup. */
function toResolver(valueMap?: StaticRuleValueMap): (v: string) => StaticRuleValueMapEntry | undefined {
  if (!valueMap) return () => undefined;
  if (typeof valueMap === "function") return valueMap;
  if (valueMap instanceof Map) return (v) => valueMap.get(v);
  const rec = valueMap as Readonly<Record<string, StaticRuleValueMapEntry>>;
  return (v) => rec[v];
}

/**
 * Build static enum rules.
 *
 * @param aliases shorthand alias name(s), or `false`/none for no alias
 * @param name primary class name (also the default CSS property)
 * @param values enum values
 * @param options `property` (defaults to `name`), `valueMap`, `meta`
 */
export function makeStaticRules(aliases: StaticRuleAlias, name: string, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): StaticRule[] {
  const { valueMap, meta } = options;

  const aliasList = aliases === false || aliases == null ? [] : typeof aliases === "string" ? [aliases] : aliases;
  const ruleNames = normalizeNames([name, ...aliasList]);
  if (ruleNames.length === 0) return [];

  const ruleValues = normalizeValues(values);
  if (ruleValues.length === 0) return [];

  const property = (options.property ?? name ?? "").trim();
  const resolve = toResolver(valueMap);
  const rules: StaticRule[] = [];

  for (const n of ruleNames) {
    for (const v of ruleValues) {
      const sel = v ? `${n}:${v}` : n;
      const mapped = resolve(v);

      // A mapped object is a complete declaration body, used as-is. Otherwise the
      // body is `{ property: <mapped scalar ?? value> }`, which needs a property.
      let body: StaticRuleBody;
      if (mapped != null && typeof mapped !== "string" && typeof mapped !== "number") {
        body = mapped;
      } else {
        if (!property) throw new Error("makeStaticRules requires a non-empty property");
        body = { [property]: mapped ?? v };
      }

      rules.push(meta ? [sel, body, meta] : [sel, body]);
    }
  }

  return rules;
}
