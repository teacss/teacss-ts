import { describe, expect, it } from "bun:test";
import { balancedLiteralEnd } from "./literal-internal";

// `balancedLiteralEnd` decides how far an attached `[…]` / `(…)` literal
// reaches while the source splitter is mid-token. Returning `undefined` is not
// an error path but the mechanism that makes the splitter fall back to plain
// whitespace splitting, so the rejections matter as much as the acceptances.
// It has two call sites inside the splitter and no direct coverage otherwise.

describe("balancedLiteralEnd", () => {
  it("returns the index past a balanced literal", () => {
    expect(balancedLiteralEnd("[abc]", 0)).toEqual(5);
    expect(balancedLiteralEnd("(abc)", 0)).toEqual(5);
    expect(balancedLiteralEnd("p:4 [abc] m:2", 4)).toEqual(9);
  });

  it("refuses anything that does not open a literal", () => {
    expect(balancedLiteralEnd("abc", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("{abc}", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("[abc", 0)).toEqual(undefined);
  });

  it("abandons the literal at bare whitespace or a line break", () => {
    expect(balancedLiteralEnd("[a b]", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("[a\tb]", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("[a\nb]", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("[a b]", 0)).toEqual(undefined);
  });

  it("counts nested brackets and requires each to close in kind", () => {
    expect(balancedLiteralEnd("[a[b]c]", 0)).toEqual(7);
    expect(balancedLiteralEnd("[a(b)c]", 0)).toEqual(7);
    expect(balancedLiteralEnd("[a[b[c]d]e]", 0)).toEqual(11);
    expect(balancedLiteralEnd("[a(b]c)", 0)).toEqual(undefined);
  });

  it("exempts whitespace inside a quoted string but not an unterminated one", () => {
    expect(balancedLiteralEnd('["a b"]', 0)).toEqual(7);
    expect(balancedLiteralEnd("['a b']", 0)).toEqual(7);
    expect(balancedLiteralEnd('["a b]', 0)).toEqual(undefined);
  });

  it("treats a backtick as a quote only when the caller allows it", () => {
    expect(balancedLiteralEnd("[`a b`]", 0)).toEqual(undefined);
    expect(balancedLiteralEnd("[`a b`]", 0, true)).toEqual(7);
  });

  it("exempts whitespace inside a closed block comment but not an open one", () => {
    expect(balancedLiteralEnd("[/*a b*/c]", 0)).toEqual(10);
    expect(balancedLiteralEnd("[/*a b c]", 0)).toEqual(undefined);
  });

  it("lets a backslash escape an otherwise fatal space", () => {
    expect(balancedLiteralEnd("[a\\ b]", 0)).toEqual(6);
  });

  it("only treats whitespace from whitespaceFrom onward as fatal", () => {
    // The splitter passes its own cursor, so a space it has already scanned
    // past stays legal while a later one still abandons the literal. The space
    // here sits at index 2.
    expect(balancedLiteralEnd("[a b]", 0, false, 3)).toEqual(5);
    expect(balancedLiteralEnd("[a b]", 0, false, 2)).toEqual(undefined);
  });
});
