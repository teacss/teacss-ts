import type { CSSEntries, CSSEntriesInput, CSSObjectInput, CSSValue, CSSValueInput, DeepPartial, Rule, Shortcut, StaticRule, StaticShortcut } from "../types";
import { isString } from "./basic";

export function normalizeCSSEntries(obj: string | CSSEntriesInput | CSSObjectInput): string | CSSEntries {
  if (isString(obj)) return obj;
  return (!Array.isArray(obj) ? Object.entries(obj) : obj).filter((i) => i[1] != null) as CSSEntries;
}

export function normalizeCSSValues(obj: CSSValueInput | string | (CSSValueInput | string)[]): (string | CSSEntries)[] {
  if (Array.isArray(obj)) {
    if (obj.some((i) => !Array.isArray(i) || Array.isArray(i[0]))) return (obj as (string | CSSValue)[]).map((i) => normalizeCSSEntries(i));
    else return [obj as CSSEntries];
  } else {
    return [normalizeCSSEntries(obj)];
  }
}

const INDEXED_DEDUPE_THRESHOLD = 128;

function clearIdenticalEntriesByScan(entry: CSSEntries): CSSEntries {
  return entry.filter(([key, value], index) => {
    if (key.startsWith("$$")) return false;
    for (let previous = index - 1; previous >= 0; previous--) {
      if (entry[previous][0] === key && entry[previous][1] === value) return false;
    }
    return true;
  });
}

export function clearIdenticalEntries(entry: CSSEntries): CSSEntries {
  if (entry.length < INDEXED_DEDUPE_THRESHOLD) return clearIdenticalEntriesByScan(entry);

  // Array#filter skips empty slots. Keep sparse arrays on the original path so
  // the indexed implementation does not turn those slots into undefined items.
  for (let index = 0; index < entry.length; index++) {
    if (!(index in entry)) return clearIdenticalEntriesByScan(entry);
  }

  const result: CSSEntries = [];
  const firstValueByKey = new Map<string, unknown>();
  const additionalValuesByKey = new Map<string, Set<unknown>>();
  for (const item of entry) {
    const [key, value] = item;
    if (key.startsWith("$$")) continue;

    // Set uses SameValueZero, while the original scan used strict equality.
    // Keep each NaN because NaN !== NaN; every other supported value has the
    // same equality behavior in both algorithms.
    if (typeof value === "number" && Number.isNaN(value)) {
      result.push(item);
      continue;
    }

    if (!firstValueByKey.has(key)) {
      firstValueByKey.set(key, value);
      result.push(item);
      continue;
    }

    const additionalValues = additionalValuesByKey.get(key);
    if (additionalValues) {
      if (!additionalValues.has(value)) {
        additionalValues.add(value);
        result.push(item);
      }
      continue;
    }

    const firstValue = firstValueByKey.get(key);
    if (firstValue === value) continue;
    additionalValuesByKey.set(key, new Set([firstValue, value]));
    result.push(item);
  }
  return result;
}

export const VirtualKey = "__virtual_key__";
function entryToCss(key: string, value: unknown): string {
  if (value == null || typeof value === "function") return "";
  if (key === VirtualKey) return value ? String(value) : "";
  return `${key}:${value};`;
}

export function entriesToCss(arr?: CSSEntries) {
  if (arr == null || arr.length === 0) return "";
  if (arr.length === 1) {
    if (!(0 in arr)) return "";
    const [key, value] = arr[0];
    return key.startsWith("$$") ? "" : entryToCss(key, value);
  }

  let css = "";
  for (const [key, value] of clearIdenticalEntries(arr)) css += entryToCss(key, value);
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
    if (mergeArray && Array.isArray(o)) return [...o, ...p] as any;
    else return [...p] as any;
  }

  // `$reset: true` on the patch → replace, don't merge. Strip the marker.
  if (isObject(p) && Object.hasOwn(p, RESET_KEY) && p[RESET_KEY]) {
    const { [RESET_KEY]: _omit, ...rest } = p;
    return stripReset(rest) as any;
  }

  const output = { ...o };
  if (isObject(o) && isObject(p)) {
    Object.keys(p).forEach((key) => {
      if (key === RESET_KEY) return;
      const pv = p[key];
      const ov = Object.hasOwn(o, key) ? o[key] : undefined;
      // A nested value carrying its own `$reset` replaces rather than merges.
      if (isObject(pv) && Object.hasOwn(pv, RESET_KEY) && pv[RESET_KEY]) {
        const { [RESET_KEY]: _omit, ...rest } = pv;
        setOwn(output, key, stripReset(rest));
      } else if ((isObject(ov) && isObject(pv)) || (Array.isArray(ov) && Array.isArray(pv))) {
        setOwn(output, key, mergeDeep(ov, pv, mergeArray));
      } else {
        setOwn(output, key, pv);
      }
    });
  }
  return output;
}

/** Recursively drop any `$reset` markers from a replacement subtree. */
function stripReset(value: any): any {
  if (Array.isArray(value)) return value.map(stripReset);
  if (isObject(value)) {
    const out: any = {};
    for (const key of Object.keys(value)) {
      if (key === RESET_KEY) continue;
      setOwn(out, key, stripReset(value[key]));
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
    for (let index = val.length - 1; index >= 0; index--) out[index] = cloneNested(val[index]);
    return out as T;
  }

  if (Object.prototype.toString.call(val) === "[object Object]") {
    const source = val as Record<string, any>;
    const out: Record<PropertyKey, any> = {};
    for (const key of Object.keys(source)) setOwn(out, key, cloneNested(source[key]));
    return out as T;
  }

  return val;
}

export function isStaticRule(rule: Rule<any>): rule is StaticRule {
  return isString(rule[0]);
}

export function isStaticShortcut(sc: Shortcut<any>): sc is StaticShortcut {
  return isString(sc[0]);
}
