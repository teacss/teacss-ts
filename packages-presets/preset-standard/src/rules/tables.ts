import type { CSSObject, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Table utilities: border-collapse,
 * border-spacing (bsp, spacing scale + x/y axes), table-layout, caption-side,
 * empty-cells.
 */
function resolveBorderSpacingValue(theme: Theme, value: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.global.spacing.auto.fraction.rem(value);
}

function borderSpacingDeclarations(value: string | number, axis?: string): CSSObject {
  if (axis != null) return { [`--T-bsp-${axis}`]: value, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
  return { "--T-bsp-x": value, "--T-bsp-y": value, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
}

const borderSpacingAxis: DynamicMatcher<Theme> = ([, axis, size], { theme }) => {
  const value = resolveBorderSpacingValue(theme, size);
  return value == null ? undefined : borderSpacingDeclarations(value, axis);
};

const borderSpacing: DynamicMatcher<Theme> = ([, size], { theme }) => {
  const value = resolveBorderSpacingValue(theme, size);
  return value == null ? undefined : borderSpacingDeclarations(value);
};

export const tables: Rule<Theme>[] = [
  // Enum properties: keyword/global statics + a dynamic fallback for arbitrary `[…]` / `$var`.
  // Bare keyword shorthands: `border-collapse` → collapse, `border-separate` → separate.
  ["border-collapse", { "border-collapse": "collapse" }],
  ["border-separate", { "border-collapse": "separate" }],
  ...makeStaticRules("border-collapse", constants.borderCollapseValues),
  // Full name only — no `table:` abbrev (it isn't a CSS property and reads as a `table` shorthand).
  ...makeStaticRules("table-layout", constants.tableLayoutValues),
  // Full name only — no `caption:` abbrev (reads as a `caption` shorthand, not a CSS property).
  ...makeStaticRules("caption-side", constants.captionSideValues),
  // `cells-empty:` (not `empty-cells:`) — the `empty` token is consumed by the `:empty` pseudo variant,
  // so the full CSS name can't be a prefix; `cells-empty:` is the canonical prefix for `empty-cells`.
  ...makeStaticRules("cells-empty", constants.emptyCellsValues, { property: "empty-cells" }),
  [/^border-collapse:(.+)$/, ([, s]) => ({ "border-collapse": h.bracket.cssvar.global(s) }), { autocomplete: "border-collapse:[]" }],
  [/^table-layout:(.+)$/, ([, s]) => ({ "table-layout": h.bracket.cssvar.global(s) }), { autocomplete: "table-layout:[]" }],
  [/^caption-side:(.+)$/, ([, s]) => ({ "caption-side": h.bracket.cssvar.global(s) }), { autocomplete: "caption-side:[]" }],
  [/^cells-empty:(.+)$/, ([, s]) => ({ "empty-cells": h.bracket.cssvar.global(s) }), { autocomplete: "cells-empty:[]" }],

  // border-spacing / bsp (spacing scale, x/y axes)
  [/^border-spacing-([xy]):(.+)$/, borderSpacingAxis, { autocomplete: ["border-spacing-(x|y):$spacing"] }],
  [/^border-spacing:(.+)$/, borderSpacing, { autocomplete: ["border-spacing:$spacing"] }],
];
