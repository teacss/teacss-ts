import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import { themeBodies, themeRegion, themeRegions } from "./theme-css";

/** Generate just the full-table preflights layer for a token. */
async function preflightCss(themeOverride?: object, options?: object) {
  const gen = await createGenerator({
    presets: [presetStandard({ preflight: true, ...options })],
    ...(themeOverride ? { theme: themeOverride } : {}),
  });
  const res = await gen.generate("bg:slate-950", { preflights: true, minify: true });
  return res.getLayer("preflights") ?? res.css;
}

describe("color mode preflights", () => {
  test("default mode palette is emitted once on html", async () => {
    const css = await preflightCss();
    const light = themeRegion(css, "html");
    expect(light.roots).toEqual(["html"]);
    expect(light.body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });

  test("data-css-appearance dark selects the dark palette mapping", async () => {
    const css = await preflightCss();
    const dark = themeRegion(css, 'html[data-css-appearance="dark"]');
    expect(dark.body).toContain("--color-slate-100:oklch(0.179 0.004 285.992)");
    expect(dark.body).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
    expect(dark.body).not.toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
    expect(css).not.toContain("data-css-scheme");
  });

  test("a custom dark alias supplements canonical data-css-appearance markers", async () => {
    const css = await preflightCss(undefined, { modeSelectors: { dark: ".night" } });
    const dark = themeRegion(css, 'html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night))');
    expect(dark.body).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
    expect(css).not.toContain(".dark");
    expect(css).not.toContain("data-css-scheme");
  });

  test("a non-dark/light mode uses its literal data-css-appearance value", async () => {
    const css = await preflightCss({ modes: { spring: { colors: { slate: { "500": "#0f0" } } } } });
    expect(themeRegion(css, 'html[data-css-appearance="spring"]').body).toContain("--color-slate-500:#0f0;");
  });

  test("mode attribute values preserve punctuation, spaces, and escaped backslashes", async () => {
    const css = await preflightCss({
      modes: {
        "high:contrast": { colors: { slate: { "500": "#f00" } } },
        "space mode": { colors: { slate: { "500": "#0f0" } } },
        "back\\slash": { colors: { slate: { "500": "#00f" } } },
      },
    });
    expect(themeRegion(css, 'html[data-css-appearance="high:contrast"]').body).toContain("--color-slate-500:#f00;");
    expect(themeRegion(css, 'html[data-css-appearance="space mode"]').body).toContain("--color-slate-500:#0f0;");
    expect(themeRegion(css, String.raw`html[data-css-appearance="back\\slash"]`).body).toContain("--color-slate-500:#00f;");
  });

  test("mode semanticColors are included in the mode differences", async () => {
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
    const dark = themeRegion(css, 'html[data-css-appearance="dark"]').body;
    expect(dark).toContain("--color-background:var(--color-gray-950)");
    expect(dark).toContain("--color-border:var(--color-gray-700)");
  });

  test("base state needs no extra light or invalid-state mappings", async () => {
    const css = await preflightCss();
    const light = themeRegion(css, "html");
    expect(themeRegions(css)).toHaveLength(2);
    expect(light.body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
  });

  test("user can disable mode palettes via $reset", async () => {
    const css = await preflightCss({ modes: { $reset: true } });
    expect(themeBodies(css)).toHaveLength(1);
    expect(themeRegion(css, "html").body).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)");
    expect(css).not.toContain("@media (prefers-color-scheme");
  });
});

describe("color-scheme preflight (teacss-rs #638)", () => {
  async function preflightLayer(options: object) {
    const gen = await createGenerator({ presets: [presetStandard(options)] });
    return (await gen.generate("", { preflights: true, minify: true })).getLayer("preflights") ?? "";
  }

  test("an explicit light or dark html mode sets color-scheme", async () => {
    expect(await preflightLayer({ preflight: "on-demand" })).toEndWith(':where(html[data-css-appearance="light"]){color-scheme:light;}:where(html[data-css-appearance="dark"]){color-scheme:dark;}');
  });

  test("mode selector aliases set it too", async () => {
    expect(await preflightLayer({ preflight: true, modeSelectors: { dark: ".night", light: ".day" } })).toEndWith(
      ':where(html:is([data-css-appearance="light"],:not([data-css-appearance]):is(.day):not(.night))){color-scheme:light;}:where(html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night):not(.day))){color-scheme:dark;}',
    );
  });

  test("a disabled preflight emits none", async () => {
    expect(await preflightLayer({ preflight: false })).not.toContain("color-scheme");
  });
});
