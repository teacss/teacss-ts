import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * SVG utilities: fill, stroke (paint), stroke-width, stroke-array (dasharray),
 * stroke-offset (dashoffset), stroke-cap (linecap), stroke-join (linejoin),
 * fill-opacity / stroke-opacity, fill-rule / clip-rule, paint-order, stroke-miterlimit.
 *
 * `fill:`/`stroke:` are paint prefixes (reuse colorHandler) — each maps 1:1 to its property
 * (no value-dispatch overload, v00.01). Stroke width is the separate `stroke-width:` prefix.
 */
export const svg: Rule<Theme>[] = [
  // fill
  ["fill:none", { fill: "none" }],
  [/^fill:(.+)$/, colorHandler("fill"), { autocomplete: "fill:$colors" }],

  // stroke — paint only (1:1 to the `stroke` property; mirrors `fill:`). Width → stroke-width:.
  ["stroke:none", { stroke: "none" }],
  [/^stroke:(.+)$/, colorHandler("stroke"), { autocomplete: "stroke:$colors" }],
  // stroke-color: explicit paint alias (now redundant with `stroke:`; removed in the abbreviation-dedup round).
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
