import { describe, expect, it } from "bun:test";
import { isString, toArray, uniq, uniqueBy } from "../src/utils";

describe("toArray", () => {
  it("wraps a non-array value", () => {
    expect(toArray("a")).toEqual(["a"]);
    expect(toArray(0)).toEqual([0]);
    expect(toArray(false)).toEqual([false]);
  });

  it("returns arrays as-is", () => {
    const arr = ["a", "b"];
    expect(toArray(arr)).toBe(arr);
  });

  it("defaults to an empty array", () => {
    expect(toArray()).toEqual([]);
    expect(toArray(undefined)).toEqual([]);
  });
});

describe("uniq", () => {
  it("removes duplicates while preserving first-seen order", () => {
    expect(uniq([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);
    expect(uniq(["a", "a", "b"])).toEqual(["a", "b"]);
  });

  it("handles an empty array", () => {
    expect(uniq([])).toEqual([]);
  });
});

describe("uniqueBy", () => {
  it("dedupes by a custom equality function", () => {
    const input = [
      { id: 1, v: "a" },
      { id: 1, v: "b" },
      { id: 2, v: "c" },
    ];
    expect(uniqueBy(input, (a, b) => a.id === b.id)).toEqual([
      { id: 1, v: "a" },
      { id: 2, v: "c" },
    ]);
  });

  it("keeps everything when nothing is equal", () => {
    expect(uniqueBy([1, 2, 3], (a, b) => a === b)).toEqual([1, 2, 3]);
  });
});

describe("isString", () => {
  it("is true only for strings", () => {
    expect(isString("")).toBe(true);
    expect(isString("x")).toBe(true);
    expect(isString(1)).toBe(false);
    expect(isString(null)).toBe(false);
    expect(isString(undefined)).toBe(false);
    expect(isString({})).toBe(false);
    expect(isString(["a"])).toBe(false);
  });
});
