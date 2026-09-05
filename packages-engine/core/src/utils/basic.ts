import { defineArrayAppend, ownArrayValues } from "../array-internal";
import { defineOwnValue } from "../property-internal";

type ToArrayResult<T, Value = Exclude<T, undefined>> = [Value] extends [never] ? [] : Value extends any[] ? Value[number][] : Value extends readonly (infer U)[] ? readonly U[] : Value[];

export function toArray<T = never>(): T[];
export function toArray(value: undefined): [];
export function toArray<T>(value: T): ToArrayResult<T>;
export function toArray<T>(value: T | undefined = undefined): ToArrayResult<T> | T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return [value as T];

  for (let index = 0, length = value.length; index < length; index++) {
    if (Object.hasOwn(value, index)) continue;

    const compact: T[] = [];
    let writeIndex = 0;
    for (let readIndex = 0; readIndex < length; readIndex++) {
      if (!Object.hasOwn(value, readIndex)) continue;
      defineOwnValue(compact, writeIndex++, value[readIndex]);
    }
    return compact as ToArrayResult<T>;
  }

  return value as ToArrayResult<T>;
}

export function uniq<T>(value: T[]): T[] {
  return Array.from(new Set(ownArrayValues(value)));
}

export function uniqueBy<T>(array: readonly T[], equalFn: (a: T, b: T) => boolean): T[] {
  const acc: T[] = [];
  for (const cur of ownArrayValues(array)) {
    const index = acc.findIndex((item: T) => equalFn(cur, item));
    if (index === -1) {
      defineArrayAppend(acc, cur);
    }
  }
  return acc;
}

export function isString(s: any): s is string {
  return typeof s === "string";
}
