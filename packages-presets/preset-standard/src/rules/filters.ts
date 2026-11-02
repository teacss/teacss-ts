import type { CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import { defineProperty, getOwn, h, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { isValidOpacityModifier, resolveAlphaValue, splitOpacity } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { colorHandler } from "../helpers";
import { standardThemeVariableName } from "../helpers/theme";
import type { Theme } from "../types";

/**
 * Filter utilities: blur/brightness/contrast/
 * grayscale/hue-rotate/invert/saturate/sepia/drop-shadow and their backdrop-*
 * counterparts. Each component writes a `--T-<name>` var and emits the
 * composite `filter` / `backdrop-filter` declaration, so multiple filters stack.
 */
const filterKeys = ["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "opacity", "saturate", "sepia", "drop-shadow"];
const filterProps = filterKeys.map((i) => defineProperty(`--T-${i}`));
const filterCSS = filterKeys.map((i) => `var(--T-${i},)`).join(" ");

const backdropKeys = ["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"];
const backdropProps = backdropKeys.map((i) => defineProperty(`--T-${i}`));
const backdropCSS = backdropKeys.map((i) => `var(--T-${i},)`).join(" ");
const nonnegativeCssNumberRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
const nonnegativeCssLengthRe = /^\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?([a-z]+)$/i;
type FilterSurface = "filter" | "backdrop";

function filterAmount(value?: string) {
  if (!value) return "100%";
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget; the
  // nonnegative number/percentage grammar binds bare spellings only.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const variable = h.cssvar(value);
  if (variable != null) return variable;
  if (value.startsWith("-")) return;
  if (nonnegativeCssNumberRe.test(value)) return `${value}%`;
  return h.percent(value);
}

function nonnegativeLength(value: string) {
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget; the
  // nonnegative length grammar binds bare spellings only.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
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

function hueRotateValue(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget; the
  // angle grammar binds bare spellings only.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  return h.cssvar.degree(value);
}

function filterColorHandler(property: string): DynamicMatcher<Theme> {
  const handleColor = colorHandler(property);
  return (match, context) => {
    const [color, opacity] = splitOpacity(match[1]);
    if (opacity != null && !isValidOpacityModifier(opacity)) return;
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

const dropShadowMatcher: DynamicMatcher<Theme> = ([, input], { theme }) => {
  let value: string | undefined;
  const dropShadow = getOwn(theme as unknown as Record<string, Theme["dropShadow"]>, "dropShadow");
  // themed key → reference the `--drop-shadow-<key>` var emitted by the preflight.
  if (getOwn(dropShadow, input) != null) value = `var(${standardThemeVariableName("dropShadow", input)})`;
  else if (input === "none") value = "";
  else {
    // Raw escape hatch: the drop-shadow argument grammar binds nothing here.
    const arbitrary = h.bracket.cssvar(input);
    if (arbitrary != null) value = `drop-shadow(${arbitrary})`;
  }
  if (value == null) return;
  return composedFilterValue("--T-drop-shadow", value, "filter");
};

export const filters: Rule<Theme>[] = [
  ...makeGlobalRules("filter", constants.filterValues),
  ...makeGlobalRules("backdrop-filter", constants.filterValues, { valueMap: (value) => ({ "-webkit-backdrop-filter": value, "backdrop-filter": value }) }),
  ...makeGlobalRules("color-interpolation-filters", constants.colorInterpolationFiltersValues),

  // component utilities emit the composed pipeline; explicit property values reset or replace it.
  [
    /^(backdrop-)?blur:(.+)$/,
    filterMatcher(
      "blur",
      (value, theme) => {
        const blur = getOwn(theme as unknown as Record<string, Theme["blur"]>, "blur");
        return value && getOwn(blur, value) != null ? `var(${standardThemeVariableName("blur", value)})` : nonnegativeLength(value);
      },
      "0",
    ),
    { autocomplete: ["blur:$blur", "backdrop-blur:$blur"] },
  ],
  [/^(backdrop-)?brightness:(.+)$/, filterMatcher("brightness", filterAmount), { autocomplete: ["brightness:<percent>", "backdrop-brightness:<percent>"] }],
  [/^(backdrop-)?contrast:(.+)$/, filterMatcher("contrast", filterAmount), { autocomplete: ["contrast:<percent>", "backdrop-contrast:<percent>"] }],
  [/^(backdrop-)?grayscale:(.+)$/, filterMatcher("grayscale", filterAmount), { autocomplete: ["grayscale:<percent>", "backdrop-grayscale:<percent>"] }],
  [/^(backdrop-)?hue-rotate:(.+)$/, filterMatcher("hue-rotate", hueRotateValue), { autocomplete: ["hue-rotate:<degree>", "backdrop-hue-rotate:<degree>"] }],
  [/^(backdrop-)?invert:(.+)$/, filterMatcher("invert", filterAmount), { autocomplete: ["invert:<percent>", "backdrop-invert:<percent>"] }],
  [/^(filter-|backdrop-)opacity:(.+)$/, filterMatcher("opacity", filterAmount), { autocomplete: ["filter-opacity:<percent>", "backdrop-opacity:<percent>"] }],
  [/^(backdrop-)?saturate:(.+)$/, filterMatcher("saturate", filterAmount), { autocomplete: ["saturate:<percent>", "backdrop-saturate:<percent>"] }],
  [/^(backdrop-)?sepia:(.+)$/, filterMatcher("sepia", filterAmount), { autocomplete: ["sepia:<percent>", "backdrop-sepia:<percent>"] }],

  // drop-shadow (filter only): theme scale (joined drop-shadow() layers) or arbitrary.
  [/^drop-shadow:(.+)$/, dropShadowMatcher, { autocomplete: ["drop-shadow:$dropShadow", "drop-shadow:[]"] }],

  // SVG filter presentation attributes belong to Filter Effects, not compositing.
  makeGlobalValueRule(/^color-interpolation-filters:(.+)$/, "color-interpolation-filters", ["color-interpolation-filters:auto", "color-interpolation-filters:sRGB", "color-interpolation-filters:linearRGB"]),
  [/^flood-color:(.+)$/, filterColorHandler("flood-color"), { autocomplete: "flood-color:$colors" }],
  [/^flood-opacity:(.+)$/, ([, d]) => ({ "flood-opacity": resolveAlphaValue(d) }), { autocomplete: "flood-opacity:<percent>" }],
  [/^lighting-color:(.+)$/, filterColorHandler("lighting-color"), { autocomplete: "lighting-color:$colors" }],

  // arbitrary composite
  [/^filter:(.+)$/, ([, s]) => ({ filter: h.bracket.cssvar(s) })],
  [/^backdrop-filter:(.+)$/, ([, s]) => ({ "-webkit-backdrop-filter": h.bracket.cssvar(s), "backdrop-filter": h.bracket.cssvar(s) })],
];
