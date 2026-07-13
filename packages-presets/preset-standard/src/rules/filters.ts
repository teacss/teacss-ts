import type { CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, defineProperty, h, makeStaticRules, splitOpacity } from "../helpers";
import { isCssAngleOrZeroValue, isCssLengthValue, isCssNumberOrPercentageValue } from "../helpers/css-value-syntax";
import { isValidDropShadowArgument } from "../helpers/filter-syntax";
import type { Theme } from "../types";

/**
 * Filter utilities: blur/brightness/contrast/
 * grayscale/hue-rotate/invert/saturate/sepia/drop-shadow and their backdrop-*
 * counterparts. Each sub-filter writes a `--T-<name>` var and the composite
 * `filter` / `backdrop-filter` re-reads all of them, so multiple filters stack.
 */
const filterKeys = ["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "opacity", "saturate", "sepia", "drop-shadow"];
const filterProps = filterKeys.map((i) => defineProperty(`--T-${i}`));
const filterCSS = filterKeys.map((i) => `var(--T-${i},)`).join(" ");

const backdropKeys = ["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"];
const backdropProps = backdropKeys.map((i) => defineProperty(`--T-${i}`));
const backdropCSS = backdropKeys.map((i) => `var(--T-${i},)`).join(" ");
const percentDefaultFilterNames = ["grayscale", "invert", "sepia"] as const;
const cssNumberRe = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
const nonnegativeCssNumberRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
const nonnegativeCssLengthRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?([a-z]+)$/i;
type FilterSurface = "filter" | "backdrop";

function isDirectNegative(value: string): boolean {
  return /^\s*-(?:\d|\.\d)/.test(value);
}

export function filterAmount(value?: string) {
  if (!value) return "100%";
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isDirectNegative(arbitrary) || !isCssNumberOrPercentageValue(arbitrary) ? undefined : arbitrary;
  const variable = h.cssvar(value);
  if (variable != null) return variable;
  if (value.startsWith("-")) return;
  if (nonnegativeCssNumberRe.test(value)) return /[.e]/i.test(value) ? value : `${value}%`;
  return h.percent(value);
}

function alphaValue(value: string) {
  const indirect = h.global(value) ?? h.cssvar(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssNumberOrPercentageValue(arbitrary) ? arbitrary : undefined;
  if (cssNumberRe.test(value)) return /[.e]/i.test(value) ? value : `${value}%`;
  return h.alpha(value);
}

export function nonnegativeLength(value: string) {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isDirectNegative(arbitrary) || !isCssLengthValue(arbitrary) ? undefined : arbitrary;
  const variable = h.cssvar(value);
  if (variable != null) return variable;
  if (value.includes("%")) return;
  if (value.startsWith("-")) return;
  if (/rpx$/i.test(value)) return;
  const length = h.px(value);
  if (length != null) return String(length);
  const match = value.match(nonnegativeCssLengthRe);
  return match != null && (match[1].toLowerCase() === "q" || h.px(`1${match[1]}`) != null) ? value : undefined;
}

export function hueRotateValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssAngleOrZeroValue(arbitrary) ? arbitrary : undefined;
  return h.cssvar.degree(value);
}

function filterColorHandler(property: string): DynamicMatcher<Theme> {
  const handleColor = colorHandler(property);
  return (match, context) => {
    const [color, opacity] = splitOpacity(match[1]);
    if (opacity != null && !/^\d{1,3}$/.test(opacity)) return;
    if ((h.bracket(color) ?? color).toLowerCase() === "none") return;
    return handleColor(match, context);
  };
}

/** Write a sub-filter variable and replay the corresponding composite filter chain. */
function composedFilterValue(variable: string, value: string, surface: FilterSurface): CSSValueInput[] {
  if (surface === "backdrop") return [{ [variable]: value, "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }, ...backdropProps];
  return [{ [variable]: value, filter: filterCSS }, ...filterProps];
}

function filterFunctionValue(name: string, value: string, surface: FilterSurface): CSSValueInput[] {
  return composedFilterValue(`--T-${surface === "backdrop" ? "backdrop-" : ""}${name}`, `${name}(${value})`, surface);
}

function filterMatcher(name: string, resolve: (value: string, theme: Theme) => string | undefined, clearValue?: string): DynamicMatcher<Theme> {
  return ([, prefix, input], { theme }) => {
    const value = input === "none" ? clearValue : resolve(input, theme);
    if (value == null) return;
    return filterFunctionValue(name, value, prefix === "backdrop-" ? "backdrop" : "filter");
  };
}

function percentDefaultFilterValue(name: (typeof percentDefaultFilterNames)[number], surface: FilterSurface = "filter"): CSSValueInput[] {
  return filterFunctionValue(name, "100%", surface);
}

function percentDefaultFilterRules(name: (typeof percentDefaultFilterNames)[number]): Rule<Theme>[] {
  return [
    [name, percentDefaultFilterValue(name)],
    [`backdrop-${name}`, percentDefaultFilterValue(name, "backdrop")],
  ];
}

const dropShadowMatcher: DynamicMatcher<Theme> = ([, input], { theme }) => {
  let value: string | undefined;
  // themed key → reference the `--drop-shadow-<key>` var emitted by the preflight.
  if (theme.dropShadow?.[input] != null) value = `var(--drop-shadow-${input})`;
  else if (input === "none") value = "";
  else {
    const arbitrary = h.bracket.cssvar(input);
    if (arbitrary != null && isValidDropShadowArgument(arbitrary)) value = `drop-shadow(${arbitrary})`;
  }
  if (value == null) return;
  return composedFilterValue("--T-drop-shadow", value, "filter");
};

export const filters: Rule<Theme>[] = [
  ...percentDefaultFilterNames.flatMap(percentDefaultFilterRules),
  ...makeStaticRules("filter", constants.filterValues),
  ...makeStaticRules("backdrop-filter", constants.filterValues),
  ...makeStaticRules("color-interpolation-filters", constants.colorInterpolationFiltersValues),

  // base composite + reset keywords
  ["filter", { filter: filterCSS }],
  ["backdrop-filter", { "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }],
  [/^(backdrop-)?blur:(.+)$/, filterMatcher("blur", (value, theme) => (value && theme.blur?.[value] != null ? `var(--blur-${value})` : nonnegativeLength(value)), "0"), { autocomplete: ["blur:$blur", "backdrop-blur:$blur"] }],
  [/^(backdrop-)?brightness:(.+)$/, filterMatcher("brightness", filterAmount), { autocomplete: ["brightness:<percent>"] }],
  [/^(backdrop-)?contrast:(.+)$/, filterMatcher("contrast", filterAmount), { autocomplete: ["contrast:<percent>"] }],
  [/^(backdrop-)?grayscale:(.+)$/, filterMatcher("grayscale", filterAmount), { autocomplete: ["grayscale", "grayscale:<percent>"] }],
  [/^(backdrop-)?hue-rotate:(.+)$/, filterMatcher("hue-rotate", hueRotateValue), { autocomplete: ["hue-rotate:<degree>"] }],
  [/^(backdrop-)?invert:(.+)$/, filterMatcher("invert", filterAmount), { autocomplete: ["invert", "invert:<percent>"] }],
  [/^(filter-|backdrop-)opacity:(.+)$/, filterMatcher("opacity", filterAmount), { autocomplete: ["filter-opacity:<percent>", "backdrop-opacity:<percent>"] }],
  [/^(backdrop-)?saturate:(.+)$/, filterMatcher("saturate", filterAmount), { autocomplete: ["saturate:<percent>"] }],
  [/^(backdrop-)?sepia:(.+)$/, filterMatcher("sepia", filterAmount), { autocomplete: ["sepia", "sepia:<percent>"] }],

  // drop-shadow (filter only): theme scale (joined drop-shadow() layers) or arbitrary.
  [/^drop-shadow:(.+)$/, dropShadowMatcher, { autocomplete: ["drop-shadow", "drop-shadow:$dropShadow"] }],

  // SVG filter presentation attributes belong to Filter Effects, not compositing.
  [/^color-interpolation-filters:(.+)$/, ([, s]) => ({ "color-interpolation-filters": h.bracket.cssvar.global(s) }), { autocomplete: ["color-interpolation-filters:auto", "color-interpolation-filters:sRGB", "color-interpolation-filters:linearRGB"] }],
  [/^flood-color:(.+)$/, filterColorHandler("flood-color"), { autocomplete: "flood-color:$colors" }],
  [/^flood-opacity:(.+)$/, ([, d]) => ({ "flood-opacity": alphaValue(d) }), { autocomplete: "flood-opacity:<percent>" }],
  [/^lighting-color:(.+)$/, filterColorHandler("lighting-color"), { autocomplete: "lighting-color:$colors" }],

  // arbitrary composite
  [/^filter:(.+)$/, ([, s]) => ({ filter: h.bracket.cssvar(s) })],
  [/^backdrop-filter:(.+)$/, ([, s]) => ({ "-webkit-backdrop-filter": h.bracket.cssvar(s), "backdrop-filter": h.bracket.cssvar(s) })],
];
