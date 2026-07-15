export const MAX_RUNTIME_CACHE_ENTRIES = 10_000;

function deleteOldest<T>(values: Map<T, unknown> | Set<T>) {
  const oldest = values.keys().next();
  if (!oldest.done) values.delete(oldest.value);
}

export function setBoundedMapValue<K, V>(cache: Map<K, V>, key: K, value: V, maxEntries = MAX_RUNTIME_CACHE_ENTRIES) {
  cache.delete(key);
  cache.set(key, value);
  if (cache.size > maxEntries) deleteOldest(cache);
}

export function addBoundedSetValue<T>(cache: Set<T>, value: T, maxEntries = MAX_RUNTIME_CACHE_ENTRIES) {
  cache.delete(value);
  cache.add(value);
  if (cache.size > maxEntries) deleteOldest(cache);
}
