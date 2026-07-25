import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";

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
  test("default mode palette is emitted into :root", async () => {
    const css = await preflightCss();
    expect(css).toContain(":where(:root)");
    expect(css).toContain("--color-slate-950:oklch(24.1% 0.01 249.517)"); // light default
  });

  test("class trigger (default): .dark overrides palette variables", async () => {
    const css = await preflightCss();
    expect(css).toContain(":where(.dark)");
    const darkBlock = css.match(/:where\(\.dark\)\{([^}]*)\}/)?.[1] ?? "";
    expect(darkBlock).toContain("--color-slate-100:oklch(0.179 0.004 285.992)");
    expect(darkBlock).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
  });

  test("custom dark selector retargets the mode override", async () => {
    const css = await preflightCss(undefined, { modeSelectors: { dark: "[data-theme=dark]" } });
    expect(css).toContain(":where([data-theme=dark])");
    expect(css).toContain("--color-slate-950:oklch(0.949 0.003 264.572)");
    expect(css).not.toContain(":where(.dark)");
  });

  test("a non-dark/light mode uses .<mode> (only dark/light selectors are configurable)", async () => {
    const css = await preflightCss({ modes: { spring: { colors: { slate: { "500": "#0f0" } } } } });
    expect(css).toContain(":where(.spring){--color-slate-500:#0f0");
  });

  test("automatic non-dark/light mode class names escape CSS identifier characters", async () => {
    const css = await preflightCss({
      modes: {
        "high:contrast": { colors: { slate: { "500": "#f00" } } },
        "space mode": { colors: { slate: { "500": "#0f0" } } },
        "back\\slash": { colors: { slate: { "500": "#00f" } } },
      },
    });
    expect(css).toContain(":where(.high\\:contrast){--color-slate-500:#f00");
    expect(css).toContain(":where(.space\\ mode){--color-slate-500:#0f0");
    expect(css).toContain(":where(.back\\\\slash){--color-slate-500:#00f");
  });

  test("mode semanticColors are emitted as --color-<role> overrides", async () => {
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
    const darkBlock = css.match(/:where\(\.dark\)\{([^}]*)\}/)?.[1] ?? "";
    expect(darkBlock).toContain("--color-background:var(--color-gray-950)");
    expect(darkBlock).toContain("--color-border:var(--color-gray-700)");
  });

  test("default mode is not duplicated as a mode override", async () => {
    const css = await preflightCss();
    // there is no `.light` override block — light is the base :root
    expect(css).not.toContain(":where(.light)");
  });

  test("user can disable modes via $reset", async () => {
    const css = await preflightCss({ modes: { $reset: true } });
    expect(css).not.toContain(":where(.dark)");
    expect(css).not.toContain("@media (prefers-color-scheme");
  });
});
