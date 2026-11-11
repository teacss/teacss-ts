import type { DynamicMatcher, Rule } from "@teacss/core";
import { angleRE, defineProperty, h, lengthRE, makeGlobalRules, makeGlobalValueRule, makeStaticRules, numberWithUnitRE } from "@teacss/rule-helpers";
import { hasTopLevelDelimiter, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-syntax";
import { cssNumberRe, isCssAngleOrZeroValue, isCssLengthPercentageValue, isCssLengthValue, isCssNumberOrPercentageValue, isNegativeNumericLiteral } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { placementMap } from "../helpers";
import type { Theme } from "../types";

/** Resolve a TeaCSS translate scalar: number → spacing, fraction → percentage, else a length. */
function translateScalar(value: string): string | number | undefined {
  const number = h.number(value);
  if (number != null) return `calc(var(--spacing) * ${number})`;
  return h.fraction.rem(value);
}

function isLength(value: string, allowNegative = false, allowUnitlessZero = true): boolean {
  if (allowUnitlessZero && value === "0") return true;
  if (lengthRE.test(value)) return allowNegative || Number.parseFloat(value) >= 0;

  const match = value.match(numberWithUnitRE);
  if (!match) return false;
  const [, number, unit] = match;
  const numericValue = Number(number);
  return number.length > 0 && Number.isFinite(numericValue) && unit != null && unit !== "%" && (allowNegative || numericValue >= 0);
}

function isLengthFunction(value: string): boolean {
  return isCssLengthValue(value);
}

function isLengthPercentage(value: string): boolean {
  return isCssLengthPercentageValue(value);
}

function isTranslateZValue(value: string | number): boolean {
  const stringValue = String(value);
  if (stringValue === "none" || stringValue.includes("%")) return false;
  return isLength(stringValue, true) || isLengthFunction(stringValue);
}

function perspectiveValue(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;

  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;

  const number = h.number(value);
  if (number != null) return Number(number) >= 0 ? `${number}px` : undefined;
  return isLength(value) ? value : undefined;
}

function isNonNegativeZoom(value: string): boolean {
  const match = value.match(/^(\d+(?:\.\d+)?|\.\d+)(%)?$/);
  return match != null && Number(match[1]) >= 0;
}

function zoomValue(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;

  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    return isCssNumberOrPercentageValue(arbitrary) && !isNegativeNumericLiteral(arbitrary) ? arbitrary : undefined;
  }

  return isNonNegativeZoom(value) ? value : undefined;
}

function splitTranslateComponents(value: string): string[] | undefined {
  return hasTopLevelDelimiter(value, ",") ? undefined : splitTopLevelWhitespace(value);
}

const scaleComponentRE = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%?$/i;

function isScaleComponent(value: string): boolean {
  return scaleComponentRE.test(value) || isCssNumberOrPercentageValue(value);
}

function isAngleValue(value: string): boolean {
  return value === "0" || angleRE.test(value) || isCssAngleOrZeroValue(value);
}

function isUnitlessZero(value: string): boolean {
  return cssNumberRe.test(value) && Number(value) === 0;
}

// The `rotate` PROPERTY grammar has no unitless zero (unlike transform
// functions such as rotateX(0)), so a bare 0 angle must be emitted as 0deg.
// The angle is always the last component of a valid rotate value.
function normalizeRotateProperty(value: string): string {
  const parts = splitTopLevelWhitespace(value);
  if (!isUnitlessZero(parts[parts.length - 1])) return value;
  return [...parts.slice(0, -1), "0deg"].join(" ");
}

function isRotateValue(value: string): boolean {
  const parts = splitTranslateComponents(value);
  if (parts == null) return false;
  if (parts.length === 1) return isAngleValue(parts[0]);
  if (parts.length === 2) return /^(?:x|y|z)$/.test(parts[0]) && isAngleValue(parts[1]);
  return parts.length === 4 && parts.slice(0, 3).every((part) => /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i.test(part)) && isAngleValue(parts[3]);
}

// Explicit translate axes compose through per-axis vars so `translate-x` /
// `-y` / `-z` stack instead of overwriting each other. The root `translate:`
// always owns the complete native property. The vars are
// @property-registered (inherits: false) so a parent's axis never bleeds into a child;
// unset axes fall back to `0` via the inline fallback.
const TRANSLATE_CSS = "var(--T-translate-x, 0) var(--T-translate-y, 0) var(--T-translate-z, 0)";
const translateProps = (["--T-translate-x", "--T-translate-y", "--T-translate-z"] as const).map((v) => defineProperty(v));

// Explicit scale axes compose the same way as translate, but the identity
// (unset) value is `1`. The root `scale:` always owns the complete property.
const SCALE_CSS = "var(--T-scale-x, 1) var(--T-scale-y, 1) var(--T-scale-z, 1)";
const scaleProps = (["--T-scale-x", "--T-scale-y", "--T-scale-z"] as const).map((v) => defineProperty(v));

// The CSS `rotate` property can hold only ONE axis rotation, so axis rotations
// (`rotate-x/-y/-z`) and skews (`skew`, `skew-x`, `skew-y`) compose through
// the `transform` property instead — each writes its own function into a
// shared chain so they stack (empty fallback drops unset slots, like the
// filter chain). Plain `rotate:<angle>` stays on the `rotate` property.
const TRANSFORM_CSS = "var(--T-rotate-x,) var(--T-rotate-y,) var(--T-rotate-z,) var(--T-skew,) var(--T-skew-x,) var(--T-skew-y,)";
const transformProps = (["--T-rotate-x", "--T-rotate-y", "--T-rotate-z", "--T-skew", "--T-skew-x", "--T-skew-y"] as const).map((v) => defineProperty(v));

const translateMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  const global = h.global(value);
  if (value === "none" || global != null) return axis ? undefined : { translate: global ?? "none" };

  const arbitrary = h.bracket(value);
  const variable = h.cssvar(value);
  if (!axis && variable != null) return { translate: variable };
  if (!axis && arbitrary != null && (h.global(arbitrary) != null || arbitrary === "none" || /^var\(/.test(arbitrary))) return { translate: arbitrary };

  const resolved = arbitrary ?? variable ?? translateScalar(value);
  if (resolved == null) return;
  const parts = splitTranslateComponents(String(resolved));
  if (parts == null || parts.length === 0 || parts.length > 3 || (axis && parts.length !== 1)) return;
  if (!parts.slice(0, 2).every(isLengthPercentage)) return;
  if (parts[2] != null && !isTranslateZValue(parts[2])) return;
  if (axis === "z" && !isTranslateZValue(parts[0])) return;

  if (!axis) return { translate: parts.join(" ") };

  const vars = { [`--T-translate-${axis}`]: parts[0] };
  return [{ ...vars, translate: TRANSLATE_CSS }, ...translateProps];
};

const rotateMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  if (!axis && value === "none") return { rotate: "none" };
  const arbitrary = h.bracket(value);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget
    // (css-transforms-2 rotate: none | <angle> | [x|y|z|<number>{3}] && <angle>).
    const components = splitTopLevelWhitespace(arbitrary).length;
    if (!axis) return components <= 4 ? { rotate: normalizeRotateProperty(arbitrary) } : undefined;
    return components === 1 ? [{ [`--T-rotate-${axis}`]: `rotate${axis.toUpperCase()}(${arbitrary})`, transform: TRANSFORM_CSS }, ...transformProps] : undefined;
  }
  const resolved = h.cssvar.global.degree(value);
  if (resolved == null) return;
  // global keywords can't sit inside a function/var() — apply to the composed property directly.
  if (typeof resolved === "string" && h.global(resolved) != null) return axis ? undefined : { rotate: resolved };
  if (!axis) {
    const stringValue = String(resolved);
    if (isRotateValue(stringValue)) return { rotate: normalizeRotateProperty(stringValue) };
    return /^var\(/.test(stringValue) ? { rotate: resolved } : undefined;
  }
  if (!isAngleValue(String(resolved))) return;
  return [{ [`--T-rotate-${axis}`]: `rotate${axis.toUpperCase()}(${resolved})`, transform: TRANSFORM_CSS }, ...transformProps];
};

const scaleMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  const global = h.global(value);
  if (value === "none" || global != null) return axis ? undefined : { scale: global ?? "none" };

  const arbitrary = h.bracket(value);
  const variable = h.cssvar(value);
  if (!axis && variable != null) return { scale: variable };
  if (!axis && arbitrary != null && (h.global(arbitrary) != null || arbitrary === "none" || /^var\(/.test(arbitrary))) return { scale: arbitrary };

  const resolved = arbitrary ?? variable ?? h.fraction.percent(value);
  if (resolved == null) return;
  const parts = splitTranslateComponents(String(resolved));
  if (parts == null || parts.length === 0 || parts.length > 3 || (axis && parts.length !== 1) || !parts.every(isScaleComponent)) return;

  if (!axis) return { scale: parts.join(" ") };

  const vars = { [`--T-scale-${axis}`]: parts[0] };
  return [{ ...vars, scale: SCALE_CSS }, ...scaleProps];
};

const skewMatcher: DynamicMatcher<Theme> = ([, axis, value]) => {
  const resolved = h.bracket.cssvar.degree(value);
  if (resolved == null) return;
  const parts = splitTranslateComponents(String(resolved));
  if (parts == null || parts.length === 0 || parts.length > 2 || (axis && parts.length !== 1) || !parts.every(isAngleValue)) return;
  const vars = axis ? { [`--T-skew-${axis}`]: `skew${axis.toUpperCase()}(${parts[0]})` } : { "--T-skew": parts[1] == null ? `skew(${parts[0]})` : `skew(${parts[0]}, ${parts[1]})` };
  return [{ ...vars, transform: TRANSFORM_CSS }, ...transformProps];
};

export const transforms: Rule<Theme>[] = [
  // backface-visibility uses the `backface-vis:` abbreviation. W3C `visible | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("backface-vis", constants.backfaceVisibilityValues, { property: "backface-visibility" }),

  // perspective / perspective-origin
  ...makeStaticRules("perspective", ["none"]),
  ...makeGlobalRules("perspective-origin", constants.transformOriginValues, { valueMap: placementMap }),

  // transform-origin (full name only — no `origin:` abbrev)
  ...makeGlobalRules("transform-origin", constants.transformOriginValues, { valueMap: placementMap }),

  // transform-box / transform-style / transform shorthand
  ...makeGlobalRules("transform-box", constants.transformBoxValues),
  ...makeGlobalRules("transform-style", constants.transformStyleValues),
  ...makeStaticRules("transform", ["none"]),
  makeGlobalValueRule(/^backface-vis:(.+)$/, "backface-visibility", "backface-vis:[]"),
  [/^perspective:(.+)$/, ([, s]) => ({ perspective: perspectiveValue(s) }), { autocomplete: "perspective:<num>" }],
  [/^perspective-origin:(.+)$/, ([, s]) => ({ "perspective-origin": h.bracket.cssvar.global(s) })],
  makeGlobalValueRule(/^transform-origin:(.+)$/, "transform-origin", "transform-origin:[]"),
  makeGlobalValueRule(/^transform-box:(.+)$/, "transform-box", "transform-box:[]"),
  makeGlobalValueRule(/^transform-style:(.+)$/, "transform-style", "transform-style:[]"),

  // translate (individual property) — root owns the native property; explicit axes compose.
  [/^translate(?:-([xyz]))?:(.+)$/, translateMatcher, { autocomplete: ["translate:<num>", "translate-(x|y|z):<num>"] }],

  // rotate: plain `rotate:<angle>` uses the `rotate` property (2D); `rotate-x/-y/-z`
  // compose through the shared `transform` chain so they stack with each other and skew.
  [/^rotate(?:-([xyz]))?:(.+)$/, rotateMatcher, { autocomplete: ["rotate:<degree>", "rotate-(x|y|z):<degree>"] }],

  // scale (individual property) — root owns the native property; explicit axes compose.
  [/^scale(?:-([xyz]))?:(.+)$/, scaleMatcher, { autocomplete: ["scale:(0|50|75|90|95|100|105|110|125|150|200)", "scale-(x|y|z):(0|50|75|90|95|100|105|110|125|150|200)"] }],

  // skew (transform property) — composes through the shared transform chain with rotate.
  // `skew:` preserves the CSS skew(ax, ay?) function; `skew-x`/`-y` add separate axis functions.
  [/^skew(?:-([xy]))?:(.+)$/, skewMatcher, { autocomplete: ["skew:<degree>", "skew-(x|y):<degree>"] }],
  makeGlobalValueRule(/^transform:(.+)$/, "transform", "transform:[]"),
  [/^zoom:(.+)$/, ([, v]) => ({ zoom: zoomValue(v) }), { autocomplete: "zoom:(0.5|0.75|1|1.25|1.5|2)" }],
];
