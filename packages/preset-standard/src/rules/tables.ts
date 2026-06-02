import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Table utilities (teasim/Master CSS "Table" group): border-collapse,
 * border-spacing (bsp, spacing scale + x/y axes), table-layout, caption-side,
 * empty-cells.
 */
function bspValue(theme: Theme, s: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.spacing.auto.fraction.rem(s);
}

export const tables: Rule<Theme>[] = [
  ...makeStaticRules(false, "border-collapse", constants.borderCollapseValues),
  ...makeStaticRules("table", "table-layout", constants.tableLayoutValues),
  ...makeStaticRules("caption", "caption-side", constants.captionSideValues),
  // `cells-empty:` (not `empty-cells:`) — `empty-` collides with the `:empty` pseudo variant.
  ...makeStaticRules(false, "cells-empty", constants.emptyCellsValues, { property: "empty-cells" }),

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
