// Extension instances may declare fields on custom prototypes, but ambient
// Object/Array/Function prototype fields are not part of their configuration.
export function extensionValue<T>(source: object, key: PropertyKey): T | undefined {
  let owner: object | null = source;
  while (owner !== null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(source, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}
