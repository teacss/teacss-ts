import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import { resetPreflightCSS } from "../src/preflights/reset";
import { themeBodies, themeRegion, themeRegions } from "./theme-css";

const defaultSansDeclaration = "--font-family-sans:'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';";
const defaultMonoDeclaration = "--font-family-mono:'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;";

function themePreflightCSS(css: string | undefined): string {
  return css?.startsWith(resetPreflightCSS) ? css.slice(resetPreflightCSS.length) : (css ?? "");
}

async function generateOnDemandPreflight(tokens: string, theme?: object): Promise<string> {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight: "on-demand" })],
    ...(theme ? { theme } : {}),
  });
  const result = await generator.generate(tokens, { preflights: true, minify: true });
  return themePreflightCSS(result.getLayer("preflights"));
}

describe("on-demand theme preflight", () => {
  it("keeps variables referenced by the foundational reset without utility tokens", async () => {
    const css = await generateOnDemandPreflight("", {
      fontFamily: { sans: "AuditSans", classic: "AuditClassic", mono: "AuditMono" },
    });

    expect(themeBodies(css)).toEqual(["--font-family-sans:AuditSans;--font-family-mono:AuditMono;"]);
  });

  it("pulls emphasis color variables only through the explicit text-emphasis-color utility", async () => {
    // `text-emphasis:<style>` emits the native shorthand value only; it no
    // longer injects a semantic color, so no color variable is referenced.
    const styleOnly = await generateOnDemandPreflight("text-emphasis:filled");
    const styleRoot = themeRegions(styleOnly)[0]!.body;

    expect(styleRoot.includes("--color-emphasis:")).toEqual(false);
    expect(styleRoot.includes("--color-gray-500:")).toEqual(false);

    const explicit = await generateOnDemandPreflight("text-emphasis:filled text-emphasis-color:gray-500");
    const root = themeRegion(explicit, 'html[data-css-mode="light"]').body;

    expect(root.includes("--color-gray-500:oklch(88.4% 0 0)")).toEqual(true);
    expect(root.includes("--color-emphasis:")).toEqual(false);
    expect(root.includes("--color-gray-600:")).toEqual(false);
  });

  it("emits only the theme variables referenced by filter and shadow utilities", async () => {
    const css = await generateOnDemandPreflight("blur:2x drop-shadow:2x shadow-color:red-800");
    const root = themeRegion(css, 'html[data-css-mode="light"]').body;

    expect(root.includes("--blur-2x:0.5rem")).toEqual(true);
    expect(root.includes("--drop-shadow-2x:drop-shadow(0 1px 2px rgb(0 0 0 / 0.15))")).toEqual(true);
    expect(root.includes("--color-red-800:oklch(62.5% 0.193 22.983)")).toEqual(true);
    expect(root.includes("--blur-1x:")).toEqual(false);
    expect(root.includes("--drop-shadow-1x:")).toEqual(false);
    expect(root.includes("--color-red-700:")).toEqual(false);
  });

  it("omits unreferenced mode variables", async () => {
    const css = await generateOnDemandPreflight("", {
      modes: {
        $reset: true,
        dark: { colors: { audit: { "500": "#111", "600": "#222" } } },
      },
    });

    expect(themeBodies(css)).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}`]);
  });

  it("includes transitive dependencies from base and mode variable values", async () => {
    const css = await generateOnDemandPreflight("text-color:$color-audit-background", {
      colors: { audit: { "100": "#eee", "900": "#111" } },
      semanticColors: { "audit-background": "var(--color-audit-100)" },
      modes: {
        $reset: true,
        dark: {
          colors: { audit: { "900": "#000" } },
          semanticColors: { "audit-background": "var(--color-audit-900)" },
        },
      },
    });
    const root = themeRegion(css, 'html[data-css-mode="light"]').body;
    const dark = themeRegion(css, 'html[data-css-mode="dark"]').body;

    expect(root.includes("--color-audit-100:#eee")).toEqual(true);
    expect(root.includes("--color-audit-900:#111")).toEqual(true);
    expect(root.includes("--color-audit-background:var(--color-audit-100)")).toEqual(true);
    expect(dark.includes("--color-audit-900:#000")).toEqual(true);
    expect(dark.includes("--color-audit-background:var(--color-audit-900)")).toEqual(true);
  });

  it("isolates references across repeated, cached, empty, and concurrent generations", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { modes: { $reset: true }, preflightBase: { "--audit-a": "red", "--audit-b": "blue" } },
    });

    const first = await generator.generate("text-color:$audit-a", { preflights: true, minify: true, safelist: false });
    const second = await generator.generate("text-color:$audit-b", { preflights: true, minify: true, safelist: false });
    const cached = await generator.generate("text-color:$audit-a", { preflights: true, minify: true, safelist: false });
    const empty = await generator.generate("", { preflights: true, minify: true, safelist: false });
    const [parallelA, parallelB] = await Promise.all([generator.generate("text-color:$audit-a", { preflights: true, minify: true, safelist: false }), generator.generate("text-color:$audit-b", { preflights: true, minify: true, safelist: false })]);

    expect(themeBodies(themePreflightCSS(first.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--audit-a:red;`]);
    expect(themeBodies(themePreflightCSS(second.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--audit-b:blue;`]);
    expect(themeBodies(themePreflightCSS(cached.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--audit-a:red;`]);
    expect(themeBodies(themePreflightCSS(empty.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}`]);
    expect(themeBodies(themePreflightCSS(parallelA.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--audit-a:red;`]);
    expect(themeBodies(themePreflightCSS(parallelB.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--audit-b:blue;`]);
  });

  it("maps the configured output prefix back to canonical theme variables", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand", variablePrefix: "my-" })],
      theme: { modes: { $reset: true }, preflightBase: { "--T-brand": "red" } },
    });
    const result = await generator.generate("text-color:[var(--my-brand)]", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--my-brand:red;`]);
  });
});
