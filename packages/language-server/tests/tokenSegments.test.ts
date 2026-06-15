import { describe, expect, it } from "bun:test";
import { getTokenSegments } from "../src/utils/tokenSegments";

describe("getTokenSegments", () => {
  it("splits property:value into property, separator, and value", () => {
    // `bg:red-06` → property `bg`, `:`, string value `red-06`
    expect(getTokenSegments("bg:red-06", 0)).toEqual([
      { start: 0, length: 2, type: "property", modifiers: [] },
      { start: 2, length: 1, type: "operator", modifiers: [] },
      { start: 3, length: 6, type: "string", modifiers: [] },
    ]);
  });

  it("classifies numeric values as number", () => {
    // `p:4` → numeric value
    expect(getTokenSegments("p:4", 0)).toEqual([
      { start: 0, length: 1, type: "property", modifiers: [] },
      { start: 1, length: 1, type: "operator", modifiers: [] },
      { start: 2, length: 1, type: "number", modifiers: [] },
    ]);
  });

  it("treats negative numbers as numeric", () => {
    // `m:-4` → value `-4` is numeric
    const segments = getTokenSegments("m:-4", 0);
    expect(segments.at(-1)).toEqual({ start: 2, length: 2, type: "number", modifiers: [] });
  });

  it("highlights a bare keyword as a single keyword segment", () => {
    expect(getTokenSegments("flex", 0)).toEqual([{ start: 0, length: 4, type: "keyword", modifiers: [] }]);
  });

  it("marks the trailing important flag as an operator with the important modifier", () => {
    // `bg:red-06!` → `!` is the last segment
    const segments = getTokenSegments("bg:red-06!", 0);
    expect(segments.at(-1)).toEqual({ start: 9, length: 1, type: "operator", modifiers: ["important"] });
  });

  it("highlights each @cond segment as a decorator including its leading @", () => {
    // `bg:red-06@hover@md`
    const segments = getTokenSegments("bg:red-06@hover@md", 0);
    const decorators = segments.filter((s) => s.type === "decorator");
    expect(decorators).toEqual([
      { start: 9, length: 6, type: "decorator", modifiers: [] }, // `@hover`
      { start: 15, length: 3, type: "decorator", modifiers: [] }, // `@md`
    ]);
  });

  it("keeps important and conditions ordered on a keyword token", () => {
    // `flex!@hover` → keyword, important `!`, decorator `@hover`
    expect(getTokenSegments("flex!@hover", 0)).toEqual([
      { start: 0, length: 4, type: "keyword", modifiers: [] },
      { start: 4, length: 1, type: "operator", modifiers: ["important"] },
      { start: 5, length: 6, type: "decorator", modifiers: [] },
    ]);
  });

  it("offsets all segments by the token start", () => {
    // token embedded at offset 10 in a document
    const segments = getTokenSegments("p:4", 10);
    expect(segments[0].start).toBe(10);
    expect(segments.at(-1)).toEqual({ start: 12, length: 1, type: "number", modifiers: [] });
  });

  it("does not treat a `:` inside an arbitrary region as the separator", () => {
    // `[grid-template:1fr]` is a bare arbitrary keyword: the `:` is at depth > 0
    const segments = getTokenSegments("[grid-template:1fr]", 0);
    expect(segments).toEqual([{ start: 0, length: 19, type: "keyword", modifiers: [] }]);
  });

  it("returns no segments for an empty token", () => {
    expect(getTokenSegments("", 0)).toEqual([]);
  });

  it("produces contiguous segments that cover the whole token", () => {
    const token = "text:blue-05!@hover@md";
    const segments = getTokenSegments(token, 0);
    // contiguous, non-overlapping, covering [0, token.length)
    let cursor = 0;
    for (const segment of segments) {
      expect(segment.start).toBe(cursor);
      cursor += segment.length;
    }
    expect(cursor).toBe(token.length);
  });
});
