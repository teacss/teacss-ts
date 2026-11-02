import { describe, expect, it } from "bun:test";
import { hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "./directive-functions";

const theme = {
  colors: { red: { DEFAULT: "#f00", "06": "#e00" } },
  empty: "",
  spacing: { 4: "1rem" },
};

describe("hasThemeFn / hasIconFn", () => {
  it("detects theme() calls", () => {
    expect(hasThemeFn("color: theme(colors.red)")).toBe(true);
    expect(hasThemeFn("theme(")).toBe(false); // no closing paren
    expect(hasThemeFn("color: red")).toBe(false);
    expect(hasThemeFn("color: mytheme(colors.red)")).toBe(false);
    expect(hasThemeFn("color: x-theme(colors.red)")).toBe(false);
  });

  it("detects icon() calls", () => {
    expect(hasIconFn("background: icon(carbon-sun)")).toBe(true);
    expect(hasIconFn("icon(")).toBe(false);
    expect(hasIconFn("no icons here")).toBe(false);
    expect(hasIconFn("background: myicon(carbon-sun)")).toBe(false);
    expect(hasIconFn("background: x-icon(carbon-sun)")).toBe(false);
  });
});

describe("transformThemeString", () => {
  it("resolves a dotted theme path", () => {
    expect(transformThemeString("spacing.4", theme)).toBe("1rem");
    expect(transformThemeString("colors.red.06", theme)).toBe("#e00");
  });

  it("falls back to DEFAULT when the value is an object", () => {
    expect(transformThemeString("colors.red", theme)).toBe("#f00");
  });

  it("applies an /alpha suffix to a color value", () => {
    expect(transformThemeString("colors.red/50", theme)).toBe("rgb(255 0 0 / 50%)");
    expect(transformThemeString("colors.red/calc(1 / 2)", theme)).toBe("rgb(255 0 0 / calc(1 / 2))");
  });

  it("applies /alpha to named colors and CSS variables", () => {
    expect(transformThemeString("named/50", { named: "red" })).toBe("color-mix(in oklab, red 50%, transparent)");
    expect(transformThemeString("variable/50", { variable: "var(--brand)" })).toBe("color-mix(in oklab, var(--brand) 50%, transparent)");
  });

  it("mixes a fractional or variable /alpha at a percentage", () => {
    for (const [alpha, percentage] of [
      ["0.4", "40%"],
      [".5", "50%"],
      ["1.5", "100%"],
      ["25%", "25%"],
      ["var(--a)", "calc(var(--a) * 100%)"],
    ]) {
      expect(transformThemeString(`variable/${alpha}`, { variable: "var(--brand)" })).toBe(`color-mix(in oklab, var(--brand) ${percentage}, transparent)`);
    }
  });

  it("resolves numeric theme values", () => {
    expect(transformThemeString("zero", { zero: 0 })).toBe("0");
    expect(transformThemeString("half", { half: 0.5 })).toBe("0.5");
  });

  it("throws on a missing key by default, returns undefined when told not to", () => {
    expect(() => transformThemeString("colors.blue", theme)).toThrow();
    expect(transformThemeString("colors.blue", theme, false)).toBeUndefined();
  });

  it("only resolves own theme keys", () => {
    const inherited = Object.create({ inherited: "1rem" }) as Record<string, string>;
    const inheritedTheme = Object.create({ spacing: { inherited: "2rem" } }) as typeof theme;
    const ownReserved = { constructor: { name: "configured" } };

    expect(transformThemeString("inherited", inherited, false)).toEqual(undefined);
    expect(transformThemeString("spacing.inherited", inheritedTheme, false)).toEqual(undefined);
    expect(transformThemeString("constructor.name", theme, false)).toEqual(undefined);
    expect(transformThemeString("toString.name", theme, false)).toEqual(undefined);
    expect(transformThemeString("__proto__.constructor.name", theme, false)).toEqual(undefined);
    expect(transformThemeString("constructor.name", ownReserved, false)).toEqual("configured");
  });
});

describe("transformThemeFn", () => {
  it("returns code unchanged when there is no theme() call", () => {
    expect(transformThemeFn("color: red", theme)).toBe("color: red");
  });

  it("replaces a single and multiple theme() calls", () => {
    expect(transformThemeFn("color: theme(colors.red)", theme)).toBe("color: #f00");
    expect(transformThemeFn("a: theme(colors.red); b: theme(spacing.4)", theme)).toBe("a: #f00; b: 1rem");
  });

  it("supports quoted arguments", () => {
    expect(transformThemeFn("color: theme('colors.red')", theme)).toBe("color: #f00");
    expect(transformThemeFn(`color: theme("brand'red")`, { "brand'red": "ok" })).toEqual("color: ok");
    expect(transformThemeFn("color: theme('brand\\'red')", { "brand\\'red": "escaped" })).toEqual("color: escaped");
  });

  it("does not rewrite longer CSS function names", () => {
    expect(transformThemeFn("color: mytheme(colors.red)", theme)).toBe("color: mytheme(colors.red)");
    expect(transformThemeFn("color: x-theme(colors.red)", theme)).toBe("color: x-theme(colors.red)");
  });

  it("does not rewrite theme calls inside CSS strings or comments", () => {
    expect(transformThemeFn('content: "theme(colors.red)"; color: theme(colors.red)', theme)).toEqual('content: "theme(colors.red)"; color: #f00');
    expect(transformThemeFn("content: 'escaped \\' theme(colors.red)'; /* theme(spacing.4) */ padding: theme(spacing.4)", theme)).toEqual("content: 'escaped \\' theme(colors.red)'; /* theme(spacing.4) */ padding: 1rem");
  });

  it("replaces resolved empty-string values", () => {
    expect(transformThemeFn("before theme(empty) after", theme)).toEqual("before  after");
  });

  it("throws on an empty argument", () => {
    expect(() => transformThemeFn("color: theme()", theme)).toThrow();
  });

  it("throws on a missing key by default, keeps original when told not to", () => {
    expect(() => transformThemeFn("color: theme(colors.blue)", theme)).toThrow();
    expect(transformThemeFn("color: theme(colors.blue)", theme, false)).toBe("color: theme(colors.blue)");
  });

  it("resolves the key over a declared fallback", () => {
    expect(transformThemeFn("color: theme(colors.red, #00f)", theme)).toBe("color: #f00");
    expect(transformThemeFn("padding: theme('spacing.4', 2rem)", theme)).toBe("padding: 1rem");
  });

  it("uses the fallback for a missing key instead of throwing", () => {
    expect(transformThemeFn("color: theme(colors.blue, #00f)", theme)).toBe("color: #00f");
    expect(transformThemeFn('color: theme("colors.blue", #00f)', theme)).toBe("color: #00f");
    expect(transformThemeFn("padding: theme(spacing.8, calc(1rem + 2px))", theme)).toBe("padding: calc(1rem + 2px)");
  });

  it("resolves a theme() call nested in the fallback", () => {
    expect(transformThemeFn("color: theme(colors.blue, theme(colors.red))", theme)).toBe("color: #f00");
  });

  it("keeps a string fallback whole", () => {
    expect(transformThemeFn('content: theme(colors.blue, ")")', theme)).toBe('content: ")"');
  });

  it("reads a trailing comma as no fallback", () => {
    expect(() => transformThemeFn("color: theme(colors.blue,)", theme)).toThrow();
    expect(() => transformThemeFn('color: theme("colors.blue",)', theme)).toThrow();
  });

  it("keeps a fallback call that never closes", () => {
    expect(transformThemeFn("color: theme(colors.blue, #00f", theme)).toBe("color: theme(colors.blue, #00f");
    expect(transformThemeFn('color: theme("colors.blue", #00f', theme)).toBe('color: theme("colors.blue", #00f');
  });

  it("keeps an unfinished whitespace-heavy call responsive", () => {
    const code = `)theme(${" ".repeat(2_000)}`;
    const repeatedCalls = `)${"theme(".repeat(20_000)}`;

    expect(transformThemeFn(code, theme)).toEqual(code);
    expect(transformThemeFn(repeatedCalls, theme)).toEqual(repeatedCalls);
  }, 250);

  it("bounds fallback nesting with an error instead of a stack overflow", () => {
    const nested = (depth: number) => `${"theme('x', ".repeat(depth)}red${")".repeat(depth)}`;
    expect(transformThemeFn(nested(512), theme)).toEqual("red");
    expect(() => transformThemeFn(nested(20_000), theme)).toThrow("theme() fallbacks nest too deeply");
  });
});
