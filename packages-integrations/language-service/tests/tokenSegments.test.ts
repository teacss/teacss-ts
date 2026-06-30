import { describe, expect, it } from "bun:test";
import { getTokenSegments, type SegmentClassifier } from "../src/utils/tokenSegments";

// A preset-driven classifier stub mirroring preset-standard's theme.
const classify: SegmentClassifier = {
  isColorValue: (value) => /^(?:red|blue|gray)(?:-|$)/.test(value) || value.startsWith("#") || value === "current",
  isBreakpoint: (condition) => ["xs", "sm", "md", "lg", "xl"].includes(condition.replace(/^(?:max|min)-/, "")),
};

describe("getTokenSegments", () => {
  it("splits property:value into property, separator, and value", () => {
    // `text:center` → property `text`, `:`, keyword value `center`
    expect(getTokenSegments("text:center", 0)).toEqual([
      { start: 0, length: 4, type: "property", modifiers: [] },
      { start: 4, length: 1, type: "operator", modifiers: [] },
      { start: 5, length: 6, type: "keyword", modifiers: [] },
    ]);
  });

  it("classifies numeric values as number", () => {
    expect(getTokenSegments("p:4", 0).at(-1)).toEqual({ start: 2, length: 1, type: "number", modifiers: [] });
  });

  it("classifies numeric values with units as number", () => {
    expect(getTokenSegments("text:16px", 0).at(-1)).toEqual({ start: 5, length: 4, type: "number", modifiers: [] });
  });

  it("classifies a color value as enumMember via the preset classifier", () => {
    // `bg:red-500` → value is a theme color
    expect(getTokenSegments("bg:red-500", 0, classify).at(-1)).toEqual({ start: 3, length: 7, type: "enumMember", modifiers: [] });
  });

  it("treats a color-looking value as a plain keyword without a classifier", () => {
    // No classifier → no preset knowledge → named value is just a keyword
    expect(getTokenSegments("bg:red-500", 0).at(-1)).toEqual({ start: 3, length: 7, type: "keyword", modifiers: [] });
  });

  it("splits an arbitrary value into bracket markers and a string body", () => {
    // `p:[10px]` → `[` bracket, `10px` string, `]` bracket
    expect(getTokenSegments("p:[10px]", 0, classify).slice(-3)).toEqual([
      { start: 2, length: 1, type: "operator", modifiers: ["bracket"] },
      { start: 3, length: 4, type: "string", modifiers: [] },
      { start: 7, length: 1, type: "operator", modifiers: ["bracket"] },
    ]);
  });

  it("marks the inner `_` space escape of an arbitrary value as a bracket marker", () => {
    // `m:[1rem_2rem]` → `[` `1rem` `_` `2rem` `]`
    expect(getTokenSegments("m:[1rem_2rem]", 0, classify).slice(2)).toEqual([
      { start: 2, length: 1, type: "operator", modifiers: ["bracket"] },
      { start: 3, length: 4, type: "string", modifiers: [] },
      { start: 7, length: 1, type: "operator", modifiers: ["bracket"] },
      { start: 8, length: 4, type: "string", modifiers: [] },
      { start: 12, length: 1, type: "operator", modifiers: ["bracket"] },
    ]);
  });

  it("highlights a bare keyword utility as a class segment", () => {
    expect(getTokenSegments("flex", 0)).toEqual([{ start: 0, length: 4, type: "class", modifiers: [] }]);
  });

  it("splits a value-side `$` variable reference into the sigil and the name", () => {
    // `m:$gap` → property `m`, `:`, `$` variable sigil, name `gap`
    expect(getTokenSegments("m:$gap", 0)).toEqual([
      { start: 0, length: 1, type: "property", modifiers: [] },
      { start: 1, length: 1, type: "operator", modifiers: [] },
      { start: 2, length: 1, type: "operator", modifiers: ["variable"] },
      { start: 3, length: 3, type: "keyword", modifiers: [] },
    ]);
  });

  it("splits a value-side CSS-var fallback pipe as an amber marker", () => {
    expect(getTokenSegments("m:$gap|1rem", 0)).toEqual([
      { start: 0, length: 1, type: "property", modifiers: [] },
      { start: 1, length: 1, type: "operator", modifiers: [] },
      { start: 2, length: 1, type: "operator", modifiers: ["variable"] },
      { start: 3, length: 3, type: "keyword", modifiers: [] },
      { start: 6, length: 1, type: "operator", modifiers: ["important"] },
      { start: 7, length: 4, type: "number", modifiers: [] },
    ]);
  });

  it("splits a property-side `$` variable definition into the sigil and the name", () => {
    // `$size:2.5rem` → `$` sigil, name `size`, `:`, numeric value
    expect(getTokenSegments("$size:2.5rem", 0).slice(0, 3)).toEqual([
      { start: 0, length: 1, type: "operator", modifiers: ["variable"] },
      { start: 1, length: 4, type: "property", modifiers: [] },
      { start: 5, length: 1, type: "operator", modifiers: [] },
    ]);
  });

  it("marks the trailing important flag as an operator with the important modifier", () => {
    expect(getTokenSegments("bg:red-500!", 0, classify).at(-1)).toEqual({ start: 10, length: 1, type: "operator", modifiers: ["important"] });
  });

  it("splits a condition into the `@` marker (operator) and the condition body", () => {
    // `bg:red-500@hover` → `@` is the condition marker, then `hover`
    expect(getTokenSegments("bg:red-500@hover", 0, classify).slice(-2)).toEqual([
      { start: 10, length: 1, type: "operator", modifiers: ["condition"] },
      { start: 11, length: 5, type: "keyword", modifiers: ["pseudoClass"] },
    ]);
  });

  it("classifies a pseudo-class condition body as keyword + pseudoClass", () => {
    const decorators = getTokenSegments("bg:blue-400@hover", 0, classify).filter((s) => s.modifiers.includes("pseudoClass"));
    expect(decorators).toEqual([{ start: 12, length: 5, type: "keyword", modifiers: ["pseudoClass"] }]);
  });

  it("classifies a breakpoint condition body as keyword + query via the preset classifier", () => {
    const seg = getTokenSegments("text:lg@md", 0, classify).at(-1);
    expect(seg).toEqual({ start: 8, length: 2, type: "keyword", modifiers: ["query"] });
  });

  it("classifies a pseudo-element condition body as type + pseudoElement", () => {
    const seg = getTokenSegments("bg:red-500@::before", 0, classify).at(-1);
    expect(seg).toEqual({ start: 11, length: 8, type: "type", modifiers: ["pseudoElement"] });
  });

  it("splits a combinator condition into the symbol marker and the selector body", () => {
    // `p:4@>li` → … `@`, `>` combinator marker, `li` selector body
    expect(getTokenSegments("p:4@>li", 0, classify).slice(-3)).toEqual([
      { start: 3, length: 1, type: "operator", modifiers: ["condition"] },
      { start: 4, length: 1, type: "operator", modifiers: ["combinator"] },
      { start: 5, length: 2, type: "type", modifiers: ["selector"] },
    ]);
  });

  it("splits the `.` / `#` selector-lead symbols into a combinator marker", () => {
    expect(getTokenSegments("bg:red-500@.is-active", 0, classify).slice(-2)).toEqual([
      { start: 11, length: 1, type: "operator", modifiers: ["combinator"] },
      { start: 12, length: 9, type: "type", modifiers: ["selector"] },
    ]);
  });

  it("marks a leading negation `!` as an important marker (amber, like the `!` flag)", () => {
    // `p:4@!disabled` → `@`, `!` negation marker, `disabled` pseudo-class body
    expect(getTokenSegments("p:4@!disabled", 0, classify).slice(-3)).toEqual([
      { start: 3, length: 1, type: "operator", modifiers: ["condition"] },
      { start: 4, length: 1, type: "operator", modifiers: ["important"] },
      { start: 5, length: 8, type: "keyword", modifiers: ["pseudoClass"] },
    ]);
  });

  it("keeps a pseudo-element condition whole (no symbol split)", () => {
    expect(getTokenSegments("p:4@::before", 0, classify).at(-1)).toEqual({ start: 4, length: 8, type: "type", modifiers: ["pseudoElement"] });
  });

  it("decomposes a variant group {decl;decl}@cond into punctuation + inner declarations", () => {
    expect(getTokenSegments("{p:4;flex}@hover", 0, classify)).toEqual([
      { start: 0, length: 1, type: "operator", modifiers: ["group"] }, // {
      { start: 1, length: 1, type: "property", modifiers: [] }, // p
      { start: 2, length: 1, type: "operator", modifiers: [] }, // :
      { start: 3, length: 1, type: "number", modifiers: [] }, // 4
      { start: 4, length: 1, type: "operator", modifiers: ["group"] }, // ;
      { start: 5, length: 4, type: "class", modifiers: [] }, // flex
      { start: 9, length: 1, type: "operator", modifiers: ["group"] }, // }
      { start: 10, length: 1, type: "operator", modifiers: ["condition"] }, // @
      { start: 11, length: 5, type: "keyword", modifiers: ["pseudoClass"] }, // hover
    ]);
  });

  it("offsets all segments by the token start", () => {
    const segments = getTokenSegments("p:4", 10);
    expect(segments[0].start).toBe(10);
    expect(segments.at(-1)).toEqual({ start: 12, length: 1, type: "number", modifiers: [] });
  });

  it("does not treat a `:` inside an arbitrary region as the separator", () => {
    // The inner `:` stays inside the string body — only the brackets split off.
    expect(getTokenSegments("[grid-template:1fr]", 0)).toEqual([
      { start: 0, length: 1, type: "operator", modifiers: ["bracket"] },
      { start: 1, length: 17, type: "string", modifiers: [] },
      { start: 18, length: 1, type: "operator", modifiers: ["bracket"] },
    ]);
  });

  it("returns no segments for an empty token", () => {
    expect(getTokenSegments("", 0)).toEqual([]);
  });

  it("produces contiguous segments that cover the whole token", () => {
    const token = "text:blue-400!@hover@md";
    let cursor = 0;
    for (const segment of getTokenSegments(token, 0, classify)) {
      expect(segment.start).toBe(cursor);
      cursor += segment.length;
    }
    expect(cursor).toBe(token.length);
  });
});
