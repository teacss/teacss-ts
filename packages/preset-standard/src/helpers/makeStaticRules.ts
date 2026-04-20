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
  values: readonly StaticRuleValue[];
  valueMap?: StaticRuleValueMap;
  meta?: RuleMeta;
}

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

export function makeStaticRules(name: StaticRuleName, options: StaticRuleOptions): StaticRule[] {
  const { values, valueMap, meta } = options;

  // Fast path: avoid Set allocation for the common single-element case
  const ruleNames: string[] = name.length === 1 ? (name[0] ? [name[0]] : []) : normalizeNames(name);
  if (ruleNames.length === 0) return [];

  const ruleValues: string[] = values.length === 1 ? [String(values[0])] : normalizeValues(values);
  if (ruleValues.length === 0) return [];

  const property = (options.property ?? ruleNames[0] ?? "").trim();
  const namesLen = ruleNames.length;
  const valuesLen = ruleValues.length;
  const rules = new Array<StaticRule>(namesLen * valuesLen);

  if (!valueMap) {
    if (!property) throw new Error("makeStaticRules requires a non-empty property");

    let i = 0;
    if (meta) {
      for (let ni = 0; ni < namesLen; ni++) {
        const n = ruleNames[ni]!;
        for (let vi = 0; vi < valuesLen; vi++) {
          const v = ruleValues[vi]!;
          rules[i++] = [v ? `${n}:${v}` : n, { [property]: v }, meta];
        }
      }
    } else {
      for (let ni = 0; ni < namesLen; ni++) {
        const n = ruleNames[ni]!;
        for (let vi = 0; vi < valuesLen; vi++) {
          const v = ruleValues[vi]!;
          rules[i++] = [v ? `${n}:${v}` : n, { [property]: v }];
        }
      }
    }
    return rules;
  }

  // Resolve valueMap lookup once, before the loops
  let resolve: (v: string) => StaticRuleValueMapEntry | undefined;
  if (typeof valueMap === "function") {
    resolve = valueMap;
  } else if (valueMap instanceof Map) {
    const m = valueMap;
    resolve = (v) => m.get(v);
  } else {
    const rec = valueMap as Readonly<Record<string, StaticRuleValueMapEntry>>;
    resolve = (v) => rec[v];
  }

  let i = 0;

  if (!property) {
    for (let ni = 0; ni < namesLen; ni++) {
      const n = ruleNames[ni]!;
      for (let vi = 0; vi < valuesLen; vi++) {
        const v = ruleValues[vi]!;
        const mapped = resolve(v);
        if (mapped === undefined || typeof mapped === "string" || typeof mapped === "number") {
          throw new Error("makeStaticRules requires a non-empty property");
        }
        rules[i++] = meta ? [v ? `${n}:${v}` : n, mapped, meta] : [v ? `${n}:${v}` : n, mapped];
      }
    }
    return rules;
  }

  // Split meta/no-meta outside the loop to eliminate the branch from the hot path
  if (meta) {
    for (let ni = 0; ni < namesLen; ni++) {
      const n = ruleNames[ni]!;
      for (let vi = 0; vi < valuesLen; vi++) {
        const v = ruleValues[vi]!;
        const mapped = resolve(v);
        const sel = v ? `${n}:${v}` : n;
        if (mapped !== undefined && typeof mapped !== "string" && typeof mapped !== "number") {
          rules[i++] = [sel, mapped, meta];
        } else {
          rules[i++] = [sel, { [property]: mapped ?? v }, meta];
        }
      }
    }
  } else {
    for (let ni = 0; ni < namesLen; ni++) {
      const n = ruleNames[ni]!;
      for (let vi = 0; vi < valuesLen; vi++) {
        const v = ruleValues[vi]!;
        const mapped = resolve(v);
        const sel = v ? `${n}:${v}` : n;
        if (mapped !== undefined && typeof mapped !== "string" && typeof mapped !== "number") {
          rules[i++] = [sel, mapped];
        } else {
          rules[i++] = [sel, { [property]: mapped ?? v }];
        }
      }
    }
  }

  return rules;
}
