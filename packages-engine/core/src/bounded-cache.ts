export const MAX_RUNTIME_CACHE_ENTRIES = 10_000;

const oldestIterators = new WeakMap<object, Iterator<unknown>>();

function createOldestIterator<T>(values: Map<T, unknown> | Set<T>) {
  const iterator = values.keys();
  oldestIterators.set(values, iterator as Iterator<unknown>);
  return iterator;
}

function deleteOldest<T>(values: Map<T, unknown> | Set<T>) {
  let iterator = oldestIterators.get(values) as Iterator<T> | undefined;
  if (!iterator) iterator = createOldestIterator(values);

  let oldest = iterator.next();
  if (oldest.done) {
    iterator = createOldestIterator(values);
    oldest = iterator.next();
  }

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
