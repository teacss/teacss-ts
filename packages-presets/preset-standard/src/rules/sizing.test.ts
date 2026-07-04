import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";
import { globalKeywords, sizingValues } from "../constants";
import { container } from "../themes/container";
import { spacing } from "../themes/spacing";

const spacingScaleValues = Object.keys(spacing).filter((key) => key !== "DEFAULT");
const containerScaleValues = Object.keys(container);
const globalResetValues = globalKeywords;
const extraSizeValues = ["0", "0.5", "10", "1/2", "px", "[2px]", "[--var]", "[calc(100%_-_2rem)]", "$x", "$x|2px"] as const;

const sizePrefixes = [
  ["w", "width", "w", false],
  ["h", "height", "h", false],
  ["min-w", "min-width", "w", false],
  ["max-w", "max-width", "w", true],
  ["min-h", "min-height", "h", false],
  ["max-h", "max-height", "h", true],
  ["x-size", "inline-size", "w", false],
  ["y-size", "block-size", "h", false],
  ["min-x-size", "min-inline-size", "w", false],
  ["max-x-size", "max-inline-size", "w", true],
  ["min-y-size", "min-block-size", "h", false],
  ["max-y-size", "max-block-size", "h", true],
] as const;

function escapeSelector(className: string): string {
  return className.replace(/([!$%&'()*+,./:;<=>?@[\\\]^`{|}~])/g, "\\$1");
}

function sizeCssValue(axis: "w" | "h", value: string, allowNone: boolean): string | undefined {
  if (containerScaleValues.includes(value)) return `var(--container-${value})`;
  if (spacingScaleValues.includes(value)) return `var(--spacing-${value})`;
  if (value === "fit" || value === "max" || value === "min") return `${value}-content`;
  if (value === "screen") return axis === "w" ? "100vw" : "100vh";
  if (value === "stretch") return "stretch";
  if (value === "0" || value === "0.5" || value === "10") return `calc(var(--spacing) * ${value})`;
  if (value === "none") return allowNone ? "none" : undefined;
  if (value === "full") return "100%";
  if (value === "px") return "1px";
  if (value === "1/2") return "50%";
  if (value === "auto") return "auto";
  if (["dvw", "dvh", "lvw", "lvh", "svw", "svh"].includes(value)) return `100${value}`;
  if (value === "[2px]") return "2px";
  if (value === "[--var]") return "var(--var)";
  if (value === "[calc(100%_-_2rem)]") return "calc(100% - 2rem)";
  if (value === "$x") return "var(--x)";
  if (value === "$x|2px") return "var(--x, 2px)";
  if (globalResetValues.includes(value as (typeof globalKeywords)[number])) return value;
}

function sizeRule(token: string, property: string, value: string): string {
  return `.${escapeSelector(token)}{${property}:${value};}`;
}

describe("physical and logical sizing rules", () => {
  for (const [prefix, property, axis, allowNone] of sizePrefixes) {
    for (const value of sizingValues) {
      const cssValue = sizeCssValue(axis, value, allowNone);
      if (cssValue != null) assertRule(`${prefix}:${value}`, sizeRule(`${prefix}:${value}`, property, cssValue));
      else assertRule(`${prefix}:${value}`, "");
    }

    for (const value of extraSizeValues) {
      const cssValue = sizeCssValue(axis, value, allowNone);
      if (cssValue != null) assertRule(`${prefix}:${value}`, sizeRule(`${prefix}:${value}`, property, cssValue));
      else assertRule(`${prefix}:${value}`, "");
    }

    for (const value of globalResetValues) {
      const cssValue = sizeCssValue(axis, value, allowNone);
      if (cssValue != null) assertRule(`${prefix}:${value}`, sizeRule(`${prefix}:${value}`, property, cssValue));
    }

    assertRule(`${prefix}:4!`, sizeRule(`${prefix}:4!`, property, "calc(var(--spacing) * 4) !important"));
    assertRule(`${prefix}:$x,2px`, "");
    assertRule(`${prefix}:foo`, "");
  }
});

describe("removed sizing tokens", () => {
  for (const token of ["inline-size:4", "block-size:4", "min-inline-size:4", "max-inline-size:4", "min-block-size:4", "max-block-size:4", "square:4", "square:1c", "square:full", "square:auto", "square:screen", "min-square:4", "max-square:9c", "max-square:none", "size:4", "min-size:4", "max-size:9c"]) {
    assertRule(token, "");
  }
});

describe("sizing merge behavior", () => {
  assertMerge(["w:4", "w:8"], "w:8");
  assertMerge(["h:4", "h:8"], "h:8");
  assertMerge(["min-w:4", "min-w:8"], "min-w:8");
  assertMerge(["min-h:4", "min-h:8"], "min-h:8");
  assertMerge(["max-w:4", "max-w:8"], "max-w:8");
  assertMerge(["max-h:4", "max-h:8"], "max-h:8");

  assertMerge(["x-size:4", "w:8"], "w:8");
  assertMerge(["w:8", "x-size:4"], "x-size:4");
  assertMerge(["y-size:4", "h:8"], "h:8");
  assertMerge(["h:8", "y-size:4"], "y-size:4");
  assertMerge(["min-x-size:4", "min-w:8"], "min-w:8");
  assertMerge(["min-w:8", "min-x-size:4"], "min-x-size:4");
  assertMerge(["min-y-size:4", "min-h:8"], "min-h:8");
  assertMerge(["min-h:8", "min-y-size:4"], "min-y-size:4");
  assertMerge(["max-x-size:9c", "max-w:8"], "max-w:8");
  assertMerge(["max-w:8", "max-x-size:9c"], "max-x-size:9c");
  assertMerge(["max-y-size:full", "max-h:8"], "max-h:8");
  assertMerge(["max-h:8", "max-y-size:full"], "max-y-size:full");

  assertMerge(["x-size:4!", "w:8"], "x-size:4!");
  assertMerge(["x-size:4@hover", "w:8"], "x-size:4@hover w:8");
  assertMerge(["w:8@hover", "x-size:4@hover"], "x-size:4@hover");
});

describe("v00.52 intrinsic sizing controls", () => {
  assertRule("min-intrinsic-sizing:legacy", ".min-intrinsic-sizing\\:legacy{min-intrinsic-sizing:legacy;}");
  assertRule("min-intrinsic-sizing:zero-if-scroll", ".min-intrinsic-sizing\\:zero-if-scroll{min-intrinsic-sizing:zero-if-scroll;}");
  assertRule("min-intrinsic-sizing:zero-if-extrinsic", ".min-intrinsic-sizing\\:zero-if-extrinsic{min-intrinsic-sizing:zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]", ".min-intrinsic-sizing\\:\\[zero-if-scroll_zero-if-extrinsic\\]{min-intrinsic-sizing:zero-if-scroll zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:$size", ".min-intrinsic-sizing\\:\\$size{min-intrinsic-sizing:var(--size);}");
  assertRule("min-intrinsic-sizing:inherit", ".min-intrinsic-sizing\\:inherit{min-intrinsic-sizing:inherit;}");
  assertRule("min-intrinsic-sizing:none", "");

  assertRule("interpolate-size:numeric-only", ".interpolate-size\\:numeric-only{interpolate-size:numeric-only;}");
  assertRule("interpolate-size:allow-keywords", ".interpolate-size\\:allow-keywords{interpolate-size:allow-keywords;}");
  assertRule("interpolate-size:$mode", ".interpolate-size\\:\\$mode{interpolate-size:var(--mode);}");
  assertRule("interpolate-size:inherit", ".interpolate-size\\:inherit{interpolate-size:inherit;}");
  assertRule("interpolate-size:auto", "");

  assertMerge(["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll"], "min-intrinsic-sizing:zero-if-scroll");
  assertMerge(["interpolate-size:numeric-only", "interpolate-size:allow-keywords"], "interpolate-size:allow-keywords");
});
