import type { CSSEntries, CSSEntriesInput, CSSObjectInput, CSSValue, CSSValueInput, DeepPartial, Rule, Shortcut, StaticRule, StaticShortcut } from "../types";
import { isString, toArray } from "./basic";

function ownEntryParts(entry: readonly unknown[]): readonly [key: PropertyKey, value: unknown] | undefined {
  if (!Object.hasOwn(entry, 0)) return;
  const key = entry[0];
  if (typeof key !== "string" && typeof key !== "symbol") return;
  return [key, Object.hasOwn(entry, 1) ? entry[1] : undefined];
}

function enumerableOwnKeys(source: object): PropertyKey[] {
  return Reflect.ownKeys(source).filter((key) => Object.getOwnPropertyDescriptor(source, key)?.enumerable);
}

function enumerableOwnValue(source: object, key: PropertyKey): { value: unknown } | undefined {
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  if (!descriptor?.enumerable) return;
  return { value: Reflect.get(source, key) };
}

function enumerableOwnEntries(source: object): CSSEntriesInput {
  const entries: CSSEntriesInput = [];
  for (const key of enumerableOwnKeys(source)) {
    const current = enumerableOwnValue(source, key);
    if (!current) continue;
    Object.defineProperty(entries, entries.length, {
      configurable: true,
      enumerable: true,
      value: [key, current.value] as CSSEntriesInput[number],
      writable: true,
    });
  }
  return entries;
}

export function normalizeCSSEntries(obj: string | CSSEntriesInput | CSSObjectInput): string | CSSEntriesInput {
  if (isString(obj)) return obj;
  return (!Array.isArray(obj) ? enumerableOwnEntries(obj) : toArray(obj)).filter((entry) => {
    const parts = ownEntryParts(entry);
    return parts !== undefined && parts[1] != null;
  }) as CSSEntriesInput;
}

export function normalizeCSSValues(obj: CSSValueInput | string | (CSSValueInput | string)[]): (string | CSSEntriesInput)[] {
  if (Array.isArray(obj)) {
    const values = toArray(obj);
    const isSingleEntriesValue = values.every((value) => Array.isArray(value) && value.length > 0 && !Array.isArray(Object.hasOwn(value, 0) ? value[0] : undefined));
    if (isSingleEntriesValue || values.length === 0) return [values as CSSEntriesInput];
    return (values as (string | CSSValue)[]).map((value) => normalizeCSSEntries(value));
  } else {
    return [normalizeCSSEntries(obj)];
  }
}

export function clearIdenticalEntries(entry: CSSEntriesInput): CSSEntries {
  const result: CSSEntries = [];
  let previousKey: string | undefined;
  let previousValue: unknown;
  for (let index = 0; index < entry.length; index++) {
    if (!Object.hasOwn(entry, index)) continue;
    const item = entry[index];
    const parts = ownEntryParts(item);
    if (!parts) continue;
    const [key, value] = parts;
    if (typeof key !== "string") continue;
    if (key.startsWith("$$")) continue;
    if (key !== VirtualKey && previousKey === key && previousValue === value) continue;
    Object.defineProperty(result, result.length, {
      configurable: true,
      enumerable: true,
      value: item as CSSEntries[number],
      writable: true,
    });
    previousKey = key;
    previousValue = value;
  }
  return result;
}

export const VirtualKey = "__virtual_key__";
function entryToCss(key: PropertyKey, value: unknown): string {
  if (value == null || typeof value === "function") return "";
  if (typeof key !== "string") return "";
  if (key === VirtualKey) return value ? String(value) : "";
  return `${key}:${value};`;
}

export function entriesToCss(arr?: CSSEntriesInput) {
  if (arr == null || arr.length === 0) return "";
  let css = "";
  let previousKey: string | undefined;
  let previousValue: unknown;
  for (let index = 0; index < arr.length; index++) {
    if (!Object.hasOwn(arr, index)) continue;
    const parts = ownEntryParts(arr[index]);
    if (!parts) continue;
    const [key, value] = parts;
    if (typeof key !== "string") continue;
    if (key.startsWith("$$")) continue;
    if (key !== VirtualKey && previousKey === key && previousValue === value) continue;
    css += entryToCss(key, value);
    previousKey = key;
    previousValue = value;
  }
  return css;
}

export function isObject(item: any): item is Record<string, any> {
  if (item == null || typeof item !== "object" || Array.isArray(item)) return false;
  const prototype = Object.getPrototypeOf(item);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Marker key on a patch object that forces a full replacement of the
 * corresponding original value instead of a deep merge. An explicit
 * `{ $reset: true, … }` replaces an entire category.
 * The marker is stripped from output.
 */
export const RESET_KEY = "$reset";

function setOwn(target: Record<PropertyKey, any>, key: PropertyKey, value: any): void {
  Object.defineProperty(target, key, {
    value,
    configurable: true,
    enumerable: true,
    writable: true,
  });
}

/**
 * Deep merge two objects.
 *
 * A patch object whose own `$reset` is truthy is treated as a *replacement*: the
 * original value at that position is discarded and the patch (minus the `$reset`
 * marker) is used as-is. This applies recursively, so a single theme category can
 * opt out of deep-merging (`theme.colors = { $reset: true, ... }`).
 */
export function mergeDeep<T>(original: T, patch: DeepPartial<T>, mergeArray = false): T {
  const o = original as any;
  const p = patch as any;

  if (Array.isArray(p)) {
    if (mergeArray && Array.isArray(o)) return [...toArray(o), ...toArray(p)] as any;
    else return [...toArray(p)] as any;
  }

  // `$reset: true` on the patch → replace, don't merge. Strip the marker.
  if (isObject(p) && Object.hasOwn(p, RESET_KEY) && p[RESET_KEY]) {
    const { [RESET_KEY]: _omit, ...rest } = p;
    return stripReset(rest) as any;
  }

  if (!isObject(p)) return p as T;
  if (!isObject(o)) return stripReset(p) as T;

  const output = { ...o };
  enumerableOwnKeys(p).forEach((key) => {
    if (key === RESET_KEY) return;
    const currentPatch = enumerableOwnValue(p, key);
    if (!currentPatch) return;
    const pv = currentPatch.value;
    // Reuse the enumerable-own snapshot instead of reading source accessors again.
    const ov = Object.hasOwn(output, key) ? Reflect.get(output, key) : undefined;
    // A nested value carrying its own `$reset` replaces rather than merges.
    if (isObject(pv) && Object.hasOwn(pv, RESET_KEY) && pv[RESET_KEY]) {
      const { [RESET_KEY]: _omit, ...rest } = pv;
      setOwn(output, key, stripReset(rest));
    } else if (isObject(pv) || (Array.isArray(ov) && Array.isArray(pv))) {
      setOwn(output, key, mergeDeep<unknown>(ov, pv, mergeArray));
    } else {
      setOwn(output, key, pv);
    }
  });
  return output as T;
}

/** Recursively drop any `$reset` markers from a replacement subtree. */
function stripReset(value: any): any {
  if (Array.isArray(value)) return toArray(value).map(stripReset);
  if (isObject(value)) {
    const out: any = {};
    for (const key of enumerableOwnKeys(value)) {
      if (key === RESET_KEY) continue;
      const current = enumerableOwnValue(value, key);
      if (!current) continue;
      setOwn(out, key, stripReset(current.value));
    }
    return out;
  }
  return value;
}

function cloneNested<T>(value: T): T {
  if (value == null || typeof value !== "object") return value;
  return clone(value);
}

export function clone<T>(val: T): T {
  if (Array.isArray(val)) {
    const out = Array.from({ length: val.length });
    for (let index = val.length - 1; index >= 0; index--) out[index] = Object.hasOwn(val, index) ? cloneNested(val[index]) : undefined;
    return out as T;
  }

  if (isObject(val)) {
    const source = val as Record<string, any>;
    const out: Record<PropertyKey, any> = {};
    for (const key of enumerableOwnKeys(source)) {
      const current = enumerableOwnValue(source, key);
      if (current) setOwn(out, key, cloneNested(current.value));
    }
    return out as T;
  }

  return val;
}

export function isStaticRule(rule: Rule<any>): rule is StaticRule {
  return Object.hasOwn(rule, 0) && isString(rule[0]);
}

export function isStaticShortcut(sc: Shortcut<any>): sc is StaticShortcut {
  return Object.hasOwn(sc, 0) && isString(sc[0]);
}
