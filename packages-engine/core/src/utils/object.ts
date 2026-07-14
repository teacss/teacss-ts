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

export function clearIdenticalEntries(entry: CSSEntries): CSSEntries {
  return entry.filter(([k, v], idx) => {
    // remove control keys
    if (k.startsWith("$$")) return false;
    // remove identical entries
    for (let i = idx - 1; i >= 0; i--) {
      if (entry[i][0] === k && entry[i][1] === v) return false;
    }
    return true;
  });
}

export const VirtualKey = "__virtual_key__";
export function entriesToCss(arr?: CSSEntries) {
  if (arr == null) return "";
  return clearIdenticalEntries(arr)
    .map(([key, value]) => (value != null && typeof value !== "function" ? (key !== VirtualKey ? `${key}:${value};` : value) : undefined))
    .filter(Boolean)
    .join("");
}

export function isObject(item: any): item is Record<string, any> {
  if (item == null || typeof item !== "object" || Array.isArray(item)) return false;
  const prototype = Object.getPrototypeOf(item);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Marker key on a patch object that forces a full replacement of the
 * corresponding original value instead of a deep merge (v00 §Theme:
 * "replace an entire category with an explicit reset `{ $reset: true, … }`").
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

export function clone<T>(val: T): T {
  let k: any;
  let out: any;
  let tmp: any;

  if (Array.isArray(val)) {
    out = Array.from({ length: (k = val.length) });
    // eslint-disable-next-line no-cond-assign
    while (k--) out[k] = (tmp = val[k]) && typeof tmp === "object" ? clone(tmp) : tmp;
    return out as any;
  }

  if (Object.prototype.toString.call(val) === "[object Object]") {
    out = {}; // null
    for (k of Object.keys(val as object)) {
      if (k === "__proto__") {
        Object.defineProperty(out, k, {
          value: clone((val as any)[k]),
          configurable: true,
          enumerable: true,
          writable: true,
        });
      } else {
        // eslint-disable-next-line no-cond-assign
        out[k] = (tmp = (val as any)[k]) && typeof tmp === "object" ? clone(tmp) : tmp;
      }
    }
    return out;
  }

  return val;
}

export function isStaticRule(rule: Rule<any>): rule is StaticRule {
  return isString(rule[0]);
}

export function isStaticShortcut(sc: Shortcut<any>): sc is StaticShortcut {
  return isString(sc[0]);
}
