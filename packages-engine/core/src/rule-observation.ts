import type { ResolvedConfig } from "./types";

/** Track the writable registration surface without rescanning every rule per token. */
export function observeRuleCollections<Theme extends object>(config: ResolvedConfig<Theme>) {
  let changed = false;
  let unobserved = false;
  const proxies = new WeakMap<object, object>();
  const originals = new WeakMap<object, object>();
  const unwrap = (value: unknown): unknown => (value && typeof value === "object" ? (originals.get(value) ?? value) : value);
  const wrap = (value: object, kind: "list" | "index" | "rule" | "meta" | "prefix"): object => {
    if (originals.has(value)) return value;
    const existing = proxies.get(value);
    if (existing) return existing;
    const childKind = (key: PropertyKey) => ((kind === "index" && typeof key === "string") || (kind === "list" && typeof key === "string" && /^\d+$/.test(key)) ? "rule" : kind === "rule" && key === "2" ? "meta" : kind === "meta" && key === "prefix" ? "prefix" : undefined);
    const proxy = new Proxy(value, {
      get(target, key, receiver) {
        const result = Reflect.get(target, key, receiver);
        const child = childKind(key);
        if (!child || result === null || typeof result !== "object") return result;
        const descriptor = Object.getOwnPropertyDescriptor(target, key);
        // A frozen own property must return its exact value. Inserted rules
        // are cloned into writable tuples when the index next refreshes.
        if (descriptor && !descriptor.configurable && "value" in descriptor && !descriptor.writable) {
          unobserved = true;
          return result;
        }
        return wrap(result, child);
      },
      getOwnPropertyDescriptor(target, key) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
        const child = childKind(key);
        if (!descriptor || !child || !("value" in descriptor) || descriptor.value === null || typeof descriptor.value !== "object") return descriptor;
        if (!descriptor.configurable && !descriptor.writable) {
          unobserved = true;
          return descriptor;
        }
        return { ...descriptor, value: wrap(descriptor.value, child) };
      },
      set(target, key, value) {
        changed = true;
        return Reflect.set(target, key, unwrap(value));
      },
      defineProperty(target, key, descriptor) {
        changed = true;
        return Reflect.defineProperty(target, key, "value" in descriptor ? { ...descriptor, value: unwrap(descriptor.value) } : descriptor);
      },
      deleteProperty(target, key) {
        changed = true;
        return Reflect.deleteProperty(target, key);
      },
      setPrototypeOf(target, prototype) {
        changed = true;
        return Reflect.setPrototypeOf(target, prototype);
      },
    });
    proxies.set(value, proxy);
    originals.set(proxy, value);
    return proxy;
  };
  let rules = config.rules;
  let statics = config.rulesStaticMap;
  let dynamics = config.rulesDynamic;
  const refresh = () => {
    config.rules = rules = wrap(config.rules, "list") as typeof config.rules;
    // These indexes expose the same tuples as config.rules. Return the same
    // proxies from every access path so writes cannot evade registration checks.
    config.rulesStaticMap = statics = wrap(config.rulesStaticMap, "index") as typeof config.rulesStaticMap;
    config.rulesDynamic = dynamics = wrap(config.rulesDynamic, "list") as typeof config.rulesDynamic;
    changed = false;
    unobserved = false;
  };
  refresh();
  return {
    isCurrent: () => !changed && !unobserved && config.rules === rules && config.rulesStaticMap === statics && config.rulesDynamic === dynamics,
    refresh,
  };
}
