import { describe, expect, it } from "bun:test";
import { themeBodies, themeRegion, themeRegions } from "../../tests/theme-css";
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
    expect(themeBodies(css)).toEqual(["--color-primary:black;--color-color-primary:white;", "--color-primary:red;--color-color-primary:blue;"]);
    expect(themeRegion(css, 'html[data-css-theme="sample"][data-css-mode="night"]').body).toEqual("--color-primary:red;--color-color-primary:blue;");
    expect(themeRegion(css, 'html[data-css-theme="sample"][data-css-mode="night-color"]').body).toEqual("--color-primary:red;--color-color-primary:blue;");
    expect(css).not.toContain("--T-theme-");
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

  it("emits shadow scales as raw joined vars without resolving element-local color overrides at region roots", async () => {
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

  it("emits complete CSS variable mappings at each zero-specificity region root", async () => {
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
    expect(themeRegions(css)[0]!.points).toEqual([":where(:scope)", ":is(:root):where(:scope,*)"]);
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
    expect(themeRegions(css)[0]!.points).toEqual([":where(:scope)", ":is(:root):where(:scope,*)", ":is(.app):where(:scope,*)"]);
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

describe("preflightTheme — theme variants", () => {
  it("rebinds transitive semantic aliases when a variant changes their dependency", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "red", ring: "var(--color-primary)", focus: "var(--color-ring)" },
        themes: { ocean: { semanticColors: { primary: "blue" } } },
      },
    );
    expect(themeBodies(css)).toEqual(["--color-primary:red;--color-ring:var(--color-primary);--color-focus:var(--color-ring);", "--color-primary:blue;--color-ring:var(--color-primary);--color-focus:var(--color-ring);"]);
    expect(themeRegion(css, 'html[data-css-theme="ocean"][data-css-mode="dark"]').body).toBe("--color-primary:blue;--color-ring:var(--color-primary);--color-focus:var(--color-ring);");
  });

  it("combines global modes and theme bases into complete mappings at every region", async () => {
    const css = await getPreflightCSS(
      { preflight: true },
      {
        semanticColors: { primary: "red", foreground: "black", ring: "var(--color-primary)" },
        modes: { dark: { semanticColors: { foreground: "white" } } },
        themes: { ocean: { semanticColors: { primary: "blue" } } },
      },
    );
    expect(themeBodies(css)).toEqual([
      "--color-primary:red;--color-foreground:black;--color-ring:var(--color-primary);",
      "--color-primary:red;--color-foreground:white;--color-ring:var(--color-primary);",
      "--color-primary:blue;--color-foreground:black;--color-ring:var(--color-primary);",
      "--color-primary:blue;--color-foreground:white;--color-ring:var(--color-primary);",
    ]);
    expect(themeRegion(css, 'html[data-css-theme="ocean"][data-css-mode="dark"]').body).toBe("--color-primary:blue;--color-foreground:white;--color-ring:var(--color-primary);");
  });

  it("on-demand retains dependencies selected by a variant mode and respects custom mode aliases", async () => {
    const css = await preflightTheme({ preflight: "on-demand", modeSelectors: { dark: ".night" } }).getCSS({
      theme: {
        colors: { brand: { "500": "red", "600": "green", "700": "pink" } },
        semanticColors: { primary: "var(--color-brand-500)", ring: "var(--color-primary)" },
        modes: { dark: { semanticColors: { primary: "purple" } } },
        themes: { ocean: { semanticColors: { primary: "blue" }, modes: { dark: { semanticColors: { primary: "var(--color-brand-600)" } } } } },
      } as never,
      generated: [[0, ".btn", "outline-color:var(--color-ring);", undefined, undefined]] as never,
      generator: { activatedRules: new Set() } as never,
    });
    expect(themeBodies(css)).toEqual([
      "--color-brand-500:red;--color-brand-600:green;--color-primary:var(--color-brand-500);--color-ring:var(--color-primary);",
      "--color-brand-500:red;--color-brand-600:green;--color-primary:purple;--color-ring:var(--color-primary);",
      "--color-brand-500:red;--color-brand-600:green;--color-primary:blue;--color-ring:var(--color-primary);",
      "--color-brand-500:red;--color-brand-600:green;--color-primary:var(--color-brand-600);--color-ring:var(--color-primary);",
    ]);
    const oceanDark = themeRegion(css, 'html[data-css-theme="ocean"]:is([data-css-mode="dark"],:not([data-css-mode]):is(.night))');
    expect(oceanDark.limit).toBe(":scope :where(:is([data-css-theme],[data-css-mode],.night))");
    expect(oceanDark.body).toBe("--color-brand-500:red;--color-brand-600:green;--color-primary:var(--color-brand-600);--color-ring:var(--color-primary);");
    expect(css).not.toContain("color-brand-700:");
  });

  it("emits complete global and named mappings, resetting keys absent from a region", async () => {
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
    expect(themeBodies(css)).toEqual(["--color-brand-500:#0f766e;--radius-md:initial;", "--color-brand-500:#2dd4bf;--radius-md:initial;", "--color-brand-500:#0e7490;--radius-md:0.75rem;", "--color-brand-500:#22d3ee;--radius-md:0.75rem;"]);
    expect(themeRegion(css, 'html[data-css-theme="ocean"][data-css-mode="dark"]').body).toBe("--color-brand-500:#22d3ee;--radius-md:0.75rem;");
  });

  it("honors a configured dark alias while retaining canonical attributes in theme mode scopes", async () => {
    const css = await getPreflightCSS({ preflight: true, modeSelectors: { dark: ".night" } }, { themes: { ocean: { modes: { dark: { semanticColors: { background: "#020617" } } } } } });
    expect(themeBodies(css)).toEqual(["--color-background:initial;", "--color-background:#020617;"]);
    const oceanDark = themeRegion(css, 'html[data-css-theme="ocean"]:is([data-css-mode="dark"],:not([data-css-mode]):is(.night))');
    expect(oceanDark.body).toBe("--color-background:#020617;");
    expect(oceanDark.roots).toContain(':not(html)[data-css-theme="ocean"]:is([data-css-mode="dark"],:not([data-css-mode]):is(.night))');
    expect(oceanDark.limit).toBe(":scope :where(:is([data-css-theme],[data-css-mode],.night))");
  });

  it("uses dark dependencies for aliases declared outside dark mode and namespaces internal variables", async () => {
    const css = await getPreflightCSS(
      { preflight: true, variablePrefix: "ui-" },
      {
        colors: { brand: { "500": "red" } },
        preflightBase: { "--T-factor": "1", "--T-factor-alias": "var(--T-factor)" },
        semanticColors: { primary: "black", ring: "var(--color-primary)" },
        modes: { dark: { colors: { brand: { "500": "blue" } } } },
        themes: { ocean: { semanticColors: { primary: "var(--color-brand-500)" } } },
      },
    );
    expect(themeRegion(css, 'html[data-css-theme="ocean"][data-css-mode="dark"]').body).toBe("--color-brand-500:blue;--color-primary:var(--color-brand-500);--color-ring:var(--color-primary);--ui-factor:1;--ui-factor-alias:var(--ui-factor);");
    expect(css).not.toContain("--T-");
  });

  it("retains complete color mode mappings for a variant that changes only spacing", async () => {
    const css = await getPreflightCSS({ preflight: true }, { semanticColors: { primary: "red" }, modes: { dark: { semanticColors: { primary: "blue" } } }, themes: { roomy: { spacing: { DEFAULT: "1rem" } } } });
    expect(themeBodies(css)).toEqual(["--color-primary:red;--spacing:initial;", "--color-primary:blue;--spacing:initial;", "--color-primary:red;--spacing:1rem;", "--color-primary:blue;--spacing:1rem;"]);
    expect(themeRegion(css, 'html[data-css-theme="roomy"][data-css-mode="dark"]').body).toBe("--color-primary:blue;--spacing:1rem;");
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
    expect(themeBodies(css)).toEqual(["--color-brand-500:#0f766e;", "--color-brand-500:#0e7490;"]);
  });
});
