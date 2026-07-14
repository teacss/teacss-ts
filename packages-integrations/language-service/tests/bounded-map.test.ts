import { expect, it } from "bun:test";
import { setBoundedMapValue } from "../src/utils/bounded-map";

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
