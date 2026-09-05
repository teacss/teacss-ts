import { describe, expect, it } from "bun:test";
import { BetterMap, TwoKeyMap } from "../src";

describe("TwoKeyMap", () => {
  it("has always returns a boolean", () => {
    const map = new TwoKeyMap<string, string, number>();

    expect(map.has("missing", "key")).toEqual(false);
  });

  it("removes an empty top-level bucket after deleting its final value", () => {
    const map = new TwoKeyMap<string, string, number>();
    map.set("outer", "inner", 1);

    expect(map.delete("outer", "inner")).toEqual(true);
    expect(map._map.size).toEqual(0);
    expect(map.delete("outer", "inner")).toEqual(false);
  });
});

describe("BetterMap", () => {
  it("flatMap ignores inherited values exposed by an earlier getter", () => {
    const map = new BetterMap([["key", "value"]]);
    const values = ["first", "removed", "last"];
    Object.setPrototypeOf(values, Object.assign([], { 1: "inherited" }));
    Object.defineProperty(values, "0", {
      get() {
        Reflect.deleteProperty(values, "1");
        return "first";
      },
    });

    expect(map.flatMap(() => values)).toEqual(["first", "last"]);
  });

  it("flatMap ignores sparse and inherited array slots", () => {
    const map = new BetterMap<string, string>([["key", "value"]]);
    const sparse = new Array<string>(2);
    sparse[1] = "own";
    Object.setPrototypeOf(sparse, Object.assign([], { 0: "inherited" }));

    expect(map.flatMap(() => sparse)).toEqual(["own"]);
  });

  it("creates own map outputs when Array.prototype has a numeric setter", () => {
    const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    const map = new BetterMap<string, string>([["key", "value"]]);
    let swallowed = 0;
    let mapped: string[] | undefined;
    let flatMapped: string[] | undefined;

    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        set() {
          swallowed++;
        },
      });
      mapped = map.map((value) => value);
      flatMapped = map.flatMap((value) => [value]);
    } finally {
      if (previous) Object.defineProperty(Array.prototype, "0", previous);
      else delete (Array.prototype as unknown as Record<number, unknown>)[0];
    }

    expect(mapped).toEqual(["value"]);
    expect(flatMapped).toEqual(["value"]);
    expect(Object.hasOwn(mapped!, 0)).toEqual(true);
    expect(Object.hasOwn(flatMapped!, 0)).toEqual(true);
    expect(swallowed).toEqual(0);
  });
});
