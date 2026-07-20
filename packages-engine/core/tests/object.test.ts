import { describe, expect, it } from "bun:test";
import { clearIdenticalEntries, clone, entriesToCss, isObject, isStaticRule, isStaticShortcut, normalizeCSSEntries, normalizeCSSValues, VirtualKey } from "../src/utils";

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

  it("uses strict equality when deduplicating numeric edge cases", () => {
    const prefix = Array.from({ length: 128 }, (_, index): [string, string] => [`property-${index}`, `value-${index}`]);
    const result = clearIdenticalEntries([...prefix, ["value", Number.NaN], ["value", Number.NaN], ["value", 0], ["value", -0]]);
    const negativeFirst = clearIdenticalEntries([...prefix, ["value", -0], ["value", 0]]);

    expect(result.slice(prefix.length)).toEqual([
      ["value", Number.NaN],
      ["value", Number.NaN],
      ["value", 0],
    ]);
    expect(Object.is(negativeFirst.at(-1)?.[1], -0)).toEqual(true);
  });

  it("keeps large unique declaration lists on a linear-access path", () => {
    const entries = Array.from({ length: 1_024 }, (_, index): [string, string] => [`property-${index}`, `value-${index}`]);
    let indexedReads = 0;
    const trackedEntries = new Proxy(entries, {
      get(target, property, receiver) {
        if (typeof property === "string" && /^\d+$/.test(property)) indexedReads++;
        return Reflect.get(target, property, receiver);
      },
    });

    expect(clearIdenticalEntries(trackedEntries).length).toEqual(entries.length);
    expect(indexedReads <= entries.length * 2).toEqual(true);
  });

  it("preserves sparse-array filtering on the indexed path", () => {
    expect(clearIdenticalEntries(new Array(128) as [string, string][])).toEqual([]);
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

  it("returns empty string for a sparse single-entry array", () => {
    expect(entriesToCss(new Array(1) as [string, string][])).toEqual("");
  });

  it("preserves virtual and filtered-entry serialization semantics", () => {
    const controls = Array.from({ length: 128 }, (_, index): [string, string] => [`$$control-${index}`, "ignored"]);
    expect(entriesToCss([...controls, ["color", "red"], ["color", "red"], ["opacity", 0], [VirtualKey, "raw{}"], [VirtualKey, ""], [VirtualKey, 0], ["missing", undefined], ["callback", (() => "ignored") as never]])).toEqual("color:red;opacity:0;raw{}");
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

  it("densifies sparse arrays while cloning their values", () => {
    const src = new Array<{ value: number } | undefined>(3);
    src[1] = { value: 1 };

    const out = clone(src);
    out[1]!.value = 99;

    expect(Object.keys(out)).toEqual(["0", "1", "2"]);
    expect(out).toEqual([undefined, { value: 99 }, undefined]);
    expect(src[1]).toEqual({ value: 1 });
  });

  it("returns primitives as-is", () => {
    expect(clone(5)).toBe(5);
    expect(clone("x")).toBe("x");
  });

  it("returns non-plain objects as-is", () => {
    const date = new Date("2026-07-16T00:00:00.000Z");
    const map = new Map([["key", { value: 1 }]]);

    expect(clone(date) === date).toEqual(true);
    expect(clone(map) === map).toEqual(true);
  });

  it("copies only own enumerable properties", () => {
    const symbol = Symbol("symbol");
    const src = Object.assign(Object.create({ inherited: { value: 1 } }), { own: { value: 2 }, [symbol]: { value: 3 } });
    Object.defineProperty(src, "hidden", { value: { value: 4 } });
    const out = clone(src);

    expect(Reflect.ownKeys(out)).toEqual(["own"]);
    expect(out.own).toEqual({ value: 2 });
  });

  it("deep clones an own __proto__ data property without changing the output prototype", () => {
    const src = Object.create(null) as { __proto__: { nested: { value: number } } };
    Object.defineProperty(src, "__proto__", {
      value: { nested: { value: 1 } },
      configurable: true,
      enumerable: true,
      writable: true,
    });

    const out = clone(src);
    const clonedProto = Object.getOwnPropertyDescriptor(out, "__proto__")?.value as { nested: { value: number } };
    clonedProto.nested.value = 99;

    expect(Object.getPrototypeOf(out) === Object.prototype).toEqual(true);
    expect(Object.hasOwn(out, "__proto__")).toEqual(true);
    expect(clonedProto).toEqual({ nested: { value: 99 } });
    expect(Object.getOwnPropertyDescriptor(src, "__proto__")?.value).toEqual({ nested: { value: 1 } });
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
