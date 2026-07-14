import { describe, expect, it } from "bun:test";
import { clearIdenticalEntries, clone, entriesToCss, isObject, isStaticRule, isStaticShortcut, normalizeCSSEntries, normalizeCSSValues } from "../src/utils";

describe("normalizeCSSEntries", () => {
  it("returns strings unchanged", () => {
    expect(normalizeCSSEntries("color:red")).toBe("color:red");
  });

  it("converts an object to entries and drops null/undefined values", () => {
    expect(normalizeCSSEntries({ color: "red", margin: null as any, padding: undefined as any })).toEqual([["color", "red"]]);
  });

  it("keeps entry-array input but drops nullish values", () => {
    expect(
      normalizeCSSEntries([
        ["color", "red"],
        ["margin", null as any],
      ]),
    ).toEqual([["color", "red"]]);
  });
});

describe("normalizeCSSValues", () => {
  it("wraps a single entries array", () => {
    expect(
      normalizeCSSValues([
        ["color", "red"],
        ["margin", "0"],
      ]),
    ).toEqual([
      [
        ["color", "red"],
        ["margin", "0"],
      ],
    ]);
  });

  it("normalizes an array of objects", () => {
    expect(normalizeCSSValues([{ color: "red" }, { margin: "0" }])).toEqual([[["color", "red"]], [["margin", "0"]]]);
  });

  it("wraps a single object", () => {
    expect(normalizeCSSValues({ color: "red" })).toEqual([[["color", "red"]]]);
  });
});

describe("clearIdenticalEntries", () => {
  it("removes duplicate key/value pairs", () => {
    expect(
      clearIdenticalEntries([
        ["a", "1"],
        ["a", "1"],
        ["b", "2"],
      ]),
    ).toEqual([
      ["a", "1"],
      ["b", "2"],
    ]);
  });

  it("removes control keys starting with $$", () => {
    expect(
      clearIdenticalEntries([
        ["$$key", "x"],
        ["a", "1"],
      ]),
    ).toEqual([["a", "1"]]);
  });

  it("keeps same key with different value", () => {
    expect(
      clearIdenticalEntries([
        ["a", "1"],
        ["a", "2"],
      ]),
    ).toEqual([
      ["a", "1"],
      ["a", "2"],
    ]);
  });
});

describe("entriesToCss", () => {
  it("serializes entries to a css string", () => {
    expect(
      entriesToCss([
        ["color", "red"],
        ["margin", "0"],
      ]),
    ).toBe("color:red;margin:0;");
  });

  it("dedupes identical entries", () => {
    expect(
      entriesToCss([
        ["color", "red"],
        ["color", "red"],
      ]),
    ).toBe("color:red;");
  });

  it("returns empty string for null", () => {
    expect(entriesToCss(undefined)).toBe("");
  });
});

describe("isObject", () => {
  it("is true for plain objects only", () => {
    expect(isObject({})).toBe(true);
    expect(isObject({ a: 1 })).toBe(true);
    expect(isObject([])).toBe(false);
    expect(isObject(null)).toEqual(false);
    expect(isObject(0)).toEqual(false);
    expect(isObject(undefined)).toEqual(false);
    expect(isObject("x")).toBe(false);
    expect(isObject(new Date())).toEqual(false);
    expect(isObject(/value/)).toEqual(false);
    expect(isObject(new Map())).toEqual(false);
    expect(isObject(Object.create(null))).toEqual(true);
  });
});

describe("clone", () => {
  it("deep clones nested objects", () => {
    const src = { a: 1, nested: { b: 2 } };
    const out = clone(src);
    out.nested.b = 99;
    expect(src.nested.b).toBe(2);
    expect(out.nested.b).toBe(99);
  });

  it("deep clones arrays", () => {
    const src = [[1], [2]];
    const out = clone(src);
    out[0][0] = 99;
    expect(src[0][0]).toBe(1);
  });

  it("returns primitives as-is", () => {
    expect(clone(5)).toBe(5);
    expect(clone("x")).toBe("x");
  });

  it("copies only own enumerable properties", () => {
    const src = Object.assign(Object.create({ inherited: { value: 1 } }), { own: { value: 2 } });
    const out = clone(src);

    expect(Object.keys(out)).toEqual(["own"]);
    expect(out.own).toEqual({ value: 2 });
  });
});

describe("isStaticRule / isStaticShortcut", () => {
  it("detects static rules by string matcher", () => {
    expect(isStaticRule(["p-4", { padding: "1rem" }])).toBe(true);
    expect(isStaticRule([/^p-(\d+)$/, () => ({})])).toBe(false);
  });

  it("detects static shortcuts by string matcher", () => {
    expect(isStaticShortcut(["btn", "p-4"])).toBe(true);
    expect(isStaticShortcut([/^btn-(.*)$/, () => ""])).toBe(false);
  });
});
