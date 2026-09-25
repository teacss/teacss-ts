/** Private FIFO caches: hits do not rewrite insertion order. */
import { setOwnArrayIndex } from "./input";

export class StringCache<Value> {
  readonly values = new Map<string, Value>();
  private readonly queue: string[] = [];
  private head = 0;
  private tail = 0;
  bytes = 0;

  constructor(
    readonly max: number,
    readonly budget: number,
    readonly weight: (key: string, value: Value) => number,
  ) {}

  get(key: string): Value | undefined {
    return this.values.get(key);
  }

  set(key: string, value: Value): void {
    const bytes = this.weight(key, value);
    if (bytes > this.budget || this.max === 0 || this.values.has(key)) return;
    while (this.values.size >= this.max || this.bytes + bytes > this.budget) {
      const first = this.queue[this.head];
      this.bytes -= this.weight(first, this.values.get(first)!);
      this.values.delete(first);
      this.queue[this.head] = "";
      this.head = (this.head + 1) % this.max;
    }
    this.values.set(key, value);
    if (this.tail < this.queue.length) this.queue[this.tail] = key;
    else setOwnArrayIndex(this.queue, this.tail, key);
    this.tail = (this.tail + 1) % this.max;
    this.bytes += bytes;
  }
}

interface TupleNode {
  children: Map<string, TupleNode>;
  result?: string;
}

interface TupleEntry {
  args: readonly string[];
  bytes: number;
}

/** The FIFO Map is also the queue, so evictions cannot leave an unbounded tail. */
export class TupleCache {
  private readonly root: TupleNode = { children: new Map(), result: undefined };
  private readonly entries = new Map<TupleNode, TupleEntry>();
  bytes = 0;
  nodes = 1;

  get size(): number {
    return this.entries.size;
  }

  get(args: readonly string[]): string | undefined {
    let node = this.root;
    for (let index = 0; index < args.length; index++) {
      const child = node.children.get(args[index]);
      if (!child) return;
      node = child;
    }
    return node.result;
  }

  set(args: readonly string[], result: string): void {
    let bytes = result.length * 2;
    for (let index = 0; index < args.length; index++) bytes += args[index].length * 2;
    if (bytes > 65536) return;
    // Only successful misses enter here; an existing arity terminal is not rewritten.
    if (this.get(args) !== undefined) return;
    while (this.entries.size >= 64 || this.bytes + bytes > 65536) {
      const first = this.entries.keys().next().value!;
      const entry = this.entries.get(first)!;
      first.result = undefined;
      this.prune(this.root, entry.args, 0);
      this.entries.delete(first);
      this.bytes -= entry.bytes;
    }
    let node = this.root;
    for (let index = 0; index < args.length; index++) {
      let child = node.children.get(args[index]);
      if (!child) {
        child = { children: new Map(), result: undefined };
        node.children.set(args[index], child);
        this.nodes++;
      }
      node = child;
    }
    node.result = result;
    this.entries.set(node, { args, bytes });
    this.bytes += bytes;
  }

  private prune(node: TupleNode, args: readonly string[], index: number): void {
    if (index === args.length) return;
    const key = args[index];
    const child = node.children.get(key)!;
    this.prune(child, args, index + 1);
    if (child.children.size === 0 && child.result === undefined) {
      node.children.delete(key);
      this.nodes--;
    }
  }
}
