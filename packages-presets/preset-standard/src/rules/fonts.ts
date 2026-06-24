import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Font utilities (CSS Fonts module): the `font-*` longhands only — the overloaded
 * `font:` shorthand prefix is intentionally not provided (it conflated
 * style/family/weight/size and shadowed W3C keywords).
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
const fontVariantKeywordSet = new Set<string>(constants.fontVariantValues);

export const fonts: Rule<Theme>[] = [
  // `font-stretch:` — keyword (normal / *-condensed / *-expanded), `<percentage>` via `[75%]`, else var/global. (删 fsr)
  [/^font-stretch:(.+)$/, ([, s]) => ({ "font-stretch": fontStretchKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-stretch:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)"] }],
  // `font-variant-numeric:` longhand (keeps its full W3C name) — enum; combinations via `[…]`.
  ...makeStaticRules("font-variant-numeric", constants.fontNumericValues, { valueMap: { "normal-nums": "normal", "ordinal-nums": "ordinal" } }),
  [/^font-variant-numeric:(.+)$/, ([, s]) => ({ "font-variant-numeric": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-numeric:[lining-nums_tabular-nums]"] }],
  // `font-variant:` shorthand — single keyword (caps / ligatures / numeric / east-asian / …);
  // combinations via `[small-caps_tabular-nums]`; `$var`/global. Distinct prefix from the
  // `font-variant-numeric:` longhand (anchored regexes never overlap).
  [/^font-variant:(.+)$/, ([, s]) => ({ "font-variant": fontVariantKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant:(normal|none|small-caps|all-small-caps)", "font-variant:[small-caps_tabular-nums]"] }],
  // `font-size:` — theme font-size key, W3C size keyword, else raw length. (删 fsz)
  [/^font-size:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "font-size", s) ?? (fontSizeKeywordSet.has(s) ? s : h.bracket.cssvar.global.rem(s)) }), { autocomplete: ["font-size:$font-size", "font-size:(small|medium|large|larger|smaller)"] }],
  // `font-weight:` — theme weight key, W3C keyword, else number/arbitrary/var/global. (删 fwt)
  [
    /^font-weight:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-weight": resolveThemeVariable(theme, "font-weight", s) ?? (fontWeightKeywordSet.has(s) ? s : h.bracket.global.number.cssvar(s)) }),
    { autocomplete: ["font-weight:$font-weight", "font-weight:<num>", "font-weight:(normal|bold|bolder|lighter)"] },
  ],
  // `font-family:` — theme family key, W3C generic-family keyword, else arbitrary/var/global. (删 ffm)
  [
    /^font-family:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-family": resolveThemeVariable(theme, "font-family", s) ?? (fontFamilyKeywordSet.has(s) ? s : h.bracket.cssvar.global(s)) }),
    { autocomplete: ["font-family:$font-family", "font-family:(serif|sans-serif|monospace|system-ui)", "font-family:[<name>]"] },
  ],
  // `font-style:` — normal/italic/oblique keyword, `oblique <angle>` via arbitrary, else var/global. (删 fsy)
  [/^font-style:(.+)$/, ([, s]) => ({ "font-style": fontStyleKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-style:(normal|italic|oblique)", "font-style:[oblique_<angle>]"] }],
  // `font-feature:` prefix → `font-feature-settings` (output keeps the full W3C name) — `normal`, or feature-tag list via `["liga"_1]`; $var/global.
  [/^font-feature:(.+)$/, ([, s]) => ({ "font-feature-settings": s === "normal" ? "normal" : h.bracket.cssvar.global(s) }), { autocomplete: ["font-feature:normal", "font-feature:[]"] }],

  // ── font-rendering controls ────────────────────────────────────────────────
  // font-smoothing (`font-smoothing:`,删 fsm): no standard property — emit the vendor-prefixed pair.
  ...makeStaticRules("font-smoothing", constants.fontSmoothingValues, {
    valueMap: {
      antialiased: { "-webkit-font-smoothing": "antialiased", "-moz-osx-font-smoothing": "grayscale" },
      "subpixel-antialiased": { "-webkit-font-smoothing": "auto", "-moz-osx-font-smoothing": "auto" },
    },
  }),
  // `font-synthesis:` — keyword (none | weight | style | small-caps | position), combinations via `[weight_style]`. (删 fsn)
  [/^font-synthesis:(.+)$/, ([, s]) => ({ "font-synthesis": fontSynthesisKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis:(none|weight|style|small-caps|position)"] }],
];
