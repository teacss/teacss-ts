type ToArrayResult<T, Value = Exclude<T, undefined>> = [Value] extends [never] ? [] : Value extends any[] ? Value[number][] : Value extends readonly (infer U)[] ? readonly U[] : Value[];

export function toArray<T = never>(): T[];
export function toArray(value: undefined): [];
export function toArray<T>(value: T): ToArrayResult<T>;
export function toArray<T>(value: T | undefined = undefined): ToArrayResult<T> | T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return [value as T];

  for (let index = 0; index < value.length; index++) {
    if (Object.hasOwn(value, index)) continue;

    const compact: T[] = [];
    let writeIndex = 0;
    for (let readIndex = 0; readIndex < value.length; readIndex++) {
      if (!Object.hasOwn(value, readIndex)) continue;
      Object.defineProperty(compact, writeIndex++, {
        configurable: true,
        enumerable: true,
        value: value[readIndex],
        writable: true,
      });
    }
    return compact as ToArrayResult<T>;
  }

  return value as ToArrayResult<T>;
}

export function uniq<T>(value: T[]): T[] {
  return Array.from(new Set(toArray(value)));
}

export function uniqueBy<T>(array: readonly T[], equalFn: (a: T, b: T) => boolean): T[] {
  return toArray(array as T[]).reduce((acc: T[], cur: T) => {
    const index = acc.findIndex((item: T) => equalFn(cur, item));
    if (index === -1) {
      Object.defineProperty(acc, acc.length, {
        configurable: true,
        enumerable: true,
        value: cur,
        writable: true,
      });
    }
    return acc;
  }, []);
}

export function isString(s: any): s is string {
  return typeof s === "string";
}
