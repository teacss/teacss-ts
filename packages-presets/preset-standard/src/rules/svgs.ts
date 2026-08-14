import type { DynamicMatcher, DynamicRule, Rule, RuleMeta } from "@teacss/core";
import { h, isBareDashedIdentifier, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { cssNamedColors } from "@teacss/rule-helpers/constants";
import {
  cssLengthPercentageRe,
  cssNumberRe,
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
} from "@teacss/rule-helpers/css-value-syntax";
import { isValidOpacityModifier, resolveAlphaValue, splitOpacity } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { colorHandler, isDefiniteColor } from "../helpers";
import { colors as defaultColors } from "../themes/colors";
import type { Theme } from "../types";

export { isCssAngleOrZeroValue, isCssAngleValue, isCssLengthValue, isCssNumberOrPercentageValue };

const barePaletteColorKeywords = Object.keys(defaultColors).filter((color) => cssNamedColors.has(color));

function svgColorAutocomplete(property: "fill-color" | "stroke-color"): NonNullable<RuleMeta["autocomplete"]> {
  // A lone theme part uses autocomplete's single-theme root fast path, which
  // exposes object-valued families while the user is still typing. The
  // zero-width group adds a second dynamic part, so only DEFAULT/leaf values
  // are enumerated. Keep valid bare palette names such as `red` explicit.
  return [`${property}:$colors(|)`, ...barePaletteColorKeywords.map((color) => `${property}:${color}`)];
}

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

function svgColorHandler(property: "fill" | "stroke"): DynamicMatcher<Theme> {
  const emitColor = colorHandler(property);
  return (match, context) => {
    const [colorPart, opacity] = splitOpacity(match[1]);
    if (opacity != null && !isValidOpacityModifier(opacity)) return undefined;
    if (h.global(colorPart) != null && opacity == null) return emitColor(match, context);
    const arbitrary = h.bracket(colorPart);
    const raw = arbitrary ?? colorPart;
    const validationValue = arbitrary == null ? raw : bracketValueForSvgValidation(colorPart, arbitrary);
    const colors = splitTopLevelCommas(validationValue);
    if (colors.length !== 1 || !colors.every((color) => isSvgColor(color, context.theme, arbitrary == null))) return undefined;
    return emitColor(match, context);
  };
}

const markerValue = (value: string) => {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (value === "none") return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  return h.url(value);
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
    // Fill and Stroke 3 defines `<length-percentage>#`, so a comma list is
    // valid; `<line-width>` keywords are not part of the grammar.
    const widths = splitTopLevelCommas(arbitrary);
    return widths.length > 0 && widths.every((width) => isNonnegativeLengthPercentage(width)) ? arbitrary : undefined;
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
  const indirect = h.cssvar.global(value);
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

function markerRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: markerValue(value) }), { autocomplete }];
}

export const svgs: Rule<Theme>[] = [
  // stroke-linecap / stroke-linejoin — standard names; enums static, arbitrary/$var/global via the dynamic fallback.
  ...makeGlobalRules("stroke-linecap", constants.strokeLinecapValues),
  ...makeGlobalRules("stroke-linejoin", constants.strokeLinejoinValues),

  // fill-rule / clip-rule — `nonzero | evenodd`; paint-order — `normal | [fill || stroke || markers]` (combos via `[…]`).
  ...makeGlobalRules("fill-rule", constants.fillRuleValues),
  ...makeGlobalRules("clip-rule", constants.fillRuleValues),
  ...makeGlobalRules("paint-order", constants.paintOrderValues),

  // SVG marker presentation attributes.
  ...makeGlobalRules("marker-start", constants.markerValues),
  ...makeGlobalRules("marker-mid", constants.markerValues),
  ...makeGlobalRules("marker-end", constants.markerValues),

  // Color-only utilities for the SVG fill and stroke properties. Non-color
  // paint values (`none`, url(), context-fill/context-stroke) stay unsupported.
  [/^fill-color:(.+)$/, svgColorHandler("fill"), { autocomplete: svgColorAutocomplete("fill-color") }],
  [/^stroke-color:(.+)$/, svgColorHandler("stroke"), { autocomplete: svgColorAutocomplete("stroke-color") }],
  [/^stroke-width:(.+)$/, ([, b]) => ({ "stroke-width": nonnegativeStrokeWidth(b) }), { autocomplete: ["stroke-width:<num>"] }],
  // stroke-dasharray / stroke-dashoffset — standard names; number/list/none, arbitrary/$var/global.
  [/^stroke-dasharray:(.+)$/, ([, s]) => ({ "stroke-dasharray": nonnegativeDasharray(s) }), { autocomplete: ["stroke-dasharray:<num>", "stroke-dasharray:none"] }],
  [/^stroke-dashoffset:(.+)$/, ([, s]) => ({ "stroke-dashoffset": strokeDashoffset(s) }), { autocomplete: "stroke-dashoffset:<num>" }],
  makeGlobalValueRule(/^stroke-linecap:(.+)$/, "stroke-linecap", "stroke-linecap:[]"),
  makeGlobalValueRule(/^stroke-linejoin:(.+)$/, "stroke-linejoin", "stroke-linejoin:[]"),
  [/^stroke-miterlimit:(.+)$/, ([, s]) => ({ "stroke-miterlimit": strokeMiterlimit(s) }), { autocomplete: "stroke-miterlimit:<integer>" }],

  // fill-opacity / stroke-opacity — `<alpha-value>`: a bare decimal stays as-is, otherwise number → `%` (same as `opacity:`).
  [/^fill-opacity:(.+)$/, ([, d]) => ({ "fill-opacity": resolveAlphaValue(d) }), { autocomplete: "fill-opacity:<percent>" }],
  [/^stroke-opacity:(.+)$/, ([, d]) => ({ "stroke-opacity": resolveAlphaValue(d) }), { autocomplete: "stroke-opacity:<percent>" }],
  makeGlobalValueRule(/^fill-rule:(.+)$/, "fill-rule", "fill-rule:[]"),
  makeGlobalValueRule(/^clip-rule:(.+)$/, "clip-rule", "clip-rule:[]"),
  makeGlobalValueRule(/^paint-order:(.+)$/, "paint-order", "paint-order:[]"),
  markerRule(/^marker-start:(.+)$/, "marker-start", ["marker-start:none", "marker-start:url(#arrow)", "marker-start:[]"]),
  markerRule(/^marker-mid:(.+)$/, "marker-mid", ["marker-mid:none", "marker-mid:url(#dot)", "marker-mid:[]"]),
  markerRule(/^marker-end:(.+)$/, "marker-end", ["marker-end:none", "marker-end:url(#arrow)", "marker-end:[]"]),
];
