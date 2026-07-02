import type { Rule, RuleContext } from "@teacss/core";
import { isArbitrary } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, h, isDefiniteColor, makeStaticRules, splitOpacity } from "../helpers";
import type { Theme } from "../types";

// `stroke:` accepts only a paint: <color> / url() / `context-*` keyword / escape hatch (`[…]` / `$var` /
// global). Anything else (a bare width like `stroke:2`, or an unknown ident) emits nothing.
const SVG_PAINT_KEYWORDS = new Set(["context-fill", "context-stroke"]);
const rawUrlRe = /^url\(.+\)$/i;
const strokePaint = (() => {
  const emit = colorHandler("stroke");
  return ((m: RegExpMatchArray, ctx: RuleContext<Theme>) => {
    const [colorPart] = splitOpacity(m[1]);
    const explicit = isArbitrary(colorPart) || colorPart[0] === "$" || colorPart.includes("(") || (globalKeywords as readonly string[]).includes(colorPart);
    if (explicit || SVG_PAINT_KEYWORDS.has(colorPart) || isDefiniteColor(m[1], ctx.theme)) return emit(m, ctx);
    return undefined;
  }) as never;
})();

const alphaValue = (value: string) => (/^\d*\.\d+$/.test(value) ? value : h.bracket.global.percent.cssvar(value));
const markerValue = (value: string) => h.bracket.cssvar.global(value) ?? (rawUrlRe.test(value) ? value : undefined);

export const svg: Rule<Theme>[] = [
  // fill
  // fill-color (v00.02: renamed `fill:`→`fill-color:` for color-family consistency, pairs with fill-opacity).
  ["fill-color:none", { fill: "none" }],
  [/^fill-color:(.+)$/, colorHandler("fill"), { autocomplete: "fill-color:$colors" }],

  // stroke-color — paint only (maps to `stroke`; v00.02 renamed `stroke:`→`stroke-color:`, pairs with stroke-opacity/stroke-width). Width → stroke-width:.
  ["stroke-color:none", { stroke: "none" }],
  [/^stroke-color:(.+)$/, strokePaint, { autocomplete: "stroke-color:$colors" }],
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
  [/^fill-opacity:(.+)$/, ([, d]) => ({ "fill-opacity": alphaValue(d) }), { autocomplete: "fill-opacity:<percent>" }],
  [/^stroke-opacity:(.+)$/, ([, d]) => ({ "stroke-opacity": alphaValue(d) }), { autocomplete: "stroke-opacity:<percent>" }],

  // fill-rule / clip-rule — `nonzero | evenodd`; paint-order — `normal | [fill || stroke || markers]` (combos via `[…]`).
  ...makeStaticRules("fill-rule", constants.fillRuleValues),
  [/^fill-rule:(.+)$/, ([, s]) => ({ "fill-rule": h.bracket.cssvar.global(s) }), { autocomplete: "fill-rule:[]" }],
  ...makeStaticRules("clip-rule", constants.fillRuleValues),
  [/^clip-rule:(.+)$/, ([, s]) => ({ "clip-rule": h.bracket.cssvar.global(s) }), { autocomplete: "clip-rule:[]" }],
  ...makeStaticRules("paint-order", constants.paintOrderValues),
  [/^paint-order:(.+)$/, ([, s]) => ({ "paint-order": h.bracket.cssvar.global(s) }), { autocomplete: "paint-order:[]" }],

  // SVG marker presentation attributes.
  ...makeStaticRules("svg-marker-start", constants.markerValues, { property: "marker-start" }),
  [/^svg-marker-start:(.+)$/, ([, s]) => ({ "marker-start": markerValue(s) }), { autocomplete: ["svg-marker-start:none", "svg-marker-start:url(#arrow)", "svg-marker-start:[]"] }],
  ...makeStaticRules("svg-marker-mid", constants.markerValues, { property: "marker-mid" }),
  [/^svg-marker-mid:(.+)$/, ([, s]) => ({ "marker-mid": markerValue(s) }), { autocomplete: ["svg-marker-mid:none", "svg-marker-mid:url(#dot)", "svg-marker-mid:[]"] }],
  ...makeStaticRules("svg-marker-end", constants.markerValues, { property: "marker-end" }),
  [/^svg-marker-end:(.+)$/, ([, s]) => ({ "marker-end": markerValue(s) }), { autocomplete: ["svg-marker-end:none", "svg-marker-end:url(#arrow)", "svg-marker-end:[]"] }],

  // SVG filter effects presentation attributes.
  ...makeStaticRules("color-interpolation-filters", constants.colorInterpolationFiltersValues),
  [/^color-interpolation-filters:(.+)$/, ([, s]) => ({ "color-interpolation-filters": h.bracket.cssvar.global(s) }), { autocomplete: ["color-interpolation-filters:auto", "color-interpolation-filters:sRGB", "color-interpolation-filters:linearRGB"] }],
  [/^flood-color:(.+)$/, colorHandler("flood-color"), { autocomplete: "flood-color:$colors" }],
  [/^flood-opacity:(.+)$/, ([, d]) => ({ "flood-opacity": alphaValue(d) }), { autocomplete: "flood-opacity:<percent>" }],
  [/^lighting-color:(.+)$/, colorHandler("lighting-color"), { autocomplete: "lighting-color:$colors" }],
];
