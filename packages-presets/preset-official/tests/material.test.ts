import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const materials = ["surface", "sunken", "tooltip", "menu", "dialog", "fullscreen"];

test("all six materials keep a one-pixel border and use role surfaces", async () => {
  for (const material of materials) {
    const name = `material-${material}`;
    const { css, matched } = await generator.generate(name, { preflights: false });
    expect(matched).toEqual(new Set([name]));
    expect(css).toContain("border-width:1px");
    expect(css).toContain(`background-color:var(--color-neutral-${material === "sunken" ? 150 : 100})`);
    expect(css).not.toContain(":hover");
    expect(css).not.toMatch(/(?:^|;)color:/u);
  }
});

test("surface chooses its border from the root style, floating materials from appearance", async () => {
  const surface = (await generator.generate("material-surface", { preflights: false })).css;
  expect(surface).toContain("border-color:var(--color-neutral-500)");
  expect(surface).toContain('data-css-surface="layered"');
  expect(surface).toContain("border-color:transparent");
  for (const [name, shadow, radius] of [
    ["tooltip", "0 1px 3px 0", "2x"],
    ["menu", "0 8px 40px", "4x"],
    ["dialog", "0 12px 60px", "4x"],
    ["fullscreen", "0 16px 64px", "6x"],
  ]) {
    const css = (await generator.generate(`material-${name}`, { preflights: false })).css;
    expect(css).toContain(`--T-shadow:`);
    expect(css).toContain(shadow!);
    expect(css).toContain(`border-radius:var(--radius-${radius})`);
    expect(css).toContain("border-color:var(--color-neutral-500)");
  }
});

test("removed surface names have no aliases", async () => {
  expect((await generator.generate("surface-card surface-panel surface-popup surface-overlay", { preflights: false })).matched).toEqual(new Set());
});
