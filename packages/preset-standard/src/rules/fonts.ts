import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Font utilities (CSS Fonts module): the `font:` shorthand entry plus every
 * `font-*` longhand. `font:` is overloaded — static enums (style/family/weight)
 * win first via rulesStaticMap; the dynamic `font:<size>` fallback resolves the
 * font-size theme scale.
 *
 * Theme scales consumed: font-family, font-weight, font-size (CSS vars emitted
 * by the theme preflight). `font-smoothing` / `font-synthesis` are font-rendering
 * controls and live here too.
 */
// W3C keyword sets that pass through verbatim; combinations / percentages go via arbitrary `[…]`.
const fontSizeKeywordSet = new Set<string>(constants.fontSizeKeywords);
const fontWeightKeywordSet = new Set<string>(constants.fontWeightKeywords);
const fontFamilyKeywordSet = new Set<string>(constants.fontFamilyKeywords);
const fontStyleKeywordSet = new Set<string>(constants.fontStyleValues);
const fontStretchKeywordSet = new Set<string>(constants.fontStretchValues);
const fontSynthesisKeywordSet = new Set<string>(constants.fontSynthesisValues);

export const fonts: Rule<Theme>[] = [
  // ── font: shorthand — style / family / weight ──────────────────────────────
  ...makeStaticRules("font", constants.fontStyleValues, { property: "font-style" }),
  ...makeStaticRules("font", constants.fontFamilyValues, { property: "font-family", valueMap: Object.fromEntries(constants.fontFamilyValues.map((i) => [i, `var(--font-family-${i})`])) }),
  ...makeStaticRules("font", constants.fontWeightValues, { property: "font-weight", valueMap: Object.fromEntries(constants.fontWeightValues.map((i) => [i, `var(--font-weight-${i})`])) }),
  // `font-stretch:` — keyword (normal / *-condensed / *-expanded), `<percentage>` via `[75%]`, else var/global.
  [/^font-stretch:(.+)$/, ([, s]) => ({ "font-stretch": fontStretchKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-stretch:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)"] }],
  // `font-variant-numeric:` — enum + bare mode (`tabular-nums` etc. without a prefix); combinations via `[…]`.
  ...makeStaticRules(["font-variant-numeric", false], constants.fontNumericValues, { valueMap: { "normal-nums": "normal", "ordinal-nums": "ordinal" } }),
  [/^font-variant-numeric:(.+)$/, ([, s]) => ({ "font-variant-numeric": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-numeric:[lining-nums_tabular-nums]"] }],
  // `font-size:` + the `font:<size>` shorthand — theme font-size key, W3C size keyword, else raw length.
  [/^(?:font-size|font):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "font-size", s) ?? (fontSizeKeywordSet.has(s) ? s : h.bracket.cssvar.global.rem(s)) }), { autocomplete: ["font-size:$font-size", "font:$font-size", "font-size:(small|medium|large|larger|smaller)"] }],
  // `font-weight:` — theme weight key, W3C keyword, else number/arbitrary/var/global (mirrors font-size:).
  [
    /^font-weight:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-weight": resolveThemeVariable(theme, "font-weight", s) ?? (fontWeightKeywordSet.has(s) ? s : h.bracket.global.number.cssvar(s)) }),
    { autocomplete: ["font-weight:$font-weight", "font-weight:<num>", "font-weight:(normal|bold|bolder|lighter)"] },
  ],
  // `font-family:` — theme family key, W3C generic-family keyword, else arbitrary/var/global (custom names via `[…]`).
  [
    /^font-family:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-family": resolveThemeVariable(theme, "font-family", s) ?? (fontFamilyKeywordSet.has(s) ? s : h.bracket.cssvar.global(s)) }),
    { autocomplete: ["font-family:$font-family", "font-family:(serif|sans-serif|monospace|system-ui)", "font-family:[<name>]"] },
  ],
  // `font-style:` — normal/italic/oblique keyword, `oblique <angle>` via arbitrary, else var/global.
  [/^font-style:(.+)$/, ([, s]) => ({ "font-style": fontStyleKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-style:(normal|italic|oblique)", "font-style:[oblique_<angle>]"] }],
  // `font-feature-settings:` / `font-feature:` — `normal`, or feature-tag list via arbitrary `["liga"_1]`; $var/global.
  [/^(?:font-feature-settings|font-feature):(.+)$/, ([, s]) => ({ "font-feature-settings": s === "normal" ? "normal" : h.bracket.cssvar.global(s) }), { autocomplete: ["(font-feature-settings|font-feature):normal", "(font-feature-settings|font-feature):[]"] }],

  // ── font-rendering controls ────────────────────────────────────────────────
  // font-smoothing: no standard property — emit the vendor-prefixed pair.
  ...makeStaticRules("font-smoothing", constants.fontSmoothingValues, {
    valueMap: {
      antialiased: { "-webkit-font-smoothing": "antialiased", "-moz-osx-font-smoothing": "grayscale" },
      "subpixel-antialiased": { "-webkit-font-smoothing": "auto", "-moz-osx-font-smoothing": "auto" },
    },
  }),
  // `font-synthesis:` — keyword (none | weight | style | small-caps | position), combinations via `[weight_style]`.
  [/^font-synthesis:(.+)$/, ([, s]) => ({ "font-synthesis": fontSynthesisKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis:(none|weight|style|small-caps|position)"] }],
];
