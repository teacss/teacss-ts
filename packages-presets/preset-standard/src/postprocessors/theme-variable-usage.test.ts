import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { themeBodies } from "../../tests/theme-css";
import { presetStandard } from "../index";
import { resetPreflightCSS } from "../preflights/reset";
import { extractCssVariableReferences, rewriteCssVariableReferences } from "./theme-variable-usage";

const defaultSansDeclaration = "--font-family-sans:'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';";
const defaultMonoDeclaration = "--font-family-mono:'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;";

function themePreflightCSS(css: string | undefined): string {
  return css?.startsWith(resetPreflightCSS) ? css.slice(resetPreflightCSS.length) : (css ?? "");
}

describe("on-demand theme variable usage", () => {
  it("remaps only real references and preserves unknown fallbacks and escaped names", () => {
    const css = '"var(--color-primary)" /* var(--color-primary) */ url(var(--color-primary)) var(--color-\\70 rimary, var(--external))';
    expect(rewriteCssVariableReferences(css, (name) => (name === "--color-primary" ? "--mapped-primary" : undefined))).toEqual('"var(--color-primary)" /* var(--color-primary) */ url(var(--color-primary)) var(--mapped-primary, var(--external))');
  });

  it("extracts internal, Unicode, escaped, and nested custom-property references", () => {
    expect(extractCssVariableReferences("var(--T-phase,var(--色,var(--brand\\.tone,v\\61 r(--\\31 foo))))")).toEqual(["--T-phase", "--色", "--brand.tone", "--1foo"]);
  });

  it("ignores var-like text inside strings, comments, and other function names", () => {
    expect(extractCssVariableReferences('"var(--string)" /* var(--comment) */ myvar(--function) var(--actual)')).toEqual(["--actual"]);
  });

  it("ignores URL payloads across deep function nesting", () => {
    const nested = `${"fn(".repeat(128)}url(${"word ".repeat(128)}var(--ignored))${")".repeat(128)} var(--actual)`;

    expect(extractCssVariableReferences(nested)).toEqual(["--actual"]);
  });

  it("records theme variables referenced inside generated keyframes", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: {
        modes: { $reset: true },
        animation: { keyframes: { probe: "{from{color:var(--color-probe)}to{color:red}}" } },
        preflightBase: { "--color-probe": "blue" },
      },
    });
    const result = await generator.generate("animation:probe", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--color-probe:blue;`]);
  });

  it("keeps referenced internal preflightBase variables", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand", variablePrefix: "my-" })],
      theme: { modes: { $reset: true }, preflightBase: { "--T-brand": "red" } },
    });
    const result = await generator.generate("text-color:[var(--T-brand)]", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--my-brand:red;`]);
    expect(result.getLayer("utilities")).toEqual(".text-color\\:\\[var\\(--T-brand\\)\\]{color:var(--my-brand);}");
  });

  it("preserves escaped internal variable names when rewriting the namespace", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand", variablePrefix: "my-" })],
      theme: { modes: { $reset: true }, preflightBase: { "--T-brand\\.tone": "red" } },
    });
    const result = await generator.generate("text-color:[var(--T-brand\\.tone)]", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--my-brand\\.tone:red;`]);
    expect(result.getLayer("utilities")).toEqual(".text-color\\:\\[var\\(--T-brand\\\\\\.tone\\)\\]{color:var(--my-brand\\.tone);}");
  });

  it("keeps referenced Unicode and escaped preflightBase variables", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: {
        modes: { $reset: true },
        preflightBase: { "--色": "red", "--brand\\.tone": "blue", "--\\31 foo": "green" },
      },
    });
    const result = await generator.generate(["text-color:$色", "bg-color:$brand.tone", "border-color:[var(--\\31 foo)]"], { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--色:red;--brand\\.tone:blue;--\\31 foo:green;`]);
  });

  it("matches equivalent escaped references to canonical preflight keys", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { modes: { $reset: true }, preflightBase: { "--color-probe": "red" } },
    });
    const result = await generator.generate(["text-color:[var(--\\63 olor-probe)]"], { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}--color-probe:red;`]);
  });

  it("does not emit variables mentioned only as generated-content text", async () => {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: "on-demand" })],
      theme: { modes: { $reset: true }, preflightBase: { "--literal": "red" } },
    });
    const result = await generator.generate("content:[quoted:var(--literal)]", { preflights: true, minify: true, safelist: false });

    expect(themeBodies(themePreflightCSS(result.getLayer("preflights")))).toEqual([`${defaultSansDeclaration}${defaultMonoDeclaration}`]);
    expect(result.getLayer("utilities")).toEqual('.content\\:\\[quoted\\:var\\(--literal\\)\\]{content:"var(--literal)";}');
  });
});
