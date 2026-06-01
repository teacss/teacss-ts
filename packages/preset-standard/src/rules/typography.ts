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
export const typography: Rule<Theme>[] = [
  // ── font ─────────────────────────────────────────────────────────────────
  ...makeStaticRules(["font"], { property: "font-style", values: constants.fontStyleValues }),
  ...makeStaticRules(["font"], { property: "font-family", values: constants.fontFamilyValues, valueMap: Object.fromEntries(constants.fontFamilyValues.map((i) => [i, `var(--font-family-${i})`])) }),
  ...makeStaticRules(["font"], { property: "font-weight", values: constants.fontWeightValues, valueMap: Object.fromEntries(constants.fontWeightValues.map((i) => [i, `var(--font-weight-${i})`])) }),
  ...makeStaticRules(["font-stretch"], { property: "font-stretch", values: constants.fontStretchValues }),
  ...makeStaticRules(["font-synthesis"], { property: "font-synthesis", values: constants.fontSynthesisValues }),
  ...makeStaticRules(["font-variant-numeric"], { property: "font-variant-numeric", values: constants.fontNumericValues, valueMap: { "normal-nums": "normal", "ordinal-nums": "ordinal" } }),
  [/^font-size:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "font-size", s) ?? h.bracket.cssvar.global.rem(s) }), { autocomplete: "font-size:$font-size" }],
  [/^font-weight:(.+)$/, ([, s]) => ({ "font-weight": h.bracket.global.number.cssvar(s) })],
  [/^font-family:(.+)$/, ([, s]) => ({ "font-family": h.bracket.cssvar.global(s) })],
  // font:<size> shorthand — theme font-size key, else raw length.
  [/^font:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "font-size": resolveThemeVariable(theme, "font-size", s) ?? h.bracket.cssvar.global.rem(s) }), { autocomplete: "font:$font-size" }],

  // ── text: align / transform / wrap / overflow / orientation ──────────────
  ...makeStaticRules(["text"], { property: "text-align", values: constants.textAlignValues }),
  ...makeStaticRules(["text"], { property: "text-transform", values: constants.textTransformValues, valueMap: { normalcase: "none" } }),
  ...makeStaticRules(["text"], { property: "text-wrap", values: constants.textWrapValues }),
  ...makeStaticRules(["text"], { property: "text-orientation", values: constants.textOrientationValues }),
  ...makeStaticRules(["text"], { property: "text-overflow", values: constants.textOverflowValues, valueMap: { truncate: "ellipsis" } }),
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  // text:<color> — dynamic color fallback (palette / arbitrary / $x / current / /NN).
  [/^text:(.+)$/, colorHandler("color"), { autocomplete: "text:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],

  // ── text decoration ───────────────────────────────────────────────────────
  ...makeStaticRules(["decoration"], { property: "text-decoration-line", values: constants.decorationLineValues, valueMap: { strikeline: "line-through" } }),
  ...makeStaticRules(["decoration"], { property: "text-decoration-style", values: constants.decorationStyleValues }),
  ...makeStaticRules(["decoration"], { property: "text-decoration-thickness", values: constants.decorationThicknessValues }),
  [/^decoration:(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "decoration:$colors" }],
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": h.bracket.cssvar.global.px(b) }), { autocomplete: "decoration-thickness:<num>" }],
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "underline-offset:<num>" }],

  // ── line / leading ────────────────────────────────────────────────────────
  [/^leading:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : (resolveThemeVariable(theme, "line-height", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "leading:$line-height" }],
  ["line-clamp:none", { "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" }],
  [/^line-clamp:(\d+)$/, ([, v]) => ({ "-webkit-line-clamp": v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

  // ── list ────────────────────────────────────────────────────────────────
  ...makeStaticRules(["list"], { property: "list-style-position", values: constants.listStylePositionValues }),
  ...makeStaticRules(["list-type"], { property: "list-style-type", values: constants.listStyleTypeValues, valueMap: { zero: "decimal-leading-zero" } }),
  [/^list-type:(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) })],
  [/^list-image:(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) })],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  [/^tracking:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": resolveThemeVariable(theme, "letter-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s) }), { autocomplete: "tracking:$letter-spacing" }],
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": resolveThemeVariable(theme, "word-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s) }), { autocomplete: "word-spacing:$word-spacing" }],
  ...makeStaticRules(["word-break"], { property: "word-break", values: constants.wordBreakValues, valueMap: wordBreakMap }),
  ...makeStaticRules(["white-space"], { property: "white-space", values: constants.whiteSpaceValues }),
  ...makeStaticRules(["vertical-align", "align"], { property: "vertical-align", values: constants.verticalAlignValues }),
  ...makeStaticRules(["writing-mode"], { property: "writing-mode", values: constants.writingModeValues, valueMap: { normal: "horizontal-tb" } }),
  ...makeStaticRules(["hyphens"], { property: "hyphens", values: constants.hyphensValues }),
  ...makeStaticRules(["content-visibility"], { property: "content-visibility", values: constants.contentVisibilityValues }),
  [/^content:(.+)$/, ([, v]) => ({ content: h.bracket.none.empty.cssvar(v) })],
  [/^tab:(.+)$/, ([, s]) => ({ "tab-size": h.bracket.cssvar.global.number(s) }), { autocomplete: "tab:<num>" }],
  // overflow-wrap (`break`→`break-word`)
  ...makeStaticRules(["wrap"], { property: "overflow-wrap", values: constants.overflowWrapValues, valueMap: { break: "break-word" } }),
  // font-feature-settings
  [/^font-feature:(.+)$/, ([, s]) => ({ "font-feature-settings": h.bracket.cssvar.global(s) }), { autocomplete: "font-feature:[]" }],
];
