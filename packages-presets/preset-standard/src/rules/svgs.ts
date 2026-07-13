import type { DynamicMatcher, DynamicRule, Rule, RuleMeta } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, isDefiniteColor, makeStaticRules, splitOpacity } from "../helpers";
import {
  cssLengthPercentageRe,
  cssNumberRe,
  cssPercentageRe,
  inferNumericFunction,
  isCssAngleOrZeroValue,
  isCssAngleValue,
  isCssColorValue,
  isCssLengthPercentageValue,
  isCssLengthValue,
  isCssNumberOrPercentageValue,
  isCssWholeValueFunction,
  nonnegativeCssLengthPercentageRe,
  nonnegativeCssNumberRe,
  normalizedCssIdentifier,
  splitTopLevelCommas,
  splitTopLevelWhitespace,
} from "../helpers/css-value-syntax";
import { isBareDashedIdentifier } from "../helpers/merge-value-syntax";
import type { Theme } from "../types";

export { isCssAngleOrZeroValue, isCssAngleValue, isCssLengthValue, isCssNumberOrPercentageValue };

const lineWidthKeywords = new Set(["thin", "medium", "thick"]);

function isSvgColor(value: string, theme: Theme, allowTeaAliases = false): boolean {
  const normalized = value.trim();
  if (isCssColorValue(normalized)) return true;
  if (isCssWholeValueFunction(normalized, (candidate) => isSvgColor(candidate, theme, allowTeaAliases))) return true;
  if (normalized.startsWith("#")) return false;
  const lower = normalizedCssIdentifier(normalized);
  if (allowTeaAliases && (normalized.startsWith("$") || lower === "current")) return true;
  if (normalized.includes("(") || normalized.includes(")")) return false;
  return allowTeaAliases && isDefiniteColor(normalized, theme);
}

function bracketValueForSvgValidation(value: string, normalized: string): string {
  const typePrefix = value.match(/^\[(color|image|length|size|position|quoted|string):/i);
  if (typePrefix?.[1].toLowerCase() === "quoted" || typePrefix?.[1].toLowerCase() === "string") return normalized;

  let base = value.slice(typePrefix?.[0].length ?? 1, -1);
  if (isBareDashedIdentifier(base)) base = `var(${base})`;
  return base
    .replace(/(url\(.*?\))/g, (url) => url.replace(/_/g, "\\_"))
    .replace(/(^|[^\\])_/g, "$1 ")
    .replace(/\\_/g, "_");
}

function svgColorHandler(property: "fill-color" | "stroke-color"): DynamicMatcher<Theme> {
  const emitColor = colorHandler(property);
  return (match, context) => {
    const [colorPart, opacity] = splitOpacity(match[1]);
    if (opacity != null && !/^\d{1,3}$/.test(opacity)) return undefined;
    if (h.global(colorPart) != null && opacity == null) return emitColor(match, context);
    const arbitrary = h.bracket(colorPart);
    const raw = arbitrary ?? colorPart;
    const validationValue = arbitrary == null ? raw : bracketValueForSvgValidation(colorPart, arbitrary);
    const colors = splitTopLevelCommas(validationValue);
    if ((property === "fill-color" && colors.length !== 1) || (opacity != null && colors.length !== 1) || !colors.every((color) => isSvgColor(color, context.theme, arbitrary == null))) return undefined;
    return emitColor(match, context);
  };
}

const markerValue = (value: string) => {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (value === "none") return value;
  const arbitrary = h.bracket(value);
  return h.url(arbitrary ?? value);
};

function isNonnegativeLengthPercentage(value: string): boolean {
  if (isCssWholeValueFunction(value, isNonnegativeLengthPercentage)) return true;
  if (cssNumberRe.test(value)) return Number(value) === 0;
  if (nonnegativeCssLengthPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set(), false, true);
  return type === "unknown" || type === "length" || type === "percentage" || type === "length-percentage";
}

function nonnegativeStrokeWidth(value: string) {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (h.global(arbitrary) != null) return arbitrary;
    const widths = splitTopLevelCommas(arbitrary);
    return widths.length > 0 && widths.every((width) => lineWidthKeywords.has(width) || isNonnegativeLengthPercentage(width)) ? arbitrary : undefined;
  }
  const escaped = h.cssvar.global(value);
  if (escaped != null) return escaped;
  if (value.startsWith("-")) return;
  if (nonnegativeCssNumberRe.test(value)) return `${value}px`;
  if ((constants.strokeWidthValues as readonly string[]).includes(value)) return value;
  if (nonnegativeCssLengthPercentageRe.test(value)) return value;
  const resolved = h.fraction.number(value);
  return typeof resolved === "string" && resolved.startsWith("-") ? undefined : resolved;
}

function nonnegativeDasharray(value: string) {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (isCssWholeValueFunction(arbitrary)) return arbitrary;
    const groups = splitTopLevelCommas(arbitrary);
    if (groups.some((group) => !group)) return undefined;
    const components = groups.flatMap(splitTopLevelWhitespace);
    return components.length > 0 && components.every(isNonnegativeLengthPercentage) ? arbitrary : undefined;
  }
  const escaped = h.cssvar.global.none(value);
  if (escaped != null) return escaped;
  if (nonnegativeCssNumberRe.test(value)) return `${value}px`;
  return nonnegativeCssLengthPercentageRe.test(value) ? value : undefined;
}

function strokeDashoffset(value: string) {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssLengthPercentageValue(arbitrary) ? arbitrary : undefined;
  if (cssNumberRe.test(value)) return `${value}px`;
  return cssLengthPercentageRe.test(value) ? value : undefined;
}

function strokeMiterlimit(value: string) {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    if (cssNumberRe.test(arbitrary)) return Number(arbitrary) >= 1 ? arbitrary : undefined;
    const type = inferNumericFunction(arbitrary, new Set());
    return type === "number" || type === "unknown" ? arbitrary : undefined;
  }
  const escaped = h.cssvar.global(value);
  if (escaped != null) return escaped;
  return nonnegativeCssNumberRe.test(value) && Number(value) >= 1 ? value : undefined;
}

function svgOpacity(value: string) {
  const indirect = h.global(value) ?? h.cssvar(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssNumberOrPercentageValue(arbitrary) ? arbitrary : undefined;
  if (cssPercentageRe.test(value)) return value;
  if (!cssNumberRe.test(value)) return undefined;
  return value.includes(".") || /e/i.test(value) ? value : `${value}%`;
}

function globalValueRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: h.bracket.cssvar.global(value) }), { autocomplete }];
}

function markerRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: markerValue(value) }), { autocomplete }];
}

export const svgs: Rule<Theme>[] = [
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

  // Current Fill and Stroke longhands. `fill-color` accepts one color;
  // `stroke-color` accepts a comma-separated color list. Legacy paint values
  // (`none`, url(), context-fill/context-stroke) belong to the shorthands and
  // intentionally do not pass through these color-only utilities.
  [/^fill-color:(.+)$/, svgColorHandler("fill-color"), { autocomplete: "fill-color:$colors" }],
  [/^stroke-color:(.+)$/, svgColorHandler("stroke-color"), { autocomplete: "stroke-color:$colors" }],
  [/^stroke-width:(.+)$/, ([, b]) => ({ "stroke-width": nonnegativeStrokeWidth(b) }), { autocomplete: ["stroke-width:<num>", "stroke-width:thin", "stroke-width:medium", "stroke-width:thick"] }],
  // stroke-dasharray / stroke-dashoffset — standard names; number/list/none, arbitrary/$var/global.
  [/^stroke-dasharray:(.+)$/, ([, s]) => ({ "stroke-dasharray": nonnegativeDasharray(s) }), { autocomplete: ["stroke-dasharray:<num>", "stroke-dasharray:none"] }],
  [/^stroke-dashoffset:(.+)$/, ([, s]) => ({ "stroke-dashoffset": strokeDashoffset(s) }), { autocomplete: "stroke-dashoffset:<num>" }],
  globalValueRule(/^stroke-linecap:(.+)$/, "stroke-linecap", "stroke-linecap:[]"),
  globalValueRule(/^stroke-linejoin:(.+)$/, "stroke-linejoin", "stroke-linejoin:[]"),
  [/^stroke-miterlimit:(.+)$/, ([, s]) => ({ "stroke-miterlimit": strokeMiterlimit(s) }), { autocomplete: "stroke-miterlimit:<num>" }],

  // fill-opacity / stroke-opacity — `<alpha-value>`: a bare decimal stays as-is, otherwise number → `%` (same as `opacity:`).
  [/^fill-opacity:(.+)$/, ([, d]) => ({ "fill-opacity": svgOpacity(d) }), { autocomplete: "fill-opacity:<percent>" }],
  [/^stroke-opacity:(.+)$/, ([, d]) => ({ "stroke-opacity": svgOpacity(d) }), { autocomplete: "stroke-opacity:<percent>" }],
  globalValueRule(/^fill-rule:(.+)$/, "fill-rule", "fill-rule:[]"),
  globalValueRule(/^clip-rule:(.+)$/, "clip-rule", "clip-rule:[]"),
  globalValueRule(/^paint-order:(.+)$/, "paint-order", "paint-order:[]"),
  markerRule(/^svg-marker-start:(.+)$/, "marker-start", ["svg-marker-start:none", "svg-marker-start:url(#arrow)", "svg-marker-start:[]"]),
  markerRule(/^svg-marker-mid:(.+)$/, "marker-mid", ["svg-marker-mid:none", "svg-marker-mid:url(#dot)", "svg-marker-mid:[]"]),
  markerRule(/^svg-marker-end:(.+)$/, "marker-end", ["svg-marker-end:none", "svg-marker-end:url(#arrow)", "svg-marker-end:[]"]),
];
