import { expect, test } from "bun:test";
import { StringCache, TupleCache } from "./cache";

test("FIFO bounds both payload and entries without refreshing hits", () => {
  const cache = new StringCache<string>(2, 12, (key, value) => 2 * (key.length + value.length));
  cache.set("a", "1");
  cache.set("b", "2");
  expect(cache.get("a")).toBe("1");
  cache.set("c", "3");
  expect(cache.get("a")).toBeUndefined();
  cache.set("too-large", "x");
  expect(cache.values.size).toBe(2);
  expect(cache.bytes).toBe(8);
});

test("tuple arity, empty terminals and pruning stay bounded under churn", () => {
  const cache = new TupleCache();
  cache.set(["a"], "");
  cache.set(["a", ""], "second");
  expect(cache.get(["a"])).toBe("");
  expect(cache.get(["a", ""])).toBe("second");
  expect(cache.get(["a", "", ""])).toBeUndefined();
  for (let index = 0; index < 10000; index++) {
    const key = String(index);
    cache.set([key, "b", "c", "d"], key);
  }
  expect(cache.size).toBe(64);
  expect(cache.nodes).toBeLessThanOrEqual(257);
  expect(cache.bytes).toBeLessThanOrEqual(65536);
  cache.set(["x".repeat(40000)], "oversize");
  expect(cache.size).toBe(64);
});
