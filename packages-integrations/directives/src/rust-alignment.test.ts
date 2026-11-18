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
