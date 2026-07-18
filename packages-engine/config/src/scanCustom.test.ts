import { describe, expect, test } from "bun:test";
import { scanQuotedDirectives } from "./scanCustom";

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
