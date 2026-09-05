import { expect, test } from "bun:test";
import { addBoundedSetValue, BoundedMap, BoundedSet, setBoundedMapValue } from "./bounded-cache";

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

test("bounded maps keep steady-hit metadata bounded and promote in constant space", () => {
  const cache = new BoundedMap<string, number>(3);

  setBoundedMapValue(cache, "first", 1);
  setBoundedMapValue(cache, "second", 2);
  setBoundedMapValue(cache, "third", 3);
  for (let index = 0; index < 100_000; index++) setBoundedMapValue(cache, "first", index);

  expect(cache.size).toEqual(3);
  expect([...cache.entries()]).toEqual([
    ["second", 2],
    ["third", 3],
    ["first", 99_999],
  ]);
});

test("bounded maps retain only the newest entries after 100k unique writes", () => {
  const cache = new BoundedMap<number, number>(3, undefined, true);

  for (let index = 0; index < 100_000; index++) cache.set(index, index);

  expect(cache.size).toEqual(3);
  expect([...cache]).toEqual([
    [99_997, 99_997],
    [99_998, 99_998],
    [99_999, 99_999],
  ]);
});

test("bounded maps preserve Map update, delete, clear, copy, and iteration behavior", () => {
  const cache = new BoundedMap<string, number>(3, [
    ["first", 1],
    ["second", 2],
    ["third", 3],
  ]);

  cache.set("second", 20);
  expect([...cache.keys()]).toEqual(["first", "second", "third"]);
  expect([...cache.values()]).toEqual([1, 20, 3]);
  expect(cache.delete("missing")).toEqual(false);
  expect(cache.delete("first")).toEqual(true);

  const copied = new Map(cache);
  const visited: [string, number, boolean][] = [];
  cache.forEach((value, key, owner) => visited.push([key, value, owner === cache]));

  expect(copied).toEqual(
    new Map([
      ["second", 20],
      ["third", 3],
    ]),
  );
  expect(visited).toEqual([
    ["second", 20, true],
    ["third", 3, true],
  ]);

  cache.clear();
  expect(cache.size).toEqual(0);
  expect([...cache]).toEqual([]);
});

test("bounded maps retain active entries outside the ordinary limit and refresh their values", () => {
  const cache = new BoundedMap<string, number>(1);
  cache.set("active", 1);
  const revision = cache.revision;

  expect(cache.replaceRetained([["active", 1]], revision)).toEqual(true);
  setBoundedMapValue(cache, "ordinary:first", 2);
  setBoundedMapValue(cache, "ordinary:second", 3);

  expect([...cache]).toEqual([
    ["active", 1],
    ["ordinary:second", 3],
  ]);

  expect(cache.replaceRetained([["active", 10]], revision)).toEqual(true);
  expect(cache.get("active")).toEqual(10);
});

test("bounded map iterators remain live across deletion, promotion, and insertion", () => {
  const cache = new BoundedMap<string, number>(4, [
    ["first", 1],
    ["second", 2],
    ["third", 3],
  ]);
  const keys = cache.keys();

  expect(keys.next()).toEqual({ done: false, value: "first" });
  setBoundedMapValue(cache, "second", 20);
  expect(keys.next()).toEqual({ done: false, value: "third" });
  expect(keys.next()).toEqual({ done: false, value: "second" });

  cache.set("fourth", 4);
  expect(keys.next()).toEqual({ done: false, value: "fourth" });
  expect(keys.next()).toEqual({ done: true, value: undefined });
});

test("bounded map iterators skip deleted entries and see inserts after clear", () => {
  const cache = new BoundedMap<string, number>(3, [
    ["first", 1],
    ["second", 2],
    ["third", 3],
  ]);
  const keys = cache.keys();

  expect(keys.next()).toEqual({ done: false, value: "first" });
  cache.delete("second");
  expect(keys.next()).toEqual({ done: false, value: "third" });

  cache.clear();
  cache.set("fourth", 4);
  expect(keys.next()).toEqual({ done: false, value: "fourth" });
  expect(keys.next()).toEqual({ done: true, value: undefined });
});

test("bounded maps canonicalize negative zero like native maps", () => {
  const cache = new BoundedMap<number, string>(1);

  cache.set(-0, "zero");

  expect(Object.is(cache.keys().next().value, 0)).toEqual(true);
});

test("computed map insertion passes canonical positive zero to the callback", () => {
  const cache = new BoundedMap<number, boolean>(1);
  let calls = 0;

  expect(
    cache.getOrInsertComputed(-0, (key) => {
      calls++;
      return Object.is(key, -0);
    }),
  ).toEqual(false);
  expect(
    cache.getOrInsertComputed(0, () => {
      calls++;
      return true;
    }),
  ).toEqual(false);
  expect(calls).toEqual(1);
  expect([...cache]).toEqual([[0, false]]);
});

test("computed map insertion validates the callback even for an existing key", () => {
  const cache = new BoundedMap<string, number>(1, [["present", 1]]);
  const revision = cache.revision;

  expect(() => cache.getOrInsertComputed("present", undefined as never)).toThrow(TypeError);
  expect(() => cache.getOrInsertComputed("missing", {} as never)).toThrow(TypeError);
  expect([...cache]).toEqual([["present", 1]]);
  expect(cache.revision).toEqual(revision);
});

test("bounded maps keep native Map slots synchronized", () => {
  const cache = new BoundedMap<string, number>(2, [
    ["first", 1],
    ["second", 2],
  ]);

  setBoundedMapValue(cache, "first", 10);
  cache.set("second", 20);
  expect([...Map.prototype.entries.call(cache)]).toEqual([
    ["second", 20],
    ["first", 10],
  ]);

  cache.set("third", 3);
  expect(Map.prototype.has.call(cache, "second")).toEqual(false);

  cache.delete("first");
  cache.set("fourth", 4);

  expect(Map.prototype.get.call(cache, "third")).toEqual(3);
  expect(Map.prototype.has.call(cache, "first")).toEqual(false);
  expect([...Map.prototype.entries.call(cache)]).toEqual([
    ["third", 3],
    ["fourth", 4],
  ]);
  expect([...structuredClone(cache)]).toEqual([
    ["third", 3],
    ["fourth", 4],
  ]);

  cache.clear();
  expect([...Map.prototype.entries.call(cache)]).toEqual([]);
});

test("bounded sets support steady hits, unique churn, copy, delete, clear, and iteration", () => {
  const cache = new BoundedSet<string>(3, ["first", "second", "third"], true);

  for (let index = 0; index < 100_000; index++) addBoundedSetValue(cache, "first");
  expect([...cache]).toEqual(["second", "third", "first"]);

  cache.add("second");
  expect([...cache.values()]).toEqual(["second", "third", "first"]);
  expect([...cache.keys()]).toEqual(["second", "third", "first"]);
  expect([...cache.entries()]).toEqual([
    ["second", "second"],
    ["third", "third"],
    ["first", "first"],
  ]);

  expect(new Set(cache)).toEqual(new Set(["second", "third", "first"]));
  expect(cache.delete("missing")).toEqual(false);
  expect(cache.delete("third")).toEqual(true);

  const visited: [string, boolean][] = [];
  cache.forEach((value, key, owner) => visited.push([`${key}:${value}`, owner === cache]));
  expect(visited).toEqual([
    ["second:second", true],
    ["first:first", true],
  ]);

  cache.clear();
  for (let index = 0; index < 100_000; index++) cache.add(String(index));
  expect(cache.size).toEqual(3);
  expect([...cache]).toEqual(["99997", "99998", "99999"]);
});

test("bounded sets keep native Set slots synchronized", () => {
  const cache = new BoundedSet<string>(2, ["first", "second"]);

  addBoundedSetValue(cache, "first");
  expect([...Set.prototype.values.call(cache)]).toEqual(["second", "first"]);

  cache.add("third");
  expect(Set.prototype.has.call(cache, "second")).toEqual(false);

  cache.delete("first");
  cache.add("fourth");

  expect(Set.prototype.has.call(cache, "third")).toEqual(true);
  expect(Set.prototype.has.call(cache, "first")).toEqual(false);
  expect([...Set.prototype.entries.call(cache)]).toEqual([
    ["third", "third"],
    ["fourth", "fourth"],
  ]);
  expect([...structuredClone(cache)]).toEqual(["third", "fourth"]);

  cache.clear();
  expect([...Set.prototype.values.call(cache)]).toEqual([]);
});

test("bounded types preserve helper maxEntries semantics", () => {
  const map = new BoundedMap<string, number>(4, [
    ["first", 1],
    ["second", 2],
    ["third", 3],
    ["fourth", 4],
  ]);
  const set = new BoundedSet<string>(4, ["first", "second", "third", "fourth"]);

  setBoundedMapValue(map, "fourth", 40, 2);
  addBoundedSetValue(set, "fourth", 2);

  expect([...map]).toEqual([
    ["second", 2],
    ["third", 3],
    ["fourth", 40],
  ]);
  expect([...set]).toEqual(["second", "third", "fourth"]);
});

test("helper maxEntries can temporarily exceed an instance default", () => {
  const map = new BoundedMap<string, number>(2, [
    ["first", 1],
    ["second", 2],
  ]);
  const set = new BoundedSet<string>(2, ["first", "second"]);

  setBoundedMapValue(map, "third", 3, 3);
  addBoundedSetValue(set, "third", 3);

  expect([...map]).toEqual([
    ["first", 1],
    ["second", 2],
    ["third", 3],
  ]);
  expect([...Map.prototype.entries.call(map)]).toEqual([
    ["first", 1],
    ["second", 2],
    ["third", 3],
  ]);
  expect([...set]).toEqual(["first", "second", "third"]);
  expect([...Set.prototype.values.call(set)]).toEqual(["first", "second", "third"]);
});

test("helpers use a bounded instance default when maxEntries is omitted", () => {
  const map = new BoundedMap<string, number>(2);
  const set = new BoundedSet<string>(2);

  setBoundedMapValue(map, "first", 1);
  setBoundedMapValue(map, "second", 2);
  setBoundedMapValue(map, "third", 3);
  addBoundedSetValue(set, "first");
  addBoundedSetValue(set, "second");
  addBoundedSetValue(set, "third");

  expect([...map]).toEqual([
    ["second", 2],
    ["third", 3],
  ]);
  expect([...set]).toEqual(["second", "third"]);
});

test("direct updates restore the instance cap after a larger helper override", () => {
  const map = new BoundedMap<string, number>(0);
  const set = new BoundedSet<string>(0);

  setBoundedMapValue(map, "entry", 1, 1);
  addBoundedSetValue(set, "entry", 1);
  expect([...map]).toEqual([["entry", 1]]);
  expect([...set]).toEqual(["entry"]);

  map.set("entry", 2);
  set.add("entry");

  expect([...map]).toEqual([]);
  expect([...Map.prototype.entries.call(map)]).toEqual([]);
  expect([...set]).toEqual([]);
  expect([...Set.prototype.values.call(set)]).toEqual([]);
});

test("Bun Map upsert methods preserve the instance cap", () => {
  const map = new BoundedMap<string, number>(1, [["first", 1]]);
  let computedCalls = 0;

  expect(map.getOrInsert("second", 2)).toEqual(2);
  expect([...map]).toEqual([["second", 2]]);
  expect(map.getOrInsert("second", 20)).toEqual(2);
  expect([...map]).toEqual([["second", 2]]);

  expect(
    map.getOrInsertComputed("third", () => {
      computedCalls++;
      return 3;
    }),
  ).toEqual(3);
  expect(computedCalls).toEqual(1);
  expect([...map]).toEqual([["third", 3]]);
  expect([...Map.prototype.entries.call(map)]).toEqual([["third", 3]]);
});

test("a native prototype write cannot make later bounded writes stall or exceed the cap", () => {
  const map = new BoundedMap<string, number>(1);
  const set = new BoundedSet<string>(1);

  Map.prototype.set.call(map, "first", 1);
  Map.prototype.set.call(map, "second", 2);
  Set.prototype.add.call(set, "first");
  Set.prototype.add.call(set, "second");

  map.set("third", 3);
  set.add("third");

  expect([...map]).toEqual([["third", 3]]);
  expect([...Map.prototype.entries.call(map)]).toEqual([["third", 3]]);
  expect([...set]).toEqual(["third"]);
  expect([...Set.prototype.values.call(set)]).toEqual(["third"]);
});

test("bounded writes recover native order after equal-size prototype mutations", () => {
  const map = new BoundedMap<string, number>(1, [["first", 1]]);
  const set = new BoundedSet<string>(1, ["first"]);

  Map.prototype.delete.call(map, "first");
  Map.prototype.set.call(map, "second", 2);
  Set.prototype.delete.call(set, "first");
  Set.prototype.add.call(set, "second");

  map.set("third", 3);
  set.add("third");

  expect([...map]).toEqual([["third", 3]]);
  expect([...set]).toEqual(["third"]);
});

test("bounded eviction recovers after equal-size prototype mutations reuse old keys", () => {
  const map = new BoundedMap<string, number>(10, [
    ["a", 1],
    ["b", 2],
    ["c", 3],
  ]);
  const set = new BoundedSet<string>(10, ["a", "b", "c"]);

  Map.prototype.delete.call(map, "a");
  Map.prototype.set.call(map, "d", 4);
  Map.prototype.delete.call(map, "b");
  Map.prototype.set.call(map, "a", 10);
  Set.prototype.delete.call(set, "a");
  Set.prototype.add.call(set, "d");
  Set.prototype.delete.call(set, "b");
  Set.prototype.add.call(set, "a");

  setBoundedMapValue(map, "e", 5, 3);
  addBoundedSetValue(set, "e", 3);

  expect([...map]).toEqual([
    ["d", 4],
    ["a", 10],
    ["e", 5],
  ]);
  expect([...set]).toEqual(["d", "a", "e"]);
});

test("bounded set spread keeps LRU order after Bun optimizes the hot path", () => {
  let mismatch: number[] | undefined;

  for (let trial = 0; trial < 2_000; trial++) {
    const cache = new BoundedSet<number>(4);
    for (let value = 0; value < 27; value++) {
      cache.add(value);
      cache.delete(value);
    }
    cache.add(4);
    cache.add(3);
    cache.add(6);
    addBoundedSetValue(cache, 4, 4);
    const values = [...cache];
    if (values[0] !== 3 || values[1] !== 6 || values[2] !== 4) {
      mismatch = values;
      break;
    }
  }

  expect(mismatch).toEqual(undefined);
});
