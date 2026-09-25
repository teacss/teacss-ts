import { describe, expect, it } from "bun:test";
import type { Rule } from "../src/types";
import { BetterMap, isString, toArray, uniq, uniqueBy, withLayer } from "../src/utils";

function assertOptionalArrayTypes(value: string | undefined, values: string[] | undefined, readonlyValues: readonly string[] | undefined) {
  const scalar: string[] = toArray(value);
  const mutable = toArray(values);
  const strings: string[] = mutable;
  mutable.push("new");
  const readonlyResult = toArray(readonlyValues);
  const readonlyStrings: readonly string[] = readonlyResult;
  const empty: [] = toArray<undefined>(undefined);
  // @ts-expect-error An absent input does not add undefined elements.
  mutable.push(undefined);
  // @ts-expect-error Optional readonly input must retain readonly output.
  readonlyResult.push("new");
  void [scalar, strings, readonlyStrings, empty];
}
void assertOptionalArrayTypes;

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

  it("accepts readonly arrays without nesting their type", () => {
    const values: readonly string[] = ["a", "b"];
    const result: readonly string[] = toArray(values);

    expect(result).toEqual(["a", "b"]);
  });

  it("compacts sparse arrays without reading inherited numeric slots", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const sparse = new Array<string>(2);
    sparse[1] = "own";
    let result: string[] | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        value: "inherited",
        writable: true,
      });
      result = toArray(sparse);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(result).toEqual(["own"]);
  });

  it("uses one length snapshot when compacting a sparse proxy array", () => {
    const sparse = new Array<string>(2);
    sparse[1] = "own";
    let lengthReads = 0;
    const source = new Proxy(sparse, {
      get(target, key, receiver) {
        if (key === "length") return ++lengthReads === 1 ? 2 : 1;
        return Reflect.get(target, key, receiver);
      },
    });

    expect(toArray(source)).toEqual(["own"]);
    expect(lengthReads).toEqual(1);
  });

  it("does not extend sparse compaction with items appended by a getter", () => {
    const sparse = new Array<string>(2);
    let reads = 0;
    Object.defineProperty(sparse, "1", {
      get() {
        reads++;
        sparse.push("later");
        return "own";
      },
    });

    expect(toArray(sparse)).toEqual(["own"]);
    expect(reads).toEqual(1);
    expect(sparse.length).toEqual(3);
  });

  it("defaults to an empty array", () => {
    expect(toArray()).toEqual([]);
    expect(toArray(undefined)).toEqual([]);
  });

  it("normalizes optional values without removing explicit null or array elements", () => {
    const normalize = (value: string | string[] | undefined): string[] => toArray(value);

    expect(normalize(undefined)).toEqual([]);
    expect(normalize("a")).toEqual(["a"]);
    expect(normalize(["a"])).toEqual(["a"]);
    expect(toArray(null)).toEqual([null]);
    expect(toArray([undefined])).toEqual([undefined]);
  });
});

describe("uniq", () => {
  it("ignores inherited values exposed by an earlier getter", () => {
    const values = [1, 2, 3];
    Object.setPrototypeOf(values, Object.assign([], { 1: 99 }));
    Object.defineProperty(values, "0", {
      get() {
        Reflect.deleteProperty(values, "1");
        return 1;
      },
    });

    expect(uniq(values)).toEqual([1, 3]);
  });

  it("removes duplicates while preserving first-seen order", () => {
    expect(uniq([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);
    expect(uniq(["a", "a", "b"])).toEqual(["a", "b"]);
  });

  it("handles an empty array", () => {
    expect(uniq([])).toEqual([]);
  });
});

describe("BetterMap", () => {
  it("does not replace a present key whose value is undefined", () => {
    const map = new BetterMap<string, string | undefined>();
    map.set("present", undefined);

    expect(map.getFallback("present", "fallback")).toEqual(undefined);
    expect(map.get("present")).toEqual(undefined);
    expect(map.has("present")).toEqual(true);
  });
});

describe("uniqueBy", () => {
  it("ignores inherited values exposed by the equality callback", () => {
    const values = [1, 2, 3];
    Object.setPrototypeOf(values, Object.assign([], { 2: 99 }));
    const compared: number[] = [];
    const result = uniqueBy(values, (current, previous) => {
      compared.push(current);
      Reflect.deleteProperty(values, "2");
      return current === previous;
    });

    expect(result).toEqual([1, 2]);
    expect(compared).toEqual([2]);
  });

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

  it("creates own output slots when Array.prototype has a numeric setter", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let swallowed = 0;
    let result: number[] | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        set() {
          swallowed++;
        },
      });
      result = uniqueBy([1], () => false);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(result).toEqual([1]);
    expect(Object.hasOwn(result!, 0)).toEqual(true);
    expect(swallowed).toEqual(0);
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

describe("withLayer", () => {
  it("creates own metadata when its getter deletes the slot above an inherited setter", () => {
    const rule: Rule = ["safe:test", { color: "red" }];
    const prototype: unknown[] = [];
    let inheritedWrites = 0;
    Object.defineProperty(prototype, "2", {
      set() {
        inheritedWrites++;
      },
    });
    Object.setPrototypeOf(rule, prototype);
    Object.defineProperty(rule, "2", {
      configurable: true,
      get() {
        delete rule[2];
        return undefined;
      },
    });

    withLayer("components", [rule]);

    expect(inheritedWrites).toEqual(0);
    expect(Object.hasOwn(rule, 2)).toEqual(true);
    expect(rule[2]).toEqual({ layer: "components" });
  });

  it("creates own metadata after a getter exposes an inherited readonly slot", () => {
    const rule: Rule = ["safe:test", { color: "red" }];
    const prototype: unknown[] = [];
    const inherited = { layer: "inherited" };
    Object.defineProperty(prototype, "2", { value: inherited });
    Object.setPrototypeOf(rule, prototype);
    Object.defineProperty(rule, "2", {
      configurable: true,
      get() {
        delete rule[2];
        return undefined;
      },
    });

    withLayer("components", [rule]);

    expect(Object.hasOwn(rule, 2)).toEqual(true);
    expect(rule[2]).toEqual({ layer: "components" });
    expect(inherited).toEqual({ layer: "inherited" });
  });

  it("still rejects an existing readonly metadata slot", () => {
    const rule: Rule = ["safe:test", { color: "red" }];
    Object.defineProperty(rule, "2", { get: () => undefined });

    expect(() => withLayer("components", [rule])).toThrow("Cannot assign rule metadata");
    expect(rule[2]).toEqual(undefined);
  });

  it("creates own metadata instead of mutating an inherited tuple slot", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "2");
    const inherited: Record<string, unknown> = {};
    const rules: Rule[] = [["safe:test", { color: "red" }]];

    try {
      Object.defineProperty(Array.prototype, "2", {
        configurable: true,
        value: inherited,
        writable: true,
      });
      withLayer("components", rules);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "2", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[2];
    }

    expect(Object.hasOwn(rules[0], 2)).toEqual(true);
    expect(rules[0][2]).toEqual({ layer: "components" });
    expect(inherited).toEqual({});
  });
});
