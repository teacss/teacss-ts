import { describe, expect, it } from "bun:test";
import { preflights } from "./index";
import { preflightTheme } from "./theme";

async function getPreflightCSS(options: Parameters<typeof preflightTheme>[0], theme?: object): Promise<string> {
  const css = await preflightTheme(options).getCSS({
    theme: (theme ?? {}) as never,
    generator: {
      activatedRules: new Set(),
    } as never,
  });
  return css ?? "";
}

describe("preflightTheme", () => {
  it("does not collide mode names with semantic role name segments", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "black", "color-primary": "white" },
        modes: { night: {}, "night-color": {} },
        themes: { sample: { semanticColors: { primary: "red", "color-primary": "blue" } } },
      },
    );
    expect(css.includes("--T-theme-5-night-color-color-primary:blue;")).toEqual(true);
    expect(css.includes("--T-theme-11-night-color-color-primary:red;")).toEqual(true);
    expect(css.includes("--color-color-primary:var(--T-theme-active-5-night-color-color-primary);")).toEqual(true);
    expect(css.includes("--color-primary:var(--T-theme-active-11-night-color-color-primary);")).toEqual(true);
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
    expect(css).toBe(":where(:root){--breakpoint-sm:640px;--container-content:72rem;--radius-md:6px;--spacing-sm:4px;}");
  });

  it("emits shadow scales as raw joined vars without resolving element-local color overrides at :root", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        shadow: { "1x": ["0 1px 2px rgb(0 0 0 / 0.1)", "0 2px 4px rgb(0 0 0 / 0.1)"] },
        insetShadow: { "1x": ["inset 0 1px 2px rgb(0 0 0 / 0.1)"] },
        textShadow: { "1x": ["0 1px 0 rgb(0 0 0 / 0.15)"] },
      },
    );
    expect(css).toEqual(":where(:root){--shadow-1x:0 1px 2px rgb(0 0 0 / 0.1),0 2px 4px rgb(0 0 0 / 0.1);--inset-shadow-1x:inset 0 1px 2px rgb(0 0 0 / 0.1);--text-shadow-1x:0 1px 0 rgb(0 0 0 / 0.15);}");
  });

  it("emits the blur scale as --blur-<key> vars", async () => {
    // `blur:2x` references var(--blur-2x); the preflight must define it.
    const css = await getPreflightCSS({ preflight: true }, { blur: { "1x": "0.25rem", "2x": "0.5rem" } });
    expect(css).toBe(":where(:root){--blur-1x:0.25rem;--blur-2x:0.5rem;}");
  });

  it("emits the dropShadow scale as --drop-shadow[-<key>] with each layer wrapped + space-joined", async () => {
    // drop-shadow composes into the filter chain, so layers are wrapped in
    // drop-shadow() and space-joined (not comma-joined like box-shadow).
    const css = await getPreflightCSS({ preflight: true }, { dropShadow: { DEFAULT: ["0 1px 2px rgb(0 0 0 / 0.1)", "0 1px 1px rgb(0 0 0 / 0.06)"], "2x": ["0 1px 2px rgb(0 0 0 / 0.15)"] } });
    expect(css).toBe(":where(:root){--drop-shadow:drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));--drop-shadow-2x:drop-shadow(0 1px 2px rgb(0 0 0 / 0.15));}");
  });

  it("wraps a single-string dropShadow entry, which is all `@custom` can produce", async () => {
    // `@custom { --drop-shadow-brand: … }` is a documented namespace and can only
    // yield a string; it used to throw `layers.map is not a function`.
    const css = await getPreflightCSS({ preflight: true }, { dropShadow: { brand: "0 1px 2px rgb(0 0 0 / 0.2)" } as never });
    expect(css).toBe(":where(:root){--drop-shadow-brand:drop-shadow(0 1px 2px rgb(0 0 0 / 0.2));}");
  });

  it("emits the timing scale as --timing-<key> vars", async () => {
    // `timing:accelerate` references var(--timing-accelerate); the preflight must define it.
    const css = await getPreflightCSS({ preflight: true }, { timing: { accelerate: "cubic-bezier(0.4, 0, 1, 1)", tooltip: "cubic-bezier(0.16, 1, 0.3, 1)" } });
    expect(css).toEqual(":where(:root){--timing-accelerate:cubic-bezier(0.4, 0, 1, 1);--timing-tooltip:cubic-bezier(0.16, 1, 0.3, 1);}");
  });

  it("compiles a DEFAULT theme key to the bare --<group> variable", async () => {
    // `p:4` emits calc(var(--spacing) * 4); the base must exist un-suffixed, not
    // as --spacing-DEFAULT, so numeric spacing tokens resolve.
    const css = await getPreflightCSS({ preflight: true }, { spacing: { DEFAULT: "0.25rem", "1x": "0.25rem" } });
    expect(css).toBe(":where(:root){--spacing:0.25rem;--spacing-1x:0.25rem;}");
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
    expect(css).toBe(":where(:root){--spacing-sm:8px;--color-brand:red;}");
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
    expect(css).toBe(":where(:root){--color-brand-500:#0f766e;--color-background:var(--color-brand-100, #fff);--color-border:var(--color-brand-500);}");
  });

  it("emits nothing when preflight option is not set", async () => {
    expect(preflights({})).toBeUndefined();
  });

  it("emits CSS variables into :where(:root) by default", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "red", "--T-spacing": "1rem" },
      },
    );
    expect(css).toBe(":where(:root){--T-color:red;--T-spacing:1rem;}");
  });

  it("uses custom preflightRoot when provided", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "blue" },
        preflightRoot: ":root",
      },
    );
    expect(css).toBe(":root{--T-color:blue;}");
  });

  it("uses multiple preflightRoot selectors when provided as array", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        preflightBase: { "--T-color": "blue" },
        preflightRoot: [":root", ".dark"],
      },
    );
    expect(css).toBe(":root{--T-color:blue;}.dark{--T-color:blue;}");
  });

  it("replaces --T- prefix with custom variablePrefix", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "my-" },
      {
        preflightBase: { "--T-color": "green" },
      },
    );
    expect(css).toBe(":where(:root){--my-color:green;}");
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
    expect(css).toEqual(":where(:root){--radius-factor:1;--radius-1x:calc(1rem * var(--radius-factor, 1));}");
  });

  it("does not replace prefix when variablePrefix is the default T-", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "T-" },
      {
        preflightBase: { "--T-color": "green" },
      },
    );
    expect(css).toBe(":where(:root){--T-color:green;}");
  });
});

describe("preflightTheme — theme variants", () => {
  it("rebinds transitive semantic aliases when a variant changes their dependency", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "red", ring: "var(--color-primary)", focus: "var(--color-ring)" },
        themes: { ocean: { semanticColors: { primary: "blue" } } },
      },
    );
    expect(css.includes(":where(.theme-ocean){--color-ring:var(--color-primary);--color-focus:var(--color-ring);--color-primary:blue;}")).toEqual(true);
  });

  it("restores variant colors in descendant modes without resetting unrelated mode roles", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "red", foreground: "black", ring: "var(--color-primary)" },
        modes: { dark: { semanticColors: { foreground: "white" } } },
        themes: { ocean: { semanticColors: { primary: "blue" } } },
      },
    );
    expect(css.includes(":where(.dark){--color-primary:var(--T-theme-active-4-dark-color-primary,red);--color-foreground:white;--color-ring:var(--T-theme-active-4-dark-color-ring,var(--color-primary));}")).toEqual(true);
    expect(css.includes(":where(.theme-ocean){--T-theme-4-dark-color-ring:var(--T-theme-4-dark-color-primary);--T-theme-4-dark-color-primary:blue;")).toEqual(true);
    expect(css.includes(".theme-ocean){--color-foreground:black;")).toEqual(false);
  });

  it("on-demand retains dependencies selected by a variant mode and respects custom mode selectors", async () => {
    const css = await preflightTheme({ preflight: "on-demand", modeSelectors: { dark: "[data-theme=dark]" } }).getCSS({
      theme: {
        colors: { brand: { "500": "red", "600": "green", "700": "pink" } },
        semanticColors: { primary: "var(--color-brand-500)", ring: "var(--color-primary)" },
        modes: { dark: { semanticColors: { primary: "purple" } } },
        themes: { ocean: { semanticColors: { primary: "blue" }, modes: { dark: { semanticColors: { primary: "var(--color-brand-600)" } } } } },
      } as never,
      generated: [[0, ".btn", "outline-color:var(--color-ring);", undefined, undefined]] as never,
      generator: { activatedRules: new Set() } as never,
    });
    expect(css?.includes("--T-theme-4-dark-color-brand-600:green;")).toEqual(true);
    expect(css?.includes("color-brand-700:")).toEqual(false);
    expect(css?.includes(".theme-ocean :is([data-theme=dark])){--color-ring:var(--T-theme-active-4-dark-color-ring);--color-primary:var(--T-theme-active-4-dark-color-primary);}")).toEqual(true);
    expect(css?.includes("--T-theme-4-dark-color-primary:var(--T-theme-4-dark-color-brand-600);")).toEqual(true);
  });

  it("emits variant blocks after base and mode blocks, dark scoped to every class arrangement", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        colors: { brand: { "500": "#0f766e" } },
        modes: { dark: { colors: { brand: { "500": "#2dd4bf" } } } },
        themes: {
          ocean: {
            radius: { md: "0.75rem" },
            colors: { brand: { "500": "#0e7490" } },
            modes: { dark: { colors: { brand: { "500": "#22d3ee" } } } },
          },
        },
      },
    );
    expect(css).toEqual(
      ":where(:root){--color-brand-500:#0f766e;--T-theme-4-dark-color-brand-500:#2dd4bf;}:where(.dark){--color-brand-500:var(--T-theme-active-4-dark-color-brand-500,#2dd4bf);}:where(.theme-ocean){--radius-md:0.75rem;--color-brand-500:#0e7490;}:where(:is(.dark) .theme-ocean,.theme-ocean:is(.dark),.theme-ocean :is(.dark)){--color-brand-500:var(--T-theme-active-4-dark-color-brand-500);}:where(.theme-ocean){--T-theme-4-dark-color-brand-500:#22d3ee;--T-theme-active-4-dark-color-brand-500:var(--T-theme-4-dark-color-brand-500);}",
    );
  });

  it("honors the configured dark selector in variant mode scopes", async () => {
    const css = await getPreflightCSS({ preflight: true, modeSelectors: { dark: "[data-theme=dark]" } }, { themes: { ocean: { modes: { dark: { semanticColors: { background: "#020617" } } } } } });
    expect(css).toEqual(
      ":where(:is([data-theme=dark]) .theme-ocean,.theme-ocean:is([data-theme=dark]),.theme-ocean :is([data-theme=dark])){--color-background:var(--T-theme-active-4-dark-color-background);}:where(.theme-ocean){--T-theme-4-dark-color-background:#020617;--T-theme-active-4-dark-color-background:var(--T-theme-4-dark-color-background);}",
    );
  });

  it("uses dark dependencies for aliases declared outside dark mode and namespaces internal variables", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "ui-" },
      {
        colors: { brand: { "500": "red" } },
        semanticColors: { primary: "black", ring: "var(--color-primary)" },
        modes: { dark: { colors: { brand: { "500": "blue" } } } },
        themes: { ocean: { semanticColors: { primary: "var(--color-brand-500)" } } },
      },
    );
    expect(css.includes("--ui-theme-4-dark-color-brand-500:blue;")).toEqual(true);
    expect(css.includes("--ui-theme-4-dark-color-primary:var(--ui-theme-4-dark-color-brand-500);")).toEqual(true);
    expect(css.includes("--T-")).toEqual(false);
  });

  it("adds no mode variable bindings for variants without color dependencies", async () => {
    const css = await getPreflightCSS({ preflight: true }, { semanticColors: { primary: "red" }, modes: { dark: { semanticColors: { primary: "blue" } } }, themes: { roomy: { spacing: { DEFAULT: "1rem" } } } });
    expect(css).toEqual(":where(:root){--color-primary:red;}:where(.dark){--color-primary:blue;}:where(.theme-roomy){--spacing:1rem;}");
  });

  it("skips the default mode inside a variant like the top-level modes", async () => {
    const css = await getPreflightCSS({ preflight: true }, { defaultMode: "dark", themes: { ocean: { modes: { dark: { semanticColors: { background: "#020617" } } } } } });
    expect(css).toBe("");
  });

  it("on-demand keeps variant overrides of referenced variables and drops the rest", async () => {
    const css = await preflightTheme({ preflight: "on-demand" }).getCSS({
      theme: {
        colors: { brand: { "500": "#0f766e" } },
        letterSpacing: { "9x": "0.1em" },
        themes: { ocean: { colors: { brand: { "500": "#0e7490" } }, letterSpacing: { "9x": "0.2em" } } },
      } as never,
      generated: [[0, ".btn", "background:var(--color-brand-500);", undefined, undefined]] as never,
      generator: { activatedRules: new Set() } as never,
    });
    expect(css).toBe(":where(:root){--color-brand-500:#0f766e;}:where(.theme-ocean){--color-brand-500:#0e7490;}");
  });
});
