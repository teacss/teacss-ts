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

  it("classifies arbitrary values as string", () => {
    expect(getTokenSegments("p:[10px]", 0, classify).at(-1)).toEqual({ start: 2, length: 6, type: "string", modifiers: [] });
  });

  it("highlights a bare keyword utility as a class segment", () => {
    expect(getTokenSegments("flex", 0)).toEqual([{ start: 0, length: 4, type: "class", modifiers: [] }]);
  });

  it("marks the trailing important flag as an operator with the important modifier", () => {
    expect(getTokenSegments("bg:red-500!", 0, classify).at(-1)).toEqual({ start: 10, length: 1, type: "operator", modifiers: ["important"] });
  });

  it("classifies a pseudo-class condition as keyword + pseudoClass", () => {
    const decorators = getTokenSegments("bg:blue-400@hover", 0, classify).filter((s) => s.modifiers.includes("pseudoClass"));
    expect(decorators).toEqual([{ start: 11, length: 6, type: "keyword", modifiers: ["pseudoClass"] }]);
  });

  it("classifies a breakpoint condition as keyword + query via the preset classifier", () => {
    const seg = getTokenSegments("text:lg@md", 0, classify).at(-1);
    expect(seg).toEqual({ start: 7, length: 3, type: "keyword", modifiers: ["query"] });
  });

  it("classifies a pseudo-element condition as type + pseudoElement", () => {
    const seg = getTokenSegments("bg:red-500@::before", 0, classify).at(-1);
    expect(seg).toEqual({ start: 10, length: 9, type: "type", modifiers: ["pseudoElement"] });
  });

  it("classifies a combinator/selector condition as type + selector", () => {
    const seg = getTokenSegments("p:4@>li", 0, classify).at(-1);
    expect(seg).toEqual({ start: 3, length: 4, type: "type", modifiers: ["selector"] });
  });

  it("offsets all segments by the token start", () => {
    const segments = getTokenSegments("p:4", 10);
    expect(segments[0].start).toBe(10);
    expect(segments.at(-1)).toEqual({ start: 12, length: 1, type: "number", modifiers: [] });
  });

  it("does not treat a `:` inside an arbitrary region as the separator", () => {
    expect(getTokenSegments("[grid-template:1fr]", 0)).toEqual([{ start: 0, length: 19, type: "class", modifiers: [] }]);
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
