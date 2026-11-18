import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import MagicString from "magic-string";
import { transformDirectives } from "./transform";

// Inputs where teacss-rs is the reference and this package used to differ.
const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>] });

async function transform(code: string, filename: string) {
  const s = new MagicString(code);
  await transformDirectives(s, generator, {}, filename);
  return s.toString();
}

it("keeps !default and !global in a preprocessor value and drops only !important", async () => {
  await expect(transform("--at-apply: p:4 !default;", "a.scss")).rejects.toThrow('@apply: "p:4 !default" is outside a style rule');
  await expect(transform("--at-apply: p:4 !global !default;", "a.scss")).rejects.toThrow('@apply: "p:4 !global !default" is outside a style rule');
  await expect(transform("--at-apply: p:4 !important;", "a.scss")).rejects.toThrow('@apply: "p:4" is outside a style rule');
  await expect(transform("--at-apply: p:4 ! IMPORTANT;", "a.scss")).rejects.toThrow('@apply: "p:4" is outside a style rule');
  await expect(transform("--at-apply: p:4 !important !important;", "a.scss")).rejects.toThrow('@apply: "p:4 !important" is outside a style rule');
});

it("reads a control character in a theme() call as part of the next argument", async () => {
  expect(await transform('.a { margin: theme("nope",\u000b1px); }', "a.css")).toBe(".a { margin: \u000b1px; }");
  expect(await transform('.a { margin: theme("nope",\u00011px); }', "a.css")).toBe(".a { margin: \u00011px; }");
  expect(await transform('.a { margin: theme("spacing",\u000b1px); }', "a.css")).toBe(".a { margin: 0.25rem; }");
  await expect(transform('.a { margin: theme("spacing"\u007f,1px); }', "a.css")).rejects.toThrow("theme() expect a comma between expression string and default value");
});

it("splits a quoted @apply on U+2028 and U+2029", async () => {
  for (const separator of ["\u2028", "\u2029"]) {
    expect(await transform(`.a { @apply "m:2${separator}p:4"; }`, "a.css")).toBe(".a { padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2); }");
  }
});

it("reads the whole non-ASCII name before deciding a custom property is the apply variable", async () => {
  expect(await transform('.a { --at-apply\u00e9: theme("spacing") // theme("spacing");\n}', "a.scss")).toBe(".a { --at-apply\u00e9: 0.25rem // 0.25rem;\n}");
});

it("reads the top level of plain CSS as a list of rules when it has directives", async () => {
  const apply = ".a { --at-apply: m:2; }";
  await expect(transform(`--at-apply: m:2;\n${apply}`, "a.css")).rejects.toThrow("qualified rule requires a block in a.css");
  await expect(transform(`color: red;\n${apply}`, "a.css")).rejects.toThrow("qualified rule requires a block in a.css");
  await expect(transform(`;\n${apply}`, "a.css")).rejects.toThrow("qualified rule requires a block in a.css");
  await expect(transform(`@;\n${apply}`, "a.css")).rejects.toThrow("at-rule name is empty in a.css");
  await expect(transform(`${apply}\n}`, "a.css")).rejects.toThrow("unexpected closing brace in a.css");
  await expect(transform(`}\n${apply}`, "a.scss")).rejects.toThrow("unexpected closing brace in a.scss");
  await expect(transform(`a }\n${apply}`, "a.css")).rejects.toThrow("unexpected closing brace in a.css");
  await expect(transform(`@import "x" }\n;\n${apply}`, "a.css")).rejects.toThrow("unexpected closing brace in a.css");
  await expect(transform(`$x: 1 }\n${apply}`, "a.scss")).rejects.toThrow("unexpected closing brace in a.scss");
  expect(await transform(`$a: 1;;\nfoo;\n${apply}`, "a.scss")).toBe("$a: 1;;\nfoo;\n.a { margin:calc(var(--spacing) * 2); }");
  expect(await transform("color: red;", "a.css")).toBe("color: red;");
  expect(await transform(`@media (x) { color: red; }\n${apply}`, "a.css")).toBe("@media (x) { color: red; }\n.a { margin:calc(var(--spacing) * 2); }");
});

it("blanks the line comments in --at-apply even when it is not an apply variable", async () => {
  const s = new MagicString(".a { --at-apply: m:2 // c\n; }");
  await transformDirectives(s, generator, { applyVariable: ["--my-apply"] }, "a.scss");
  expect(s.toString()).toBe(".a { --at-apply: m:2 // c\n; }");
  const t = new MagicString('.a { --at-apply: theme("spacing") // theme("spacing");\n}');
  await transformDirectives(t, generator, { applyVariable: false }, "a.scss");
  expect(t.toString()).toBe('.a { --at-apply: 0.25rem // theme("spacing");\n}');
});

it("stops at the first syntax error in text order, as teacss-rs parses it", async () => {
  const apply = ".a { --at-apply: m:2; }";
  await expect(transform(`${apply}\n@x "abc`, "a.css")).rejects.toThrow("CSS statement has no semicolon or block in a.css");
  await expect(transform(`@x "abc\n${apply}`, "a.css")).rejects.toThrow("CSS statement has no semicolon or block in a.css");
  await expect(transform(`.b { content: "x\n; }\n${apply}`, "a.css")).rejects.toThrow("CSS block is not closed in a.css");
  expect(await transform(`${apply}\n@x "abc`, "a.scss")).toBe('.a { margin:calc(var(--spacing) * 2); }\n@x "abc');
  await expect(transform(`${apply}\n/* x`, "a.css")).rejects.toThrow("unclosed CSS comment in a.css");
  await expect(transform(`/* x\n${apply}`, "a.css")).rejects.toThrow("unclosed CSS comment in a.css");
  await expect(transform(".a { --at-apply: m:2; /* x }", "a.scss")).rejects.toThrow("unclosed CSS comment in a.scss");
  await expect(transform(".a /* y { --at-apply: m:2; }", "a.css")).rejects.toThrow("unclosed CSS comment in a.css");
  await expect(transform(".a { --at-apply: m:2; background: url(x }", "a.css")).rejects.toThrow("CSS block is not closed in a.css");
  await expect(transform(`}\n.a { --at-apply: m:2; background: url(x }`, "a.css")).rejects.toThrow("unexpected closing brace in a.css");
  await expect(transform(`${".a{".repeat(513)}--at-apply: m:2;${"}".repeat(513)}`, "a.css")).rejects.toThrow("CSS blocks nest deeper than 512 levels in a.css");
  await expect(transform(`}${".a{".repeat(513)}--at-apply: m:2;${"}".repeat(513)}`, "a.css")).rejects.toThrow("unexpected closing brace in a.css");
});

it("checks the rulesets of a preprocessor statement that is not a declaration, as teacss-rs does", async () => {
  const apply = ".z { --at-apply: m:2; }";
  await expect(transform(`${apply}\nfoo({`, "a.scss")).rejects.toThrow("CSS block is not closed in a.scss");
  await expect(transform(`${apply}\n#{a`, "a.scss")).rejects.toThrow("CSS block is not closed in a.scss");
  await expect(transform(`${apply}\nfoo({);`, "a.scss")).rejects.toThrow("CSS block is not closed in a.scss");
  expect(await transform(`${apply}\nfoo(`, "a.scss")).toBe(".z { margin:calc(var(--spacing) * 2); }\nfoo(");
  expect(await transform(`${apply}\n.m({a:b});`, "a.less")).toBe(".z { margin:calc(var(--spacing) * 2); }\n.m({a:b});");
});

it("bounds the walk where it reads blocks the teacss-rs check does not see", async () => {
  await expect(transform(`@x "\n${".a{".repeat(600)}--at-apply: m:2;${"}".repeat(600)}`, "a.scss")).rejects.toThrow("CSS blocks nest deeper than 512 levels in a.scss");
  await expect(transform(`.b{${".url({".repeat(600)}--at-apply: m:2;${"})".repeat(600)};}`, "a.less")).rejects.toThrow("CSS blocks nest deeper than 512 levels in a.less");
});

it("reads a declaration list in every block of plain CSS, as teacss-rs does", async () => {
  await expect(transform(".a { foo; @apply m:2; }", "a.css")).rejects.toThrow("declaration requires a property name and colon in a.css");
  await expect(transform(".a { :x; @apply m:2; }", "a.css")).rejects.toThrow("declaration property name and value must be non-empty in a.css");
  await expect(transform(".a { color: !important; @apply m:2; }", "a.css")).rejects.toThrow("declaration value before !important must be non-empty in a.css");
  await expect(transform("@media (x) { .a { foo; } } .b { @apply m:2; }", "a.css")).rejects.toThrow("declaration requires a property name and colon in a.css");
  await expect(transform(".a { @apply nope; } .b { foo; }", "a.css")).rejects.toThrow('no rule matched "nope"');
  expect(await transform(".a { --x: !important; @; @apply m:2; }", "a.css")).toBe(".a { --x: !important; @; margin:calc(var(--spacing) * 2); }");
  expect(await transform(".a { foo; color: !important; @apply m:2; }", "a.scss")).toBe(".a { foo; color: !important; margin:calc(var(--spacing) * 2); }");
});

it("ends a string at a line break when blanking line comments, as teacss-rs does", async () => {
  await expect(transform('.b{a:"x\n//"}\n.z{@apply m:2;}', "a.scss")).rejects.toThrow("CSS block is not closed in a.scss");
  expect(await transform('.a { content: "x\n// y"; @apply m:2; }', "a.less")).toBe('.a { content: "x\n// y"; @apply m:2; }');
  expect(await transform('.a { --x: "a\n// b"; @apply m:2; }', "a.scss")).toBe('.a { --x: "a\n// b"; margin:calc(var(--spacing) * 2); }');
  expect(await transform('.a { @apply "m:2\n p:4"; }', "a.scss")).toBe(".a { padding:calc(var(--spacing) * 4);margin:calc(var(--spacing) * 2); }");
});

it("reads the top level and at-rule blocks as rule lists first, as teacss-rs does", async () => {
  await expect(transform("--x: {a}\n.c { @apply m:2; }", "a.css")).rejects.toThrow("declaration requires a property name and colon in a.css");
  await expect(transform("@media x { --x: {a} .c { @apply m:2; } }", "a.css")).rejects.toThrow("declaration requires a property name and colon in a.css");
  expect(await transform("@media x { --x: {a}; color: red; .c { @apply m:2; } }", "a.css")).toBe("@media x { --x: {a}; color: red; .c { margin:calc(var(--spacing) * 2); } }");
  expect(await transform(".a { --x: {a}; @apply m:2; }", "a.css")).toBe(".a { --x: {a}; margin:calc(var(--spacing) * 2); }");
});

it("reads an uppercase preprocessor extension as that preprocessor, as teacss-rs does", async () => {
  expect(await transform(".a { .m(); @apply m:2; }", "a.LESS")).toBe(".a { .m(); margin:calc(var(--spacing) * 2); }");
});

it("reads Stylus {name} interpolation and an interpolated custom property name as names, as teacss-rs does", async () => {
  const m = "margin:calc(var(--spacing) * 2);";
  for (const [input, expected] of [
    [".b-{$k}--on:hover { // d\n @apply m:2; }", `.b-{$k}--on:hover { // d\n ${m} }`],
    [".a { .b-{$k}--on:hover { @apply m:2; } }", `.a { .b-{$k}--on:hover { ${m} } }`],
    [".icon-{name}::before { @apply p:4@hover; }", ".icon-{name}:hover::before{padding:calc(var(--spacing) * 4);}"],
    [".a { {$p}-top: 1px; --{$n}: a//b; // c\n @apply m:2; }", `.a { {$p}-top: 1px; --{$n}: a//b; // c\n ${m} }`],
    [".a{color:red}\n.b { @apply m:2; }", `.a{color:red}\n.b { ${m} }`],
    [".p {\n  .a{foo()}\n  @apply m:2;\n}", `.p {\n  .a{foo()}\n  ${m}\n}`],
    [".a {\n  b {c}\n  @apply m:2\n}", `.a {\n  b {c}\n  ${m}\n}`],
    [".clearfix{clearfix()}\n.btn { color: red; @apply p:4@hover; }", ".clearfix{clearfix()}\n.btn { color: red;  }.btn:hover{padding:calc(var(--spacing) * 4);}"],
    [".a{foo()}\nm() { @apply p:4@hover }", ".a{foo()}\nm() {  &:hover{padding:calc(var(--spacing) * 4);}}"],
    ['.a-{"}"} { @apply m:2 }', `.a-{"}"} { ${m} }`],
    [".a-{k}\n.b { @apply m:2; }", `.a-{k}\n.b { ${m} }`],
  ] as const)
    expect(await transform(input, "a.styl"), input).toBe(expected);
  for (const [input, expected] of [
    [".a { --#{map-get($m, #{$k})}: a//b; @apply m:2; }", `.a { --#{map-get($m, #{$k})}: a//b; ${m} }`],
    ['.a { --#{map-get($m, "}")}: a//b; @apply m:2; }', `.a { --#{map-get($m, "}")}: a//b; ${m} }`],
    [".a { --x-#{$n}-y: a//b; // c\n @apply m:2; }", `.a { --x-#{$n}-y: a//b; // c\n ${m} }`],
  ] as const)
    expect(await transform(input, "a.scss"), input).toBe(expected);
});

it("a parenthesis after a prefix is not a group in @apply or --at-apply, as in teacss-rs", async () => {
  for (const css of [".btn{ @apply m-(x:2 y:3); }", ".btn{ --at-apply: m-(x:2 y:3); }"]) {
    await expect(transform(css, "test.css")).rejects.toThrow('no rule matched "m-(x:2", "y:3)" in test.css');
  }
});
