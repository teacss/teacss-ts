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

  test("an at sign starts an at-rule only where a statement starts, as teacss-rs reads it", () => {
    const names = (css: string, includeNested = false) => scanTopLevelAtRules(css, includeNested).map((rule) => rule.name);
    expect(names('@presets "standard";\n@teacss;\n.a { color: @primary; margin: @custom; background: @{image}; }\n.@{name}-x { color: red }', true)).toEqual(["presets", "teacss"]);
    expect(names(".a@b { color: red }\n.c { @apply p:4; }", true)).toEqual(["apply"]);
    expect(names('@presets "standard"; /* note */ @teacss;')).toEqual(["presets", "teacss"]);
    expect(names('\uFEFF@presets "standard";\n@teacss;')).toEqual(["presets", "teacss"]);
    expect(names(".a { @apply p:4 }\n@teacss;", true)).toEqual(["apply", "teacss"]);
  });

  test("an at-rule whose prelude starts with a colon is a Less variable, not a directive", () => {
    const css = '@presets "standard";\n@primary: #00f;\n@a : @b;\n@detached: { color: red; };\n@teacss;\n.a { color: @primary; }';
    expect(scanTopLevelAtRules(css, true).map((rule) => rule.name)).toEqual(["presets", "teacss"]);
    expect(diagnoseEntry(css)).toEqual([]);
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
