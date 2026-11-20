import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const css = async (tokens: string[]) => (await generator.generate(tokens, { preflights: false, minify: true })).css;

it("table-sort is a button that fills its header and reads the direction from it (teacss-rs#867)", async () => {
  const sheet = await css(["table-sort", "table-sort--ascending@in-aria-[sort=ascending]"]);
  expect(sheet).toMatch(/\.table-sort\{[^}]*appearance:none;/u);
  expect(sheet).toMatch(/\.table-sort\{[^}]*width:100%;/u);
  expect(sheet).toContain(":where(.table-sort:focus-visible){");
  expect(sheet).toMatch(/\[aria-sort="ascending"\] \.table-sort--ascending[^{]*::after\{rotate:225deg;\}/u);
});

it("table-row--selected draws a bar on the first cell and keeps a sticky cell sticky (teacss-rs#867)", async () => {
  const sheet = await css(["table-row--selected"]);
  expect(sheet).toContain(":where(.table-row--selected>:first-child){position:relative;}");
  expect(sheet).toMatch(/\.table-row--selected > :first-child::before\{[^}]*border-inline-start-color:var\(--color-primary-900\);/u);
  expect(sheet).toMatch(/@media \(forced-colors: active\)\{[^@]*table-row--selected > :first-child::before\{border-inline-start-color:Highlight;/u);
});

it("an ARIA checkbox or radio carries its own forced-color fills (teacss-rs#867)", async () => {
  for (const [name, mark] of [
    ["checkbox", "::after"],
    ["radio", "::before"],
  ] as const) {
    const sheet = await css([name]);
    expect(sheet).toMatch(new RegExp(`\\.${name}:not\\(input\\)\\{[^}]*background-color:Canvas;`, "u"));
    expect(sheet).toMatch(new RegExp(`\\.${name}:not\\(input\\)${mark}\\{background-color:CanvasText;`, "u"));
  }
});

it("otp shows a plain input until a script marks it data-ready (teacss-rs#867)", async () => {
  const sheet = await css(["otp", "otp-input", "otp-slots"]);
  expect(sheet).toContain(".otp:not([data-ready])>.otp-slots{display:none;}");
  expect(sheet).toMatch(/\.otp\[data-ready\]>\.otp-input\{opacity:0%;/u);
  expect(sheet).toMatch(/\.otp-input\{[^}]*font-size:max\(16px,1em\);/u);
});
