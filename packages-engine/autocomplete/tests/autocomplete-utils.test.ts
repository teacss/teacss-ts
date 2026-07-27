import { describe, expect, it } from "bun:test";
import { cartesian, searchAttrKey, searchUsageBoundary } from "@teacss/autocomplete";

describe("searchUsageBoundary", () => {
  it("works", () => {
    expect(searchUsageBoundary("", 0)?.content).toMatchInlineSnapshot('""');

    expect(searchUsageBoundary('<div class="p-1 p-2', 14)?.content).toMatchInlineSnapshot('"p-1"');

    expect(searchUsageBoundary('<div :class="`p-1 p-2', 16, true)?.content).toMatchInlineSnapshot('"p-1"');

    expect(searchUsageBoundary("<div p-1 p-2>", 10)?.content).toMatchInlineSnapshot('"p-2"');

    expect(searchUsageBoundary(".a{ @apply p-2; }", 14)?.content).toMatchInlineSnapshot('"p-2"');

    // No attributify
    expect(searchUsageBoundary("<div p-1 p-2>", 10, false)?.content).toBe(undefined);
  });

  it("recognizes a class attribute with whitespace around the equals sign", () => {
    const content = '<div class = "p:4';

    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:4");
  });

  it("starts an unquoted class token after the equals sign", () => {
    const content = "<div class=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 11,
      end: 13,
    });
  });

  it("recognizes case-insensitive unquoted HTML class attributes", () => {
    const content = "<div CLASS=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 11,
      end: 13,
    });
  });

  it("uses the latest unquoted attribute assignment", () => {
    const content = "<div id=x class=p:";

    expect(searchUsageBoundary(content, content.length, false)).toEqual({
      content: "p:",
      start: 16,
      end: 18,
    });
  });

  it("recognizes @apply after a short CSS selector", () => {
    const content = ".a { @apply p:4";

    expect(searchUsageBoundary(content, content.length, false)?.content).toEqual("p:4");
  });
});

describe("searchAttrKey", () => {
  it("finds the attribute whose value contains the cursor", () => {
    const doubleQuoted = '<div class="p:4';
    const singleQuoted = "<div :class = 'p:4";
    const unquoted = '<div class="done" data-state=active';
    const repeatedEquals = "<div data=a=b";
    const closed = '<div class="done" ';

    expect(searchAttrKey(doubleQuoted, doubleQuoted.length)).toEqual("class");
    expect(searchAttrKey(singleQuoted, singleQuoted.length)).toEqual(":class");
    expect(searchAttrKey(unquoted, unquoted.length)).toEqual("data-state");
    expect(searchAttrKey(repeatedEquals, repeatedEquals.length)).toEqual("data=a");
    expect(searchAttrKey("<div id=x class=p:", 18)).toEqual("class");
    expect(searchAttrKey(closed, closed.length)).toEqual(undefined);
    expect(searchAttrKey('plain class="p:4', 17)).toEqual(undefined);
  });

  it("does not reuse assignments before an unfinished tag-like comparison", () => {
    const content = "<script>\nconst result = left<right";

    expect(searchAttrKey(content, content.length)).toEqual(undefined);
  });

  it("keeps unfinished long attribute names responsive", () => {
    const content = `<div ${"a".repeat(100_000)}`;

    expect(searchAttrKey(content, content.length)).toEqual(undefined);
  }, 1_000);
});

it("cartesian", () => {
  const a = ["a", "b", "c"];
  const b = ["1", "2", "3"];
  // multiple
  expect(cartesian([a, b])).toEqual([
    ["a", "1"],
    ["a", "2"],
    ["a", "3"],
    ["b", "1"],
    ["b", "2"],
    ["b", "3"],
    ["c", "1"],
    ["c", "2"],
    ["c", "3"],
  ]);
  // single
  expect(cartesian([a])).toEqual([["a"], ["b"], ["c"]]);
});
