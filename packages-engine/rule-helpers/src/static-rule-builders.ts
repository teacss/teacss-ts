import { LAYER_PRIMITIVES, type RuleMeta, type StaticRule } from "@teacss/core";
import { globalKeywords } from "./constants";
import { getOwn } from "./object-access";

/** Global keywords are never emitted as bare classes — their prefix-less form is meaningless for any property. */
const bareGlobalKeywords = new Set<string>(globalKeywords);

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
export type ShorthandRuleNames = string | readonly string[];
export type ShorthandRuleValue = string | number | undefined;

export interface StaticRuleOptions {
  property?: StaticRuleProperty;
  valueMap?: StaticRuleValueMap;
  meta?: RuleMeta;
  /** Extra values to skip in `false` bare mode (global keywords are always skipped). E.g. `["none"]` for display. */
  bareExclude?: readonly StaticRuleValue[];
  /**
   * Append one `name:[…]` / `name:$var` fallback rule per prefix. The escape
   * hatch is validated syntactically only — never against the enum — so a
   * stale keyword table cannot make correct CSS unwritable. Only for rules
   * whose value maps onto a single CSS property.
   */
  escapeHatch?: boolean;
}

/** A class prefix, or `false` to also emit each value as a bare class (`flex` → `display:flex`). */
export type StaticRulePrefix = string | false;
/** One prefix, or several. The first string prefix is primary and supplies the default CSS property. */
export type StaticRuleNames = StaticRulePrefix | readonly StaticRulePrefix[];

export interface ShorthandRuleOptions extends Omit<RuleMeta, "layer"> {
  /** CSS property to emit. Defaults to the first shorthand name. */
  property?: StaticRuleProperty;
}

/** Create bare shorthand rules that belong in the primitives layer by default. */
export function makeShorthandRules(names: ShorthandRuleNames, value: ShorthandRuleValue, options: ShorthandRuleOptions = {}): StaticRule[] {
  const ruleNames = normalizeStaticRuleNames(typeof names === "string" ? [names] : names);
  if (ruleNames.length === 0) return [];

  const { property: propertyOption, ...meta } = options;
  const property = (propertyOption ?? ruleNames[0] ?? "").trim();
  if (!property) throw new Error("makeShorthandRules requires a non-empty property");

  return ruleNames.map((name): StaticRule => [name, { [property]: value }, { ...meta, layer: LAYER_PRIMITIVES }]);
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
 * Create static enum rules.
 *
 * @param names one prefix (`"cursor"`) or several (`["display", "d"]`); the first
 *   string prefix is primary and supplies the default CSS property. Include `false`
 *   (e.g. `["display", "d", false]`) to also emit each value as a bare, prefix-less
 *   class (`flex` → `display:flex`); global keywords are always skipped, plus any
 *   `options.bareExclude` values.
 * @param values enum values
 * @param options `property` (defaults to the first prefix), `valueMap`, `meta`, `bareExclude`
 */
export function makeStaticRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): StaticRule[] {
  const { valueMap, meta } = options;

  const nameList = typeof names === "string" || names === false ? [names] : names;
  const bare = nameList.includes(false);
  const ruleNames = normalizeStaticRuleNames(nameList.filter((n): n is string => typeof n === "string"));
  if (ruleNames.length === 0 && !bare) return [];

  const ruleValues = normalizeValues(values);
  if (ruleValues.length === 0) return [];

  const bodyFor = createStaticRuleBodyResolver(options.property ?? ruleNames[0], valueMap);
  const rules: StaticRule[] = [];

  const push = (sel: string, v: string) => rules.push(meta ? [sel, bodyFor(v), meta] : [sel, bodyFor(v)]);

  // Prefixed rules: `name:value` (or bare `name` when the value is empty).
  for (const n of ruleNames) {
    for (const v of ruleValues) push(v ? `${n}:${v}` : n, v);
  }

  // Bare single-value rules: the value itself is the class. Global keywords are
  // always skipped; `options.bareExclude` skips further property-specific values.
  if (bare) {
    const skip = new Set<string>([...bareGlobalKeywords, ...(options.bareExclude ?? []).map(String)]);
    for (const v of ruleValues) {
      if (!v || skip.has(v)) continue;
      push(v, v);
    }
  }

  return rules;
}
