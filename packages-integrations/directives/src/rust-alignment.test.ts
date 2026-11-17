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
