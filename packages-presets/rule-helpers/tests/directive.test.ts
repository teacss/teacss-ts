import { describe, expect, it } from "bun:test";
import { calcMaxWidthBySize, hasIconFn, hasThemeFn, themeFnRE, transformThemeFn, transformThemeString } from "@teacss/rule-helpers";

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
  });

  it("detects icon() calls", () => {
    expect(hasIconFn("background: icon(carbon-sun)")).toBe(true);
    expect(hasIconFn("icon(")).toBe(false);
    expect(hasIconFn("no icons here")).toBe(false);
  });

  it("keeps the public theme matcher capture contract", () => {
    themeFnRE.lastIndex = 0;
    const quoted = themeFnRE.exec("color: theme('colors.red')");
    themeFnRE.lastIndex = 0;
    const bare = themeFnRE.exec("color: theme(spacing.4)");
    themeFnRE.lastIndex = 0;
    const empty = themeFnRE.exec("color: theme()");
    themeFnRE.lastIndex = 0;
    const whitespaceOnly = themeFnRE.exec("color: theme(   )");
    themeFnRE.lastIndex = 0;
    const whitespace = themeFnRE.exec("color: theme(   spacing.4   )");
    themeFnRE.lastIndex = 0;
    const embeddedQuote = themeFnRE.exec(`color: theme("brand'red")`);
    themeFnRE.lastIndex = 0;
    const escapedQuote = themeFnRE.exec("color: theme('brand\\'red')");
    themeFnRE.lastIndex = 0;
    const quotedWhitespace = themeFnRE.exec("color: theme(' colors.red ')");

    expect(quoted?.[1]).toEqual("'");
    expect(quoted?.[2]).toEqual("colors.red");
    expect(bare?.[1]).toEqual(undefined);
    expect(bare?.[2]).toEqual("spacing.4");
    expect(empty?.[1]).toEqual(undefined);
    expect(empty?.[2]).toEqual("");
    expect(whitespaceOnly?.[1]).toEqual(undefined);
    expect(whitespaceOnly?.[2]).toEqual("");
    expect(whitespace?.[1]).toEqual(undefined);
    expect(whitespace?.[2]).toEqual("spacing.4");
    expect(embeddedQuote?.[1]).toEqual('"');
    expect(embeddedQuote?.[2]).toEqual("brand'red");
    expect(escapedQuote?.[1]).toEqual("'");
    expect(escapedQuote?.[2]).toEqual("brand\\'red");
    expect(quotedWhitespace?.[1]).toEqual("'");
    expect(quotedWhitespace?.[2]).toEqual(" colors.red ");
    themeFnRE.lastIndex = 0;
  });

  it("keeps the public theme matcher responsive on an unfinished whitespace-heavy call", () => {
    const whitespace = `)theme(${" ".repeat(2_000)}`;
    const repeatedCalls = "theme(".repeat(10_000);
    themeFnRE.lastIndex = 0;
    const started = performance.now();

    expect(themeFnRE.exec(whitespace)).toEqual(null);
    themeFnRE.lastIndex = 0;
    expect(themeFnRE.exec(repeatedCalls)).toEqual(null);
    expect(performance.now() - started < 250).toEqual(true);
    themeFnRE.lastIndex = 0;
  }, 500);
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

  it("keeps an unfinished whitespace-heavy call responsive", () => {
    const code = `)theme(${" ".repeat(2_000)}`;
    const repeatedCalls = `)${"theme(".repeat(20_000)}`;

    expect(transformThemeFn(code, theme)).toEqual(code);
    expect(transformThemeFn(repeatedCalls, theme)).toEqual(repeatedCalls);
  }, 250);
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
