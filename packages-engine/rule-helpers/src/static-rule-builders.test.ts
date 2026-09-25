import { describe, expect, it } from "bun:test";
import * as publicHelpers from "./index";
import { hyphenToSpace, makeStaticRules, propsToValueMap } from "./static-rule-builders";

describe("propsToValueMap", () => {
  it("builds an identity record by default", () => {
    expect(propsToValueMap(["a", "b"])).toEqual({ a: "a", b: "b" });
  });

  it("applies a transform and dedupes", () => {
    expect(propsToValueMap(["a", "a", "b"], (k) => k.toUpperCase())).toEqual({ a: "A", b: "B" });
  });

  it("skips ignored keys and supports map output", () => {
    expect(propsToValueMap(["a", "b"], undefined, { ignores: ["b"] })).toEqual({ a: "a" });
    const map = propsToValueMap(["a"], undefined, { as: "map" }) as Map<string, unknown>;
    expect(map instanceof Map).toBe(true);
    expect(map.get("a")).toBe("a");
  });

  it("keeps prototype-shaped values as own record keys", () => {
    const record = propsToValueMap(["__proto__"]) as Record<string, unknown>;

    expect(Object.getPrototypeOf(record)).toEqual(Object.prototype);
    expect(Object.hasOwn(record, "__proto__")).toEqual(true);
    expect(Reflect.get(record, "__proto__")).toEqual("__proto__");
  });

  it("keeps ordinary and constructor-shaped keys as writable own properties", () => {
    const record = propsToValueMap(["color", "constructor"]) as Record<string, unknown>;

    expect(Object.getOwnPropertyDescriptor(record, "color")).toEqual({ configurable: true, enumerable: true, value: "color", writable: true });
    expect(Object.hasOwn(record, "constructor")).toEqual(true);
    expect(Reflect.get(record, "constructor")).toEqual("constructor");
  });
});

describe("hyphenToSpace", () => {
  it("replaces hyphens with spaces", () => {
    expect(hyphenToSpace(["space-between", "center"])).toEqual({ "space-between": "space between", center: "center" });
  });
});

it("does not export a bare-rule builder", () => {
  expect("makeShorthandRules" in publicHelpers).toEqual(false);
});

describe("makeStaticRules", () => {
  it("builds prefixed rules from a single prefix", () => {
    expect(makeStaticRules("cursor", ["pointer", "auto"])).toEqual([
      ["cursor:pointer", { cursor: "pointer" }],
      ["cursor:auto", { cursor: "auto" }],
    ]);
  });

  it("emits a rule per prefix for multiple prefixes", () => {
    const rules = makeStaticRules(["display", "d"], ["flex"]);
    expect(rules.map((r) => r[0])).toEqual(["display:flex", "d:flex"]);
    expect(rules[1][1]).toEqual({ display: "flex" }); // property defaults to the first prefix
  });

  it("rejects removed bare forms from JavaScript callers", () => {
    expect(() => makeStaticRules(false as never, ["flex"], { property: "display" })).toThrow(TypeError);
    expect(() => makeStaticRules(["display", false] as never, ["flex"])).toThrow(TypeError);
    expect(() => makeStaticRules("display", ["flex"], { bareExclude: [] } as never)).toThrow(TypeError);
    expect(() => makeStaticRules("display", [], { bareExclude: undefined } as never)).toThrow(TypeError);
  });

  it("maps values via a record and uses an object body as-is", () => {
    expect(makeStaticRules("x", ["a"], { valueMap: { a: "A" } })).toEqual([["x:a", { x: "A" }]]);
    expect(makeStaticRules("x", ["a"], { valueMap: { a: { color: "red" } } })).toEqual([["x:a", { color: "red" }]]);
  });

  it("does not read inherited value-map properties", () => {
    expect(makeStaticRules("x", ["toString"], { valueMap: {} })).toEqual([["x:toString", { x: "toString" }]]);
  });

  it("maps values via a resolver function", () => {
    expect(makeStaticRules("display", ["hidden"], { valueMap: (value) => (value === "hidden" ? "none" : value) })).toEqual([["display:hidden", { display: "none" }]]);
  });

  it("rejects empty enum values, including mapped bodies", () => {
    expect(() => makeStaticRules("clearfix", [""], { valueMap: { "": { clear: "both" } } })).toThrow(TypeError);
    expect(() => makeStaticRules("display", ["flex", ""])).toThrow(TypeError);
  });

  it("passes meta through and honors a property override", () => {
    const meta = { layer: "x" } as any;
    expect(makeStaticRules("a", ["v"], { property: "prop", meta })).toEqual([["a:v", { prop: "v" }, meta]]);
  });

  it("returns [] for empty values or empty names without bare", () => {
    expect(makeStaticRules("x", [])).toEqual([]);
    expect(makeStaticRules([], ["v"])).toEqual([]);
  });
});
