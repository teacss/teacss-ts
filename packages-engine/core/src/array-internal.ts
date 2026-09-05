/** Append an own data property without consulting inherited numeric properties. */
export function defineArrayAppend<T>(target: T[], value: T): void {
  Object.defineProperty(target, target.length, { configurable: true, enumerable: true, value, writable: true });
}

/** Recheck ownership before each read; callbacks may remove later array slots. */
export function* ownArrayValues<T>(array: readonly T[] | undefined): Generator<T> {
  if (Array.isArray(array)) {
    for (let index = 0, length = array.length; index < length; index++) {
      if (Object.hasOwn(array, index)) yield array[index];
    }
  }
}
