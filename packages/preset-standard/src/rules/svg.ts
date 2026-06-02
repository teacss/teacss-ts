import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * SVG utilities (teasim/Master CSS "SVG" group): fill, stroke (color or width),
 * stroke-width, stroke-array (dasharray), stroke-offset (dashoffset), stroke-cap
 * (linecap), stroke-join (linejoin).
 *
 * `fill:` / `stroke:` colors reuse colorHandler. `stroke:<number>` is a width;
 * `stroke:<color>` is the stroke color.
 */
export const svg: Rule<Theme>[] = [
  // fill
  ["fill:none", { fill: "none" }],
  [/^fill:(.+)$/, colorHandler("fill"), { autocomplete: "fill:$colors" }],

  // stroke: none / width (numeric) / color
  ["stroke:none", { stroke: "none" }],
  [
    /^stroke:(.+)$/,
    ((m: RegExpMatchArray, ctx: RuleContext<Theme>): CSSObject | undefined => {
      const v = m[1];
      // bare number / fraction → stroke-width (NOT bracketed colors like [#abc])
      const n = h.fraction.number(v);
      if (n != null) return { "stroke-width": n };
      // otherwise color (palette / [..] / $x / current)
      return colorHandler("stroke")(m, ctx) as CSSObject;
    }) as never,
    { autocomplete: "stroke:$colors" },
  ],
  [/^stroke-width:(.+)$/, ([, b]) => ({ "stroke-width": h.bracket.cssvar.global.fraction.number(b) }), { autocomplete: "stroke-width:<num>" }],
  [/^stroke-array:(.+)$/, ([, s]) => ({ "stroke-dasharray": h.bracket.cssvar.global.number(s) }), { autocomplete: "stroke-array:<num>" }],
  [/^stroke-offset:(.+)$/, ([, s]) => ({ "stroke-dashoffset": h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "stroke-offset:<num>" }],

  ...makeStaticRules(false, "stroke-cap", constants.strokeLinecapValues, { property: "stroke-linecap", valueMap: { auto: "butt" } }),
  ...makeStaticRules(false, "stroke-join", constants.strokeLinejoinValues, { property: "stroke-linejoin", valueMap: { auto: "miter", clip: "miter-clip" } }),
];
