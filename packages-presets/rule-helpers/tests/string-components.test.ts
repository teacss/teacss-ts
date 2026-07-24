import { describe, expect, it } from "bun:test";
import { getBracket, getStringComponent, getStringComponents } from "@teacss/rule-helpers";

describe("getBracket", () => {
  const fn = (s: string) => getBracket(s, "(", ")");

  it("returns [matched, after, before] for a balanced bracket", () => {
    expect(fn("(a)")).toEqual(["(a)", "", ""]);
    expect(fn("x(a)y")).toEqual(["(a)", "y", "x"]);
  });

  it("handles nested brackets", () => {
    expect(fn("(a(b)c)")).toEqual(["(a(b)c)", "", ""]);
    expect(fn("pre(a(b))post")).toEqual(["(a(b))", "post", "pre"]);
  });

  it("returns undefined for empty, unbalanced, or no-bracket input", () => {
    expect(fn("")).toBeUndefined();
    expect(fn("(a")).toBeUndefined();
    expect(fn(")a")).toBeUndefined();
    expect(fn("noparens")).toBeUndefined();
  });
});

describe("getStringComponents", () => {
  it("splits into multiple components", () => {
    expect(getStringComponents("a b c", " ")).toEqual(["a", "b", "c"]);
    expect(getStringComponents("a,b,c", ",")).toEqual(["a", "b", "c"]);
  });

  it("respects bracket nesting", () => {
    expect(getStringComponents("a (b c) d", " ")).toEqual(["a", "(b c)", "d"]);
  });

  it("returns undefined past the component limit", () => {
    expect(getStringComponents("a b", " ", 1)).toBeUndefined();
  });

  it("returns undefined for an empty string", () => {
    expect(getStringComponents("", " ")).toBeUndefined();
  });

  it("rejects unclosed nested components", () => {
    expect(getStringComponents("a (b c", " ")).toBeUndefined();
    expect(getStringComponents("a(b", ",")).toBeUndefined();
  });
});

describe("getStringComponent", () => {
  it("splits once outside nested components", () => {
    const split = (value: string) => getStringComponent(value, "(", ")", ",");

    expect(split("comma,separated")).toEqual(["comma", "separated"]);
    expect(split("comma ,separated")).toEqual(["comma ", "separated"]);
    expect(split("comma, separated")).toEqual(["comma", " separated"]);
    expect(split("comma , separated ")).toEqual(["comma ", " separated "]);
    expect(split("first,")).toEqual(undefined);
    expect(split(",last")).toEqual(undefined);
    expect(split("comma,separated,")).toEqual(["comma", "separated,"]);
    expect(split("comma,separated,once")).toEqual(["comma", "separated,once"]);
    expect(split("comma(),separated(value)")).toEqual(["comma()", "separated(value)"]);
    expect(split("not(comma,separated)")).toEqual(["not(comma,separated)", ""]);
  });
});
