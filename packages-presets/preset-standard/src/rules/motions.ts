import type { Rule } from "@teacss/core";
import { getOwn, h } from "@teacss/rule-helpers";
import { cssNumberRe, isCssAngleOrZeroValue, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { placementMap, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

const coordBoxes = new Set(["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"]);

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

function offsetDistanceValue(value: string, theme: Theme) {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  if (/rpx$/i.test(value)) return undefined;
  // Bare numbers ride the shared --spacing scale with spacing theme keys,
  // like every other spacing-scale length utility.
  return resolveStandardThemeVariable(theme, "spacing", value) ?? h.spacing.rem(value);
}

function offsetPositionValue(value: string, extraKeywords: readonly string[]) {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (extraKeywords.includes(value)) return value;
  return getOwn(placementMap, value);
}

export const motions: Rule<Theme>[] = [
  [/^offset-path:(.+)$/, ([, s]) => ({ "offset-path": offsetPathValue(s) }), { autocomplete: ["offset-path:none", "offset-path:[ray(45deg)]", "offset-path:[circle(50%)]"] }],
  [/^offset-distance:(.+)$/, ([, s], { theme }) => ({ "offset-distance": offsetDistanceValue(s, theme) }), { autocomplete: "offset-distance:<num>" }],
  [/^offset-rotate:(.+)$/, ([, s]) => ({ "offset-rotate": offsetRotateValue(s) }), { autocomplete: ["offset-rotate:auto", "offset-rotate:reverse", "offset-rotate:[auto_90deg]"] }],
  [/^offset-anchor:(.+)$/, ([, s]) => ({ "offset-anchor": offsetPositionValue(s, ["auto"]) }), { autocomplete: ["offset-anchor:auto", "offset-anchor:[top_left]"] }],
  [/^offset-position:(.+)$/, ([, s]) => ({ "offset-position": offsetPositionValue(s, ["normal", "auto"]) }), { autocomplete: ["offset-position:normal", "offset-position:auto", "offset-position:[top_left]"] }],
];
