import { expect, test } from "bun:test";
import { addBoundedSetValue, setBoundedMapValue } from "./bounded-cache";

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
