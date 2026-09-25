import type { RuleMeta, StaticRule } from "@teacss/core";
import { getOwn } from "./object-access";

function setOwn(target: Record<string, unknown>, key: string, value: unknown): void {
  Object.defineProperty(target, key, {
    value,
    configurable: true,
    enumerable: true,
    writable: true,
  });
}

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
  /**
   * Append one `name:[…]` / `name:$var` fallback rule per prefix. The escape
   * hatch is validated syntactically only — never against the enum — so a
   * stale keyword table cannot make correct CSS unwritable. Only for rules
   * whose value maps onto a single CSS property.
   */
  escapeHatch?: boolean;
}

/** A declaration prefix. */
export type StaticRulePrefix = string;
/** One prefix, or several. The first prefix supplies the default CSS property. */
export type StaticRuleNames = StaticRulePrefix | readonly StaticRulePrefix[];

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
    const value = fn(key);
    if (key === "__proto__") setOwn(record, key, value);
    else record[key] = value;
  }
  return record;
}

export function hyphenToSpace(arr: readonly StaticRuleValue[], options: { as?: "record" | "map"; dedupe?: boolean; ignores?: readonly StaticRuleValue[] } = {}): StaticRuleValueMapStore {
  return propsToValueMap(arr, (key) => (key.includes("-") ? key.replaceAll("-", " ") : key), options);
}

export function normalizeStaticRuleNames(name: StaticRuleName): string[] {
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
    if (!value) throw new TypeError("makeStaticRules requires non-empty enum values; use shortcuts for bare names");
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
  return (v) => getOwn(rec, v);
}

export function createStaticRuleBodyResolver(property: string | undefined, valueMap?: StaticRuleValueMap): (value: string) => StaticRuleBody {
  const normalizedProperty = (property ?? "").trim();
  const resolve = toResolver(valueMap);

  return (value) => {
    const mapped = resolve(value);
    if (mapped != null && typeof mapped !== "string" && typeof mapped !== "number") return mapped;
    if (!normalizedProperty) throw new Error("makeStaticRules requires a non-empty property");
    return { [normalizedProperty]: mapped ?? value };
  };
}

/**
 * Create `name:value` enum rules. The first prefix supplies the default CSS
 * property; `property`, `valueMap`, and `meta` customize the emitted rules.
 */
export function makeStaticRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): StaticRule[] {
  if ("bareExclude" in options) throw new TypeError("makeStaticRules no longer accepts bareExclude; use shortcuts for bare names");
  const nameList = typeof names === "string" ? [names] : names;
  if (!Array.isArray(nameList) || nameList.some((name) => typeof name !== "string")) {
    throw new TypeError("makeStaticRules requires declaration prefixes; false is no longer supported, use shortcuts for bare names");
  }
  const { valueMap, meta } = options;
  const ruleNames = normalizeStaticRuleNames(nameList);
  const ruleValues = normalizeValues(values);
  if (ruleNames.length === 0 || ruleValues.length === 0) return [];

  const bodyFor = createStaticRuleBodyResolver(options.property ?? ruleNames[0], valueMap);
  const rules: StaticRule[] = [];
  for (const name of ruleNames) {
    for (const value of ruleValues) {
      const token = `${name}:${value}`;
      rules.push(meta ? [token, bodyFor(value), meta] : [token, bodyFor(value)]);
    }
  }
  return rules;
}
