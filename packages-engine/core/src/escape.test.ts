import { describe, expect, test } from "bun:test";
import { toEscapedSelector } from "./generator";
import { escapeSelector } from "./utils/escape";

/**
 * Feature #04 — selector escaping.
 *
 * A whole token is used as the class name; when emitting CSS every special char
 * (`: @ / [ ] ! . #` …) must be escaped so the result is a valid CSS selector.
 * This feature owns ONLY the class-name escaping; assembling the real selector
 * (`@hover` → `:hover`, `@>li` → ` > li`) is #02 + the #05–#11 variant handlers.
 *
 * These assertions lock the complete escaped output string for the spec tokens.
 * The existing escape implementation already satisfies #04; this guards it.
 */

describe("toEscapedSelector — complete class-name escaping (spec acceptance)", () => {
  test("bg:red -> .bg\\:red", () => {
    expect(toEscapedSelector("bg:red")).toBe(".bg\\:red");
  });

  test("bg:red@hover -> .bg\\:red\\@hover (class name only; :hover appended by #02/#05)", () => {
    expect(toEscapedSelector("bg:red@hover")).toBe(".bg\\:red\\@hover");
  });

  test("bg:red-500/50 -> / escaped in the class name", () => {
    expect(toEscapedSelector("bg:red-500/50")).toBe(".bg\\:red-500\\/50");
  });

  test('content:[""] -> [ ] and " escaped', () => {
    expect(toEscapedSelector('content:[""]')).toBe('.content\\:\\[\\"\\"\\]');
  });

  test("bg:red! -> ! escaped", () => {
    expect(toEscapedSelector("bg:red!")).toBe(".bg\\:red\\!");
  });

  test("m:[1rem_2rem] -> brackets escaped, underscore kept (a CSS ident char)", () => {
    expect(toEscapedSelector("m:[1rem_2rem]")).toBe(".m\\:\\[1rem_2rem\\]");
  });

  test('full token with conditions: content:[""]@>li::after escapes every special char', () => {
    expect(toEscapedSelector('content:[""]@>li::after')).toBe('.content\\:\\[\\"\\"\\]\\@\\>li\\:\\:after');
  });

  test("id-like # and self-class . are escaped", () => {
    expect(toEscapedSelector("bg:red@#main")).toBe(".bg\\:red\\@\\#main");
    expect(toEscapedSelector("bg:red@.is-dragging")).toBe(".bg\\:red\\@\\.is-dragging");
  });
});

describe("escapeSelector — the underlying identifier escape", () => {
  test("escapes the bare token (no leading dot)", () => {
    expect(escapeSelector("bg:red")).toBe("bg\\:red");
    expect(escapeSelector("bg:red@hover")).toBe("bg\\:red\\@hover");
  });

  test("ident chars (a-z 0-9 - _) and non-ASCII are left intact", () => {
    expect(escapeSelector("a-z_0")).toBe("a-z_0");
  });
});

describe("toEscapedSelector — attributify form passes through (attribute selectors)", () => {
  test('[data-x="y"] keeps attribute-selector shape, escaping inner parts', () => {
    expect(toEscapedSelector('[data-x="y"]')).toBe('[data-x="y"]');
  });
});
