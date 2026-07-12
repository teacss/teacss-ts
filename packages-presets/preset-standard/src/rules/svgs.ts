import type { DynamicMatcher, DynamicRule, Rule, RuleMeta } from "@teacss/core";
import { isArbitrary } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, isDefiniteColor, makeStaticRules, splitOpacity } from "../helpers";
import type { Theme } from "../types";

// `stroke:` accepts only a paint: <color> / url() / `context-*` keyword / escape hatch (`[…]` / `$var` /
// global). Anything else (a bare width like `stroke:2`, or an unknown ident) emits nothing.
const SVG_PAINT_KEYWORDS = new Set(["context-fill", "context-stroke"]);
const emitStrokePaint = colorHandler("stroke");
const strokePaint: DynamicMatcher<Theme> = (match, context) => {
  const [colorPart] = splitOpacity(match[1]);
  const explicit = isArbitrary(colorPart) || colorPart[0] === "$" || colorPart.includes("(") || h.global(colorPart) != null;
  if (explicit || SVG_PAINT_KEYWORDS.has(colorPart) || isDefiniteColor(match[1], context.theme)) return emitStrokePaint(match, context);
  return undefined;
};

const markerValue = (value: string) => h.bracket.cssvar.global.url(value);

function globalValueRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: h.bracket.cssvar.global(value) }), { autocomplete }];
}

function markerRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: markerValue(value) }), { autocomplete }];
}

export const svgs: Rule<Theme>[] = [
  // fill
  // fill-color (v00.02: renamed `fill:`→`fill-color:` for color-family consistency, pairs with fill-opacity).
  ["fill-color:none", { fill: "none" }],

  // stroke-linecap / stroke-linejoin — standard names; enums static, arbitrary/$var/global via the dynamic fallback.
  ...makeStaticRules("stroke-linecap", constants.strokeLinecapValues),
  ...makeStaticRules("stroke-linejoin", constants.strokeLinejoinValues),

  // fill-rule / clip-rule — `nonzero | evenodd`; paint-order — `normal | [fill || stroke || markers]` (combos via `[…]`).
  ...makeStaticRules("fill-rule", constants.fillRuleValues),
  ...makeStaticRules("clip-rule", constants.fillRuleValues),
  ...makeStaticRules("paint-order", constants.paintOrderValues),

  // SVG marker presentation attributes.
  ...makeStaticRules("svg-marker-start", constants.markerValues, { property: "marker-start" }),
  ...makeStaticRules("svg-marker-mid", constants.markerValues, { property: "marker-mid" }),
  ...makeStaticRules("svg-marker-end", constants.markerValues, { property: "marker-end" }),

  // stroke-color — paint only (maps to `stroke`; v00.02 renamed `stroke:`→`stroke-color:`, pairs with stroke-opacity/stroke-width). Width → stroke-width:.
  ["stroke-color:none", { stroke: "none" }],
  [/^fill-color:(.+)$/, colorHandler("fill"), { autocomplete: "fill-color:$colors" }],
  [/^stroke-color:(.+)$/, strokePaint, { autocomplete: "stroke-color:$colors" }],
  [/^stroke-width:(.+)$/, ([, b]) => ({ "stroke-width": h.bracket.cssvar.global.fraction.number(b) }), { autocomplete: "stroke-width:<num>" }],
  // stroke-dasharray / stroke-dashoffset — standard names; number/list/none, arbitrary/$var/global.
  [/^stroke-dasharray:(.+)$/, ([, s]) => ({ "stroke-dasharray": h.bracket.cssvar.global.none.number(s) }), { autocomplete: ["stroke-dasharray:<num>", "stroke-dasharray:none"] }],
  [/^stroke-dashoffset:(.+)$/, ([, s]) => ({ "stroke-dashoffset": h.bracket.cssvar.global.px.numberWithUnit(s) }), { autocomplete: "stroke-dashoffset:<num>" }],
  globalValueRule(/^stroke-linecap:(.+)$/, "stroke-linecap", "stroke-linecap:[]"),
  globalValueRule(/^stroke-linejoin:(.+)$/, "stroke-linejoin", "stroke-linejoin:[]"),
  [/^stroke-miterlimit:(.+)$/, ([, s]) => ({ "stroke-miterlimit": h.bracket.cssvar.global.number(s) }), { autocomplete: "stroke-miterlimit:<num>" }],

  // fill-opacity / stroke-opacity — `<alpha-value>`: a bare decimal stays as-is, otherwise number → `%` (same as `opacity:`).
  [/^fill-opacity:(.+)$/, ([, d]) => ({ "fill-opacity": h.bracket.global.alpha.cssvar(d) }), { autocomplete: "fill-opacity:<percent>" }],
  [/^stroke-opacity:(.+)$/, ([, d]) => ({ "stroke-opacity": h.bracket.global.alpha.cssvar(d) }), { autocomplete: "stroke-opacity:<percent>" }],
  globalValueRule(/^fill-rule:(.+)$/, "fill-rule", "fill-rule:[]"),
  globalValueRule(/^clip-rule:(.+)$/, "clip-rule", "clip-rule:[]"),
  globalValueRule(/^paint-order:(.+)$/, "paint-order", "paint-order:[]"),
  markerRule(/^svg-marker-start:(.+)$/, "marker-start", ["svg-marker-start:none", "svg-marker-start:url(#arrow)", "svg-marker-start:[]"]),
  markerRule(/^svg-marker-mid:(.+)$/, "marker-mid", ["svg-marker-mid:none", "svg-marker-mid:url(#dot)", "svg-marker-mid:[]"]),
  markerRule(/^svg-marker-end:(.+)$/, "marker-end", ["svg-marker-end:none", "svg-marker-end:url(#arrow)", "svg-marker-end:[]"]),
];
