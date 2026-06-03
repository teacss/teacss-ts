import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Typography utilities (teasim/Master CSS "Text" + "List" groups), in TeaCSS
 * colon syntax. Consumes the typography theme scales (`line-height`,
 * `letter-spacing`, `word-spacing`) emitted as CSS variables by the theme
 * preflight (#15). The `font:` shorthand and all `font-*` longhands live in
 * `fonts.ts`.
 *
 * `text:` is overloaded: static enums (align/transform/…) win first via
 * rulesStaticMap; the dynamic `text:` color fallback runs last.
 */
export const typography: Rule<Theme>[] = [
  // ── text: align / transform / wrap / overflow / orientation ──────────────
  // text-align: `text-align:` (full) + `text:` (abbrev). The full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-align", "text"], constants.textAlignValues),
  [/^text-align:(.+)$/, ([, s]) => ({ "text-align": h.bracket.cssvar.global(s) }), { autocomplete: "text-align:[]" }],
  // text-transform: `text-transform:` (full) + `text:` (abbrev; `normalcase`→`none`). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-transform", "text"], constants.textTransformValues, { valueMap: { normalcase: "none" } }),
  [/^text-transform:(.+)$/, ([, s]) => ({ "text-transform": h.bracket.cssvar.global(s) }), { autocomplete: "text-transform:[]" }],
  // text-wrap: `text-wrap:` (full) + `text:` (abbrev). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-wrap", "text"], constants.textWrapValues),
  [/^text-wrap:(.+)$/, ([, s]) => ({ "text-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "text-wrap:[]" }],
  // text-orientation: `text-orientation:` (full) + `text:` (abbrev). Full prefix also takes globals/arbitrary.
  ...makeStaticRules(["text-orientation", "text"], constants.textOrientationValues),
  [/^text-orientation:(.+)$/, ([, s]) => ({ "text-orientation": h.bracket.cssvar.global(s) }), { autocomplete: "text-orientation:[]" }],
  // text-overflow: `text-overflow:` (full) + `text:` (abbrev; `truncate`→`ellipsis`). Full prefix also takes string/globals/arbitrary.
  ...makeStaticRules(["text-overflow", "text"], constants.textOverflowValues, { valueMap: { truncate: "ellipsis" } }),
  [/^text-overflow:(.+)$/, ([, s]) => ({ "text-overflow": h.bracket.cssvar.global(s) }), { autocomplete: "text-overflow:[]" }],
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  // text:<color> — dynamic color fallback (palette / arbitrary / $x / current / /NN).
  [/^text:(.+)$/, colorHandler("color"), { autocomplete: "text:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],

  // ── text decoration: `text-decoration-{line,style,color,thickness}:` (full) + `decoration-{line,style,color,thickness}:` (abbrev) + `decoration:` (overloaded family abbrev) ──
  ...makeStaticRules(["text-decoration-line", "decoration-line", "decoration"], constants.decorationLineValues, { valueMap: { strikeline: "line-through" } }),
  [/^(?:text-decoration-line|decoration-line):(.+)$/, ([, s]) => ({ "text-decoration-line": h.bracket.cssvar.global(s) }), { autocomplete: "text-decoration-line:[]" }],
  ...makeStaticRules(["text-decoration-style", "decoration-style", "decoration"], constants.decorationStyleValues),
  [/^(?:text-decoration-style|decoration-style):(.+)$/, ([, s]) => ({ "text-decoration-style": h.bracket.cssvar.global(s) }), { autocomplete: "text-decoration-style:[]" }],
  [/^(?:text-decoration-color|decoration-color):(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "text-decoration-color:$colors" }],
  [/^decoration:(.+)$/, colorHandler("text-decoration-color"), { autocomplete: "decoration:$colors" }],
  // text-decoration-thickness: `text-decoration-thickness:` (full) + `decoration-thickness:` (abbrev); auto/from-font also via `decoration:` family.
  ...makeStaticRules("decoration", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  [
    /^(?:text-decoration-thickness|decoration-thickness):(.+)$/,
    ([, b]) => ({ "text-decoration-thickness": b === "auto" || b === "from-font" ? b : h.bracket.cssvar.global.px(b) }),
    { autocomplete: ["(text-decoration-thickness|decoration-thickness):<num>", "(text-decoration-thickness|decoration-thickness):(auto|from-font)"] },
  ],
  // text-underline-offset: `text-underline-offset:` (full) + `underline-offset:` (abbrev); auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^(?:text-underline-offset|underline-offset):(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "(text-underline-offset|underline-offset):<num>" }],

  // ── line-height ─────────────────────────────────────────────────────────
  // `line-height:` (full) + `line-h:` (abbrev). W3C: `normal | <number> | <length-percentage>` + globals.
  // theme key → var; `none` → `1`; `normal` → `normal`; bare number stays unitless; length/%/[…]/$var/global passthrough.
  [/^(?:line-height|line-h):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : s === "normal" ? "normal" : (resolveThemeVariable(theme, "line-height", s) ?? h.bracket.cssvar.global.number.rem(s)) }), { autocomplete: "(line-height|line-h):$line-height" }],
  // line-clamp: W3C `none | <integer>`. `none` resets the clamp; an integer (or `[n]`/`$var`) sets the -webkit-box clamp group.
  ["line-clamp:none", { "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" }],
  [/^line-clamp:(\d+|\[.+?\]|\$[\w-]+)$/, ([, v]) => ({ "-webkit-line-clamp": h.bracket.cssvar(v) ?? v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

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
];
