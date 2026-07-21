import { describe, expect, test } from "bun:test";
import { scanQuotedDirectives, scanTopLevelAtRules } from "./scanCustom";

describe("scanQuotedDirectives", () => {
  test("reads exact top-level quoted statements and preserves escapes", () => {
    const css = String.raw`
@preset "quoted\"preset";
@preset 'single';
@preset "ignored" layer;
/* @preset "commented"; */
@media (width > 40rem) { @preset "nested"; }
`;

    expect(scanQuotedDirectives(css, "@preset")).toEqual([String.raw`quoted\"preset`, "single"]);
    expect(scanQuotedDirectives(css, "preset")).toEqual([String.raw`quoted\"preset`, "single"]);
  });
});

describe("scanTopLevelAtRules", () => {
  test("recognizes an EOF rule followed only by a comment", () => {
    const terminated = "@teacss /* trailing comment */";
    const unterminated = "@teacss /* unterminated comment";

    expect(scanTopLevelAtRules(terminated)).toEqual([{ name: "teacss", prelude: "", start: 0, end: terminated.length, terminator: "eof" }]);
    expect(scanTopLevelAtRules(unterminated)).toEqual([{ name: "teacss", prelude: "", start: 0, end: unterminated.length, terminator: "eof" }]);
  });
});
