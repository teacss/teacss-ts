import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import { themeBodies, themeRegion, themeRegions } from "./theme-css";

/** Generate just the preflights layer for a token. */
async function preflightCss(themeOverride?: object, options?: object) {
  const gen = await createGenerator({
    presets: [presetStandard(options)],
    ...(themeOverride ? { theme: themeOverride } : {}),
  });
  const res = await gen.generate("bg:slate-950", { preflights: true, minify: true });
  return res.getLayer("preflights") ?? res.css;
}

describe("color mode preflights", () => {
  test("default mode palette is emitted at each light region root", async () => {
    const css = await preflightCss();
    const light = themeRegion(css, 'html[data-css-mode="light"]');
    expect(light.points).toEqual([":where(:scope)"]);
    expect(light.body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });

  test("data-css-mode dark selects the dark palette mapping", async () => {
    const css = await preflightCss();
    const dark = themeRegion(css, 'html[data-css-mode="dark"]');
    expect(dark.limit).toBe(":scope :where(:is([data-css-mode],[data-css-primary],[data-css-neutral],[data-css-focused],[data-css-success],[data-css-warning],[data-css-failure],[data-css-general]))");
    expect(dark.body).toContain("--color-slate-100:oklch(0.179 0.004 285.992)");
    expect(dark.body).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
    expect(dark.body).not.toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });

  test("a custom dark alias supplements canonical data-css-mode markers", async () => {
    const css = await preflightCss(undefined, { modeSelectors: { dark: ".night" } });
    const dark = themeRegion(css, 'html:is([data-css-mode="dark"],:not([data-css-mode]):is(.night))');
    expect(dark.limit).toBe(":scope :where(:is([data-css-mode],[data-css-primary],[data-css-neutral],[data-css-focused],[data-css-success],[data-css-warning],[data-css-failure],[data-css-general],.night))");
    expect(dark.body).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
    expect(css).not.toContain(".dark");
  });

  test("a non-dark/light mode uses its literal data-css-mode value", async () => {
    const css = await preflightCss({ modes: { spring: { colors: { slate: { "500": "#0f0" } } } } });
    expect(themeRegion(css, 'html[data-css-mode="spring"]').body).toContain("--color-slate-500:#0f0;");
  });

  test("mode attribute values preserve punctuation, spaces, and escaped backslashes", async () => {
    const css = await preflightCss({
      modes: {
        "high:contrast": { colors: { slate: { "500": "#f00" } } },
        "space mode": { colors: { slate: { "500": "#0f0" } } },
        "back\\slash": { colors: { slate: { "500": "#00f" } } },
      },
    });
    expect(themeRegion(css, 'html[data-css-mode="high:contrast"]').body).toContain("--color-slate-500:#f00;");
    expect(themeRegion(css, 'html[data-css-mode="space mode"]').body).toContain("--color-slate-500:#0f0;");
    expect(themeRegion(css, String.raw`html[data-css-mode="back\\slash"]`).body).toContain("--color-slate-500:#00f;");
  });

  test("mode semanticColors are included in the complete mode mapping", async () => {
    const css = await preflightCss({
      semanticColors: {
        background: "var(--color-gray-100)",
        border: "var(--color-gray-500)",
      },
      modes: {
        dark: {
          semanticColors: {
            background: "var(--color-gray-950)",
            border: "var(--color-gray-700)",
          },
        },
      },
    });
    const dark = themeRegion(css, 'html[data-css-mode="dark"]').body;
    expect(dark).toContain("--color-background:var(--color-gray-950)");
    expect(dark).toContain("--color-border:var(--color-gray-700)");
  });

  test("default and neutral modes share one complete base mapping", async () => {
    const css = await preflightCss();
    const light = themeRegion(css, 'html[data-css-mode="light"]');
    expect(themeRegions(css)).toHaveLength(2);
    expect(light.roots).toContain('html:is([data-css-mode]:not([data-css-mode="dark"],[data-css-mode="light"]),:not([data-css-mode]))');
    expect(light.body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });

  test("user can disable mode palettes via $reset", async () => {
    const css = await preflightCss({ modes: { $reset: true } });
    expect(themeBodies(css)).toHaveLength(1);
    expect(themeRegion(css, 'html[data-css-mode="dark"]').body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
    expect(css).not.toContain("@media (prefers-color-scheme");
  });
});
