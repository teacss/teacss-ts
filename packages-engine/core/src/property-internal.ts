/** Define a writable own data property without invoking an inherited setter. */
export function defineOwnValue(target: object, key: PropertyKey, value: unknown): void {
  Object.defineProperty(target, key, { configurable: true, enumerable: true, value, writable: true });
}
