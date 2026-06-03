import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Typography utilities (line-height, line-clamp, list, letter/word spacing,
 * wrapping, and misc text-flow), in TeaCSS colon syntax. Consumes the
 * typography theme scales (`line-height`, `letter-spacing`, `word-spacing`)
 * emitted as CSS variables by the theme preflight (#15).
 *
 * The `font:`/`font-*` rules live in `fonts.ts`; every `text-*` longhand and the
 * overloaded `text:` prefix live in `texts.ts`.
 */
export const typography: Rule<Theme>[] = [
  // ── line-height ─────────────────────────────────────────────────────────
  // `line-height:` (full) + `line-h:` (abbrev). W3C: `normal | <number> | <length-percentage>` + globals.
  // theme key → var; `none` → `1`; `normal` → `normal`; bare number stays unitless; length/%/[…]/$var/global passthrough.
  [/^(?:line-height|line-h):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : s === "normal" ? "normal" : (resolveThemeVariable(theme, "line-height", s) ?? h.bracket.cssvar.global.number.rem(s)) }), { autocomplete: "(line-height|line-h):$line-height" }],
  // line-clamp: W3C `none | <integer>`. `none` resets the clamp; an integer (or `[n]`/`$var`) sets the -webkit-box clamp group.
  ["line-clamp:none", { "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" }],
  [/^line-clamp:(\d+|\[.+?\]|\$[\w-]+)$/, ([, v]) => ({ "-webkit-line-clamp": h.bracket.cssvar(v) ?? v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

  // ── list-style-position: `list-style-position:` (full) + `list-style:` (abbrev). W3C `inside | outside` + globals.
  ...makeStaticRules(["list-style-position", "list-style"], constants.listStylePositionValues),
  [/^(?:list-style-position|list-style):(.+)$/, ([, s]) => ({ "list-style-position": h.bracket.cssvar.global(s) }), { autocomplete: "list-style-position:[]" }],
  // ── list-style-type: `list-style-type:` (full) + `list-type:` (abbrev). W3C `<counter-style> | <string> | none`; `zero`→`decimal-leading-zero`; `[…]`/`$var`/none/global via fallback.
  ...makeStaticRules(["list-style-type", "list-type"], constants.listStyleTypeValues, { valueMap: { zero: "decimal-leading-zero" } }),
  [/^(?:list-style-type|list-type):(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-type:[]" }],
  // ── list-style-image: `list-style-image:` (full) + `list-image:` (abbrev). W3C `<image> | none`; `[url(…)]`/`$var`/none/global.
  [/^(?:list-style-image|list-image):(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-image:[]" }],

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
