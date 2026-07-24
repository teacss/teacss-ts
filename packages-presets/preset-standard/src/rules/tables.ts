import type { CSSObject, DynamicMatcher, Rule } from "@teacss/core";
import { h, makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { makeGlobalStaticRules, resolveThemeVariable } from "../helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * Table utilities: border-collapse,
 * border-spacing (bsp, spacing scale + x/y axes), table-layout, caption-side,
 * empty-cells.
 */
function resolveBorderSpacingValue(theme: Theme, value: string): string | number | undefined {
  if (value === "auto" || value.startsWith("-")) return;
  return resolveThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.global.spacing.fraction.rem(value);
}

function isBorderSpacingLength(value: string | number): boolean {
  return typeof value === "number" ? value >= 0 : isCssLengthValue(value) && !isNegativeNumericLiteral(value);
}

function borderSpacingDeclarations(value: string | number | readonly [string, string], axis?: string): CSSObject | undefined {
  if (axis != null) {
    if (Array.isArray(value) || !isBorderSpacingLength(value as string | number)) return;
    return { [`--T-bsp-${axis}`]: value as string | number, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
  }
  if (Array.isArray(value)) return { "--T-bsp-x": value[0], "--T-bsp-y": value[1], "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
  if (!isBorderSpacingLength(value as string | number)) return;
  return { "--T-bsp-x": value as string | number, "--T-bsp-y": value as string | number, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
}

const borderSpacingAxis: DynamicMatcher<Theme> = ([, axis, size], { theme }) => {
  const value = resolveBorderSpacingValue(theme, size);
  return value == null ? undefined : borderSpacingDeclarations(value, axis);
};

const borderSpacing: DynamicMatcher<Theme> = ([, size], { theme }) => {
  const global = h.global(size);
  if (global != null) return { "border-spacing": global };
  const value = resolveBorderSpacingValue(theme, size);
  if (value == null) return;
  if (typeof value === "string") {
    const components = splitTopLevelWhitespace(value);
    if (components.length === 2 && components.every(isBorderSpacingLength)) return borderSpacingDeclarations(components as [string, string]);
    if (components.length !== 1) return;
  }
  return borderSpacingDeclarations(value);
};

export const tables: Rule<Theme>[] = [
  // Enum properties: keyword/global statics + a dynamic fallback for arbitrary `[…]` / `$var`.
  ...makeGlobalStaticRules("border-collapse", constants.borderCollapseValues),
  // Full name only — no `table:` abbrev (it isn't a CSS property and reads as a `table` shorthand).
  ...makeGlobalStaticRules("table-layout", constants.tableLayoutValues),
  // Full name only — no `caption:` abbrev (reads as a `caption` shorthand, not a CSS property).
  ...makeGlobalStaticRules("caption-side", constants.captionSideValues),
  ...makeGlobalStaticRules("empty-cells", constants.emptyCellsValues),
  makeGlobalValueRule(/^border-collapse:(.+)$/, "border-collapse", "border-collapse:[]"),
  makeGlobalValueRule(/^table-layout:(.+)$/, "table-layout", "table-layout:[]"),
  makeGlobalValueRule(/^caption-side:(.+)$/, "caption-side", "caption-side:[]"),
  makeGlobalValueRule(/^empty-cells:(.+)$/, "empty-cells", "empty-cells:[]"),

  // border-spacing / bsp (spacing scale, x/y axes)
  [/^border-spacing-([xy]):(.+)$/, borderSpacingAxis, { autocomplete: ["border-spacing-(x|y):$spacing"] }],
  [/^border-spacing:(.+)$/, borderSpacing, { autocomplete: ["border-spacing:$spacing"] }],
];
