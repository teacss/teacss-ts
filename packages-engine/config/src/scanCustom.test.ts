import { describe, expect, test } from "bun:test";
import { diagnoseEntry } from "./entry-lists";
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

test("a closing brace ends an at-rule with no semicolon", () => {
  const css = '.a { @apply p:4 }\n.b { color: red }\n@presets "standard";\n@teacss;';
  expect(diagnoseEntry(css)).toEqual([]);
  const nested = scanTopLevelAtRules(css, true);
  expect(nested.map((rule) => [rule.name, rule.depth, rule.terminator])).toEqual([
    ["apply", 1, "}"],
    ["presets", 0, ";"],
    ["teacss", 0, ";"],
  ]);
  expect(css.slice(nested[0]!.start, nested[0]!.end)).toBe("@apply p:4 ");
  expect(scanTopLevelAtRules('@media (a } b);@source "x";').map((rule) => rule.name)).toEqual(["media", "source"]);
});
