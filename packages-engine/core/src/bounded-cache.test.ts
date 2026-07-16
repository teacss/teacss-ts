import { expect, test } from "bun:test";
import { addBoundedSetValue, setBoundedMapValue } from "./bounded-cache";

class CountingMap<K, V> extends Map<K, V> {
  keysCallCount = 0;

  override keys() {
    this.keysCallCount += 1;
    return super.keys();
  }
}

class CountingSet<T> extends Set<T> {
  keysCallCount = 0;

  override keys() {
    this.keysCallCount += 1;
    return super.keys();
  }
}

test("bounded maps retain the most recently used entries", () => {
  const cache = new Map<string, number>();

  setBoundedMapValue(cache, "first", 1, 2);
  setBoundedMapValue(cache, "second", 2, 2);
  setBoundedMapValue(cache, "first", 1, 2);
  setBoundedMapValue(cache, "third", 3, 2);

  expect([...cache.entries()]).toEqual([
    ["first", 1],
    ["third", 3],
  ]);
});

test("bounded sets retain the most recently used entries", () => {
  const cache = new Set<string>();

  addBoundedSetValue(cache, "first", 2);
  addBoundedSetValue(cache, "second", 2);
  addBoundedSetValue(cache, "first", 2);
  addBoundedSetValue(cache, "third", 2);

  expect([...cache]).toEqual(["first", "third"]);
});

test("bounded maps reuse their oldest-entry iterator", () => {
  const cache = new CountingMap<string, number>();

  setBoundedMapValue(cache, "first", 1, 2);
  setBoundedMapValue(cache, "second", 2, 2);
  setBoundedMapValue(cache, "third", 3, 2);
  setBoundedMapValue(cache, "fourth", 4, 2);
  setBoundedMapValue(cache, "fifth", 5, 2);

  expect(cache.keysCallCount).toEqual(1);
  expect([...cache.entries()]).toEqual([
    ["fourth", 4],
    ["fifth", 5],
  ]);
});

test("bounded sets reuse their oldest-entry iterator", () => {
  const cache = new CountingSet<string>();

  addBoundedSetValue(cache, "first", 2);
  addBoundedSetValue(cache, "second", 2);
  addBoundedSetValue(cache, "third", 2);
  addBoundedSetValue(cache, "fourth", 2);
  addBoundedSetValue(cache, "fifth", 2);

  expect(cache.keysCallCount).toEqual(1);
  expect([...cache]).toEqual(["fourth", "fifth"]);
});

test("bounded maps preserve promotions after an eviction", () => {
  const cache = new Map<string, number>();

  setBoundedMapValue(cache, "first", 1, 2);
  setBoundedMapValue(cache, "second", 2, 2);
  setBoundedMapValue(cache, "third", 3, 2);
  setBoundedMapValue(cache, "second", 2, 2);
  setBoundedMapValue(cache, "fourth", 4, 2);

  expect([...cache.entries()]).toEqual([
    ["second", 2],
    ["fourth", 4],
  ]);
});

test("bounded maps reuse their iterator after clear", () => {
  const cache = new CountingMap<string, number>();

  setBoundedMapValue(cache, "first", 1, 2);
  setBoundedMapValue(cache, "second", 2, 2);
  setBoundedMapValue(cache, "third", 3, 2);
  cache.clear();
  setBoundedMapValue(cache, "fourth", 4, 2);
  setBoundedMapValue(cache, "fifth", 5, 2);
  setBoundedMapValue(cache, "sixth", 6, 2);

  expect(cache.keysCallCount).toEqual(1);
  expect([...cache.entries()]).toEqual([
    ["fifth", 5],
    ["sixth", 6],
  ]);
});
