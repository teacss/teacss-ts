import type { Rule } from "../types";

export function withLayer<T extends object>(layer: string, rules: Rule<T>[]) {
  for (let index = 0; index < rules.length; index++) {
    if (!Object.hasOwn(rules, index)) continue;
    const rule = rules[index];
    const hasOwnMeta = Object.hasOwn(rule, 2);
    const meta = hasOwnMeta ? rule[2] : undefined;
    if (meta) {
      let owner: object | null = meta;
      while (owner !== null && owner !== Object.prototype && !Object.hasOwn(owner, "layer")) owner = Object.getPrototypeOf(owner);
      if (owner !== null && owner !== Object.prototype) {
        if (!Reflect.set(meta, "layer", layer)) throw new TypeError("Cannot assign rule layer");
      } else {
        Object.defineProperty(meta, "layer", { configurable: true, enumerable: true, value: layer, writable: true });
      }
    } else if (hasOwnMeta) {
      if (!Reflect.set(rule, 2, { layer })) throw new TypeError("Cannot assign rule metadata");
    } else Object.defineProperty(rule, 2, { configurable: true, enumerable: true, value: { layer }, writable: true });
  }
  return rules;
}
