import type { CSSValueInput, CSSValues, Rule, RuleContext } from "@teacss/core";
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

function percentWithDefault(str?: string) {
  const v = h.bracket.cssvar(str || "");
  if (v != null) return v;
  const p = str ? h.percent(str) : "100%";
  if (p != null && Number.parseFloat(p.slice(0, -1)) <= 100) return p;
}

/** Build a sub-filter rule: writes `--T-[backdrop-]<name>` and the composite filter. */
function toFilter(name: string, resolve: (s: string, theme: Theme) => string | undefined) {
  return ([, b, s]: string[], { theme }: RuleContext<Theme>): CSSValues | (CSSValueInput | string)[] | undefined => {
    const value = resolve(s, theme) ?? (s === "none" ? "0" : "");
    if (value === "") return;
    if (b) return [{ [`--T-${b}${name}`]: `${name}(${value})`, "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }, ...backdropProps];
    return [{ [`--T-${name}`]: `${name}(${value})`, filter: filterCSS }, ...filterProps];
  };
}

function percentDefaultFilterValue(name: (typeof percentDefaultFilterNames)[number], backdrop = false): (CSSValueInput | string)[] {
  if (backdrop) return [{ [`--T-backdrop-${name}`]: `${name}(100%)`, "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }, ...backdropProps];
  return [{ [`--T-${name}`]: `${name}(100%)`, filter: filterCSS }, ...filterProps];
}

function percentDefaultFilterRules(name: (typeof percentDefaultFilterNames)[number]): Rule<Theme>[] {
  return [
    [name, percentDefaultFilterValue(name)],
    [`filter-${name}`, percentDefaultFilterValue(name)],
    [`backdrop-${name}`, percentDefaultFilterValue(name, true)],
  ];
}

export const filters: Rule<Theme>[] = [
  ...percentDefaultFilterNames.flatMap(percentDefaultFilterRules),
  ...makeStaticRules("filter", constants.filterValues),
  ...makeStaticRules("backdrop-filter", constants.filterValues),

  // base composite + reset keywords
  ["filter", { filter: filterCSS }],
  ["backdrop-filter", { "-webkit-backdrop-filter": backdropCSS, "backdrop-filter": backdropCSS }],
  [/^(?:(backdrop-)|filter-)?blur:(.+)$/, toFilter("blur", (s, theme) => (s && theme.blur?.[s] != null ? `var(--blur-${s})` : h.bracket.cssvar.px(s))) as never, { autocomplete: ["blur:$blur", "backdrop-blur:$blur"] }],
  [/^(?:(backdrop-)|filter-)?brightness:(.+)$/, toFilter("brightness", (s) => h.bracket.cssvar.percent(s)) as never, { autocomplete: ["brightness:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?contrast:(.+)$/, toFilter("contrast", (s) => h.bracket.cssvar.percent(s)) as never, { autocomplete: ["contrast:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?grayscale:(.+)$/, toFilter("grayscale", percentWithDefault) as never, { autocomplete: ["grayscale", "grayscale:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?hue-rotate:(.+)$/, toFilter("hue-rotate", (s) => h.bracket.cssvar.degree(s)) as never, { autocomplete: ["hue-rotate:<degree>"] }],
  [/^(?:(backdrop-)|filter-)?invert:(.+)$/, toFilter("invert", percentWithDefault) as never, { autocomplete: ["invert", "invert:<percent>"] }],
  [/^(backdrop-)opacity:(.+)$/, toFilter("opacity", (s) => h.bracket.cssvar.percent(s)) as never, { autocomplete: ["backdrop-opacity:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?saturate:(.+)$/, toFilter("saturate", (s) => h.bracket.cssvar.percent(s)) as never, { autocomplete: ["saturate:<percent>"] }],
  [/^(?:(backdrop-)|filter-)?sepia:(.+)$/, toFilter("sepia", percentWithDefault) as never, { autocomplete: ["sepia", "sepia:<percent>"] }],

  // drop-shadow (filter only): theme scale (joined drop-shadow() layers) or arbitrary.
  [
    /^(?:filter-)?drop-shadow:(.+)$/,
    (([, s]: string[], { theme }: RuleContext<Theme>): (CSSValueInput | string)[] | undefined => {
      let value: string | undefined;
      // themed key → reference the `--drop-shadow-<key>` var emitted by the preflight.
      if (theme.dropShadow?.[s] != null) value = `var(--drop-shadow-${s})`;
      else if (s === "none") value = "";
      else {
        const arb = h.bracket.cssvar(s);
        if (arb != null) value = `drop-shadow(${arb})`;
      }
      if (value == null) return;
      return [{ "--T-drop-shadow": value, filter: filterCSS }, ...filterProps];
    }) as never,
    { autocomplete: ["drop-shadow", "drop-shadow:$dropShadow"] },
  ],

  // arbitrary composite
  [/^filter:(.+)$/, ([, s]) => ({ filter: h.bracket.cssvar(s) })],
  [/^backdrop-filter:(.+)$/, ([, s]) => ({ "-webkit-backdrop-filter": h.bracket.cssvar(s), "backdrop-filter": h.bracket.cssvar(s) })],
];
