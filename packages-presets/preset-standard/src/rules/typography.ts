import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Typography text-flow utilities, in TeaCSS colon syntax: line-height, line-clamp,
 * letter/word spacing, word-break, white-space, vertical-align, writing-mode,
 * direction, hyphens, tab-size, overflow-wrap. Consumes the typography theme scales
 * (`line-height`, `letter-spacing`, `word-spacing`) emitted as CSS variables by the
 * theme preflight (#15).
 *
 * The `font:`/`font-*` rules live in `fonts.ts`; every `text-*` longhand and the
 * overloaded `text:` prefix live in `text.ts`; lists & counters in `lists-and-counters.ts`.
 */
export const typography: Rule<Theme>[] = [
  // ── line-height ─────────────────────────────────────────────────────────
  // `line-height:` (full) + `line-h:` (abbrev). W3C: `normal | <number> | <length-percentage>` + globals.
  // theme key → var; `none` → `1`; `normal` → `normal`; bare number stays unitless; length/%/[…]/$var/global passthrough.
  [/^line-height:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : s === "normal" ? "normal" : (resolveThemeVariable(theme, "line-height", s) ?? h.bracket.cssvar.global.number.rem(s)) }), { autocomplete: "line-height:$line-height" }],
  // line-clamp: W3C `none | <integer>`. `none` resets the clamp; an integer (or `[n]`/`$var`) sets the -webkit-box clamp group.
  [/^line-clamp:none$/, () => ({ "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" })],
  [/^line-clamp:(\d+|\[.+?\]|\$[\w-]+)$/, ([, v]) => ({ "-webkit-line-clamp": h.bracket.cssvar(v) ?? v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  // letter-spacing: `letter-spacing:` (full) + `lsp:` (abbrev). W3C `normal | <length>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^letter-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "letter-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "letter-spacing:$letter-spacing" }],
  // word-spacing: `word-spacing:` (full) + `wsp:` (abbrev). W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "word-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "word-spacing:$word-spacing" }],
  // word-break: full W3C keywords + `all`/`keep` abbrevs; dynamic fallback for `[…]`/`$var`/globals.
  ...makeStaticRules("word-break", constants.wordBreakValues, { valueMap: wordBreakMap }),
  [/^word-break:(.+)$/, ([, s]) => ({ "word-break": h.bracket.cssvar.global(s) }), { autocomplete: "word-break:[]" }],
  // white-space: `white-space:` (full name only). W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("white-space", constants.whiteSpaceValues),
  [/^white-space:(.+)$/, ([, s]) => ({ "white-space": h.bracket.cssvar.global(s) }), { autocomplete: "white-space:[]" }],
  // vertical-align: `vertical-align:` (full) + `align:` (abbrev). W3C keywords + `<length>`/`<percentage>` (bare→rem); `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("vertical-align", constants.verticalAlignValues),
  [/^vertical-align:(.+)$/, ([, s]) => ({ "vertical-align": h.bracket.cssvar.global.rem(s) }), { autocomplete: "vertical-align:[]" }],
  // writing-mode: `writing-mode:` (full name only). W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `normal`→`horizontal-tb` alias; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("writing-mode", constants.writingModeValues, { valueMap: { normal: "horizontal-tb" } }),
  [/^writing-mode:(.+)$/, ([, s]) => ({ "writing-mode": h.bracket.cssvar.global(s) }), { autocomplete: "writing-mode:[]" }],
  // direction: W3C `ltr | rtl`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("direction", constants.directionValues),
  [/^direction:(.+)$/, ([, v]) => ({ direction: h.bracket.cssvar.global(v) }), { autocomplete: "direction:[]" }],
  // hyphens: `hyphens:` (full name only). W3C `none | manual | auto`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("hyphens", constants.hyphensValues),
  [/^hyphens:(.+)$/, ([, s]) => ({ hyphens: h.bracket.cssvar.global(s) }), { autocomplete: "hyphens:[]" }],
  // tab-size: `tab-size:` (full) + `tab:` (abbrev). W3C `<number> | <length>` + globals; bare number → unitless integer, length passthrough; `[…]`/`$var`/globals.
  [/^tab-size:(.+)$/, ([, s]) => ({ "tab-size": h.bracket.cssvar.global.number.rem(s) }), { autocomplete: "tab-size:<num>" }],
  // overflow-wrap: `overflow-wrap:` (full name only). W3C `normal | break-word | anywhere`; `break`→`break-word` value abbrev; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("overflow-wrap", constants.overflowWrapValues, { valueMap: { break: "break-word" } }),
  [/^overflow-wrap:(.+)$/, ([, s]) => ({ "overflow-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "overflow-wrap:[]" }],
];
