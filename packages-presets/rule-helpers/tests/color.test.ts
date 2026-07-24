import { describe, expect, it } from "bun:test";
import { colorOpacityToString, colorToString, hex2rgba, isInterpolatedMethod, parseCssColor } from "@teacss/rule-helpers";

describe("color utils", () => {
  it("convert hex to rgb", () => {
    expect(hex2rgba("#fff")).toEqual([255, 255, 255]);
    expect(hex2rgba("fff")).toEqual(undefined);
    expect(hex2rgba("#000")).toEqual([0, 0, 0]);
    expect(hex2rgba("#264512")).toEqual([38, 69, 18]);
    expect(hex2rgba("#123")).toEqual([17, 34, 51]);
    expect(hex2rgba("#abd3")).toEqual([170, 187, 221, 0.2]);
    expect(hex2rgba("#95723489")).toEqual([149, 114, 52, 0.5373]);
    expect(hex2rgba("#00000001")).toEqual([0, 0, 0, 0.0039]);
    expect(hex2rgba("#000000fe")).toEqual([0, 0, 0, 0.9961]);
    expect(hex2rgba("95723489")).toEqual(undefined);
    expect(hex2rgba("#12")).toEqual(undefined);
    expect(hex2rgba("#12123")).toEqual(undefined);
  });

  it("parses css colors", () => {
    expect(parseCssColor("rgb(0,1,2)")).toEqual({ type: "rgb", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("rgba(0,1,2,3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });
    expect(parseCssColor("rgba(0,(1),2,3)")).toEqual({ type: "rgba", components: ["0", "(1)", "2"], alpha: "3" });
    expect(parseCssColor("rgb(0)")).toEqual({ type: "rgb", components: ["0"], alpha: undefined });
    expect(parseCssColor("rgb(0,1)")).toEqual(undefined);
    expect(parseCssColor("rgba(0,1,2)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("rgba(0,1,2,3,4)")).toEqual(undefined);
    expect(parseCssColor("rgba(0,)1(,2,3)")).toEqual(undefined);
    expect(parseCssColor("rgb(calc(1, 2, 3)")).toEqual(undefined);
    expect(parseCssColor("rgb((1 2 3)")).toEqual(undefined);

    expect(parseCssColor("rgba(0 1 2 / 3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });
    expect(parseCssColor("rgba(0 1 2/ 3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });
    expect(parseCssColor("rgba(0 1 2 /3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });
    expect(parseCssColor("rgba(0 1 2/3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });
    expect(parseCssColor("rgba(0 1 2//3)")).toEqual(undefined);
    expect(parseCssColor("rgba(0 1 2/ /3)")).toEqual(undefined);
    expect(parseCssColor("rgb(0)")).toEqual({ type: "rgb", components: ["0"], alpha: undefined });
    expect(parseCssColor("rgba(0 / 1)")).toEqual({ type: "rgba", components: ["0"], alpha: "1" });
    expect(parseCssColor("rgba(0 1)")).toEqual(undefined);
    expect(parseCssColor("rgba(0 1 / 2)")).toEqual(undefined);
    expect(parseCssColor("rgb(0 1 2)")).toEqual({ type: "rgb", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("rgba(0 1 2)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("rgba(0 1 2 3)")).toEqual(undefined);
    expect(parseCssColor("rgba(0 1 2 3 4)")).toEqual(undefined);

    expect(parseCssColor("color(rgb 0 1 2)")).toEqual({ type: "rgb", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("color(rgba 0 1 2)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: undefined });
    expect(parseCssColor("color(rgba 0 1 2 / 3)")).toEqual({ type: "rgba", components: ["0", "1", "2"], alpha: "3" });

    expect(parseCssColor("color(fancy 0 1 2 3 4 5 / 6)")).toEqual({ type: "fancy", components: ["0", "1", "2", "3", "4", "5"], alpha: "6" });
    expect(parseCssColor("color(fancy 0 1 2 3 4 5 /6)")).toEqual({ type: "fancy", components: ["0", "1", "2", "3", "4", "5"], alpha: "6" });
    expect(parseCssColor("color(fancy 0 1 2 3 4 5/ 6)")).toEqual({ type: "fancy", components: ["0", "1", "2", "3", "4", "5"], alpha: "6" });
    expect(parseCssColor("color(fancy 0 1 2 3 4 5/6)")).toEqual({ type: "fancy", components: ["0", "1", "2", "3", "4", "5"], alpha: "6" });
    expect(parseCssColor("color(fancy 0 1 2 3 4 5//6)")).toEqual(undefined);

    expect(parseCssColor("color(over-limit 2 3 4 5 6 7 8 9 10)")).toEqual({ type: "over-limit", components: ["2", "3", "4", "5", "6", "7", "8", "9", "10"], alpha: undefined });
    expect(parseCssColor("color(over-limit 2 3 4 5 6 7 8 / 9)")).toEqual({ type: "over-limit", components: ["2", "3", "4", "5", "6", "7", "8"], alpha: "9" });
    expect(parseCssColor("color(over-limit 2 3 4 5 6 7 8 9 10 11)")).toEqual(undefined);
    expect(parseCssColor("color(over-limit 2 3 4 5 6 7 8 9 / 10)")).toEqual(undefined);

    expect(parseCssColor("color(lite 0)")).toEqual({ type: "lite", components: ["0"], alpha: undefined });
    expect(parseCssColor("color(lite 0 / 1)")).toEqual({ type: "lite", components: ["0"], alpha: "1" });
    expect(parseCssColor("color(lite 0 /1)")).toEqual({ type: "lite", components: ["0"], alpha: "1" });
    expect(parseCssColor("color(lite 0/ 1)")).toEqual({ type: "lite", components: ["0"], alpha: "1" });
    expect(parseCssColor("color(lite 0/1)")).toEqual({ type: "lite", components: ["0"], alpha: "1" });
    expect(parseCssColor("color(lite)")).toEqual(undefined);
    expect(parseCssColor("color(lite 0//1)")).toEqual(undefined);

    expect(parseCssColor("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))")).toEqual({ type: "vary", components: ["calc(0.1 / 5)", "calc(0.2 / 5)"], alpha: "calc(0.3 / 5)" });
    expect(parseCssColor("color(vary calc(0.1 / 5) calc(0.2 / 5) /calc(0.3 / 5))")).toEqual({ type: "vary", components: ["calc(0.1 / 5)", "calc(0.2 / 5)"], alpha: "calc(0.3 / 5)" });
    expect(parseCssColor("color(vary calc(0.1 / 5) calc(0.2 / 5)/ calc(0.3 / 5))")).toEqual({ type: "vary", components: ["calc(0.1 / 5)", "calc(0.2 / 5)"], alpha: "calc(0.3 / 5)" });
    expect(parseCssColor("color(vary calc(0.1 / 5) calc(0.2 / 5)/calc(0.3 / 5))")).toEqual({ type: "vary", components: ["calc(0.1 / 5)", "calc(0.2 / 5)"], alpha: "calc(0.3 / 5)" });
    expect(parseCssColor("color(vary calc(0.1 / 5) calc(0.2 / 5)//calc(0.3 / 5))")).toEqual(undefined);
  });

  it("generate css color string", () => {
    const fn = (x: string) => colorToString(parseCssColor(x)!);

    expect(fn("rgb(0,1,2)")).toEqual("rgb(0 1 2)");
    expect(fn("rgba(0,1,2,3)")).toEqual("rgba(0, 1, 2, 3)");
    expect(fn("rgba(0,(1),2,3)")).toEqual("rgba(0, (1), 2, 3)");

    expect(fn("rgba(0 1 2 / 3)")).toEqual("rgba(0, 1, 2, 3)");
    expect(fn("rgba(0 1 2/ 3)")).toEqual("rgba(0, 1, 2, 3)");
    expect(fn("rgba(0 1 2 /3)")).toEqual("rgba(0, 1, 2, 3)");
    expect(fn("rgba(0 1 2/3)")).toEqual("rgba(0, 1, 2, 3)");

    expect(fn("color(rgba 0 1 2 / 3)")).toEqual("rgba(0, 1, 2, 3)");
    expect(fn("color(fancy 0 1 2 3 4 5 / 6)")).toEqual("color(fancy 0 1 2 3 4 5 / 6)");
    expect(fn("color(fancy 0 1 2 3 4 5 /6)")).toEqual("color(fancy 0 1 2 3 4 5 / 6)");
    expect(fn("color(fancy 0 1 2 3 4 5/ 6)")).toEqual("color(fancy 0 1 2 3 4 5 / 6)");
    expect(fn("color(fancy 0 1 2 3 4 5/6)")).toEqual("color(fancy 0 1 2 3 4 5 / 6)");

    expect(fn("color(lite 0)")).toEqual("color(lite 0)");
    expect(fn("color(lite 0 / 1)")).toEqual("color(lite 0 / 1)");
    expect(fn("color(lite 0 /1)")).toEqual("color(lite 0 / 1)");
    expect(fn("color(lite 0/ 1)")).toEqual("color(lite 0 / 1)");
    expect(fn("color(lite 0/1)")).toEqual("color(lite 0 / 1)");

    expect(fn("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))")).toEqual("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))");
    expect(fn("color(vary calc(0.1 / 5) calc(0.2 / 5) /calc(0.3 / 5))")).toEqual("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))");
    expect(fn("color(vary calc(0.1 / 5) calc(0.2 / 5)/ calc(0.3 / 5))")).toEqual("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))");
    expect(fn("color(vary calc(0.1 / 5) calc(0.2 / 5)/calc(0.3 / 5))")).toEqual("color(vary calc(0.1 / 5) calc(0.2 / 5) / calc(0.3 / 5))");
  });

  it("parses the rebeccapurple keyword", () => {
    expect(parseCssColor("rebeccapurple")).toEqual({ type: "rgb", components: [102, 51, 153], alpha: 1 });
    expect(parseCssColor("red")).toBeUndefined(); // named colors are detected elsewhere, not parsed here
    expect(parseCssColor("constructor")).toEqual(undefined);
    expect(parseCssColor("toString")).toEqual(undefined);
    expect(parseCssColor("__proto__")).toEqual(undefined);
  });

  it("normalizes opacity, treating alpha placeholders as 1", () => {
    expect(colorOpacityToString({ type: "rgb", components: [0, 0, 0], alpha: undefined })).toBe(1);
    expect(colorOpacityToString({ type: "rgb", components: [0, 0, 0], alpha: "%alpha" })).toBe(1);
    expect(colorOpacityToString({ type: "rgb", components: [0, 0, 0], alpha: "0.5" })).toBe("0.5");
    expect(colorOpacityToString({ type: "rgb", components: [0, 0, 0], alpha: 0.4 })).toBe(0.4);
  });

  it("overrides alpha and substitutes placeholders when serializing", () => {
    expect(colorToString({ type: "rgb", components: [255, 0, 0], alpha: undefined }, "50%")).toBe("rgb(255 0 0 / 50%)");
    // string passthrough replaces the <alpha-value> placeholder
    expect(colorToString("rgb(0 0 0 / <alpha-value>)", "0.3")).toBe("rgb(0 0 0 / 0.3)");
    expect(colorToString("rgb(0 0 0 / <alpha-value>)")).toBe("rgb(0 0 0 / 1)");
  });

  it("detects interpolation methods / color spaces", () => {
    expect(isInterpolatedMethod("oklch")).toBe(true);
    expect(isInterpolatedMethod("srgb")).toBe(true);
    expect(isInterpolatedMethod("SRGB")).toBe(true);
    expect(isInterpolatedMethod("longer hue")).toBe(true);
    expect(isInterpolatedMethod("in oklch longer hue")).toBe(true);
    expect(isInterpolatedMethod("nonsrgbvalue")).toBe(false);
    expect(isInterpolatedMethod("prophoto-rgb-linearish")).toBe(false);
    expect(isInterpolatedMethod("nonsense")).toBe(false);
    expect(isInterpolatedMethod()).toBe(false);
  });
});
