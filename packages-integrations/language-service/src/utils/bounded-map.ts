export function setBoundedMapValue<K, V>(map: Map<K, V>, key: K, value: V, limit: number): void {
  if (limit < 1) return;

  map.delete(key);
  if (map.size >= limit) {
    const oldest = map.keys().next();
    if (!oldest.done) map.delete(oldest.value);
  }
  map.set(key, value);
}
