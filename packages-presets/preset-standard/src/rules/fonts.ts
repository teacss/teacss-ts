import type { Rule, RuleContext } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { cssNumberRe, cssPercentageRe, inferNumericFunction, isCssAngleValue, isCssLengthPercentageValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

/**
 * Font utilities (CSS Fonts module): the `font-*` longhands only — the overloaded
 * `font:` shorthand prefix is intentionally not provided (it conflated
 * style/family/weight/size and shadowed W3C keywords).
 *
 * Theme scales consumed: font-family, font-weight, font-size (CSS vars emitted
 * by the theme preflight). `font-smoothing` / `font-synthesis-*` are font-rendering
 * controls and live here too.
 */
// W3C keyword sets that pass through verbatim; combinations / percentages go via arbitrary `[…]`.
const fontSizeKeywordSet = new Set<string>(constants.fontSizeKeywords);
const fontWeightKeywordSet = new Set<string>(constants.fontWeightKeywords);
const fontFamilyKeywordSet = new Set<string>(constants.fontFamilyKeywords);
const fontStyleKeywordSet = new Set<string>(constants.fontStyleValues);
const fontStretchKeywordSet = new Set<string>(constants.fontStretchValues);
const _fontSizeAdjustMetrics = new Set(["cap-height", "ch-width", "ex-height", "ic-height", "ic-width"]);

function resolveFontSize(value: string, theme: Theme): string | number | undefined {
  const themed = resolveStandardThemeVariable(theme, "fontSize", value);
  if (themed != null) return themed;
  if (fontSizeKeywordSet.has(value)) return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const resolved = h.cssvar.global.rem(value);
  if (resolved == null) return;
  if (typeof resolved === "number" || h.global(resolved) != null) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthPercentageValue(resolved) && !isNegativeNumericLiteral(resolved) ? resolved : undefined;
}

function resolveFontWeight(value: string, theme: Theme): string | number | undefined {
  const themed = resolveStandardThemeVariable(theme, "fontWeight", value);
  if (themed != null) return themed;
  if (fontWeightKeywordSet.has(value)) return value;
  const weightArbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (weightArbitrary != null) return splitTopLevelWhitespace(weightArbitrary).length === 1 ? weightArbitrary : undefined;
  const resolved = h.global.number.cssvar(value);
  if (resolved == null || typeof resolved === "number") return typeof resolved === "number" && resolved >= 1 && resolved <= 1000 ? resolved : undefined;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  if (cssNumberRe.test(resolved)) {
    const weight = Number(resolved);
    return weight >= 1 && weight <= 1000 ? resolved : undefined;
  }
  const type = inferNumericFunction(resolved, new Set());
  return type === "number" || type === "unknown" ? resolved : undefined;
}

function resolveFontStretch(value: string): string | undefined {
  if (fontStretchKeywordSet.has(value)) return value;
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const stretchArbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (stretchArbitrary != null) return splitTopLevelWhitespace(stretchArbitrary).length === 1 ? stretchArbitrary : undefined;
  const candidate = h.global(value);
  if (candidate == null || h.global(candidate) != null) return candidate;
  if (splitTopLevelWhitespace(candidate).length !== 1) return;
  if (cssPercentageRe.test(candidate)) return Number.parseFloat(candidate) >= 0 ? candidate : undefined;
  const type = inferNumericFunction(candidate, new Set());
  return type === "percentage" || type === "unknown" ? candidate : undefined;
}

function _angleWithinObliqueRange(value: string): boolean {
  if (!isCssAngleValue(value)) return false;
  // Same literal shape as `cssAngleRe` (including e-notation) with the number
  // captured; a non-match here is a substitution (var()/calc()) whose angle is
  // resolved later, so the range cannot be checked statically.
  const match = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(deg|grad|rad|turn)$/i.exec(value);
  if (match == null) return true;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const degrees = unit === "grad" ? amount * 0.9 : unit === "rad" ? (amount * 180) / Math.PI : unit === "turn" ? amount * 360 : amount;
  return degrees >= -90 && degrees <= 90;
}

function resolveFontStyle(value: string): string | undefined {
  if (fontStyleKeywordSet.has(value)) return value;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value);
  if (candidate == null) return;
  // Raw escape hatch: structural checks plus the native component budget
  // (`oblique <angle>?` — two components at most).
  return splitTopLevelWhitespace(candidate).length <= 2 ? candidate : undefined;
}

function resolveFontSizeAdjust(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (value === "none" || value === "from-font") return value;
  const adjustArbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the native component budget
  // (`[<metric>]? <number|from-font>` — two components at most).
  if (adjustArbitrary != null) return splitTopLevelWhitespace(adjustArbitrary).length <= 2 ? adjustArbitrary : undefined;
  const nonnegativeNumber = (component: string) => cssNumberRe.test(component) && Number(component) >= 0;
  return nonnegativeNumber(value) ? value : undefined;
}

function resolveFontPalette(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (!value.startsWith("[") || !value.endsWith("]")) return;
  // Raw escape hatch: structural checks plus the single-value budget. A lone
  // dashed ident stays the literal palette name (the property's own grammar),
  // so decode the bracket without the var() shorthand.
  const candidate = value
    .slice(1, -1)
    .replace(/(^|[^\\])_/g, "$1 ")
    .replace(/\\_/g, "_");
  return splitTopLevelWhitespace(candidate).length === 1 ? candidate : undefined;
}

export const fonts: Rule<Theme>[] = [
  // `font-variant-numeric:` longhand (keeps its full W3C name) — enum; combinations via `[…]`.
  ...makeGlobalRules("font-variant-numeric", constants.fontNumericValues),
  // `font-variant-caps:` longhand — small-caps family keyword; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("font-variant-caps", constants.fontVariantCapsValues),
  // `font-variant-ligatures:` longhand — ligature toggle keyword; combinations via `[common-ligatures_no-contextual]`; `$var`/globals.
  ...makeGlobalRules("font-variant-ligatures", constants.fontVariantLigaturesValues),
  // `font-variant-east-asian:` longhand — CJK form/width keyword; combinations via `[jis83_full-width]`; `$var`/globals.
  ...makeGlobalRules("font-variant-east-asian", constants.fontVariantEastAsianValues),
  // `font-variant-alternates:` longhand — `normal | historical-forms`; functional values (`stylistic()` / `styleset()` / …) via `[…]`; `$var`/globals.
  ...makeGlobalRules("font-variant-alternates", constants.fontVariantAlternatesValues),
  // `font-variant-position:` longhand — `normal | sub | super`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("font-variant-position", constants.fontVariantPositionValues),

  // ── font-rendering controls ────────────────────────────────────────────────
  // font-smoothing (`font-smoothing:`,删 fsm): no standard property — emit the vendor-prefixed pair.
  ...makeStaticRules("font-smoothing", constants.fontSmoothingValues, {
    valueMap: {
      antialiased: { "-webkit-font-smoothing": "antialiased", "-moz-osx-font-smoothing": "grayscale" },
      "subpixel-antialiased": { "-webkit-font-smoothing": "auto", "-moz-osx-font-smoothing": "auto" },
    },
  }),
  ...makeGlobalRules("font-synthesis-weight", constants.fontSynthesisBooleanValues),
  ...makeGlobalRules("font-synthesis-style", constants.fontSynthesisStyleValues),
  ...makeGlobalRules("font-synthesis-small-caps", constants.fontSynthesisBooleanValues),
  // `font-kerning:` — `auto | normal | none`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("font-kerning", constants.fontKerningValues),
  // `font-optical-sizing:` — `auto | none` (variable-font optical sizing); `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("font-optical-sizing", constants.fontOpticalSizingValues),
  // `font-language-override:` takes `normal` or a string language-system tag; custom strings use `["SRB"]`.
  ...makeGlobalRules("font-language-override", ["normal"]),
  ...makeGlobalRules("font-palette", constants.fontPaletteValues),
  ...makeGlobalRules("font-variant-emoji", constants.fontVariantEmojiValues),
  // `font-stretch:` — keyword (normal / *-condensed / *-expanded), `<percentage>` via `[75%]`, else var/global. (删 fsr)
  [/^font-stretch:(.+)$/, ([, s]) => ({ "font-stretch": resolveFontStretch(s) }), { autocomplete: ["font-stretch:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)"] }],
  makeGlobalValueRule(/^font-variant-numeric:(.+)$/, "font-variant-numeric", ["font-variant-numeric:[lining-nums_tabular-nums]"]),
  makeGlobalValueRule(/^font-variant-caps:(.+)$/, "font-variant-caps", ["font-variant-caps:(normal|small-caps|all-small-caps|petite-caps|all-petite-caps|unicase|titling-caps)"]),
  makeGlobalValueRule(/^font-variant-ligatures:(.+)$/, "font-variant-ligatures", ["font-variant-ligatures:(normal|none|common-ligatures|no-common-ligatures|discretionary-ligatures|historical-ligatures|contextual)", "font-variant-ligatures:[common-ligatures_no-contextual]"]),
  makeGlobalValueRule(/^font-variant-east-asian:(.+)$/, "font-variant-east-asian", ["font-variant-east-asian:(normal|jis78|jis83|jis90|jis04|simplified|traditional|full-width|proportional-width|ruby)", "font-variant-east-asian:[jis83_full-width]"]),
  makeGlobalValueRule(/^font-variant-alternates:(.+)$/, "font-variant-alternates", ["font-variant-alternates:(normal|historical-forms)", "font-variant-alternates:[styleset(my-set)]"]),
  makeGlobalValueRule(/^font-variant-position:(.+)$/, "font-variant-position", ["font-variant-position:(normal|sub|super)"]),
  // `font-size:` — theme font-size key, W3C size keyword, else raw length. (删 fsz)
  [/^font-size:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveFontSize(s, theme) }), { autocomplete: ["font-size:$fontSize", "font-size:(small|medium|large|larger|smaller)"] }],
  // `font-weight:` — theme weight key, W3C keyword, else number/arbitrary/var/global. (删 fwt)
  [/^font-weight:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-weight": resolveFontWeight(s, theme) }), { autocomplete: ["font-weight:$fontWeight", "font-weight:<font-weight>", "font-weight:(normal|bold|bolder|lighter)"] }],
  // `font-family:` — theme family key, W3C generic-family keyword, else arbitrary/var/global. (删 ffm)
  [
    /^font-family:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "font-family": resolveStandardThemeVariable(theme, "fontFamily", s) ?? (fontFamilyKeywordSet.has(s) ? s : h.bracket.cssvar.global(s)) }),
    { autocomplete: ["font-family:$fontFamily", "font-family:(serif|sans-serif|monospace|system-ui)", "font-family:[<name>]"] },
  ],
  // `font-style:` — normal/italic/oblique keyword, `oblique <angle>` via arbitrary, else var/global. (删 fsy)
  [/^font-style:(.+)$/, ([, s]) => ({ "font-style": resolveFontStyle(s) }), { autocomplete: ["font-style:(normal|italic|oblique)", "font-style:[oblique_<oblique-angle>]"] }],
  // `font-feature:` prefix → `font-feature-settings` (output keeps the full W3C name) — `normal`, or feature-tag list via `["liga"_1]`; $var/global.
  [/^font-feature:(.+)$/, ([, s]) => ({ "font-feature-settings": s === "normal" ? "normal" : h.bracket.cssvar.global(s) }), { autocomplete: ["font-feature:normal", 'font-feature:["liga"_1]'] }],
  makeGlobalValueRule(/^font-synthesis-weight:(.+)$/, "font-synthesis-weight", ["font-synthesis-weight:(auto|none)"]),
  makeGlobalValueRule(/^font-synthesis-style:(.+)$/, "font-synthesis-style", ["font-synthesis-style:(auto|none|oblique-only)"]),
  makeGlobalValueRule(/^font-synthesis-small-caps:(.+)$/, "font-synthesis-small-caps", ["font-synthesis-small-caps:(auto|none)"]),
  makeGlobalValueRule(/^font-kerning:(.+)$/, "font-kerning", ["font-kerning:(auto|normal|none)"]),
  makeGlobalValueRule(/^font-optical-sizing:(.+)$/, "font-optical-sizing", ["font-optical-sizing:(auto|none)"]),
  // `font-variation:` prefix → `font-variation-settings` (output keeps the full W3C name) — `normal`, or axis-tag list via `["wght"_700]`; `$var`/global. Mirrors `font-feature:`.
  [/^font-variation:(.+)$/, ([, s]) => ({ "font-variation-settings": s === "normal" ? "normal" : h.bracket.cssvar.global(s) }), { autocomplete: ["font-variation:normal", 'font-variation:["wght"_700]'] }],
  // `font-size-adjust:` — `none | <number> | [<metric> <number>|from-font]`; none/global direct, number passes through, metric pairs via `[ex-height_0.5]`; `$var`. (`from-font` keyword passes through.)
  [/^font-size-adjust:(.+)$/, ([, s]) => ({ "font-size-adjust": resolveFontSizeAdjust(s) }), { autocomplete: ["font-size-adjust:none", "font-size-adjust:<num>", "font-size-adjust:[ex-height_0.5]"] }],
  makeGlobalValueRule(/^font-language-override:(.+)$/, "font-language-override", ["font-language-override:normal", 'font-language-override:["SRB"]']),
  [/^font-palette:(.+)$/, ([, s]) => ({ "font-palette": resolveFontPalette(s) }), { autocomplete: ["font-palette:(normal|light|dark)", "font-palette:[--name]", "font-palette:[palette-mix(in_oklab,normal_40%,dark)]"] }],
  makeGlobalValueRule(/^font-variant-emoji:(.+)$/, "font-variant-emoji", ["font-variant-emoji:(normal|text|emoji|unicode)"]),
];
