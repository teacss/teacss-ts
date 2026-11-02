import { describe, expect, test } from "bun:test";
import { scanQuotedDirectives, scanTopLevelAtRules } from "./scanCustom";

describe("scanQuotedDirectives", () => {
  test("reads exact top-level quoted statements and preserves escapes", () => {
    const css = String.raw`
@presets "quoted\"preset";
@presets 'single';
@presets "ignored" layer;
/* @presets "commented"; */
@media (width > 40rem) { @presets "nested"; }
`;

    expect(scanQuotedDirectives(css, "@presets")).toEqual([String.raw`quoted\"preset`, "single"]);
    expect(scanQuotedDirectives(css, "presets")).toEqual([String.raw`quoted\"preset`, "single"]);
  });
});

describe("scanTopLevelAtRules", () => {
  test("recognizes an EOF rule followed only by a comment", () => {
    const terminated = "@teacss /* trailing comment */";
    const unterminated = "@teacss /* unterminated comment";

    expect(scanTopLevelAtRules(terminated)).toEqual([{ name: "teacss", prelude: "", start: 0, end: terminated.length, terminator: "eof" }]);
    expect(scanTopLevelAtRules(unterminated)).toEqual([{ name: "teacss", prelude: "", start: 0, end: unterminated.length, terminator: "eof" }]);
  });

  test("escaped braces, quotes and at signs are not structure", () => {
    const css = '.x\\{ { color: red }\n.y\\\' { color: red }\n.p\\@md { color: red }\n@source "./a";\n@media (a\\)) { .z\\} {} }\n@teacss;';
    const rules = scanTopLevelAtRules(css);
    expect(rules.map((rule) => rule.name)).toEqual(["source", "media", "teacss"]);
    expect(rules[0]!.prelude).toBe('"./a"');
    expect(rules[1]!.terminator).toBe("block");
    expect(rules[2]!.terminator).toBe(";");
  });
});

test("reads an unquoted url() as one token", () => {
  for (const css of [`.a{background:url(/img/*.png)}\n@shortcut x "p:4";`, `.a{background:url(a{.png)}\n@shortcut x "p:4";`, `.a{background:url('a.png')}\n@shortcut x "p:4";`]) {
    expect(scanTopLevelAtRules(css).map((rule) => rule.name)).toEqual(["shortcut"]);
  }
  expect(scanTopLevelAtRules(`@media (min-width:1px){.a{background:url(/*})}}\n@shortcut x "p:4";`).map((rule) => rule.name)).toEqual(["media", "shortcut"]);
  expect(scanTopLevelAtRules(`.url(/*);\n@shortcut x "p:4"; */`)).toEqual([]);
});
