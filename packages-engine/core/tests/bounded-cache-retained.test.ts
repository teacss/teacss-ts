import { expect, it } from "bun:test";
import { BoundedMap } from "../src/bounded-cache";

it("keeps first insertion order and the latest value for duplicate retained keys", () => {
  const cache = new BoundedMap<string, number>(1, [["ordinary", 1]]);
  const revision = cache.revision;

  expect(
    cache.replaceRetained(
      [
        ["first", 2],
        ["second", 3],
        ["first", 4],
      ],
      revision,
    ),
  ).toEqual(true);
  expect([...cache]).toEqual([
    ["ordinary", 1],
    ["first", 4],
    ["second", 3],
  ]);
  expect(cache.retainedSize).toEqual(2);

  cache.setAndTouch("first", 5);

  expect([...cache]).toEqual([
    ["ordinary", 1],
    ["first", 5],
    ["second", 3],
  ]);
  expect(cache.revision).toEqual(revision);
});

it("removes deleted native retained membership before enforcing ordinary capacity", () => {
  const cache = new BoundedMap<string, number>(1);
  expect(cache.replaceRetained([["active", 1]], cache.revision)).toEqual(true);
  cache.set("ordinary", 2);
  Map.prototype.delete.call(cache, "active");

  cache.set("newer", 3);

  expect([...cache]).toEqual([["newer", 3]]);
  expect(cache.retainedSize).toEqual(0);
  expect(cache.isRetained("active")).toEqual(false);
});

it("rejects a retained snapshot when reading it triggers a newer ordinary write", () => {
  const cache = new BoundedMap<string, number>(1, [["active", 1]]);
  expect(cache.replaceRetained([["active", 1]], cache.revision)).toEqual(true);
  cache.set("ordinary", 2);
  const revision = cache.revision;

  function* replacement(): Generator<[string, number]> {
    cache.set("newer", 3);
    yield ["replacement", 4];
  }

  expect(cache.replaceRetained(replacement(), revision)).toEqual(false);
  expect([...cache]).toEqual([
    ["active", 1],
    ["newer", 3],
  ]);
  expect(cache.retainedSize).toEqual(1);
  expect(cache.isRetained("active")).toEqual(true);
  expect(cache.isRetained("newer")).toEqual(false);
  expect(cache.revision).toEqual(revision + 1);

  // A stale retry must reject before the replacement iterator writes again.
  expect(cache.replaceRetained(replacement(), revision)).toEqual(false);
  expect(cache.revision).toEqual(revision + 1);
});

it("keeps the prior retained set intact if a replacement iterator fails and allows retry", () => {
  const cache = new BoundedMap<string, number>(1, [["active", 1]]);
  expect(cache.replaceRetained([["active", 1]], cache.revision)).toEqual(true);
  cache.set("ordinary", 2);
  const revision = cache.revision;
  const failure = new Error("replacement failed");

  function* replacement(): Generator<[string, number]> {
    yield ["replacement", 3];
    throw failure;
  }

  expect(() => cache.replaceRetained(replacement(), revision)).toThrow(failure);
  expect([...cache]).toEqual([
    ["active", 1],
    ["ordinary", 2],
  ]);
  expect(cache.retainedSize).toEqual(1);
  expect(cache.isRetained("active")).toEqual(true);
  expect(cache.revision).toEqual(revision);

  expect(cache.replaceRetained([["replacement", 3]], revision)).toEqual(true);
  expect([...cache]).toEqual([
    ["ordinary", 2],
    ["replacement", 3],
  ]);
  expect(cache.isRetained("active")).toEqual(false);
  expect(cache.isRetained("replacement")).toEqual(true);
});
