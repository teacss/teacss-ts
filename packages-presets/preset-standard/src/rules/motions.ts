import type { Rule } from "@teacss/core";
import { getOwn, h } from "@teacss/rule-helpers";
import { cssLengthPercentageWithOptionalUnitRe, cssNumberRe, isCssAngleOrZeroValue, isCssLengthPercentageValue, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { placementMap } from "../helpers";
import type { Theme } from "../types";

const coordBoxes = new Set(["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"]);

function normalizeNumber(value: string): number | undefined {
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(10)) : undefined;
}

function offsetPathValue(value: string) {
  return h.bracket.cssvar.global.none(value) ?? (coordBoxes.has(value) ? value : undefined);
}

function isUnitlessZero(value: string): boolean {
  return cssNumberRe.test(value) && Number(value) === 0;
}

// The `offset-rotate` grammar has no unitless zero, so a bare 0 angle must be emitted as 0deg.
function offsetRotateValue(value: string) {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const components = splitTopLevelWhitespace(arbitrary);
    const keywords = components.filter((component) => component === "auto" || component === "reverse");
    const angles = components.filter(isCssAngleOrZeroValue);
    if (components.length < 1 || components.length > 2 || keywords.length > 1 || angles.length > 1 || keywords.length + angles.length !== components.length) return;
    return components.some(isUnitlessZero) ? components.map((component) => (isUnitlessZero(component) ? "0deg" : component)).join(" ") : arbitrary;
  }
  if (value === "auto" || value === "reverse") return value;
  const angle = h.degree(value);
  return angle === "0" ? "0deg" : angle;
}

function offsetDistanceValue(value: string) {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssLengthPercentageValue(arbitrary) ? arbitrary : undefined;
  if (/rpx$/i.test(value)) return undefined;
  const existing = h.rem(value);
  if (existing != null) return existing;

  const match = value.match(cssLengthPercentageWithOptionalUnitRe);
  if (!match) return;
  const number = normalizeNumber(match[1]);
  if (number == null) return;
  const unit = match[2];
  if (unit) return `${number}${unit}`;
  return number === 0 ? "0" : `${normalizeNumber(String(number / 4))}rem`;
}

function offsetPositionValue(value: string, extraKeywords: readonly string[]) {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (extraKeywords.includes(value)) return value;
  return getOwn(placementMap, value);
}

export const motions: Rule<Theme>[] = [
  [/^offset-path:(.+)$/, ([, s]) => ({ "offset-path": offsetPathValue(s) }), { autocomplete: ["offset-path:none", "offset-path:[ray(45deg)]", "offset-path:[circle(50%)]"] }],
  [/^offset-distance:(.+)$/, ([, s]) => ({ "offset-distance": offsetDistanceValue(s) }), { autocomplete: "offset-distance:<num>" }],
  [/^offset-rotate:(.+)$/, ([, s]) => ({ "offset-rotate": offsetRotateValue(s) }), { autocomplete: ["offset-rotate:auto", "offset-rotate:reverse", "offset-rotate:[auto_90deg]"] }],
  [/^offset-anchor:(.+)$/, ([, s]) => ({ "offset-anchor": offsetPositionValue(s, ["auto"]) }), { autocomplete: ["offset-anchor:auto", "offset-anchor:[top_left]"] }],
  [/^offset-position:(.+)$/, ([, s]) => ({ "offset-position": offsetPositionValue(s, ["normal", "auto"]) }), { autocomplete: ["offset-position:normal", "offset-position:auto", "offset-position:[top_left]"] }],
];
