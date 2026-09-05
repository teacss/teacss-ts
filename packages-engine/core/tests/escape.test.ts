import { describe, expect, it } from "bun:test";
import { e, escapeRegExp, escapeSelector } from "../src/utils";

describe("escapeRegExp", () => {
  it("escapes regex metacharacters", () => {
    expect(escapeRegExp("a.b*c")).toBe("a\\.b\\*c");
    expect(escapeRegExp("(x)+[y]")).toBe("\\(x\\)\\+\\[y\\]");
  });

  it("leaves plain strings untouched", () => {
    expect(escapeRegExp("abc-123")).toBe("abc-123");
  });

  it("produces a pattern that matches the literal source", () => {
    const src = "p-4[w:1px]";
    expect(new RegExp(escapeRegExp(src)).test(src)).toBe(true);
  });
});

describe("escapeSelector", () => {
  it("replaces null and escapes control characters as terminated code points", () => {
    expect(escapeSelector("\u0000")).toEqual("\ufffd");
    expect(escapeSelector("\u0001a")).toEqual("\\1 a");
    expect(escapeSelector("\n\u007f")).toEqual("\\a \\7f ");
  });

  it("distinguishes a lone hyphen from hyphen-prefixed identifiers", () => {
    expect(escapeSelector("")).toEqual("");
    expect(escapeSelector("-")).toEqual("\\-");
    expect(escapeSelector("--")).toEqual("--");
    expect(escapeSelector("-1col")).toEqual("-\\31 col");
  });

  it("preserves Unicode identifier characters and UTF-16 surrogate code units", () => {
    expect(escapeSelector("中文😀\u00a0")).toEqual("中文😀\u00a0");
    expect(escapeSelector("\ud800")).toEqual("\ud800");
    expect(escapeSelector("\udfff")).toEqual("\udfff");
  });

  it("escapes percentages and commas in CSS-shaped tokens", () => {
    expect(escapeSelector("w:50%")).toEqual("w\\:50\\%");
    expect(escapeSelector("translate:[10%,20%]")).toEqual("translate\\:\\[10\\%\\,20\\%\\]");
    expect(escapeSelector("%,")).toEqual("\\%\\,");
  });

  it("escapes characters that are invalid in CSS identifiers", () => {
    expect(escapeSelector("p-4!")).toBe("p-4\\!");
    expect(escapeSelector("w-1/2")).toBe("w-1\\/2");
    expect(escapeSelector("m-[10px]")).toBe("m-\\[10px\\]");
  });

  it("escapes a leading digit as a code point", () => {
    expect(escapeSelector("1col")).toBe("\\31 col");
  });

  it("keeps word characters, digits, hyphen and underscore", () => {
    expect(escapeSelector("text_red-500")).toBe("text_red-500");
  });

  it("is exported under the `e` alias", () => {
    expect(e).toBe(escapeSelector);
  });
});
