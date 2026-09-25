import { describe, expect, it } from "bun:test";
import type { CSSEntries } from "../src/types";
import { clearIdenticalEntries, clone, entriesToCss, isObject, isStaticRule, isStaticShortcut, normalizeCSSEntries, normalizeCSSValues, VirtualKey } from "../src/utils";

describe("normalizeCSSEntries", () => {
  it("does not normalize inherited entries exposed by an earlier entry getter", () => {
    const first: CSSEntries[number] = ["color", "red"];
    const entries: CSSEntries = [first, ["margin", "0"]];
    Object.setPrototypeOf(entries, Object.assign([], { 1: ["padding", "99px"] }));
    Object.defineProperty(first, "1", {
      get() {
        Reflect.deleteProperty(entries, "1");
        return "red";
      },
    });

    const normalized = normalizeCSSEntries(entries);

    expect(normalized).toEqual([first]);
    expect(entriesToCss(normalized as CSSEntries)).toEqual("color:red;");
  });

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

  it("ignores inherited numeric slots in sparse entry arrays", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let normalized: ReturnType<typeof normalizeCSSEntries> | undefined;
    let values: ReturnType<typeof normalizeCSSValues> | undefined;
    let cleared: ReturnType<typeof clearIdenticalEntries> | undefined;
    let css: string | undefined;
    let cloned: [string, string][] | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: ["color", "red"],
        writable: true,
      });
      const sparse = new Array<[string, string]>(1);
      normalized = normalizeCSSEntries(sparse);
      values = normalizeCSSValues(sparse);
      cleared = clearIdenticalEntries(sparse);
      css = entriesToCss(sparse);
      cloned = clone(sparse);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(normalized).toEqual([]);
    expect(values).toEqual([[]]);
    expect(cleared).toEqual([]);
    expect(css).toEqual("");
    expect(Object.hasOwn(cloned!, 0)).toEqual(true);
    expect(cloned?.length).toEqual(1);
    expect((cloned as unknown[] | undefined)?.[0]).toEqual(undefined);
  });

  it("ignores inherited values inside sparse entry tuples", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "1");
    const entry = new Array<string>(2);
    entry[0] = "color";
    const entries = [entry] as [string, string][];
    let normalized: ReturnType<typeof normalizeCSSEntries> | undefined;
    let cleared: ReturnType<typeof clearIdenticalEntries> | undefined;
    let css: string | undefined;

    try {
      Object.defineProperty(Array.prototype, "1", {
        configurable: true,
        value: "red",
        writable: true,
      });
      normalized = normalizeCSSEntries(entries);
      cleared = clearIdenticalEntries(entries);
      css = entriesToCss(entries);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "1", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[1];
    }

    expect(normalized).toEqual([]);
    expect(cleared?.length).toEqual(1);
    expect(cleared?.[0] === entry).toEqual(true);
    expect(Object.hasOwn(cleared![0], 1)).toEqual(false);
    expect(css).toEqual("");
  });
});

describe("normalizeCSSValues", () => {
  it("reads each own value once when classifying and normalizing value arrays", () => {
    const values = [{ color: "red" }, { margin: "0" }];
    Object.setPrototypeOf(values, Object.assign([], { 1: { padding: "99px" } }));
    let reads = 0;
    Object.defineProperty(values, "0", {
      get() {
        reads++;
        Reflect.deleteProperty(values, "1");
        return { color: reads === 1 ? "red" : "blue" };
      },
    });

    expect(normalizeCSSValues(values)).toEqual([[["color", "red"]]]);
    expect(reads).toEqual(1);
  });

  it("retains optional third-slot data without interpreting it as CSS", () => {
    const entries: CSSEntries = [["color", "red", ["custom-data"]]];

    expect(normalizeCSSEntries(entries)).toEqual(entries);
    expect(normalizeCSSValues(entries)).toEqual([entries]);
    expect(clearIdenticalEntries(entries)).toEqual(entries);
    expect(entriesToCss(entries)).toEqual("color:red;");
  });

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

  it("preserves empty values in a list of CSS values", () => {
    expect(normalizeCSSValues([[]])).toEqual([[]]);
    expect(normalizeCSSValues([[], []])).toEqual([[], []]);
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

  it("preserves a repeated value after the same property changes", () => {
    expect(
      clearIdenticalEntries([
        ["color", "red"],
        ["color", "blue"],
        ["color", "red"],
      ]),
    ).toEqual([
      ["color", "red"],
      ["color", "blue"],
      ["color", "red"],
    ]);
  });

  it("preserves a repeated value after the same property changes on the indexed path", () => {
    const controls = new Array<[string, string]>(128).fill(["$$control", "ignored"]);

    expect(clearIdenticalEntries([...controls, ["color", "red"], ["color", "blue"], ["color", "red"]])).toEqual([
      ["color", "red"],
      ["color", "blue"],
      ["color", "red"],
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

  it("preserves the final declaration when a property returns to an earlier value", () => {
    expect(
      entriesToCss([
        ["color", "red"],
        ["color", "blue"],
        ["color", "red"],
      ]),
    ).toEqual("color:red;color:blue;color:red;");
  });

  it("preserves repeated raw fragments whose position affects cascade", () => {
    expect(
      entriesToCss([
        [VirtualKey, "color:red;"],
        ["color", "blue"],
        [VirtualKey, "color:red;"],
      ]),
    ).toEqual("color:red;color:blue;color:red;");
  });

  it("preserves declarations repeated across possible shorthand conflicts", () => {
    expect(
      entriesToCss([
        ["color", "red"],
        ["all", "unset"],
        ["color", "red"],
      ]),
    ).toEqual("color:red;all:unset;color:red;");
    expect(
      entriesToCss([
        ["margin-left", "1px"],
        ["margin", "0"],
        ["margin-left", "1px"],
      ]),
    ).toEqual("margin-left:1px;margin:0;margin-left:1px;");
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
  it("uses one array-length snapshot for allocation and copying", () => {
    const values = [{ value: 1 }, { value: 2 }];
    let lengthReads = 0;
    const source = new Proxy(values, {
      get(target, key, receiver) {
        if (key === "length") return ++lengthReads === 1 ? 2 : 1;
        return Reflect.get(target, key, receiver);
      },
    });

    const result = clone(source);

    expect(result).toEqual([{ value: 1 }, { value: 2 }]);
    expect(lengthReads).toEqual(1);
    expect(result[0] === values[0]).toEqual(false);
    expect(result[1] === values[1]).toEqual(false);
  });

  it("keeps deleted earlier array slots undefined instead of cloning inherited values", () => {
    const source: ({ value: number } | undefined)[] = [{ value: 1 }, { value: 2 }];
    Object.setPrototypeOf(source, Object.assign([], { 0: { value: 99 } }));
    Object.defineProperty(source, "1", {
      get() {
        Reflect.deleteProperty(source, "0");
        return { value: 2 };
      },
    });

    const result = clone(source);

    expect(result).toEqual([undefined, { value: 2 }]);
    expect(Object.hasOwn(result, 0)).toEqual(true);
  });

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

  it("returns class instances as-is", () => {
    class ValueBox {
      constructor(public value: number) {}

      read() {
        return this.value;
      }
    }

    const instance = new ValueBox(1);
    const out = clone(instance);

    expect(out === instance).toEqual(true);
    expect(out.read()).toEqual(1);
  });

  it("copies only own enumerable properties", () => {
    const symbol = Symbol("symbol");
    const src = { own: { value: 2 }, [symbol]: { value: 3 } };
    Object.defineProperty(src, "hidden", { value: { value: 4 } });
    const out = clone(src);

    expect(Reflect.ownKeys(out)).toEqual(["own", symbol]);
    expect(out.own).toEqual({ value: 2 });
    expect(out[symbol]).toEqual({ value: 3 });
  });

  it("preserves enumerable symbol keys", () => {
    const key = Symbol("theme");
    const source = { [key]: { value: 1 } };
    const out = clone(source);
    out[key].value = 2;

    expect(Reflect.ownKeys(out)).toEqual([key]);
    expect(source[key]).toEqual({ value: 1 });
    expect(out[key]).toEqual({ value: 2 });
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
    expect(isStaticRule(["p:4", { padding: "1rem" }])).toBe(true);
    expect(isStaticRule([/^p:(\d+)$/, () => ({})])).toBe(false);
  });

  it("detects static shortcuts by string matcher", () => {
    expect(isStaticShortcut(["btn", "p:4"])).toBe(true);
    expect(isStaticShortcut([/^btn-(.*)$/, () => ""])).toBe(false);
  });

  it("does not inherit a matcher into sparse rule and shortcut tuples", () => {
    const sparseRule = new Array(2);
    const sparseShortcut = new Array(2);
    Object.setPrototypeOf(sparseRule, Object.assign([], { 0: "inherited" }));
    Object.setPrototypeOf(sparseShortcut, Object.assign([], { 0: "inherited" }));

    expect(isStaticRule(sparseRule as never)).toEqual(false);
    expect(isStaticShortcut(sparseShortcut as never)).toEqual(false);
  });
});
