import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const variants = ["primary", "outline", "neutral", "minimal", "general", "success", "warning", "failure"];

test("button variants own role colors and instant color-only press feedback", async () => {
  for (const variant of variants) {
    const name = `btn--${variant}`;
    const { css, matched } = await generator.generate(`btn ${name}`, { preflights: false });
    expect(matched).toEqual(new Set(["btn", name]));
    expect(css).toContain("@media (hover: hover)");
    expect(css).toContain(":hover");
    expect(css).toContain(":active");
    expect(css).toContain("transition-duration:100ms");
    expect(css).toContain("transition:none");
    expect(css).not.toContain("scale:");
    expect(css).toContain("outline-color:var(--color-focused-900)");
  }
});

test("loading keeps the label visible beside a delayed spinner that holds its place", async () => {
  const { css, matched } = await generator.generate("btn btn-spinner", { preflights: false });
  expect(matched).toEqual(new Set(["btn", "btn-spinner"]));
  expect(css).not.toContain(":not(.btn-spinner)");
  expect(css).toContain("[aria-busy=true]:is(:disabled,[aria-disabled=true])");
  expect(css).not.toContain("opacity:0");
  expect(css).not.toContain("position:absolute");
  expect(css).toContain(".btn[aria-busy=true]>.btn-spinner{");
  expect(css).toContain("transition-property:visibility");
  expect(css).toContain("transition-delay:500ms");
  expect(css).toContain("visibility:hidden");
  expect(css).toContain("visibility:visible");
  expect(css).not.toContain("display:none");
});

test("large buttons use a 48px floor, 18px text, and 24px inline padding", async () => {
  const { css, matched } = await generator.generate("btn btn--large", { preflights: false });
  expect(matched.has("btn--large")).toBe(true);
  expect(css).toContain("--teacss-official-control-size:3rem");
  expect(css).toContain("--teacss-official-control-p-inline:1.5rem");
  expect(css).toContain("--teacss-official-control-font-size:var(--font-size-4x)");
});

test("button hover transitions never delay the focus outline", async () => {
  const { css } = await generator.generate("btn ring-shadow@focus-visible", { preflights: false });
  expect(css).not.toMatch(/transition-property:[^;]*outline-color/);
  expect(css).toContain("outline-color:Highlight");
  expect(css).toContain("outline-color:var(--color-focused-900)");
});
