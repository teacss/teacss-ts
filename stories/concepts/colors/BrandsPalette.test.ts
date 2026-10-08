import { describe, expect, it } from "bun:test";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import { createElement } from "react";
import { brandColors } from "../../../packages-presets/preset-standard/src/constants";
import { colors } from "../../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../../packages-presets/preset-standard/src/themes/modes";
import { COLOR_STEPS } from "../../../packages-presets/preset-standard/src/themes/roles";
import { BRANDS, BrandsPalette } from "./BrandsPalette";
import { ColorsPalette } from "./ColorsPalette";

describe("BrandsPalette", () => {
  it("lists exactly the registered brand palettes, which the standard palette page omits", () => {
    expect(BRANDS.map((brand) => brand.name)).toEqual([...brandColors]);
    const palette = renderDemo(ColorsPalette);
    for (const brand of brandColors) expect(palette).not.toContain(`data-token="bg-color:${brand}-`);
  });

  it("shows a brand matrix without the standard step bands", () => {
    const html = renderDemo(BrandsPalette);
    expect(html).toContain('aria-label="brand matrix"');
    expect(html).not.toContain(">Backgrounds<");
    expect((html.match(/data-token="/g) ?? []).length).toEqual(BRANDS.length * COLOR_STEPS.length);
  });

  it.each([false, true])("renders each brand ramp and its step roles for the appearance (dark=%s)", (dark) => {
    const html = renderStoryNode(createElement(BrandsPalette, { dark }));
    const swatches = [...html.matchAll(/<button\b([^>]+)>/g)];
    for (const brand of BRANDS) {
      const ramp = (dark ? modes.dark.colors : colors)[brand.name as keyof typeof colors] as Record<string, string>;
      const roles = dark ? brand.dark : brand.light;
      expect(html).toContain(`data-brand-roles="${brand.name}"`);
      for (const step of COLOR_STEPS) {
        const attributes = swatches.find(([, value]) => value.includes(`data-token="bg-color:${brand.name}-${step}"`))?.[1];
        expect(attributes).toContain(`background:${ramp[step]}`);
        expect(html).toContain(`>${roles[step]}</td>`);
      }
    }
  });
});
