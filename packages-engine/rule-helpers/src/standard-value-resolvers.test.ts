import { describe, expect, it } from "bun:test";
import * as v from "./standard-value-resolvers";

describe("value handlers (individual)", () => {
  it("rem: number→rem, units kept, 0 special-cased", () => {
    expect(v.rem("4")).toBe("1rem");
    expect(v.rem("4px")).toBe("4px");
    expect(v.rem("0")).toBe("0");
    expect(v.rem("x")).toBeUndefined();
  });

  it("px: bare number→px, units kept", () => {
    expect(v.px("4")).toBe("4px");
    expect(v.px("2rem")).toBe("2rem");
    expect(v.px("PX")).toEqual("1PX");
    expect(v.px("VW")).toEqual("100VW");
    expect(v.rem("SVH")).toEqual("100SVH");
    expect(v.px("1cqi")).toEqual("1cqi");
    expect(v.px("1Q")).toEqual("1Q");
  });

  it("number / percent / fraction", () => {
    expect(v.number("3")).toBe(3);
    expect(v.number("x")).toBeUndefined();
    expect(v.percent("50")).toBe("50%");
    expect(v.percent("50%")).toBe("50%");
    expect(v.fraction("1/2")).toBe("50%");
    expect(v.fraction("full")).toBeUndefined();
    expect(v.percent("garbage%")).toEqual(undefined);
    expect(v.percent("1..2%")).toEqual(undefined);
    expect(v.fraction("1/0")).toEqual(undefined);
    expect(v.fraction("1/2/3")).toEqual(undefined);
    expect(v.fraction("1")).toEqual(undefined);
    expect(v.fraction("1/")).toEqual(undefined);
    expect(v.fraction("/2")).toEqual(undefined);
    expect(v.fraction("-1/2")).toEqual("-50%");
    expect(v.fraction("1e2/4e1")).toEqual("250%");
  });

  it("rejects exponent values that overflow finite numeric normalization", () => {
    expect(v.numberWithUnit("1e999px")).toEqual(undefined);
    expect(v.rem("1e999")).toEqual(undefined);
    expect(v.px("1e999")).toEqual(undefined);
    expect(v.number("1e999")).toEqual(undefined);
    expect(v.percent("1e999")).toEqual(undefined);
    expect(v.spacing("1e999")).toEqual(undefined);
  });

  it("spacing: multiplies --spacing by a number and leaves fractions to the percentage resolver", () => {
    expect(v.spacing("4")).toEqual("calc(var(--spacing) * 4)");
    expect(v.spacing("0.5")).toEqual("calc(var(--spacing) * 0.5)");
    expect(v.spacing("-4")).toEqual("calc(var(--spacing) * -4)");
    expect(v.spacing("1/2")).toBeUndefined();
    expect(v.spacing("1/3")).toBeUndefined();
    expect(v.spacing("full")).toBeUndefined();
    expect(v.spacing("0")).toEqual("0");
  });

  it("alpha: decimals stay unitless while integer scale values become percentages", () => {
    expect(v.alpha(".5")).toEqual(".5");
    expect(v.alpha("0.25")).toEqual("0.25");
    expect(v.alpha("50")).toEqual("50%");
    expect(v.alpha("50%")).toEqual("50%");
    expect(v.alpha("invalid")).toEqual(undefined);
  });

  it("integer handlers reject fractional values and positiveInteger rejects zero", () => {
    expect(v.integer("-2")).toEqual("-2");
    expect(v.integer("0")).toEqual("0");
    expect(v.integer("1.5")).toEqual(undefined);
    expect(v.positiveInteger("1")).toEqual("1");
    expect(v.positiveInteger("0")).toEqual(undefined);
    expect(v.positiveInteger("-1")).toEqual(undefined);
  });

  it("customIdent accepts CSS identifiers and rejects numeric or functional values", () => {
    expect(v.customIdent("invoice")).toEqual("invoice");
    expect(v.customIdent("-appendix")).toEqual("-appendix");
    expect(v.customIdent("--print-page")).toEqual("--print-page");
    expect(v.customIdent("café")).toEqual("café");
    expect(v.customIdent("\\66 oo")).toEqual("\\66 oo");
    expect(v.customIdent("default")).toEqual(undefined);
    expect(v.customIdent("DEFAULT")).toEqual(undefined);
    expect(v.customIdent("Default")).toEqual(undefined);
    expect(v.customIdent("\\64 efault")).toEqual(undefined);
    expect(v.customIdent("inherit")).toEqual(undefined);
    expect(v.customIdent("INHERIT")).toEqual(undefined);
    expect(v.customIdent("\\69 nherit")).toEqual(undefined);
    expect(v.customIdent("123")).toEqual(undefined);
    expect(v.customIdent("chapter()")).toEqual(undefined);
  });

  it("url accepts complete CSS url functions only", () => {
    expect(v.url("url(#marker)")).toEqual("url(#marker)");
    expect(v.url("URL(image.png)")).toEqual("URL(image.png)");
    expect(v.url('url("image).png")')).toEqual('url("image).png")');
    expect(v.url("image.png")).toEqual(undefined);
    expect(v.url("url()")).toEqual(undefined);
    expect(v.url("url(image.png))")).toEqual(undefined);
    expect(v.url("url((image.png)")).toEqual(undefined);
    expect(v.url("url('image.png)")).toEqual(undefined);
  });

  it("bracket: arbitrary values, css vars, rejects non-brackets", () => {
    expect(v.bracket("[10px]")).toBe("10px");
    expect(v.bracket("[--foo]")).toBe("var(--foo)");
    expect(v.bracket("nope")).toBeUndefined();
  });

  it("cssvar: rejects `@` in a name so it cannot absorb a condition", () => {
    expect(v.cssvar("$a@_5")).toBeUndefined();
    expect(v.cssvar("$a@hover")).toBeUndefined();
    expect(v.cssvar("$a")).toBe("var(--a)");
    expect(v.cssvar("$color-foreground")).toBe("var(--color-foreground)");
  });

  it("cssvar: a fallback keeps `@` only inside a nested region", () => {
    expect(v.cssvar("$x|2px@hovr")).toBeUndefined();
    expect(v.cssvar("$x|$y|2px@hovr")).toBeUndefined();
    expect(v.cssvar("$x|'a@b'")).toBeUndefined();
    expect(v.cssvar("$x|url(a@2x.png)")).toBe("var(--x, url(a@2x.png))");
    expect(v.cssvar("$x|[a@b]")).toBe("var(--x, [a@b])");
  });

  it("cssvar: a fallback chain costs no stack", () => {
    expect(v.cssvar("$a|$b|2px")).toBe("var(--a, var(--b, 2px))");
    expect(v.cssvar("$a|$b")).toBe("var(--a, var(--b))");
    expect(v.cssvar("$a|$b|")).toBeUndefined();
    expect(v.cssvar("$a|$")).toBeUndefined();
    expect(v.cssvar("$a|$b|;")).toBeUndefined();
    const levels = 100_000;
    const css = v.cssvar(`${"$a|".repeat(levels)}2px`);
    expect(css?.length).toBe(levels * "var(--a, )".length + "2px".length);
    expect(css?.startsWith("var(--a, var(--a, ")).toBe(true);
    expect(css?.endsWith(`2px${")".repeat(levels)}`)).toBe(true);
  });

  it("cssvar: rejects a fallback that could break out of the declaration", () => {
    // The fallback is spliced into `var(…, …)`, so it gets the bracket guard.
    expect(v.cssvar("$a|)}html{display:none}")).toBeUndefined();
    expect(v.cssvar("$a|;color:red")).toBeUndefined();
    expect(v.cssvar("$a|1px;position:fixed")).toBeUndefined();
    expect(v.cssvar("$a|1px/*")).toBeUndefined();
    expect(v.cssvar("$a|1px*/")).toBeUndefined();
    expect(v.cssvar("$a|calc(1px")).toBeUndefined();
    expect(v.cssvar("$a|1px)")).toBeUndefined();
    // Balanced structure and a closed comment stay writable.
    expect(v.cssvar("$a|calc(1px_+_2px)")).toBe("var(--a, calc(1px_+_2px))");
    expect(v.cssvar("$a|1px/*x*/")).toBe("var(--a, 1px/*x*/)");
    expect(v.cssvar("$a|url(data:image/png;base64,iVBORw0KGgo=)")).toBe("var(--a, url(data:image/png;base64,iVBORw0KGgo=))");
  });

  it("cssvar: $name with pipe fallback", () => {
    expect(v.cssvar("$foo")).toBe("var(--foo)");
    expect(v.cssvar("$foo|red")).toBe("var(--foo, red)");
    expect(v.cssvar("$foo|rgb(0,0,0)")).toBe("var(--foo, rgb(0,0,0))");
    expect(v.cssvar("$foo|1px,2px")).toBe("var(--foo, 1px,2px)");
    expect(v.cssvar("$foo,red")).toBeUndefined();
    expect(v.cssvar("$foo|")).toBeUndefined();
    expect(v.cssvar("plain")).toBeUndefined();
  });

  it("cssvar: $var fallbacks resolve recursively", () => {
    expect(v.cssvar("$a|$b")).toBe("var(--a, var(--b))");
    expect(v.cssvar("$a|$b-c")).toBe("var(--a, var(--b-c))");
    expect(v.cssvar("$a|$b_c")).toBe("var(--a, var(--b_c))");
    expect(v.cssvar("$a|$b|2px")).toBe("var(--a, var(--b, 2px))");
    expect(v.cssvar("$a|$b|$c")).toBe("var(--a, var(--b, var(--c)))");
    expect(v.cssvar("$a|$b|$c|red")).toBe("var(--a, var(--b, var(--c, red)))");
    expect(v.cssvar("$a|$b|1px,2px")).toBe("var(--a, var(--b, 1px,2px))");
    // A `$`-prefixed fallback that cannot resolve rejects the whole token.
    expect(v.cssvar("$a|$")).toBeUndefined();
    expect(v.cssvar("$a|$b,red")).toBeUndefined();
    expect(v.cssvar("$a|$b|")).toBeUndefined();
    // Embedded `$` inside a larger fallback is left as-is: the engine never
    // substitutes `$var` occurrences embedded in other text.
    expect(v.cssvar("$a|calc($b+1px)")).toBe("var(--a, calc($b+1px))");
  });

  it("time / degree with default units and 0 handling", () => {
    expect(v.time("2s")).toBe("2s");
    expect(v.time("200")).toBe("200ms");
    expect(v.time("0")).toBe("0s");
    expect(v.degree("45")).toBe("45deg");
    expect(v.degree("1turn")).toBe("1turn");
    expect(v.degree("0")).toBe("0");
    expect(v.time("1..2s")).toEqual(undefined);
    expect(v.degree("1..2")).toEqual(undefined);
  });

  it("keyword handlers", () => {
    expect(v.global("inherit")).toBe("inherit");
    expect(v.global("initial")).toBe("initial");
    expect(v.global("revert")).toBe("revert");
    expect(v.global("revert-layer")).toBe("revert-layer");
    expect(v.global("unset")).toBe("unset");
    expect(v.global("INHERIT")).toBeUndefined();
    expect(v.global("inherited")).toBeUndefined();
    expect(v.global("nope")).toBeUndefined();
    expect(v.auto("auto")).toBe("auto");
    expect(v.auto("a")).toBeUndefined();
    expect(v.none("none")).toBe("none");
    expect(v.zero("zero")).toBe("0");
    expect(v.position("top")).toBe("top");
    expect(v.placement("top-left")).toBe("top-left");
  });
});
