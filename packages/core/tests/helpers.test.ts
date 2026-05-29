import { describe, expect, it } from "bun:test";
import { cssIdRE, isAttributifySelector, isRawUtil, isValidSelector, normalizeVariant, notNull } from "../src/utils";

describe("isAttributifySelector", () => {
  it("parses an attributify selector into [full, name, value]", () => {
    const match = isAttributifySelector('[text="red"]');
    expect(match).not.toBeNull();
    expect(match![1]).toBe("text");
    expect(match![2]).toBe("red");
  });

  it("returns null for plain class names", () => {
    expect(isAttributifySelector("p-4")).toBeNull();
    expect(isAttributifySelector("hover:p-4")).toBeNull();
  });
});

describe("isValidSelector", () => {
  it("accepts normal utility selectors", () => {
    expect(isValidSelector("p-4")).toBe(true);
    expect(isValidSelector("hover:bg-red")).toBe(true);
  });

  it("rejects empty / whitespace-only selectors", () => {
    expect(isValidSelector("")).toBe(false);
    expect(isValidSelector(" ")).toBe(false);
  });
});

describe("isRawUtil", () => {
  it("is true for 3-tuples, false otherwise", () => {
    expect(isRawUtil([1, ".sel{}", {}] as any)).toBe(true);
    expect(isRawUtil([1, "p-4", [], 1] as any)).toBe(false);
  });
});

describe("notNull", () => {
  it("filters out null and undefined", () => {
    expect([1, null, 2, undefined, 0, ""].filter(notNull)).toEqual([1, 2, 0, ""]);
  });
});

describe("normalizeVariant", () => {
  it("wraps a function variant into an object with a match method", () => {
    const fn = () => undefined;
    const variant = normalizeVariant(fn);
    expect(typeof variant.match).toBe("function");
    expect(variant.match).toBe(fn);
  });

  it("returns object variants unchanged", () => {
    const obj = { match: () => undefined, name: "v" };
    expect(normalizeVariant(obj)).toBe(obj);
  });
});

describe("cssIdRE", () => {
  it("matches css-like extensions, optionally with a query", () => {
    expect(cssIdRE.test("a.css")).toBe(true);
    expect(cssIdRE.test("a.scss?inline")).toBe(true);
    expect(cssIdRE.test("a.less")).toBe(true);
    expect(cssIdRE.test("a.ts")).toBe(false);
    expect(cssIdRE.test("a.cssx")).toBe(false);
  });
});
