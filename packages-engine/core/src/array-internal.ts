/** Append an own data property without consulting inherited numeric properties. */
export function defineArrayAppend<T>(target: T[], value: T): void {
  Object.defineProperty(target, target.length, { configurable: true, enumerable: true, value, writable: true });
}
