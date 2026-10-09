import { describe, expect, it } from "bun:test";
import { themeBodies, themeRegion, themeRegions } from "../../tests/theme-css";
import { preflights } from "./index";
import { preflightTheme } from "./theme";

async function getPreflightCSS(options: Parameters<typeof preflightTheme>[0], theme?: object): Promise<string> {
  const css = await preflightTheme(options).getCSS({
    theme: (theme ?? {}) as never,
    generator: {
      activatedRules: new Set(),
      config: { theme: theme ?? {} },
    } as never,
  });
  return css ?? "";
}

describe("preflightTheme", () => {
  it("emits one base and only non-default mode differences with missing-key initialization", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        spacing: { DEFAULT: "4px" },
        colors: { blue: { "900": "blue" } },
        semanticColors: { ink: "var(--color-blue-900)" },
        preflightBase: { "--color-blue-900": "cyan" },
        modes: { dark: { colors: { blue: { "900": "navy" } }, semanticColors: { only: "white" } } },
      },
    );
    expect(css).toBe(':where(html){--spacing:4px;--color-blue-900:cyan;--color-ink:var(--color-blue-900);--color-only:initial;}:where(html[data-css-appearance="dark"]){--color-blue-900:navy;--color-only:white;}');
  });

  it("ignores a mode patch whose name is defaultMode", async () => {
    const css = await getPreflightCSS({ preflight: true }, { defaultMode: "dark", colors: { blue: { "900": "blue" } }, modes: { dark: { colors: { blue: { "900": "navy" } } } } });
    expect(css).toBe(":where(html){--color-blue-900:blue;}");
  });

  it("does not collide mode names with semantic role name segments", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "black", "color-primary": "white" },
        modes: { night: {}, "night-color": {} },
      },
    );
    expect(themeBodies(css)).toEqual(["--color-primary:black;--color-color-primary:white;"]);
    expect(themeRegion(css, "html").body).toEqual("--color-primary:black;--color-color-primary:white;");
    expect(themeRegions(css)).toHaveLength(1);
    expect(css).not.toContain("--T-theme-");
  });

  it("applies mode patches after equivalent escaped base declarations", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        colors: { blue: { "900": "blue" } },
        preflightBase: { "--\\63 olor-blue-900": "cyan" },
        modes: { dark: { colors: { blue: { "900": "navy" } } } },
      },
    );
    expect(themeBodies(css)).toEqual(["--\\63 olor-blue-900:cyan;", "--\\63 olor-blue-900:navy;"]);
  });

  it("emits nothing when preflightBase is empty", async () => {
    const css = await getPreflightCSS({ preflight: true }, { preflightBase: {} });
    expect(css).toBe("");
  });

  it("generates default variables from theme groups", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        breakpoint: { sm: "640px" },
        container: { content: "72rem" },
        radius: { md: "6px" },
        spacing: { sm: "4px" },
      },
    );
    expect(themeBodies(css)).toEqual(["--breakpoint-sm:640px;--container-content:72rem;--radius-md:6px;--spacing-sm:4px;"]);
  });

  it("emits shadow scales as raw joined vars without resolving element-local color overrides at theme declaration points", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        shadow: { "1x": ["0 1px 2px rgb(0 0 0 / 0.1)", "0 2px 4px rgb(0 0 0 / 0.1)"] },
        insetShadow: { "1x": ["inset 0 1px 2px rgb(0 0 0 / 0.1)"] },
        textShadow: { "1x": ["0 1px 0 rgb(0 0 0 / 0.15)"] },
      },
    );
    expect(themeBodies(css)).toEqual(["--shadow-1x:0 1px 2px rgb(0 0 0 / 0.1),0 2px 4px rgb(0 0 0 / 0.1);--inset-shadow-1x:inset 0 1px 2px rgb(0 0 0 / 0.1);--text-shadow-1x:0 1px 0 rgb(0 0 0 / 0.15);"]);
  });

  it("emits the blur scale as --blur-<key> vars", async () => {
    // `blur:2x` references var(--blur-2x); the preflight must define it.
    const css = await getPreflightCSS({ preflight: true }, { blur: { "1x": "0.25rem", "2x": "0.5rem" } });
    expect(themeBodies(css)).toEqual(["--blur-1x:0.25rem;--blur-2x:0.5rem;"]);
  });

  it("emits a mode's preflightBase only under that mode and clears it in the base", async () => {
    const css = await getPreflightCSS({ preflight: true }, { spacing: { DEFAULT: "4px" }, colors: {}, modes: { dark: { preflightBase: { "--shadow-ambient": "rgb(255 255 255 / 0.12)" } } } });
    expect(css).toContain("--shadow-ambient:initial;");
    expect(css).toContain(':where(html[data-css-appearance="dark"]){--shadow-ambient:rgb(255 255 255 / 0.12);}');
  });

  it("emits the dropShadow scale as --drop-shadow[-<key>] with each layer wrapped + space-joined", async () => {
    // drop-shadow composes into the filter chain, so layers are wrapped in
    // drop-shadow() and space-joined (not comma-joined like box-shadow).
    const css = await getPreflightCSS({ preflight: true }, { dropShadow: { DEFAULT: ["0 1px 2px rgb(0 0 0 / 0.1)", "0 1px 1px rgb(0 0 0 / 0.06)"], "2x": ["0 1px 2px rgb(0 0 0 / 0.15)"] } });
    expect(themeBodies(css)).toEqual(["--drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));--drop-shadow-2x:drop-shadow(0 1px 2px rgb(0 0 0 / 0.15));"]);
  });

  it("wraps a single-string dropShadow entry, which is all `@custom` can produce", async () => {
    // `@custom { --drop-shadow-brand: … }` is a documented namespace and can only
    // yield a string; it used to throw `layers.map is not a function`.
    const css = await getPreflightCSS({ preflight: true }, { dropShadow: { brand: "0 1px 2px rgb(0 0 0 / 0.2)" } as never });
    expect(themeBodies(css)).toEqual(["--drop-shadow-brand:drop-shadow(0 1px 2px rgb(0 0 0 / 0.2));"]);
  });

  it("emits the timing scale as --timing-<key> vars", async () => {
    // `timing:accelerate` references var(--timing-accelerate); the preflight must define it.
    const css = await getPreflightCSS({ preflight: true }, { timing: { accelerate: "cubic-bezier(0.4, 0, 1, 1)", tooltip: "cubic-bezier(0.16, 1, 0.3, 1)" } });
    expect(themeBodies(css)).toEqual(["--timing-accelerate:cubic-bezier(0.4, 0, 1, 1);--timing-tooltip:cubic-bezier(0.16, 1, 0.3, 1);"]);
  });

  it("compiles a DEFAULT theme key to the bare --<group> variable", async () => {
    // `p:4` emits calc(var(--spacing) * 4); the base must exist un-suffixed, not
    // as --spacing-DEFAULT, so numeric spacing tokens resolve.
    const css = await getPreflightCSS({ preflight: true }, { spacing: { DEFAULT: "0.25rem", "1x": "0.25rem" } });
    expect(themeBodies(css)).toEqual(["--spacing:0.25rem;--spacing-1x:0.25rem;"]);
  });

  it("treats preflightBase as extra additions and overrides", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        spacing: { sm: "4px" },
        preflightBase: {
          "--spacing-sm": "8px",
          "--color-brand": "red",
        },
      },
    );
    expect(themeBodies(css)).toEqual(["--spacing-sm:8px;--color-brand:red;"]);
  });

  it("emits colors and semanticColors into color variables", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        colors: { brand: { "500": "#0f766e" } },
        semanticColors: {
          background: "var(--color-brand-100, #fff)",
          border: "var(--color-brand-500)",
        },
      },
    );
    expect(themeBodies(css)).toEqual(["--color-brand-500:#0f766e;--color-background:var(--color-brand-100, #fff);--color-border:var(--color-brand-500);"]);
  });

  it("emits nothing when preflight option is not set", async () => {
    expect(preflights({})).toBeUndefined();
  });

  it("emits a zero-specificity base declaration", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "red", "--T-spacing": "1rem" },
      },
    );
    expect(themeBodies(css)).toEqual(["--T-color:red;--T-spacing:1rem;"]);
  });

  it("uses custom preflightRoot when provided", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "blue" },
        preflightRoot: ":root",
      },
    );
    expect(themeBodies(css)).toEqual(["--T-color:blue;"]);
    expect(themeRegions(css)[0]!.roots).toEqual(["html", "html :is(:root)"]);
  });

  it("uses multiple preflightRoot selectors when provided as array", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "blue" },
        preflightRoot: [":root", ".app"],
      },
    );
    expect(themeBodies(css)).toEqual(["--T-color:blue;"]);
    expect(themeRegions(css)[0]!.roots).toEqual(["html", "html :is(:root)", "html :is(.app)"]);
  });

  it("root-gates every explicit declaration point while initializing mode-only keys once", async () => {
    const css = await getPreflightCSS(
      { preflight: true, modeSelectors: { dark: ".night", light: ".day" } },
      {
        preflightRoot: ['.copy, [data-copy="a,b"]', ":is(.a,.b)"],
        spacing: { DEFAULT: "4px" },
        semanticColors: { ink: "black" },
        modes: { dark: { semanticColors: { ink: "white", extra: "red" } }, spring: { semanticColors: { extra: "green" } } },
      },
    );
    const blocks = themeRegions(css);
    expect(blocks).toHaveLength(3);
    expect(blocks[0]!.roots).toEqual(["html", "html :is(.copy)", 'html :is([data-copy="a,b"])', "html :is(:is(.a,.b))"]);
    expect(blocks[0]!.body).toBe("--spacing:4px;--color-ink:black;--color-extra:initial;");
    const darkRoot = 'html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night):not(.day))';
    expect(blocks[1]!.roots).toEqual([darkRoot, `${darkRoot} :is(.copy)`, `${darkRoot} :is([data-copy="a,b"])`, `${darkRoot} :is(:is(.a,.b))`]);
    expect(blocks[1]!.body).toBe("--color-ink:white;--color-extra:red;");
    expect(blocks[2]!.body).toBe("--color-extra:green;");
    expect(css.match(/:initial/g)).toHaveLength(1);
    expect(css).not.toContain("@scope");
  });

  it("replaces --T- prefix with custom variablePrefix", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "my-" },
      {
        preflightBase: { "--T-color": "green" },
      },
    );
    expect(themeBodies(css)).toEqual(["--my-color:green;"]);
  });

  it("removes --T- prefix when variablePrefix is empty", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "" },
      {
        preflightBase: {
          "--T-radius-factor": "1",
          "--radius-1x": "calc(1rem * var(--T-radius-factor, 1))",
        },
      },
    );
    expect(themeBodies(css)).toEqual(["--radius-factor:1;--radius-1x:calc(1rem * var(--radius-factor, 1));"]);
  });

  it("does not replace prefix when variablePrefix is the default T-", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "T-" },
      {
        preflightBase: { "--T-color": "green" },
      },
    );
    expect(themeBodies(css)).toEqual(["--T-color:green;"]);
  });
});
