import { expect, it } from "bun:test";
import { BoundedMap, setBoundedMapValue } from "../src/bounded-cache";

it("enforces capacity when a native replacement reuses a stale indexed key", () => {
  const cache = new BoundedMap(2, [
    ["old", 1],
    ["keep", 2],
  ]);
  Map.prototype.delete.call(cache, "old");
  Map.prototype.set.call(cache, "new", 3);

  cache.set("old", 4);

  expect([...cache]).toEqual([
    ["new", 3],
    ["old", 4],
  ]);
});

it("enforces helper capacity when promotion collides with a stale indexed key", () => {
  const cache = new BoundedMap(2, [
    ["old", 1],
    ["keep", 2],
  ]);
  Map.prototype.delete.call(cache, "old");
  Map.prototype.set.call(cache, "new", 3);

  setBoundedMapValue(cache, "old", 4);

  expect([...cache]).toEqual([
    ["new", 3],
    ["old", 4],
  ]);
});

it("restores the ordinary-entry limit when a stale key becomes retained", () => {
  const cache = new BoundedMap(2, [
    ["old", 1],
    ["keep", 2],
  ]);
  setBoundedMapValue(cache, "third", 3, 3);
  Map.prototype.delete.call(cache, "old");
  Map.prototype.set.call(cache, "new", 4);

  expect(cache.replaceRetained([["old", 5]], cache.revision)).toEqual(true);

  expect([...cache]).toEqual([
    ["third", 3],
    ["new", 4],
    ["old", 5],
  ]);
  expect(cache.retainedSize).toEqual(1);
});
