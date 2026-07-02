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
const fontWidthKeywordSet = new Set<string>(constants.fontWidthValues);
const fontSynthesisKeywordSet = new Set<string>(constants.fontSynthesisValues);

function resolveFontPalette(value: string): string | undefined {
  if (value.startsWith("[") && value.endsWith("]")) {
    const body = value.slice(1, -1);
    if (body.startsWith("--")) return body.replace(/(^|[^\\])_/g, "$1 ").replace(/\\_/g, "_");
  }
  return h.bracket.cssvar.global(value);
}

export const fonts: Rule<Theme>[] = [
  // `font-stretch:` — keyword (normal / *-condensed / *-expanded), `<percentage>` via `[75%]`, else var/global. (删 fsr)
  [/^font-stretch:(.+)$/, ([, s]) => ({ "font-stretch": fontStretchKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-stretch:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)"] }],
  // `font-width:` is the CSS Fonts 4 standard name; `font-stretch:` remains the legacy alias.
  [/^font-width:(.+)$/, ([, s]) => ({ "font-width": fontWidthKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-width:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)", "font-width:[75%]"] }],
  // `font-variant-numeric:` longhand (keeps its full W3C name) — enum; combinations via `[…]`.
  ...makeStaticRules("font-variant-numeric", constants.fontNumericValues, { valueMap: { "normal-nums": "normal", "ordinal-nums": "ordinal" } }),
  [/^font-variant-numeric:(.+)$/, ([, s]) => ({ "font-variant-numeric": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-numeric:[lining-nums_tabular-nums]"] }],
  // `font-variant-caps:` longhand — small-caps family keyword; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("font-variant-caps", constants.fontVariantCapsValues),
  [/^font-variant-caps:(.+)$/, ([, s]) => ({ "font-variant-caps": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-caps:(normal|small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps)"] }],
  // `font-variant-ligatures:` longhand — ligature toggle keyword; combinations via `[common-ligatures_no-contextual]`; `$var`/globals.
  ...makeStaticRules("font-variant-ligatures", constants.fontVariantLigaturesValues),
  [/^font-variant-ligatures:(.+)$/, ([, s]) => ({ "font-variant-ligatures": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-ligatures:(normal|none|common-ligatures|no-common-ligatures|discretionary-ligatures|historical-ligatures|contextual)", "font-variant-ligatures:[common-ligatures_no-contextual]"] }],
  // `font-variant-east-asian:` longhand — CJK form/width keyword; combinations via `[jis83_full-width]`; `$var`/globals.
  ...makeStaticRules("font-variant-east-asian", constants.fontVariantEastAsianValues),
  [/^font-variant-east-asian:(.+)$/, ([, s]) => ({ "font-variant-east-asian": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-east-asian:(normal|jis78|jis83|jis90|jis04|simplified|traditional|full-width|proportional-width|ruby)", "font-variant-east-asian:[jis83_full-width]"] }],
  // `font-variant-alternates:` longhand — `normal | historical-forms`; functional values (`stylistic()` / `styleset()` / …) via `[…]`; `$var`/globals.
  ...makeStaticRules("font-variant-alternates", constants.fontVariantAlternatesValues),
  [/^font-variant-alternates:(.+)$/, ([, s]) => ({ "font-variant-alternates": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-alternates:(normal|historical-forms)", "font-variant-alternates:[styleset(my-set)]"] }],
  // `font-variant-position:` longhand — `normal | sub | super`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("font-variant-position", constants.fontVariantPositionValues),
  [/^font-variant-position:(.+)$/, ([, s]) => ({ "font-variant-position": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-position:(normal|sub|super)"] }],
  // `font-size:` — theme font-size key, W3C size keyword, else raw length. (删 fsz)
  [/^font-size:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "fontSize", s) ?? (fontSizeKeywordSet.has(s) ? s : h.bracket.cssvar.global.rem(s)) }), { autocomplete: ["font-size:$font-size", "font-size:(small|medium|large|larger|smaller)"] }],
  // `font-weight:` — theme weight key, W3C keyword, else number/arbitrary/var/global. (删 fwt)
  [/^font-weight:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-weight": resolveThemeVariable(theme, "fontWeight", s) ?? (fontWeightKeywordSet.has(s) ? s : h.bracket.global.number.cssvar(s)) }), { autocomplete: ["font-weight:$font-weight", "font-weight:<num>", "font-weight:(normal|bold|bolder|lighter)"] }],
  // `font-family:` — theme family key, W3C generic-family keyword, else arbitrary/var/global. (删 ffm)
  [
    /^font-family:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-family": resolveThemeVariable(theme, "fontFamily", s) ?? (fontFamilyKeywordSet.has(s) ? s : h.bracket.cssvar.global(s)) }),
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
  ...makeStaticRules("font-synthesis-weight", constants.fontSynthesisBooleanValues),
  [/^font-synthesis-weight:(.+)$/, ([, s]) => ({ "font-synthesis-weight": h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis-weight:(auto|none)"] }],
  ...makeStaticRules("font-synthesis-style", constants.fontSynthesisStyleValues),
  [/^font-synthesis-style:(.+)$/, ([, s]) => ({ "font-synthesis-style": h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis-style:(auto|none|oblique-only)"] }],
  ...makeStaticRules("font-synthesis-small-caps", constants.fontSynthesisBooleanValues),
  [/^font-synthesis-small-caps:(.+)$/, ([, s]) => ({ "font-synthesis-small-caps": h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis-small-caps:(auto|none)"] }],
  ...makeStaticRules("font-synthesis-position", constants.fontSynthesisBooleanValues),
  [/^font-synthesis-position:(.+)$/, ([, s]) => ({ "font-synthesis-position": h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis-position:(auto|none)"] }],
  // `font-kerning:` — `auto | normal | none`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("font-kerning", constants.fontKerningValues),
  [/^font-kerning:(.+)$/, ([, s]) => ({ "font-kerning": h.bracket.cssvar.global(s) }), { autocomplete: ["font-kerning:(auto|normal|none)"] }],
  // `font-optical-sizing:` — `auto | none` (variable-font optical sizing); `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("font-optical-sizing", constants.fontOpticalSizingValues),
  [/^font-optical-sizing:(.+)$/, ([, s]) => ({ "font-optical-sizing": h.bracket.cssvar.global(s) }), { autocomplete: ["font-optical-sizing:(auto|none)"] }],
  // `font-variation:` prefix → `font-variation-settings` (output keeps the full W3C name) — `normal`, or axis-tag list via `["wght"_700]`; `$var`/global. Mirrors `font-feature:`.
  [/^font-variation:(.+)$/, ([, s]) => ({ "font-variation-settings": s === "normal" ? "normal" : h.bracket.cssvar.global(s) }), { autocomplete: ["font-variation:normal", "font-variation:[wght_700]"] }],
  // `font-size-adjust:` — `none | <number> | [<metric> <number>|from-font]`; none/global direct, number passes through, metric pairs via `[ex-height_0.5]`; `$var`. (`from-font` keyword passes through.)
  [/^font-size-adjust:(.+)$/, ([, s]) => ({ "font-size-adjust": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["font-size-adjust:none", "font-size-adjust:<num>", "font-size-adjust:[ex-height_0.5]"] }],
  // `font-language-override:` takes `normal` or a string language-system tag; custom strings use `["SRB"]`.
  ...makeStaticRules("font-language-override", ["normal", ...constants.globalKeywords]),
  [/^font-language-override:(.+)$/, ([, s]) => ({ "font-language-override": h.bracket.cssvar.global(s) }), { autocomplete: ["font-language-override:normal", 'font-language-override:["SRB"]'] }],
  ...makeStaticRules("font-palette", constants.fontPaletteValues),
  [/^font-palette:(.+)$/, ([, s]) => ({ "font-palette": resolveFontPalette(s) }), { autocomplete: ["font-palette:(normal|light|dark)", "font-palette:[--name]", "font-palette:[palette-mix(in_oklab,normal_40%,dark)]"] }],
  ...makeStaticRules("font-variant-emoji", constants.fontVariantEmojiValues),
  [/^font-variant-emoji:(.+)$/, ([, s]) => ({ "font-variant-emoji": h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-emoji:(normal|text|emoji|unicode)"] }],
];
