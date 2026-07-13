import type { Rule } from "@teacss/core";
import { h, placementMap } from "../helpers";
import { isCssAngleOrZeroValue, isCssLengthPercentageValue, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

const coordBoxes = new Set(["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"]);
const cssLengthPercentageRe = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(px|pt|pc|q|%|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm)?$/i;

function normalizeNumber(value: string): number | undefined {
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(10)) : undefined;
}

function offsetPathValue(value: string) {
  return h.bracket.cssvar.global.none(value) ?? (coordBoxes.has(value) ? value : undefined);
}

function offsetRotateValue(value: string) {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    const components = splitTopLevelWhitespace(arbitrary);
    const keywords = components.filter((component) => component === "auto" || component === "reverse");
    const angles = components.filter(isCssAngleOrZeroValue);
    return components.length >= 1 && components.length <= 2 && keywords.length <= 1 && angles.length <= 1 && keywords.length + angles.length === components.length ? arbitrary : undefined;
  }
  if (value === "auto" || value === "reverse") return value;
  return h.degree(value);
}

function offsetDistanceValue(value: string) {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssLengthPercentageValue(arbitrary) ? arbitrary : undefined;
  if (/rpx$/i.test(value)) return undefined;
  const existing = h.rem(value);
  if (existing != null) return existing;

  const match = value.match(cssLengthPercentageRe);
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
  return placementMap[value];
}

export const motions: Rule<Theme>[] = [
  [/^offset-path:(.+)$/, ([, s]) => ({ "offset-path": offsetPathValue(s) }), { autocomplete: ["offset-path:none", "offset-path:[ray(45deg)]", "offset-path:[circle(50%)]"] }],
  [/^offset-distance:(.+)$/, ([, s]) => ({ "offset-distance": offsetDistanceValue(s) }), { autocomplete: "offset-distance:<num>" }],
  [/^offset-rotate:(.+)$/, ([, s]) => ({ "offset-rotate": offsetRotateValue(s) }), { autocomplete: ["offset-rotate:auto", "offset-rotate:reverse", "offset-rotate:[auto_90deg]"] }],
  [/^offset-anchor:(.+)$/, ([, s]) => ({ "offset-anchor": offsetPositionValue(s, ["auto"]) }), { autocomplete: ["offset-anchor:auto", "offset-anchor:[top_left]"] }],
  [/^offset-position:(.+)$/, ([, s]) => ({ "offset-position": offsetPositionValue(s, ["normal", "auto"]) }), { autocomplete: ["offset-position:normal", "offset-position:auto", "offset-position:[top_left]"] }],
];
