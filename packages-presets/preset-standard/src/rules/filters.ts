import type { CSSValueInput, DynamicMatcher, Rule } from "@teacss/core";
import * as constants from "../constants";
import { defineProperty, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Filter utilities: blur/brightness/contrast/
 * grayscale/hue-rotate/invert/saturate/sepia/drop-shadow and their backdrop-*
 * counterparts. Each sub-filter writes a `--T-<name>` var and the composite
 * `filter` / `backdrop-filter` re-reads all of them, so multiple filters stack.
 */
const filterKeys = ["blur", "brightness", "contrast", "grayscale", "hue-rotate", "invert", "saturate", "sepia", "drop-shadow"];
const filterProps = filterKeys.map((i) => defineProperty(`--T-${i}`));
const filterCSS = filterKeys.map((i) => `var(--T-${i},)`).join(" ");

const backdropKeys = ["backdrop-blur", "backdrop-brightness", "backdrop-contrast", "backdrop-grayscale", "backdrop-hue-rotate", "backdrop-invert", "backdrop-opacity", "backdrop-saturate", "backdrop-sepia"];
const backdropProps = backdropKeys.map((i) => defineProperty(`--T-${i}`));
const backdropCSS = backdropKeys.map((i) => `var(--T-${i},)`).join(" ");
const percentDefaultFilterNames = ["grayscale", "invert", "sepia"] as const;
type FilterSurface = "filter" | "backdrop";

function percentWithDefault(value?: string) {
  const arbitrary = h.bracket.cssvar(value || "");
  if (arbitrary != null) return arbitrary;
  const percentage = value ? h.percent(value) : "100%";
  if (percentage != null && Number.parseFloat(percentage.slice(0, -1)) <= 100) return percentage;
}

/** Write a sub-filter variable and replay the corresponding composite filter chain. */
function composedFilterValue(variable: string, value: string, surface: FilterSurface): CSSValueInput[] {
  if (surface === "backdrop") return [{ [variable]: value, "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }, ...backdropProps];
  return [{ [variable]: value, filter: filterCSS }, ...filterProps];
}

function filterFunctionValue(name: string, value: string, surface: FilterSurface): CSSValueInput[] {
  return composedFilterValue(`--T-${surface === "backdrop" ? "backdrop-" : ""}${name}`, `${name}(${value})`, surface);
}

function filterMatcher(name: string, resolve: (value: string, theme: Theme) => string | undefined): DynamicMatcher<Theme> {
  return ([, backdrop, input], { theme }) => {
    const value = resolve(input, theme) ?? (input === "none" ? "0" : "");
    if (value === "") return;
    return filterFunctionValue(name, value, backdrop ? "backdrop" : "filter");
  };
}

function percentDefaultFilterValue(name: (typeof percentDefaultFilterNames)[number], surface: FilterSurface = "filter"): CSSValueInput[] {
  return filterFunctionValue(name, "100%", surface);
}

function percentDefaultFilterRules(name: (typeof percentDefaultFilterNames)[number]): Rule<Theme>[] {
  return [
    [name, percentDefaultFilterValue(name)],
    [`filter-${name}`, percentDefaultFilterValue(name)],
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
    if (arbitrary != null) value = `drop-shadow(${arbitrary})`;
  }
  if (value == null) return;
  return composedFilterValue("--T-drop-shadow", value, "filter");
};

export const filters: Rule<Theme>[] = [
  ...percentDefaultFilterNames.flatMap(percentDefaultFilterRules),
  ...makeStaticRules("filter", constants.filterValues),
  ...makeStaticRules("backdrop-filter", constants.filterValues),

  // base composite + reset keywords
  ["filter", { filter: filterCSS }],
  ["backdrop-filter", { "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }],
  [/^(?:(backdrop-)|filter-)?blur:(.+)$/, filterMatcher("blur", (value, theme) => (value && theme.blur?.[value] != null ? `var(--blur-${value})` : h.bracket.cssvar.px(value))), { autocomplete: ["blur:$blur", "backdrop-blur:$blur"] }],
  [/^(?:(backdrop-)|filter-)?brightness:(.+)$/, filterMatcher("brightness", (value) => h.bracket.cssvar.percent(value)), { autocomplete: ["brightness:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?contrast:(.+)$/, filterMatcher("contrast", (value) => h.bracket.cssvar.percent(value)), { autocomplete: ["contrast:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?grayscale:(.+)$/, filterMatcher("grayscale", percentWithDefault), { autocomplete: ["grayscale", "grayscale:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?hue-rotate:(.+)$/, filterMatcher("hue-rotate", (value) => h.bracket.cssvar.degree(value)), { autocomplete: ["hue-rotate:<degree>"] }],
  [/^(?:(backdrop-)|filter-)?invert:(.+)$/, filterMatcher("invert", percentWithDefault), { autocomplete: ["invert", "invert:<percent>"] }],
  [/^(backdrop-)opacity:(.+)$/, filterMatcher("opacity", (value) => h.bracket.cssvar.percent(value)), { autocomplete: ["backdrop-opacity:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?saturate:(.+)$/, filterMatcher("saturate", (value) => h.bracket.cssvar.percent(value)), { autocomplete: ["saturate:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?sepia:(.+)$/, filterMatcher("sepia", percentWithDefault), { autocomplete: ["sepia", "sepia:<percent>"] }],

  // drop-shadow (filter only): theme scale (joined drop-shadow() layers) or arbitrary.
  [/^(?:filter-)?drop-shadow:(.+)$/, dropShadowMatcher, { autocomplete: ["drop-shadow", "drop-shadow:$dropShadow"] }],

  // arbitrary composite
  [/^filter:(.+)$/, ([, s]) => ({ filter: h.bracket.cssvar(s) })],
  [/^backdrop-filter:(.+)$/, ([, s]) => ({ "-webkit-backdrop-filter": h.bracket.cssvar(s), "backdrop-filter": h.bracket.cssvar(s) })],
];
