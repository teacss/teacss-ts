export const MAX_RUNTIME_CACHE_ENTRIES = 10_000;

interface LinkedKeyNode<K> {
  key: K;
  older?: LinkedKeyNode<K>;
  newer?: LinkedKeyNode<K>;
}

function sameValueZero<T>(left: T, right: T): boolean {
  return left === right || Object.is(left, right);
}

/** A bounded sidecar that tracks eviction order without retaining an iterator. */
class LinkedKeyIndex<K> {
  private readonly nodes = new Map<K, LinkedKeyNode<K>>();
  private oldest?: LinkedKeyNode<K>;
  private newest?: LinkedKeyNode<K>;

  get size(): number {
    return this.nodes.size;
  }

  peek(): IteratorResult<K> {
    if (!this.oldest) return { done: true, value: undefined };
    return { done: false, value: this.oldest.key };
  }

  add(key: K): void {
    if (this.nodes.has(key)) return;
    const canonicalKey = (key as unknown) === 0 ? (0 as unknown as K) : key;
    const node: LinkedKeyNode<K> = { key: canonicalKey, older: this.newest };
    this.nodes.set(canonicalKey, node);
    if (this.newest) this.newest.newer = node;
    else this.oldest = node;
    this.newest = node;
  }

  clear(): void {
    this.nodes.clear();
    this.oldest = undefined;
    this.newest = undefined;
  }

  delete(key: K): boolean {
    const node = this.nodes.get(key);
    if (!node) return false;
    this.nodes.delete(key);
    this.unlink(node);
    return true;
  }

  shift(): IteratorResult<K> {
    const node = this.oldest;
    if (!node) return { done: true, value: undefined };
    this.nodes.delete(node.key);
    this.unlink(node);
    return { done: false, value: node.key };
  }

  reset(keys: Iterable<K>): void {
    this.clear();
    for (const key of keys) this.add(key);
  }

  touch(key: K): void {
    const node = this.nodes.get(key);
    if (!node || node === this.newest) return;
    this.unlink(node);
    node.older = this.newest;
    if (this.newest) this.newest.newer = node;
    else this.oldest = node;
    this.newest = node;
  }

  private unlink(node: LinkedKeyNode<K>): void {
    if (node.older) node.older.newer = node.newer;
    else this.oldest = node.newer;
    if (node.newer) node.newer.older = node.older;
    else this.newest = node.older;
    node.older = undefined;
    node.newer = undefined;
  }
}

/**
 * A native Map whose capacity eviction is backed by a bounded O(1) key index.
 * All observable storage and iteration behavior remains the native Map behavior.
 * `assumeNoPrototypeBypass` is reserved for engine-owned hot caches whose writes
 * always use this class or the bounded helpers.
 */
export class BoundedMap<K, V> extends Map<K, V> {
  readonly maxEntries: number;
  private readonly order = new LinkedKeyIndex<K>();

  constructor(
    maxEntries = MAX_RUNTIME_CACHE_ENTRIES,
    entries?: Iterable<readonly [K, V]>,
    private readonly assumeNoPrototypeBypass = false,
  ) {
    super();
    this.maxEntries = maxEntries;
    if (entries) {
      for (const [key, value] of entries) this.set(key, value);
    }
  }

  override clear(): void {
    super.clear();
    this.order.clear();
  }

  override delete(key: K): boolean {
    this.reconcileOrder();
    const deleted = super.delete(key);
    this.order.delete(key);
    return deleted;
  }

  override set(key: K, value: V): this {
    this.reconcileOrder();
    const exists = super.has(key);
    super.set(key, value);
    if (!exists) this.order.add(key);
    while (this.size > this.maxEntries && this.size) {
      if (!this.deleteOldest()) break;
    }
    return this;
  }

  getOrInsert(key: K, defaultValue: V): V {
    this.reconcileOrder();
    const existing = super.get(key);
    if (existing !== undefined || super.has(key)) {
      this.enforceInstanceLimit();
      return existing as V;
    }
    this.set(key, defaultValue);
    return defaultValue;
  }

  getOrInsertComputed(key: K, callback: (key: K) => V): V {
    this.reconcileOrder();
    const existing = super.get(key);
    if (existing !== undefined || super.has(key)) {
      this.enforceInstanceLimit();
      return existing as V;
    }
    const value = callback(key);
    this.set(key, value);
    return value;
  }

  /** Update a value and promote it to newest using native Map order. */
  setAndTouch(key: K, value: V, maxEntries = this.maxEntries): this {
    this.reconcileOrder();
    if (super.delete(key)) {
      super.set(key, value);
      this.order.touch(key);
    } else {
      super.set(key, value);
      this.order.add(key);
    }
    if (this.size > maxEntries) this.deleteOldest();
    return this;
  }

  private deleteOldest(): boolean {
    this.reconcileEvictionOrder();
    let oldest = this.order.shift();
    while (!oldest.done) {
      if (super.delete(oldest.value)) return true;
      this.order.reset(super.keys());
      oldest = this.order.shift();
    }

    const fallback = super.keys().next();
    if (fallback.done) return false;
    return super.delete(fallback.value);
  }

  private enforceInstanceLimit(): void {
    while (this.size > this.maxEntries && this.size) {
      if (!this.deleteOldest()) break;
    }
  }

  private reconcileOrder(): void {
    if (this.order.size !== this.size) this.order.reset(super.keys());
  }

  private reconcileEvictionOrder(): void {
    if (this.assumeNoPrototypeBypass) return;
    const indexed = this.order.peek();
    const native = super.keys().next();
    if (indexed.done !== native.done || (!indexed.done && !native.done && !sameValueZero(indexed.value, native.value))) {
      this.order.reset(super.keys());
    }
  }
}

/**
 * Native Set companion to `BoundedMap`, sharing its bounded key index and
 * internal-only `assumeNoPrototypeBypass` fast path.
 */
export class BoundedSet<T> extends Set<T> {
  readonly maxEntries: number;
  private readonly order = new LinkedKeyIndex<T>();

  constructor(
    maxEntries = MAX_RUNTIME_CACHE_ENTRIES,
    values?: Iterable<T>,
    private readonly assumeNoPrototypeBypass = false,
  ) {
    super();
    this.maxEntries = maxEntries;
    if (values) {
      for (const value of values) this.add(value);
    }
  }

  override add(value: T): this {
    this.reconcileOrder();
    const exists = super.has(value);
    super.add(value);
    if (!exists) this.order.add(value);
    while (this.size > this.maxEntries && this.size) {
      if (!this.deleteOldest()) break;
    }
    return this;
  }

  addAndTouch(value: T, maxEntries = this.maxEntries): this {
    this.reconcileOrder();
    if (super.delete(value)) {
      super.add(value);
      this.order.touch(value);
    } else {
      super.add(value);
      this.order.add(value);
    }
    if (this.size > maxEntries) this.deleteOldest();
    return this;
  }

  override clear(): void {
    super.clear();
    this.order.clear();
  }

  override delete(value: T): boolean {
    this.reconcileOrder();
    const deleted = super.delete(value);
    this.order.delete(value);
    return deleted;
  }

  private deleteOldest(): boolean {
    this.reconcileEvictionOrder();
    let oldest = this.order.shift();
    while (!oldest.done) {
      if (super.delete(oldest.value)) return true;
      this.order.reset(super.values());
      oldest = this.order.shift();
    }

    const fallback = super.values().next();
    if (fallback.done) return false;
    return super.delete(fallback.value);
  }

  private reconcileOrder(): void {
    if (this.order.size !== this.size) this.order.reset(super.values());
  }

  private reconcileEvictionOrder(): void {
    if (this.assumeNoPrototypeBypass) return;
    const indexed = this.order.peek();
    const native = super.values().next();
    if (indexed.done !== native.done || (!indexed.done && !native.done && !sameValueZero(indexed.value, native.value))) {
      this.order.reset(super.values());
    }
  }
}

function deleteOldest<T>(values: Map<T, unknown> | Set<T>) {
  const oldest = values.keys().next();
  if (!oldest.done) values.delete(oldest.value);
}

export function setBoundedMapValue<K, V>(cache: Map<K, V>, key: K, value: V, maxEntries?: number) {
  if (cache instanceof BoundedMap) {
    cache.setAndTouch(key, value, maxEntries ?? cache.maxEntries);
    return;
  }
  cache.delete(key);
  cache.set(key, value);
  if (cache.size > (maxEntries ?? MAX_RUNTIME_CACHE_ENTRIES)) deleteOldest(cache);
}

export function addBoundedSetValue<T>(cache: Set<T>, value: T, maxEntries?: number) {
  if (cache instanceof BoundedSet) {
    cache.addAndTouch(value, maxEntries ?? cache.maxEntries);
    return;
  }
  cache.delete(value);
  cache.add(value);
  if (cache.size > (maxEntries ?? MAX_RUNTIME_CACHE_ENTRIES)) deleteOldest(cache);
}
