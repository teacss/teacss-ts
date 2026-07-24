import { expect, it } from "bun:test";
import { getOrCreateBoundedPromise, setBoundedMapValue } from "../src/utils/bounded-map";

it("refreshes updated keys and evicts the oldest entry at the limit", () => {
  const map = new Map([
    ["first", 1],
    ["second", 2],
  ]);

  setBoundedMapValue(map, "first", 3, 2);
  setBoundedMapValue(map, "third", 4, 2);

  expect(Array.from(map.entries())).toEqual([
    ["first", 3],
    ["third", 4],
  ]);
});

it("coalesces bounded promises and retries after rejection", async () => {
  const map = new Map<string, Promise<string>>();
  let createCalls = 0;
  const failure = new Error("failed");

  const first = getOrCreateBoundedPromise(map, "key", 2, () => {
    createCalls++;
    return Promise.reject(failure);
  });
  const shared = getOrCreateBoundedPromise(map, "key", 2, () => {
    createCalls++;
    return Promise.resolve("unexpected");
  });

  expect(first === shared).toEqual(true);
  await expect(first).rejects.toThrow("failed");

  const retry = getOrCreateBoundedPromise(map, "key", 2, () => {
    createCalls++;
    return Promise.resolve("recovered");
  });

  expect(await retry).toEqual("recovered");
  expect(createCalls).toEqual(2);
});
