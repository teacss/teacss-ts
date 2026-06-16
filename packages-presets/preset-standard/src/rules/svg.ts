import type { CSSObject, Rule, RuleContext } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * SVG utilities: fill, stroke (paint or width), stroke-width, stroke-array (dasharray),
 * stroke-offset (dashoffset), stroke-cap (linecap), stroke-join (linejoin),
 * fill-opacity / stroke-opacity, fill-rule / clip-rule, paint-order, stroke-miterlimit.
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
  // stroke-dasharray / stroke-dashoffset — standard names; number/list/none, arbitrary/$var/global.
  [/^stroke-dasharray:(.+)$/, ([, s]) => ({ "stroke-dasharray": h.bracket.cssvar.global.none.number(s) }), { autocomplete: ["stroke-dasharray:<num>", "stroke-dasharray:none"] }],
  [/^stroke-dashoffset:(.+)$/, ([, s]) => ({ "stroke-dashoffset": h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "stroke-dashoffset:<num>" }],

  // stroke-linecap / stroke-linejoin — standard names; enums static, arbitrary/$var/global via the dynamic fallback.
  ...makeStaticRules("stroke-linecap", constants.strokeLinecapValues),
  [/^stroke-linecap:(.+)$/, ([, s]) => ({ "stroke-linecap": h.bracket.cssvar.global(s) }), { autocomplete: "stroke-linecap:[]" }],
  ...makeStaticRules("stroke-linejoin", constants.strokeLinejoinValues),
  [/^stroke-linejoin:(.+)$/, ([, s]) => ({ "stroke-linejoin": h.bracket.cssvar.global(s) }), { autocomplete: "stroke-linejoin:[]" }],
  [/^stroke-miterlimit:(.+)$/, ([, s]) => ({ "stroke-miterlimit": h.bracket.cssvar.global.number(s) }), { autocomplete: "stroke-miterlimit:<num>" }],

  // fill-opacity / stroke-opacity — `<alpha-value>`: a bare decimal stays as-is, otherwise number → `%` (same as `opacity:`).
  [/^fill-opacity:(.+)$/, ([, d]) => ({ "fill-opacity": /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: "fill-opacity:<percent>" }],
  [/^stroke-opacity:(.+)$/, ([, d]) => ({ "stroke-opacity": /^\d*\.\d+$/.test(d) ? d : h.bracket.global.percent.cssvar(d) }), { autocomplete: "stroke-opacity:<percent>" }],

  // fill-rule / clip-rule — `nonzero | evenodd`; paint-order — `normal | [fill || stroke || markers]` (combos via `[…]`).
  ...makeStaticRules("fill-rule", constants.fillRuleValues),
  [/^fill-rule:(.+)$/, ([, s]) => ({ "fill-rule": h.bracket.cssvar.global(s) }), { autocomplete: "fill-rule:[]" }],
  ...makeStaticRules("clip-rule", constants.fillRuleValues),
  [/^clip-rule:(.+)$/, ([, s]) => ({ "clip-rule": h.bracket.cssvar.global(s) }), { autocomplete: "clip-rule:[]" }],
  ...makeStaticRules("paint-order", constants.paintOrderValues),
  [/^paint-order:(.+)$/, ([, s]) => ({ "paint-order": h.bracket.cssvar.global(s) }), { autocomplete: "paint-order:[]" }],
];
