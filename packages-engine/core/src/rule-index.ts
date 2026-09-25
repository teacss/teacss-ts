import { defineArrayAppend as appendOwn, ownArrayValues } from "./array-internal";
import { defineOwnValue } from "./property-internal";
import { parseClassToken } from "./token";
import type { DynamicRule, ResolvedConfig, Rule, Shortcut } from "./types";
import { isStaticRule, toArray } from "./utils";

function setRuleMetaValue(meta: object, key: PropertyKey, value: unknown): void {
  let owner: object | null = meta;
  while (owner !== null && owner !== Object.prototype && !Object.hasOwn(owner, key)) owner = Object.getPrototypeOf(owner);
  if (owner !== null && owner !== Object.prototype) {
    if (!Reflect.set(meta, key, value)) throw new TypeError(`Cannot assign rule metadata "${String(key)}"`);
  } else {
    defineOwnValue(meta, key, value);
  }
}

function ruleMetaValue<T>(meta: object, key: PropertyKey): T | undefined {
  let owner: object | null = meta;
  while (owner !== null && owner !== Object.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(meta, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

export function cloneRuleEntry<T extends Rule<any> | Shortcut<any>>(entry: T): T {
  const cloned: unknown[] = [undefined, undefined, undefined];
  for (let index = 0; index < 2; index++) {
    if (!Object.hasOwn(entry, index)) {
      throw new TypeError("[Teacss] invalid rule or shortcut entry: matcher and body must be own tuple values");
    }
    cloned[index] = entry[index];
  }
  const sourceMeta = Object.hasOwn(entry, 2) ? entry[2] : undefined;
  if (sourceMeta !== undefined) {
    const meta = { ...sourceMeta };
    // The spread creates writable own data properties on this private copy.
    const prefix = Object.hasOwn(meta, "prefix") && meta.prefix;
    if (Array.isArray(prefix)) meta.prefix = [...ownArrayValues(prefix)];
    cloned[2] = meta;
  }
  return cloned as unknown as T;
}

export function cloneRuleEntries<T extends Rule<any> | Shortcut<any>>(entries: readonly T[]): T[] {
  return Array.from(ownArrayValues(entries), cloneRuleEntry);
}

export function indexRules<Theme extends object>(rules: Rule<Theme>[], validateOwnership = true) {
  const rulesStaticMap: ResolvedConfig<Theme>["rulesStaticMap"] = Object.create(null);
  const rulesDynamic: DynamicRule<Theme>[] = [];

  for (const [index, rule] of rules.entries()) {
    let meta = Object.hasOwn(rule, 2) ? rule[2] : undefined;
    if (meta === undefined) {
      meta = {};
      if (Object.hasOwn(rule, 2)) {
        if (!Reflect.set(rule, 2, meta)) throw new TypeError("Cannot assign rule metadata");
      } else {
        defineOwnValue(rule, 2, meta);
      }
    }
    setRuleMetaValue(meta, "__index", index);

    if (isStaticRule(rule)) {
      const prefixes = toArray(ruleMetaValue<string | string[]>(meta, "prefix") ?? "");
      for (const prefix of prefixes) {
        const name = prefix + rule[0];
        if (validateOwnership && parseClassToken(name).keyword) throw new TypeError(`[Teacss] ordinary rule "${name}" is a bare name; use shortcuts or a declaration name (property:value).`);
        rulesStaticMap[name] = rule;
      }
    } else {
      appendOwn(rulesDynamic, rule);
    }
  }

  rulesDynamic.reverse();
  return { rulesSize: rules.length, rulesDynamic, rulesStaticMap };
}

export function refreshRuleIndex<Theme extends object>(config: ResolvedConfig<Theme>): void {
  const rules = cloneRuleEntries(config.rules as Rule<Theme>[]);
  const index = indexRules(rules);
  config.rules = rules;
  config.rulesSize = index.rulesSize;
  config.rulesDynamic = index.rulesDynamic;
  config.rulesStaticMap = index.rulesStaticMap;
}
