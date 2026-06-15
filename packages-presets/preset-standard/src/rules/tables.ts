import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Table utilities: border-collapse,
 * border-spacing (bsp, spacing scale + x/y axes), table-layout, caption-side,
 * empty-cells.
 */
function bspValue(theme: Theme, s: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.spacing.auto.fraction.rem(s);
}

export const tables: Rule<Theme>[] = [
  // Enum properties: keyword/global statics + a dynamic fallback for arbitrary `[…]` / `$var`.
  // Bare keyword shorthands: `border-collapse` → collapse, `border-separate` → separate.
  ["border-collapse", { "border-collapse": "collapse" }],
  ["border-separate", { "border-collapse": "separate" }],
  ...makeStaticRules("border-collapse", constants.borderCollapseValues),
  [/^border-collapse:(.+)$/, ([, s]) => ({ "border-collapse": h.bracket.cssvar.global(s) }), { autocomplete: "border-collapse:[]" }],
  // Full name only — no `table:` abbrev (it isn't a CSS property and reads as a `table` shorthand).
  ...makeStaticRules("table-layout", constants.tableLayoutValues),
  [/^table-layout:(.+)$/, ([, s]) => ({ "table-layout": h.bracket.cssvar.global(s) }), { autocomplete: "table-layout:[]" }],
  // Full name only — no `caption:` abbrev (reads as a `caption` shorthand, not a CSS property).
  ...makeStaticRules("caption-side", constants.captionSideValues),
  [/^caption-side:(.+)$/, ([, s]) => ({ "caption-side": h.bracket.cssvar.global(s) }), { autocomplete: "caption-side:[]" }],
  // `cells-empty:` (not `empty-cells:`) — the `empty` token is consumed by the `:empty` pseudo variant,
  // so the full CSS name can't be a prefix; `cells-empty:` is the canonical prefix for `empty-cells`.
  ...makeStaticRules("cells-empty", constants.emptyCellsValues, { property: "empty-cells" }),
  [/^cells-empty:(.+)$/, ([, s]) => ({ "empty-cells": h.bracket.cssvar.global(s) }), { autocomplete: "cells-empty:[]" }],

  // border-spacing / bsp (spacing scale, x/y axes)
  [
    /^(?:border-spacing|bsp)-([xy]):(.+)$/,
    (([, d, s]: string[], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const v = bspValue(theme, s);
      if (v == null) return;
      return { [`--T-bsp-${d}`]: v, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
    }) as never,
    { autocomplete: ["(border-spacing|bsp)-(x|y):$spacing"] },
  ],
  [
    /^(?:border-spacing|bsp):(.+)$/,
    (([, s]: string[], { theme }: RuleContext<Theme>): CSSObject | undefined => {
      const v = bspValue(theme, s);
      if (v == null) return;
      return { "--T-bsp-x": v, "--T-bsp-y": v, "border-spacing": "var(--T-bsp-x, 0) var(--T-bsp-y, 0)" };
    }) as never,
    { autocomplete: ["(border-spacing|bsp):$spacing"] },
  ],
];
