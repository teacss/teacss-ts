import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const surfaces = ["panel", "sunken", "tooltip", "menu", "dialog", "fullscreen"];

test("all six surfaces keep a one-pixel border and use role surfaces", async () => {
  for (const surface of surfaces) {
    const name = `surface-${surface}`;
    const { css, matched } = await generator.generate(name, { preflights: false });
    expect(matched).toEqual(new Set([name]));
    expect(css).toContain("border-width:1px");
    expect(css).toContain(`background-color:var(--color-neutral-${surface === "sunken" ? 150 : 100})`);
    expect(css).not.toContain(":hover");
    expect(css).not.toMatch(/(?:^|;)color:/u);
  }
});

test("the panel always keeps its neutral border, floating surfaces their shadow", async () => {
  const panel = (await generator.generate("surface-panel", { preflights: false })).css;
  expect(panel).toContain("border-color:var(--color-neutral-500)");
  expect(panel).not.toContain("data-css-surface");
  expect(panel).not.toContain("border-color:transparent");
  for (const [name, shadow] of [
    ["tooltip", "0 1px 3px 0"],
    ["menu", "0 8px 40px"],
    ["dialog", "0 12px 60px"],
    ["fullscreen", "0 16px 64px"],
  ]) {
    const css = (await generator.generate(`surface-${name}`, { preflights: false })).css;
    expect(css).toContain(`--T-shadow:`);
    expect(css).toContain(shadow!);
    expect(css).toContain("border-radius:0");
    expect(css).toContain("border-color:var(--color-neutral-500)");
  }
});

test("removed surface names have no aliases", async () => {
  expect((await generator.generate("material-surface material-sunken material-tooltip material-menu material-dialog material-fullscreen surface-card surface-popup surface-overlay", { preflights: false })).matched).toEqual(new Set());
});
