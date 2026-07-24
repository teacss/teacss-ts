export function setBoundedMapValue<K, V>(map: Map<K, V>, key: K, value: V, limit: number): void {
  if (limit < 1) return;

  map.delete(key);
  if (map.size >= limit) {
    const oldest = map.keys().next();
    if (!oldest.done) map.delete(oldest.value);
  }
  map.set(key, value);
}

export function getOrCreateBoundedPromise<K, V>(map: Map<K, Promise<V>>, key: K, limit: number, create: () => Promise<V>): Promise<V> {
  const cached = map.get(key);
  if (cached) {
    setBoundedMapValue(map, key, cached, limit);
    return cached;
  }

  let result!: Promise<V>;
  result = create().catch((error) => {
    if (map.get(key) === result) map.delete(key);
    throw error;
  });
  setBoundedMapValue(map, key, result, limit);
  return result;
}
