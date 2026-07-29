import type { DynamicRule, ResolvedConfig, Rule, Shortcut } from "./types";
import { isStaticRule, toArray } from "./utils";

function setRuleMetaValue(meta: object, key: PropertyKey, value: unknown): void {
  let owner: object | null = meta;
  while (owner !== null && owner !== Object.prototype && !Object.hasOwn(owner, key)) owner = Object.getPrototypeOf(owner);
  if (owner !== null && owner !== Object.prototype) {
    if (!Reflect.set(meta, key, value)) throw new TypeError(`Cannot assign rule metadata "${String(key)}"`);
  } else {
    Object.defineProperty(meta, key, { configurable: true, enumerable: true, value, writable: true });
  }
}

function ruleMetaValue<T>(meta: object, key: PropertyKey): T | undefined {
  let owner: object | null = meta;
  while (owner !== null && owner !== Object.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(meta, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

function appendOwn<T>(target: T[], value: T): void {
  Object.defineProperty(target, target.length, { configurable: true, enumerable: true, value, writable: true });
}

export function cloneRuleEntry<T extends Rule<any> | Shortcut<any>>(entry: T): T {
  if (!Object.hasOwn(entry, 0) || !Object.hasOwn(entry, 1)) {
    throw new TypeError("[Teacss] invalid rule or shortcut entry: matcher and body must be own tuple values");
  }

  const cloned: unknown[] = [entry[0], entry[1], undefined];
  const sourceMeta = Object.hasOwn(entry, 2) ? entry[2] : undefined;
  if (sourceMeta !== undefined) {
    const meta = { ...sourceMeta };
    const prefix = Object.hasOwn(meta, "prefix") ? meta.prefix : undefined;
    if (Array.isArray(prefix)) setRuleMetaValue(meta, "prefix", [...toArray(prefix)]);
    cloned[2] = meta;
  }
  return cloned as unknown as T;
}

export function indexRules<Theme extends object>(rules: Rule<Theme>[]) {
  const rulesStaticMap: ResolvedConfig<Theme>["rulesStaticMap"] = Object.create(null);
  const rulesDynamic: DynamicRule<Theme>[] = [];

  for (const [index, rule] of rules.entries()) {
    let meta = Object.hasOwn(rule, 2) ? rule[2] : undefined;
    if (meta === undefined) {
      meta = {};
      if (Object.hasOwn(rule, 2)) {
        if (!Reflect.set(rule, 2, meta)) throw new TypeError("Cannot assign rule metadata");
      } else {
        Object.defineProperty(rule, 2, { configurable: true, enumerable: true, value: meta, writable: true });
      }
    }
    setRuleMetaValue(meta, "__index", index);

    if (isStaticRule(rule)) {
      const prefixes = toArray(ruleMetaValue<string | string[]>(meta, "prefix") ?? "");
      for (const prefix of prefixes) rulesStaticMap[prefix + rule[0]] = rule;
    } else {
      appendOwn(rulesDynamic, rule);
    }
  }

  rulesDynamic.reverse();
  return { rulesSize: rules.length, rulesDynamic, rulesStaticMap };
}

export function refreshRuleIndex<Theme extends object>(config: ResolvedConfig<Theme>): void {
  const rules = toArray(config.rules as Rule<Theme>[]).map(cloneRuleEntry);
  const index = indexRules(rules);
  config.rules = rules;
  config.rulesSize = index.rulesSize;
  config.rulesDynamic = index.rulesDynamic;
  config.rulesStaticMap = index.rulesStaticMap;
}
