import { describe, expect, it } from "bun:test";
import { findClosingParenthesis, findFirstTopLevelDelimiter, findLastTopLevelDelimiter, hasTopLevelDelimiter, splitTopLevelCommas, splitTopLevelDelimiter, splitTopLevelWhitespace, topLevelWhitespaceSpans } from "./css-syntax";

describe("CSS syntax scanning", () => {
  it("splits delimiters only at the top level", () => {
    expect(splitTopLevelDelimiter("one/foo(bar/baz)/'four/five'/six\\/", "/")).toEqual(["one", "foo(bar/baz)", "'four/five'", "six\\/"]);
    expect(splitTopLevelCommas('rgb(1, 2, 3), "a,b", [x,y], {z,w}, one\\,two')).toEqual(["rgb(1, 2, 3)", '"a,b"', "[x,y]", "{z,w}", "one\\,two"]);
    expect(splitTopLevelCommas("red/*,*/blue, green")).toEqual(["red/*,*/blue", "green"]);
  });

  it("can preserve every selector byte while separating top-level commas", () => {
    const branches = [' :is(.one, #two)[title="a,b"]/*tail*/ ', " .escaped\\ ", " .hex\\20 "];
    expect(splitTopLevelCommas(branches.join(","), { trim: false })).toEqual(branches);
    expect(splitTopLevelCommas("  .one, .two  ")).toEqual([".one", ".two"]);
    expect(splitTopLevelCommas("  .one, .two  ", { trim: true })).toEqual([".one", ".two"]);
  });

  it("splits top-level whitespace and slash separators", () => {
    expect(splitTopLevelWhitespace('  calc(1px + 2px)  "two words" / var(--alpha, 50%)  ')).toEqual(["calc(1px + 2px)", '"two words"', "/", "var(--alpha, 50%)"]);
    expect(topLevelWhitespaceSpans("  inset 0 1px rgb(0 0 0 / 20%) ")).toEqual([
      { start: 2, end: 7, value: "inset" },
      { start: 8, end: 9, value: "0" },
      { start: 10, end: 13, value: "1px" },
      { start: 14, end: 30, value: "rgb(0 0 0 / 20%)" },
    ]);
  });

  it("finds only top-level delimiters", () => {
    expect(findFirstTopLevelDelimiter("color-mix(in srgb, red/20%, blue)/50", "/")).toEqual(33);
    expect(findLastTopLevelDelimiter("red/20/50", "/")).toEqual(6);
    expect(hasTopLevelDelimiter("var(--value, a/b)", "/")).toEqual(false);
    expect(hasTopLevelDelimiter("var(--value)/2", "/")).toEqual(true);
  });

  it("finds a matching closing parenthesis through nested and quoted content", () => {
    expect(findClosingParenthesis('fn(nested(")"), escaped\\)) tail', 2)).toEqual(25);
    expect(findClosingParenthesis("fn(/*)*/x)", 2)).toEqual(9);
    expect(findClosingParenthesis("fn(unclosed", 2)).toEqual(undefined);
    expect(findClosingParenthesis("not-a-function", 0)).toEqual(undefined);
  });
});
