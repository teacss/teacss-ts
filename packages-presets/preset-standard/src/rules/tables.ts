import type { CSSObject, DynamicMatcher, Rule } from "@teacss/core";
import { defineProperty, h, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Table utilities: border-collapse,
 * border-spacing (bsp, spacing scale + x/y axes), table-layout, caption-side,
 * empty-cells.
 */
function resolveBorderSpacingValue(theme: Theme, value: string): string | number | undefined {
  if (value === "auto" || value.startsWith("-")) return;
  return resolveStandardThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.global.spacing.rem(value);
}

function isBorderSpacingLength(value: string | number): boolean {
  return typeof value === "number" ? value >= 0 : isCssLengthValue(value) && !isNegativeNumericLiteral(value);
}

function borderSpacingAxisDeclarations(value: string | number, axis: string): CSSObject | undefined {
  if (!isBorderSpacingLength(value)) return;
  return { [`--T-bsp-${axis}`]: value, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
}

const borderSpacingProperties = [defineProperty("--T-bsp-x"), defineProperty("--T-bsp-y")];

const borderSpacingAxis: DynamicMatcher<Theme> = ([, axis, size], { theme }) => {
  const arbitrary = h.bracket(size);
  // Raw escape hatch: structural checks plus the single-value slot budget.
  if (arbitrary != null) {
    if (splitTopLevelWhitespace(arbitrary).length !== 1) return;
    return [{ [`--T-bsp-${axis}`]: arbitrary, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" }, ...borderSpacingProperties];
  }
  const value = resolveBorderSpacingValue(theme, size);
  const declarations = value == null ? undefined : borderSpacingAxisDeclarations(value, axis);
  return declarations == null ? undefined : [declarations, ...borderSpacingProperties];
};

const borderSpacing: DynamicMatcher<Theme> = ([, size], { theme }) => {
  const escaped = h.bracket.cssvar.global(size);
  if (escaped != null) return { "border-spacing": escaped };
  if (size === "auto" || size.startsWith("-")) return;
  const value = resolveStandardThemeVariable(theme, "spacing", size) ?? h.spacing.rem(size);
  if (value == null) return;
  const components = typeof value === "number" ? [value] : splitTopLevelWhitespace(value);
  if (components.length === 0 || components.length > 2 || !components.every(isBorderSpacingLength)) return;
  return { "border-spacing": value };
};

export const tables: Rule<Theme>[] = [
  // Enum properties: static ordinary keywords plus dynamic CSS-wide / arbitrary / `$var` fallbacks.
  ...makeGlobalRules("border-collapse", constants.borderCollapseValues),
  // Full name only — no `table:` abbrev (it isn't a CSS property and reads as a `table` shorthand).
  ...makeGlobalRules("table-layout", constants.tableLayoutValues),
  // Full name only — no `caption:` abbrev (reads as a `caption` shorthand, not a CSS property).
  ...makeGlobalRules("caption-side", constants.captionSideValues),
  ...makeGlobalRules("empty-cells", constants.emptyCellsValues),
  makeGlobalValueRule(/^border-collapse:(.+)$/, "border-collapse", "border-collapse:[]"),
  makeGlobalValueRule(/^table-layout:(.+)$/, "table-layout", "table-layout:[]"),
  makeGlobalValueRule(/^caption-side:(.+)$/, "caption-side", "caption-side:[]"),
  makeGlobalValueRule(/^empty-cells:(.+)$/, "empty-cells", "empty-cells:[]"),

  // The root owns the complete native property; explicit x/y axes compose.
  [/^border-spacing:(.+)$/, borderSpacing, { autocomplete: ["border-spacing:$spacing"] }],
  [/^border-spacing-([xy]):(.+)$/, borderSpacingAxis, { autocomplete: ["border-spacing-(x|y):$spacing"] }],
];
