import { describe, expect, it } from "bun:test";
import { LAYER_PRIMITIVES } from "@teacss/core";
import { hyphenToSpace, makeShorthandRules, makeStaticRules, propsToValueMap } from "@teacss/rule-helpers";

describe("propsToValueMap", () => {
  it("builds a record by default with identity transform", () => {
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

describe("makeShorthandRules", () => {
  it("builds bare shorthand rules in the primitives layer", () => {
    expect(makeShorthandRules("outline", "1px solid currentColor")).toEqual([["outline", { outline: "1px solid currentColor" }, { layer: LAYER_PRIMITIVES }]]);
  });

  it("uses a property override", () => {
    expect(makeShorthandRules("rule-column", "1px solid currentColor", { property: "column-rule" })).toEqual([["rule-column", { "column-rule": "1px solid currentColor" }, { layer: LAYER_PRIMITIVES }]]);
  });

  it("merges extra metadata while keeping the primitives layer", () => {
    expect(makeShorthandRules("rule", "1px solid currentColor", { autocomplete: "rule" })).toEqual([["rule", { rule: "1px solid currentColor" }, { autocomplete: "rule", layer: LAYER_PRIMITIVES }]]);
  });

  it("creates separate metadata objects for each rule", () => {
    const rules = makeShorthandRules(["rule", "rule-default"], "1px solid currentColor");
    expect(rules[0][2]).not.toBe(rules[1][2]);
  });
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

  it("emits bare classes for `false`, skipping global keywords and bareExclude", () => {
    const rules = makeStaticRules(["display", false], ["flex", "none", "inherit"], { bareExclude: ["none"] });
    const sels = rules.map((r) => r[0]);
    expect(sels).toContain("display:flex");
    expect(sels).toContain("flex"); // bare
    expect(sels).not.toContain("none"); // bareExclude
    expect(sels).not.toContain("inherit"); // global keyword always skipped (bare)
    expect(sels).toContain("display:inherit"); // still emitted in prefixed form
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

  it("emits a bare-name rule for an empty value with a fixed body", () => {
    expect(makeStaticRules("clearfix", [""], { valueMap: { "": { clear: "both" } } })).toEqual([["clearfix", { clear: "both" }]]);
  });

  it("passes meta through and honors a property override", () => {
    const meta = { layer: "x" } as any;
    expect(makeStaticRules("a", ["v"], { property: "prop", meta })).toEqual([["a:v", { prop: "v" }, meta]]);
  });

  it("returns [] for empty values or empty names without bare", () => {
    expect(makeStaticRules("x", [])).toEqual([]);
    expect(makeStaticRules([], ["v"])).toEqual([]);
  });

  it("throws when a scalar value has no property to attach to", () => {
    expect(() => makeStaticRules(false, ["flex"])).toThrow();
    expect(makeStaticRules(false, ["flex"], { property: "display" })).toEqual([["flex", { display: "flex" }]]);
  });
});
