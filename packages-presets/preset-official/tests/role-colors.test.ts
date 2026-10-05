import { expect, test } from "bun:test";
import { resolveEntryConfig } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

test("Official adds structure without installing theme defaults", () => {
  const preset = presetOfficial();
  expect(preset.theme).toBeUndefined();
  expect(preset.preflights).toBeUndefined();
  expect(preset.shortcuts?.length).toBeGreaterThan(0);
  expect(preset.rules?.length).toBeGreaterThan(0);
});

for (const preflight of [true, "on-demand"] as const) {
  test(`Official composes directly with Standard role steps (${preflight})`, async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight }) as never, presetOfficial()] });
    const { css, matched } = await generator.generate("card bg-color:neutral-100 text-color:neutral-950 border-color:neutral-500 bg-color:primary-300@hover outline-color:focused-900@focus-visible");
    expect(matched.has("card")).toBe(true);
    expect(css).toContain("background-color:var(--color-neutral-100)");
    expect(css).toContain("color:var(--color-neutral-950)");
    expect(css).toContain("border-color:var(--color-neutral-500)");
    expect(css).toContain(":hover{background-color:var(--color-primary-300)");
    expect(css).toContain(":focus-visible{outline-color:var(--color-focused-900)");
    expect(css).toContain("--color-focused-900:var(--color-neutral-900)");
    expect(css).not.toMatch(/--color-(?:primary|neutral|focused|success|warning|failure|general)(?:-(?:background|foreground|border|solid)[a-z-]*)?:/);
    expect(css).not.toMatch(/--color-(?:background|foreground|border|backdrop):/);
  });
}

test("on-demand role dependencies include configured alternatives without semantic aliases", async () => {
  const { config } = await resolveEntryConfig('@presets "standard"; @focused "blue";', import.meta.dir);
  const generator = await createGenerator({
    ...config,
    presets: [presetStandard({ preflight: "on-demand", modeSelectors: { dark: ".night" } }), ...config.presets!, presetOfficial()],
  });
  const { css } = await generator.generate("outline-color:focused-900@focus-visible");
  for (const name of ["gray", "neutral", "blue", "focused"]) expect(css).toContain(`--color-${name}-900:`);
  expect(css).toContain(".night");
  expect(css).not.toContain("--color-focused:");
  expect(css).not.toContain("--color-focused-150:");
  expect(css).not.toContain("--color-primary-900:");
});
