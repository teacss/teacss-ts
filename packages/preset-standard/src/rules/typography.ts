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
  [/^(?:line-clamp|line-c):none$/, () => ({ "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" })],
  [/^(?:line-clamp|line-c):(\d+|\[.+?\]|\$[\w-]+)$/, ([, v]) => ({ "-webkit-line-clamp": h.bracket.cssvar(v) ?? v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],

  // ── list-style: `list-style-position` & `list-style-type` share the overloaded `list-style:` abbrev (like `decoration:`):
  //   static keywords dispatch by value — `inside`/`outside` → list-style-position; counter-styles/`none` → list-style-type;
  //   each longhand keeps its full `list-style-*:` prefix (for `[…]`/`$var`/global/none);
  //   the `list-style:` dynamic tail emits the CSS `list-style` shorthand for `[…]`/`$var`/global.
  //   `list-style-image` is NOT part of the overload — it uses its own `list-image:` abbrev.
  // list-style-position — full + shared abbrev. W3C `inside | outside`.
  ...makeStaticRules(["list-style-position", "list-style"], constants.listStylePositionValues),
  [/^list-style-position:(.+)$/, ([, s]) => ({ "list-style-position": h.bracket.cssvar.global(s) }), { autocomplete: "list-style-position:[]" }],
  // list-style-type — full + shared abbrev. W3C `<counter-style> | <string> | none`; `zero`→`decimal-leading-zero`.
  ...makeStaticRules(["list-style-type", "list-style"], constants.listStyleTypeValues, { valueMap: { zero: "decimal-leading-zero" } }),
  [/^list-style-type:(.+)$/, ([, s]) => ({ "list-style-type": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-type:[]" }],
  // list-style-image — full + `list-image:` abbrev. W3C `<image> | none`; `[url(…)]`/`$var`/none/global.
  [/^(?:list-style-image|list-image):(.+)$/, ([, s]) => ({ "list-style-image": h.bracket.cssvar.none.global(s) }), { autocomplete: "list-style-image:[]" }],
  // `list-style:` is the overloaded abbrev (position/type) — it dispatches ONLY the static keywords above.
  // `[…]`/`$var`/globals are ambiguous (position? type? image?) → emit nothing; use the full
  // `list-style-position:` / `list-style-type:` / `list-style-image:` (resp. `list-image:`) prefixes.

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  // letter-spacing: `letter-spacing:` (full) + `lsp:` (abbrev). W3C `normal | <length>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^(?:letter-spacing|lsp):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "letter-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "letter-spacing:$letter-spacing" }],
  // word-spacing: `word-spacing:` (full) + `wsp:` (abbrev). W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^(?:word-spacing|wsp):(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "word-spacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "word-spacing:$word-spacing" }],
  // word-break: full W3C keywords + `all`/`keep` abbrevs; dynamic fallback for `[…]`/`$var`/globals.
  ...makeStaticRules("word-break", constants.wordBreakValues, { valueMap: wordBreakMap }),
  [/^word-break:(.+)$/, ([, s]) => ({ "word-break": h.bracket.cssvar.global(s) }), { autocomplete: "word-break:[]" }],
  // white-space: `white-space:` (full name only). W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("white-space", constants.whiteSpaceValues),
  [/^white-space:(.+)$/, ([, s]) => ({ "white-space": h.bracket.cssvar.global(s) }), { autocomplete: "white-space:[]" }],
  // vertical-align: `vertical-align:` (full) + `align:` (abbrev). W3C keywords + `<length>`/`<percentage>` (bare→rem); `[…]`/`$var`/globals via fallback.
  ...makeStaticRules(["vertical-align", "align"], constants.verticalAlignValues),
  [/^(?:vertical-align|align):(.+)$/, ([, s]) => ({ "vertical-align": h.bracket.cssvar.global.rem(s) }), { autocomplete: "vertical-align:[]" }],
  // writing-mode: `writing-mode:` (full name only). W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `normal`→`horizontal-tb` alias; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("writing-mode", constants.writingModeValues, { valueMap: { normal: "horizontal-tb" } }),
  [/^writing-mode:(.+)$/, ([, s]) => ({ "writing-mode": h.bracket.cssvar.global(s) }), { autocomplete: "writing-mode:[]" }],
  // hyphens: `hyphens:` (full name only). W3C `none | manual | auto`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("hyphens", constants.hyphensValues),
  [/^hyphens:(.+)$/, ([, s]) => ({ hyphens: h.bracket.cssvar.global(s) }), { autocomplete: "hyphens:[]" }],
  // direction: W3C `ltr | rtl`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("direction", constants.directionValues),
  [/^direction:(.+)$/, ([, s]) => ({ direction: h.bracket.cssvar.global(s) }), { autocomplete: "direction:[]" }],
  // counter-reset / counter-increment / counter-set: `none | [<name> <int>?]+`. name+int pairs via `[…]`
  // (`counter-reset:[section_1]` → `section 1`); a bare name passes through; `none`/`$var`/globals direct.
  [/^counter-reset:(.+)$/, ([, s]) => ({ "counter-reset": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-reset:none", "counter-reset:[]"] }],
  [/^counter-increment:(.+)$/, ([, s]) => ({ "counter-increment": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-increment:none", "counter-increment:[]"] }],
  [/^counter-set:(.+)$/, ([, s]) => ({ "counter-set": h.bracket.cssvar.none.global(s) ?? s }), { autocomplete: ["counter-set:none", "counter-set:[]"] }],
  // content-visibility: `content-visibility:` (full) + `content-vis:` (abbrev). W3C `visible | auto | hidden`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules(["content-visibility", "content-vis"], constants.contentVisibilityValues),
  [/^(?:content-visibility|content-vis):(.+)$/, ([, s]) => ({ "content-visibility": h.bracket.cssvar.global(s) }), { autocomplete: "content-visibility:[]" }],
  // content: W3C keywords (normal/none/quote keywords) static; `empty`→`""`, `[…]` (string/image/counter/attr)/`$var`/globals via the dynamic rule.
  ...makeStaticRules("content", constants.contentValues),
  [/^content:(.+)$/, ([, v]) => ({ content: h.bracket.none.empty.cssvar.global(v) }), { autocomplete: "content:[]" }],
  // tab-size: `tab-size:` (full) + `tab:` (abbrev). W3C `<number> | <length>` + globals; bare number → unitless integer, length passthrough; `[…]`/`$var`/globals.
  [/^(?:tab-size|tab):(.+)$/, ([, s]) => ({ "tab-size": h.bracket.cssvar.global.number.rem(s) }), { autocomplete: "(tab-size|tab):<num>" }],
  // overflow-wrap: `overflow-wrap:` (full name only). W3C `normal | break-word | anywhere`; `break`→`break-word` value abbrev; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("overflow-wrap", constants.overflowWrapValues, { valueMap: { break: "break-word" } }),
  [/^overflow-wrap:(.+)$/, ([, s]) => ({ "overflow-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "overflow-wrap:[]" }],
];
