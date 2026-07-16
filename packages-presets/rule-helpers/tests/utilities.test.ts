import { describe, expect, it } from "bun:test";
import { getBracket, getStringComponents, joinSeparators } from "@teacss/rule-helpers";

describe("joinSeparators", () => {
  it("joins separators into a regex alternation fragment", () => {
    expect(joinSeparators(["-", ":"])).toBe("-|:");
    expect(joinSeparators([":"])).toBe(":");
    expect(joinSeparators([])).toBe("");
  });

  it("drops `-` when excludeDash is set", () => {
    expect(joinSeparators(["-", ":"], true)).toBe(":");
    expect(joinSeparators(["-"], true)).toBe("");
  });

  it("escapes regular-expression characters and matches longer separators first", () => {
    expect(joinSeparators([":", "::", "."])).toEqual("::|:|\\.");
  });

  it("reuses the compiled source while separator contents stay unchanged", () => {
    class CountingSeparators extends Array<string> {
      sliceCalls = 0;

      override slice(start?: number, end?: number): string[] {
        this.sliceCalls++;
        return super.slice(start, end);
      }
    }

    const separators = new CountingSeparators("cache-test:", "cache-test::");

    expect(joinSeparators(separators)).toEqual("cache-test::|cache-test:");
    expect(joinSeparators(separators)).toEqual("cache-test::|cache-test:");
    expect(separators.sliceCalls).toEqual(1);
  });

  it("invalidates the compiled source when separator contents change in place", () => {
    const separators = ["cache-mutable:"];

    expect(joinSeparators(separators)).toEqual("cache-mutable:");
    separators.push("cache-mutable::");
    expect(joinSeparators(separators)).toEqual("cache-mutable::|cache-mutable:");
  });

  it("distinguishes separator arrays whose joined signatures collide", () => {
    const separators = ["a", "\0b"];

    expect(joinSeparators(separators)).toEqual("\0b|a");
    separators[0] = "a\0";
    separators[1] = "b";
    expect(joinSeparators(separators)).toEqual("a\0|b");
  });
});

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
});
