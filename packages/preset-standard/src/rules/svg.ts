import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * SVG utilities: fill, stroke (paint or width), stroke-width, stroke-array (dasharray),
 * stroke-offset (dashoffset), stroke-cap (linecap), stroke-join (linejoin).
 *
 * `fill:`/`stroke:` paint reuse colorHandler. `stroke:` is overloaded (width vs paint): it
 * dispatches only unambiguous values (bare number/fraction → width; color/paint keyword →
 * stroke). `$var`/`[…]`/globals are ambiguous → nothing; use `stroke-width:` / `stroke-color:`.
 */
// `stroke:`'s overload can't tell a var/bracket apart as width-or-paint → those use the explicit prefixes.
const isAmbiguous = (v: string) => v[0] === "$" || v[0] === "[" || (globalKeywords as readonly string[]).includes(v);

export const svg: Rule<Theme>[] = [
  // fill
  ["fill:none", { fill: "none" }],
  [/^fill:(.+)$/, colorHandler("fill"), { autocomplete: "fill:$colors" }],

  // stroke: overloaded — none / width (bare number/fraction) / paint (color). Ambiguous → stroke-width: / stroke-color:.
  ["stroke:none", { stroke: "none" }],
  [
    /^stroke:(.+)$/,
    ((m: RegExpMatchArray, ctx: RuleContext<Theme>): CSSObject | undefined => {
      const v = m[1];
      if (isAmbiguous(v)) return undefined; // width-or-paint ambiguous → use stroke-width: / stroke-color:
      const n = h.fraction.number(v);
      if (n != null) return { "stroke-width": n }; // bare number / fraction → width
      return colorHandler("stroke")(m, ctx) as CSSObject; // color / paint keyword → stroke
    }) as never,
    { autocomplete: "stroke:$colors" },
  ],
  // stroke-color: the explicit paint escape (full grammar incl $var/[…]/url) → the `stroke` property.
  [/^stroke-color:(.+)$/, colorHandler("stroke"), { autocomplete: "stroke-color:$colors" }],
  [/^stroke-width:(.+)$/, ([, b]) => ({ "stroke-width": h.bracket.cssvar.global.fraction.number(b) }), { autocomplete: "stroke-width:<num>" }],
  // stroke-dasharray / stroke-dashoffset — standard full name + abbrev (stroke-array / stroke-offset).
  [/^(?:stroke-dasharray|stroke-array):(.+)$/, ([, s]) => ({ "stroke-dasharray": h.bracket.cssvar.global.none.number(s) }), { autocomplete: ["stroke-dasharray:<num>", "stroke-dasharray:none"] }],
  [/^(?:stroke-dashoffset|stroke-offset):(.+)$/, ([, s]) => ({ "stroke-dashoffset": h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "stroke-dashoffset:<num>" }],

  // stroke-linecap / stroke-linejoin — standard full name + abbrev (stroke-cap / stroke-join); enums static, arbitrary/$var/global via the dynamic fallback.
  ...makeStaticRules(["stroke-linecap", "stroke-cap"], constants.strokeLinecapValues, { property: "stroke-linecap", valueMap: { auto: "butt" } }),
  [/^(?:stroke-linecap|stroke-cap):(.+)$/, ([, s]) => ({ "stroke-linecap": h.bracket.cssvar.global(s) }), { autocomplete: "stroke-linecap:[]" }],
  ...makeStaticRules(["stroke-linejoin", "stroke-join"], constants.strokeLinejoinValues, { property: "stroke-linejoin", valueMap: { auto: "miter", clip: "miter-clip" } }),
  [/^(?:stroke-linejoin|stroke-join):(.+)$/, ([, s]) => ({ "stroke-linejoin": h.bracket.cssvar.global(s) }), { autocomplete: "stroke-linejoin:[]" }],
];
