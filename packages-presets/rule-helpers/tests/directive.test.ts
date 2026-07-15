import { describe, expect, it } from "bun:test";
import { calcMaxWidthBySize, hasIconFn, hasThemeFn, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";

const theme = {
  colors: { red: { DEFAULT: "#f00", "06": "#e00" } },
  spacing: { 4: "1rem" },
};

describe("hasThemeFn / hasIconFn", () => {
  it("detects theme() calls", () => {
    expect(hasThemeFn("color: theme(colors.red)")).toBe(true);
    expect(hasThemeFn("theme(")).toBe(false); // no closing paren
    expect(hasThemeFn("color: red")).toBe(false);
  });

  it("detects icon() calls", () => {
    expect(hasIconFn("background: icon(carbon-sun)")).toBe(true);
    expect(hasIconFn("icon(")).toBe(false);
    expect(hasIconFn("no icons here")).toBe(false);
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
    expect(transformThemeString("colors.red/50", theme)).toBe("rgb(255 0 0 / 50)");
  });

  it("throws on a missing key by default, returns undefined when told not to", () => {
    expect(() => transformThemeString("colors.blue", theme)).toThrow();
    expect(transformThemeString("colors.blue", theme, false)).toBeUndefined();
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
  });

  it("throws on an empty argument", () => {
    expect(() => transformThemeFn("color: theme()", theme)).toThrow();
  });

  it("throws on a missing key by default, keeps original when told not to", () => {
    expect(() => transformThemeFn("color: theme(colors.blue)", theme)).toThrow();
    expect(transformThemeFn("color: theme(colors.blue)", theme, false)).toBe("color: theme(colors.blue)");
  });

  it("keeps repeated unfinished calls responsive", () => {
    const code = "theme(".repeat(20_000);

    expect(transformThemeFn(code, theme)).toEqual(code);
  }, 1_000);
});

describe("calcMaxWidthBySize", () => {
  it("subtracts 0.1px from pixel sizes", () => {
    expect(calcMaxWidthBySize("768px")).toBe("767.9px");
  });

  it("wraps non-pixel sizes in calc()", () => {
    expect(calcMaxWidthBySize("48rem")).toBe("calc(48rem - 0.1px)");
    expect(calcMaxWidthBySize("100")).toBe("calc(100 - 0.1px)");
  });

  it("returns the input when a px size has no parseable number", () => {
    expect(calcMaxWidthBySize("px")).toBe("px");
  });
});
