import { describe, expect, test } from "bun:test";
import { diagnoseEntry } from "./entry-lists";
import { blankLineComments, cssDialectOf, scanQuotedDirectives, scanTopLevelAtRules, stylusInterpolationEnd, stylusTokenEnd } from "./scanCustom";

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

  test("a // line where a statement starts is a comment in every dialect", () => {
    const names = (css: string) => scanTopLevelAtRules(css).map((rule) => rule.name);
    expect(names('// TeaCSS entry\n@presets "standard";\n// buttons\n@shortcut btn "p:4";\n@teacss;')).toEqual(["presets", "shortcut", "teacss"]);
    expect(names(":root{--sep://;}\n@teacss;")).toEqual(["teacss"]);
  });

  test("Sass, Less and Stylus // comments hide their text", () => {
    const names = (css: string) => scanTopLevelAtRules(css, false, "braced").map((rule) => rule.name);
    expect(names(".a, // don't\n.b { color: red }\n@teacss;")).toEqual(["teacss"]);
    expect(names('@include x; // @source "./nope";\n@teacss;')).toEqual(["include", "teacss"]);
    expect(names(".a { background: url(//cdn.test/a.png); }\n@teacss;")).toEqual(["teacss"]);
  });

  test("indented Sass and Stylus also start a statement at a line break", () => {
    const css = '$gap = 4px\n@source "./src";\n.a\n  color red';
    expect(scanTopLevelAtRules(css, false, "indented").map((rule) => rule.name)).toEqual(["source"]);
    expect(scanTopLevelAtRules(css, false, "braced").map((rule) => rule.name)).toEqual([]);
  });

  test("an indented directive without a semicolon ends at its line break", () => {
    const css = '$gap = 4px\n@source "./src"\n.a\n  color: red;\n@shortcut btn (p:4\n  m:2)\n';
    const rules = scanTopLevelAtRules(css, false, "indented");
    expect(rules.map(({ name, prelude, terminator }) => [name, prelude, terminator])).toEqual([
      ["source", '"./src"', ";"],
      ["shortcut", "btn (p:4\n  m:2)", ";"],
    ]);
    expect(css.slice(rules[0]!.start, rules[0]!.end)).toBe('@source "./src"');
  });

  test("a custom property's value keeps its // text in every dialect", () => {
    expect(scanTopLevelAtRules(":root { --cdn: //cdn.example.com/x; }\n@teacss;", false, "braced").map((rule) => rule.name)).toEqual(["teacss"]);
    expect(scanTopLevelAtRules(":root { --x: [a; //b] ; }\n@teacss;").map((rule) => rule.name)).toEqual(["teacss"]);
    expect(scanTopLevelAtRules(":root {\n  --cdn: //cdn.example.com/x\n}\n@teacss;", false, "indented").map((rule) => rule.name)).toEqual(["teacss"]);
  });

  test("Less reads a // in a custom property's value as a comment, as lessc does", () => {
    const css = ':root { --cdn: //cdn; @custom brand "teal";\n}\n@teacss;';
    expect(scanTopLevelAtRules(blankLineComments(css, "less"), true, "less").map((rule) => rule.name)).toEqual(["teacss"]);
    expect(scanTopLevelAtRules(blankLineComments(css, "braced"), true, "braced").map((rule) => rule.name)).toEqual(["custom", "teacss"]);
  });

  test("a selector or argument that holds --name: is no custom property", () => {
    expect(scanTopLevelAtRules('.btn {\n  &--primary:hover { color: red; } // don\'t touch\n}\n@source "./src";\n@teacss;', false, "braced").map((rule) => rule.name)).toEqual(["source", "teacss"]);
    expect(scanTopLevelAtRules("$map: (--x: 1); // it's a map\n@teacss;", false, "braced").map((rule) => rule.name)).toEqual(["teacss"]);
  });

  test("a // comment ends at any line break", () => {
    for (const lineBreak of ["\n", "\r", "\r\n", "\f"]) {
      expect(scanTopLevelAtRules(`// note${lineBreak}@teacss;`).map((rule) => rule.name)).toEqual(["teacss"]);
      expect(scanTopLevelAtRules(`.a, // note${lineBreak}.b {}${lineBreak}@teacss;`, false, "braced").map((rule) => rule.name)).toEqual(["teacss"]);
    }
  });

  test("a file name or a lang query names the dialect", () => {
    expect(["a.css", "a.scss", "a.less", "a.sass", "a.styl", "a.stylus", "App.vue?vue&type=style&index=0&lang.scss", "App.vue?vue&type=style&index=0&lang.styl", undefined].map(cssDialectOf)).toEqual(["css", "braced", "less", "indented", "indented", "indented", "braced", "indented", "css"]);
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

test("reads a custom property whose name has non-ASCII characters, as teacss-rs does", () => {
  const css = '.a { --\u00e9 : a // b;\n}\n@safelist "m:2";';
  expect(blankLineComments(css, "braced")).toBe(css);
  expect(blankLineComments(".a { --a\u00e9b\u3000: a // b;\n}", "braced")).toBe(".a { --a\u00e9b\u3000: a // b;\n}");
  expect(blankLineComments(".a { color: a // b;\n}", "braced")).toBe(`.a { color: a ${" ".repeat(5)}\n}`);
});

test("blanks the line comments in --at-apply, whose value TeaCSS reads, as teacss-rs does", () => {
  expect(blankLineComments(".a { --at-apply: m:2 // c;\n}", "braced")).toBe(`.a { --at-apply: m:2 ${" ".repeat(5)}\n}`);
  expect(blankLineComments(".a { --at-applyé: m:2 // c;\n}", "braced")).toBe(".a { --at-applyé: m:2 // c;\n}");
  expect(blankLineComments(".a { --AT-APPLY: m:2 // c;\n}", "braced")).toBe(".a { --AT-APPLY: m:2 // c;\n}");
});

test("ends a string at a line break and keeps a custom property after an interpolation, as teacss-rs does", () => {
  expect(blankLineComments('.b{a:"x\n//"}', "braced")).toBe(`.b{a:"x\n${" ".repeat(4)}`);
  expect(blankLineComments('.a { --x: "a\n// b"; }', "braced")).toBe('.a { --x: "a\n// b"; }');
  expect(blankLineComments(".a { --at-apply: m:2 // c\n; }", "braced", () => false)).toBe(".a { --at-apply: m:2 // c\n; }");
});

test("a brace that closes a Sass interpolation does not start a declaration, as teacss-rs does", () => {
  const blank = (css: string, comment: string) => css.replace(comment, " ".repeat(comment.length));
  const btn = ".btn { $b: &; #{$b}--primary:hover { // hover\n @apply m:2; } }";
  expect(blankLineComments(btn, "braced")).toBe(blank(btn, "// hover"));
  const bem = ".a-#{$k}--b { color: red; // c\n}";
  expect(blankLineComments(bem, "braced")).toBe(blank(bem, "// c"));
  const kept = "a { #{$p}: 1; --x: a//b; }\n--y: c//d;";
  expect(blankLineComments(kept, "braced")).toBe(kept);
  const escaped = ".a\\#{ --x: a//b; } // c";
  expect(blankLineComments(escaped, "braced")).toBe(blank(escaped, "// c"));
  const value = "a { --x: #{$v}//b; } // c";
  expect(blankLineComments(value, "braced")).toBe(`a { --x: #{$v}//b; } ${" ".repeat(4)}`);
  const indented = "a\n  #{$b}--c:hover // d\n    --x: e//f";
  expect(blankLineComments(indented, "indented")).toBe(blank(indented, "// d"));
});

test("an interpolation in a name is part of the name, as teacss-rs reads it", () => {
  for (const value of ["a { --#{$n}: a//b; }", "a { --x-#{$n}-y: a//b; }"]) expect(blankLineComments(value, "braced")).toBe(value);
  expect(blankLineComments("a { --#{$n} { color: red; // c\n} }", "braced")).toBe("a { --#{$n} { color: red;     \n} }");
  expect(blankLineComments(".b-{$k}--on:hover { // d\n @apply m:2; }", "indented")).toBe(".b-{$k}--on:hover {     \n @apply m:2; }");
  expect(blankLineComments(".a { {$p}-top: 1px; --{$n}: a//b; } // c", "indented")).toBe(".a { {$p}-top: 1px; --{$n}: a//b; }     ");
  expect(blankLineComments(".a{--x: a//b}", "indented")).toBe(".a{--x: a//b}");
  expect(blankLineComments(".b-{$k}--on:hover { // d\n}", "braced")).toBe(".b-{$k}--on:hover { // d\n}");
});

test("Stylus reads an attached one-token brace pair as an interpolation, as teacss-rs does", () => {
  for (const [text, end] of [
    ["{$k}", 3],
    ["{}", undefined],
    ["{a b}", undefined],
    ["{a:b}", undefined],
    ["{a;}", undefined],
    ["{a{b}}", undefined],
    ["{a", undefined],
    ["x{a}", undefined],
    ["{f()}", undefined],
    ["{&}", undefined],
    ["{@a}", undefined],
    ['{"}"}', undefined],
    ["{a/b}", undefined],
  ] as const)
    expect(stylusTokenEnd(text, 0, text.length), text).toBe(end);
  for (const [text, open, end] of [
    ["{a}", 0, undefined],
    ["{a} {", 0, 2],
    ["{a}:b", 0, 2],
    ["b {a}", 2, undefined],
    ["b {a} \n", 2, undefined],
    ["b {a};", 2, undefined],
    ["b {a}}", 2, undefined],
    ["b-{a}", 2, 4],
    ["b-{a}\n", 2, 4],
    ["b {a}-c", 2, 4],
  ] as const)
    expect(stylusInterpolationEnd(text, open, text.length), text).toBe(end);
});
