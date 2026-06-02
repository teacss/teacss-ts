import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Typography utilities (teasim/Master CSS "Font" + "Text" + "List" groups), in
 * TeaCSS colon syntax. Consumes the typography theme scales (`font-weight`,
 * `font-size`, `line-height`, `letter-spacing`, `word-spacing`, `font-family`)
 * emitted as CSS variables by the theme preflight (#15).
 *
 * `text:` and `font:` are overloaded: static enums (align/transform/weight/…)
 * win first via rulesStaticMap; the dynamic `text:` color fallback runs last.
 */
// W3C font-size keywords (absolute-/relative-size) that pass through verbatim.
const fontSizeKeywordSet = new Set<string>(constants.fontSizeKeywords);
// W3C font-weight keywords that pass through verbatim.
const fontWeightKeywordSet = new Set<string>(constants.fontWeightKeywords);
// W3C generic-family keywords that pass through verbatim.
const fontFamilyKeywordSet = new Set<string>(constants.fontFamilyKeywords);
// font-style keywords (normal | italic | oblique); the `oblique <angle>` form goes via arbitrary `[…]`.
const fontStyleKeywordSet = new Set<string>(constants.fontStyleValues);
// Enum keyword sets for the remaining font-* properties; combinations / percentages go via arbitrary `[…]`.
const fontStretchKeywordSet = new Set<string>(constants.fontStretchValues);
const fontSynthesisKeywordSet = new Set<string>(constants.fontSynthesisValues);
const fontNumericKeywordSet = new Set<string>(constants.fontNumericValues);
const fontNumericValueMap: Record<string, string> = { "normal-nums": "normal", "ordinal-nums": "ordinal" };

export const typography: Rule<Theme>[] = [
  // ── font ─────────────────────────────────────────────────────────────────
  ...makeStaticRules("font", constants.fontStyleValues, { property: "font-style" }),
  ...makeStaticRules("font", constants.fontFamilyValues, { property: "font-family", valueMap: Object.fromEntries(constants.fontFamilyValues.map((i) => [i, `var(--font-family-${i})`])) }),
  ...makeStaticRules("font", constants.fontWeightValues, { property: "font-weight", valueMap: Object.fromEntries(constants.fontWeightValues.map((i) => [i, `var(--font-weight-${i})`])) }),
  // `font-stretch:` — keyword (normal / *-condensed / *-expanded), `<percentage>` via `[75%]`, else var/global.
  [/^font-stretch:(.+)$/, ([, s]) => ({ "font-stretch": fontStretchKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-stretch:(normal|condensed|expanded|semi-condensed|semi-expanded|ultra-condensed|ultra-expanded)"] }],
  // `font-synthesis:` — keyword (none | weight | style | small-caps | position), combinations via `[weight_style]`.
  [/^font-synthesis:(.+)$/, ([, s]) => ({ "font-synthesis": fontSynthesisKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis:(none|weight|style|small-caps|position)"] }],
  // `font-variant-numeric:` — keyword (normal-nums→normal, ordinal-nums→ordinal, else as-is), combinations via `[…]`.
  [/^font-variant-numeric:(.+)$/, ([, s]) => ({ "font-variant-numeric": fontNumericKeywordSet.has(s) ? (fontNumericValueMap[s] ?? s) : h.bracket.cssvar.global(s) }), { autocomplete: ["font-variant-numeric:(normal-nums|ordinal-nums|slashed-zero|lining-nums|oldstyle-nums|proportional-nums|tabular-nums|diagonal-fractions|stacked-fractions)"] }],
  // `font-size:` + the `font:<size>` shorthand — theme font-size key, W3C size keyword, else raw length.
  [/^(?:font-size|font):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "font-size", s) ?? (fontSizeKeywordSet.has(s) ? s : h.bracket.cssvar.global.rem(s)) }), { autocomplete: ["font-size:$font-size", "font:$font-size", "font-size:(small|medium|large|larger|smaller)"] }],
  // `font-weight:` — theme weight key, W3C keyword, else number/arbitrary/var/global (mirrors font-size:).
  [/^font-weight:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-weight": resolveThemeVariable(theme, "font-weight", s) ?? (fontWeightKeywordSet.has(s) ? s : h.bracket.global.number.cssvar(s)) }), { autocomplete: ["font-weight:$font-weight", "font-weight:<num>", "font-weight:(normal|bold|bolder|lighter)"] }],
  // `font-family:` — theme family key, W3C generic-family keyword, else arbitrary/var/global (custom names via `[…]`).
  [/^font-family:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-family": resolveThemeVariable(theme, "font-family", s) ?? (fontFamilyKeywordSet.has(s) ? s : h.bracket.cssvar.global(s)) }), { autocomplete: ["font-family:$font-family", "font-family:(serif|sans-serif|monospace|system-ui)", "font-family:[<name>]"] }],
  // `font-style:` — normal/italic/oblique keyword, `oblique <angle>` via arbitrary, else var/global.
  [/^font-style:(.+)$/, ([, s]) => ({ "font-style": fontStyleKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-style:(normal|italic|oblique)", "font-style:[oblique_<angle>]"] }],

  // ── text: align / transform / wrap / overflow / orientation ──────────────
  ...makeStaticRules("text", constants.textAlignValues, { property: "text-align" }),
  ...makeStaticRules("text", constants.textTransformValues, { property: "text-transform", valueMap: { normalcase: "none" } }),
  ...makeStaticRules("text", constants.textWrapValues, { property: "text-wrap" }),
  ...makeStaticRules("text", constants.textOrientationValues, { property: "text-orientation" }),
  ...makeStaticRules("text", constants.textOverflowValues, { property: "text-overflow", valueMap: { truncate: "ellipsis" } }),
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  // text:<color> — dynamic color fallback (palette / arbitrary / $x / current / /NN).
  [/^text:(.+)$/, colorHandler("color"), { autocomplete: "text:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],

  // ── text decoration ───────────────────────────────────────────────────────
  ...makeStaticRules("decoration", constants.decorationLineValues, { property: "text-decoration-line", valueMap: { strikeline: "line-through" } }),
  ...makeStaticRules("decoration", constants.decorationStyleValues, { property: "text-decoration-style" }),
  ...makeStaticRules("decoration", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  [/^decoration:(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "decoration:$colors" }],
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": h.bracket.cssvar.global.px(b) }), { autocomplete: "decoration-thickness:<num>" }],
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "underline-offset:<num>" }],

  // ── line / leading ────────────────────────────────────────────────────────
  [/^leading:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : (resolveThemeVariable(theme, "line-height", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "leading:$line-height" }],
  ["line-clamp:none", { "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" }],
  [/^line-clamp:(\d+)$/, ([, v]) => ({ "-webkit-line-clamp": v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

  // ── list ────────────────────────────────────────────────────────────────
  ...makeStaticRules("list", constants.listStylePositionValues, { property: "list-style-position" }),
  ...makeStaticRules("list-type", constants.listStyleTypeValues, { property: "list-style-type", valueMap: { zero: "decimal-leading-zero" } }),
  [/^list-type:(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) })],
  [/^list-image:(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) })],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  [/^tracking:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": resolveThemeVariable(theme, "letter-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s) }), { autocomplete: "tracking:$letter-spacing" }],
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": resolveThemeVariable(theme, "word-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s) }), { autocomplete: "word-spacing:$word-spacing" }],
  ...makeStaticRules("word-break", constants.wordBreakValues, { valueMap: wordBreakMap }),
  ...makeStaticRules("white-space", constants.whiteSpaceValues),
  ...makeStaticRules(["vertical-align", "align"], constants.verticalAlignValues),
  ...makeStaticRules("writing-mode", constants.writingModeValues, { valueMap: { normal: "horizontal-tb" } }),
  ...makeStaticRules("hyphens", constants.hyphensValues),
  ...makeStaticRules("content-visibility", constants.contentVisibilityValues),
  [/^content:(.+)$/, ([, v]) => ({ content: h.bracket.none.empty.cssvar(v) })],
  [/^tab:(.+)$/, ([, s]) => ({ "tab-size": h.bracket.cssvar.global.number(s) }), { autocomplete: "tab:<num>" }],
  // overflow-wrap (`break`→`break-word`)
  ...makeStaticRules("wrap", constants.overflowWrapValues, { property: "overflow-wrap", valueMap: { break: "break-word" } }),
  // font-feature-settings
  [/^font-feature:(.+)$/, ([, s]) => ({ "font-feature-settings": h.bracket.cssvar.global(s) }), { autocomplete: "font-feature:[]" }],
];
