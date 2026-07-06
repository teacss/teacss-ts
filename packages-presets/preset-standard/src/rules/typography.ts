import type { Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import type { Theme } from "../types";

function positiveInteger(value: string): string | undefined {
  const arbitrary = h.bracket.cssvar.global(value);
  if (arbitrary != null) return arbitrary;
  return /^[1-9]\d*$/.test(value) ? value : undefined;
}

function nonNegativeLength(value: string): string | undefined {
  const arbitrary = h.bracket.cssvar.global(value);
  if (arbitrary != null) return arbitrary;
  if (value.startsWith("-") || value.includes("%")) return;
  return h.rem(value);
}

export const typography: Rule<Theme>[] = [
  // CSS Line Grid L1 controls. These draft properties define a baseline grid and opt lines/blocks into snapping.
  ...makeStaticRules("line-grid", constants.lineGridValues),
  ...makeStaticRules("line-snap", constants.lineSnapValues),
  ...makeStaticRules("box-snap", constants.boxSnapValues),
  // CSS Rhythm L1 block/line step controls. Length values are non-negative; shorthand combinations use bracket syntax.
  ...makeStaticRules("block-step-size", constants.blockStepSizeValues),
  ...makeStaticRules("block-step-insert", constants.blockStepInsertValues),
  ...makeStaticRules("block-step-align", constants.blockStepAlignValues),
  ...makeStaticRules("block-step-round", constants.blockStepRoundValues),
  ...makeStaticRules("block-step", constants.blockStepValues),
  // word-break: full W3C keywords + `all`/`keep` abbrevs; dynamic fallback for `[…]`/`$var`/globals.
  ...makeStaticRules("word-break", constants.wordBreakValues, { valueMap: wordBreakMap }),
  // line-break: `line-break:` — W3C `auto | loose | normal | strict | anywhere`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("line-break", constants.lineBreakValues),
  // white-space: `white-space:` (full name only). W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("white-space", constants.whiteSpaceValues),
  // white-space-collapse: `white-space-collapse:` — W3C `collapse | discard | preserve | preserve-breaks | preserve-spaces | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("white-space-collapse", constants.whiteSpaceCollapseValues),
  // white-space-trim: CSS Text L4 longhand; multi-keyword values use `[…]`.
  ...makeStaticRules("white-space-trim", constants.whiteSpaceTrimValues),
  // vertical-align: `vertical-align:`. W3C keywords + `<length>`/`<percentage>` (bare→rem); `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("vertical-align", constants.verticalAlignValues),
  // CSS Inline L3 baseline controls. `vertical-align:` is the shorthand; these longhands keep baseline selection, source, and shift explicit.
  ...makeStaticRules("dominant-baseline", constants.dominantBaselineValues),
  ...makeStaticRules("baseline-source", constants.baselineSourceValues),
  ...makeStaticRules("alignment-baseline", constants.alignmentBaselineValues),
  ...makeStaticRules("baseline-shift", constants.baselineShiftValues),
  // CSS Inline L3 text-edge controls. Two-part `<text-edge>` values such as `cap alphabetic` use bracket syntax.
  ...makeStaticRules("line-fit-edge", constants.lineFitEdgeValues),
  ...makeStaticRules("text-box-trim", constants.textBoxTrimValues),
  ...makeStaticRules("text-box-edge", constants.textBoxEdgeValues),
  ...makeStaticRules("inline-sizing", constants.inlineSizingValues),
  ...makeStaticRules("initial-letter-align", constants.initialLetterAlignValues),
  ...makeStaticRules("initial-letter-wrap", constants.initialLetterWrapValues),
  // writing-mode: `writing-mode:` (full name only). W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `normal`→`horizontal-tb` alias; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("writing-mode", constants.writingModeValues, { valueMap: { normal: "horizontal-tb" } }),
  // text-combine-upright: `text-combine-upright:` — W3C `none | all | digits <n>`; enum direct; `digits 2` via `[digits_2]`; `$var`/globals.
  ...makeStaticRules("text-combine-upright", constants.textCombineUprightValues),
  // hanging-punctuation: `hanging-punctuation:` — W3C `none | [ first || [ force-end | allow-end ] || last ]`; single keywords direct; combinations via `[first_force-end]`; `$var`/globals.
  ...makeStaticRules("hanging-punctuation", constants.hangingPunctuationValues),
  // direction: W3C `ltr | rtl`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("direction", constants.directionValues),
  // unicode-bidi: full CSS Writing Modes property; full prefix avoids bare bidi shortcuts.
  ...makeStaticRules("unicode-bidi", constants.unicodeBidiValues),
  // hyphens: `hyphens:` (full name only). W3C `none | manual | auto`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("hyphens", constants.hyphensValues),
  ...makeStaticRules("hyphenate-limit-last", constants.hyphenateLimitLastValues),
  // overflow-wrap: `overflow-wrap:` (full name only). W3C `normal | break-word | anywhere`; `break`→`break-word` value abbrev; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("overflow-wrap", constants.overflowWrapValues, { valueMap: { break: "break-word" } }),
  // word-space-transform / wrap-before / wrap-after / wrap-inside: CSS Text L4 controls.
  ...makeStaticRules("word-space-transform", constants.wordSpaceTransformValues),
  ...makeStaticRules("wrap-before", constants.wrapBeforeAfterValues),
  ...makeStaticRules("wrap-after", constants.wrapBeforeAfterValues),
  ...makeStaticRules("wrap-inside", constants.wrapInsideValues),
  // CSS Ruby L1 controls. Alternate/side combinations use bracket values, e.g. `ruby-position:[alternate_under]`.
  ...makeStaticRules("ruby-position", constants.rubyPositionValues),
  ...makeStaticRules("ruby-merge", constants.rubyMergeValues),
  ...makeStaticRules("ruby-align", constants.rubyAlignValues),
  ...makeStaticRules("ruby-overhang", constants.rubyOverhangValues),
  // ── line-height ─────────────────────────────────────────────────────────
  // `line-height:`. W3C: `normal | <number> | <length-percentage>` + globals.
  // theme key → var; `none` → `1`; `normal` → `normal`; bare number stays unitless; length/%/[…]/$var/global passthrough.
  [/^line-height:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": s === "none" ? "1" : s === "normal" ? "normal" : (resolveThemeVariable(theme, "lineHeight", s) ?? h.bracket.cssvar.global.number.rem(s)) }), { autocomplete: "line-height:$line-height" }],
  // initial-letter: W3C `normal | <number> [<integer>]?`. `normal` direct; bare number passes through; `[2_1]` → `2 1` (size + sink); `$var`/globals.
  [/^initial-letter:(.+)$/, ([, s]) => ({ "initial-letter": s === "normal" ? "normal" : (h.bracket.cssvar.global.number(s) ?? s) }), { autocomplete: ["initial-letter:normal", "initial-letter:<num>", "initial-letter:[2_1]"] }],
  [/^line-grid:(.+)$/, ([, s]) => ({ "line-grid": h.bracket.cssvar.global(s) }), { autocomplete: ["line-grid:match-parent", "line-grid:create", "line-grid:[]"] }],
  [/^line-snap:(.+)$/, ([, s]) => ({ "line-snap": h.bracket.cssvar.global(s) }), { autocomplete: ["line-snap:none", "line-snap:baseline", "line-snap:contain", "line-snap:[]"] }],
  [/^box-snap:(.+)$/, ([, s]) => ({ "box-snap": h.bracket.cssvar.global(s) }), { autocomplete: ["box-snap:none", "box-snap:block-start", "box-snap:first-baseline", "box-snap:[]"] }],
  [/^block-step-size:(.+)$/, ([, s]) => ({ "block-step-size": nonNegativeLength(s) }), { autocomplete: ["block-step-size:none", "block-step-size:6", "block-step-size:[]"] }],
  [/^block-step-insert:(.+)$/, ([, s]) => ({ "block-step-insert": h.bracket.cssvar.global(s) }), { autocomplete: ["block-step-insert:margin-box", "block-step-insert:padding-box", "block-step-insert:content-box"] }],
  [/^block-step-align:(.+)$/, ([, s]) => ({ "block-step-align": h.bracket.cssvar.global(s) }), { autocomplete: ["block-step-align:auto", "block-step-align:center", "block-step-align:start", "block-step-align:end"] }],
  [/^block-step-round:(.+)$/, ([, s]) => ({ "block-step-round": h.bracket.cssvar.global(s) }), { autocomplete: ["block-step-round:up", "block-step-round:down", "block-step-round:nearest"] }],
  [/^block-step:(.+)$/, ([, s]) => ({ "block-step": nonNegativeLength(s) }), { autocomplete: ["block-step:none", "block-step:6", "block-step:[24px_padding-box_start_nearest]"] }],
  [/^line-height-step:(.+)$/, ([, s]) => ({ "line-height-step": nonNegativeLength(s) }), { autocomplete: ["line-height-step:0", "line-height-step:6", "line-height-step:[]"] }],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  // letter-spacing: `letter-spacing:`. W3C `normal | <length>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^letter-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "letterSpacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "letter-spacing:$letter-spacing" }],
  // word-spacing: `word-spacing:`. W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "wordSpacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "word-spacing:$word-spacing" }],
  // line-padding: CSS Text L4 `<length>` for line start/end padding; bare numbers become px.
  [/^line-padding:(.+)$/, ([, s]) => ({ "line-padding": h.bracket.cssvar.global.px(s) }), { autocomplete: "line-padding:<num>" }],
  [/^word-break:(.+)$/, ([, s]) => ({ "word-break": h.bracket.cssvar.global(s) }), { autocomplete: "word-break:[]" }],
  [/^line-break:(.+)$/, ([, s]) => ({ "line-break": h.bracket.cssvar.global(s) }), { autocomplete: ["line-break:(auto|loose|normal|strict|anywhere)"] }],
  [/^white-space:(.+)$/, ([, s]) => ({ "white-space": h.bracket.cssvar.global(s) }), { autocomplete: "white-space:[]" }],
  [/^white-space-collapse:(.+)$/, ([, s]) => ({ "white-space-collapse": h.bracket.cssvar.global(s) }), { autocomplete: ["white-space-collapse:(collapse|discard|preserve|preserve-breaks|preserve-spaces|break-spaces)"] }],
  [/^white-space-trim:(.+)$/, ([, s]) => ({ "white-space-trim": h.bracket.cssvar.global(s) }), { autocomplete: ["white-space-trim:(none|discard-before|discard-after|discard-inner)", "white-space-trim:[]"] }],
  [/^vertical-align:(.+)$/, ([, s]) => ({ "vertical-align": h.bracket.cssvar.global.rem(s) }), { autocomplete: "vertical-align:[]" }],
  [/^dominant-baseline:(.+)$/, ([, s]) => ({ "dominant-baseline": h.bracket.cssvar.global(s) }), { autocomplete: ["dominant-baseline:(auto|alphabetic|ideographic|central|mathematical|hanging)"] }],
  [/^baseline-source:(.+)$/, ([, s]) => ({ "baseline-source": h.bracket.cssvar.global(s) }), { autocomplete: ["baseline-source:(auto|first|last)"] }],
  [/^alignment-baseline:(.+)$/, ([, s]) => ({ "alignment-baseline": h.bracket.cssvar.global(s) }), { autocomplete: ["alignment-baseline:(baseline|alphabetic|ideographic|middle|central|mathematical)", "alignment-baseline:[]"] }],
  [/^baseline-shift:(.+)$/, ([, s]) => ({ "baseline-shift": h.bracket.cssvar.global.rem(s) }), { autocomplete: ["baseline-shift:(sub|super|top|center|bottom)", "baseline-shift:[]"] }],
  [/^line-fit-edge:(.+)$/, ([, s]) => ({ "line-fit-edge": h.bracket.cssvar.global(s) }), { autocomplete: ["line-fit-edge:(leading|text|ideographic|ideographic-ink)", "line-fit-edge:[cap_alphabetic]"] }],
  [/^text-box-trim:(.+)$/, ([, s]) => ({ "text-box-trim": h.bracket.cssvar.global(s) }), { autocomplete: ["text-box-trim:(none|trim-start|trim-end|trim-both)"] }],
  [/^text-box-edge:(.+)$/, ([, s]) => ({ "text-box-edge": h.bracket.cssvar.global(s) }), { autocomplete: ["text-box-edge:(auto|text|ideographic|ideographic-ink)", "text-box-edge:[cap_alphabetic]"] }],
  [/^inline-sizing:(.+)$/, ([, s]) => ({ "inline-sizing": h.bracket.cssvar.global(s) }), { autocomplete: ["inline-sizing:(normal|stretch)"] }],
  [/^initial-letter-align:(.+)$/, ([, s]) => ({ "initial-letter-align": h.bracket.cssvar.global(s) }), { autocomplete: ["initial-letter-align:(alphabetic|ideographic|hanging|leading|border-box)", "initial-letter-align:[border-box_ideographic]"] }],
  [/^initial-letter-wrap:(.+)$/, ([, s]) => ({ "initial-letter-wrap": h.bracket.cssvar.global.rem(s) }), { autocomplete: ["initial-letter-wrap:(none|first|all|grid)", "initial-letter-wrap:[]"] }],
  [/^writing-mode:(.+)$/, ([, s]) => ({ "writing-mode": h.bracket.cssvar.global(s) }), { autocomplete: "writing-mode:[]" }],
  [/^text-combine-upright:(.+)$/, ([, s]) => ({ "text-combine-upright": h.bracket.cssvar.global(s) }), { autocomplete: ["text-combine-upright:(none|all)", "text-combine-upright:[digits_2]"] }],
  [/^hanging-punctuation:(.+)$/, ([, s]) => ({ "hanging-punctuation": h.bracket.cssvar.global(s) }), { autocomplete: ["hanging-punctuation:(none|first|last|force-end|allow-end)", "hanging-punctuation:[first_force-end]"] }],
  [/^direction:(.+)$/, ([, v]) => ({ direction: h.bracket.cssvar.global(v) }), { autocomplete: "direction:[]" }],
  [/^unicode-bidi:(.+)$/, ([, s]) => ({ "unicode-bidi": h.bracket.cssvar.global(s) }), { autocomplete: ["unicode-bidi:(normal|embed|isolate|bidi-override|isolate-override|plaintext)"] }],
  [/^hyphens:(.+)$/, ([, s]) => ({ hyphens: h.bracket.cssvar.global(s) }), { autocomplete: "hyphens:[]" }],
  // hyphenate-character: `hyphenate-character:` — W3C `auto | <string>`. `auto` direct; otherwise `[…]`/`$var`/globals. CSS string values need quotes which `[…]` cannot emit (same limit as `font-feature`), so a custom hyphen glyph must come through a `$var`.
  [/^hyphenate-character:(.+)$/, ([, s]) => ({ "hyphenate-character": s === "auto" ? "auto" : h.bracket.cssvar.global(s) }), { autocomplete: ["hyphenate-character:auto"] }],
  // hyphenate limit properties: zone takes a length-percentage; chars/lines use positive integer grammar.
  [/^hyphenate-limit-zone:(.+)$/, ([, s]) => ({ "hyphenate-limit-zone": h.bracket.cssvar.global.px(s) }), { autocomplete: "hyphenate-limit-zone:<num>" }],
  [/^hyphenate-limit-chars:(.+)$/, ([, s]) => ({ "hyphenate-limit-chars": s === "auto" ? "auto" : positiveInteger(s) }), { autocomplete: ["hyphenate-limit-chars:auto", "hyphenate-limit-chars:<num>", "hyphenate-limit-chars:[]"] }],
  [/^hyphenate-limit-lines:(.+)$/, ([, s]) => ({ "hyphenate-limit-lines": s === "no-limit" ? "no-limit" : positiveInteger(s) }), { autocomplete: ["hyphenate-limit-lines:no-limit", "hyphenate-limit-lines:<num>"] }],
  [/^hyphenate-limit-last:(.+)$/, ([, s]) => ({ "hyphenate-limit-last": h.bracket.cssvar.global(s) }), { autocomplete: ["hyphenate-limit-last:(none|always|column|page|spread)"] }],
  // tab-size: `tab-size:`. W3C `<number> | <length>` + globals; bare number → unitless integer, length passthrough; `[…]`/`$var`/globals.
  [/^tab-size:(.+)$/, ([, s]) => ({ "tab-size": h.bracket.cssvar.global.number.rem(s) }), { autocomplete: "tab-size:<num>" }],
  [/^overflow-wrap:(.+)$/, ([, s]) => ({ "overflow-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "overflow-wrap:[]" }],
  [/^word-space-transform:(.+)$/, ([, s]) => ({ "word-space-transform": h.bracket.cssvar.global(s) }), { autocomplete: ["word-space-transform:(none|space|ideographic-space|auto-phrase)", "word-space-transform:[]"] }],
  [/^wrap-before:(.+)$/, ([, s]) => ({ "wrap-before": h.bracket.cssvar.global(s) }), { autocomplete: ["wrap-before:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-before:[]"] }],
  [/^wrap-after:(.+)$/, ([, s]) => ({ "wrap-after": h.bracket.cssvar.global(s) }), { autocomplete: ["wrap-after:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-after:[]"] }],
  [/^wrap-inside:(.+)$/, ([, s]) => ({ "wrap-inside": h.bracket.cssvar.global(s) }), { autocomplete: ["wrap-inside:(auto|avoid)", "wrap-inside:[]"] }],
  [/^ruby-position:(.+)$/, ([, s]) => ({ "ruby-position": h.bracket.cssvar.global(s) }), { autocomplete: ["ruby-position:(alternate|over|under|inter-character)", "ruby-position:[]"] }],
  [/^ruby-merge:(.+)$/, ([, s]) => ({ "ruby-merge": h.bracket.cssvar.global(s) }), { autocomplete: ["ruby-merge:(separate|merge|auto)"] }],
  [/^ruby-align:(.+)$/, ([, s]) => ({ "ruby-align": h.bracket.cssvar.global(s) }), { autocomplete: ["ruby-align:(start|center|space-between|space-around)"] }],
  [/^ruby-overhang:(.+)$/, ([, s]) => ({ "ruby-overhang": h.bracket.cssvar.global(s) }), { autocomplete: ["ruby-overhang:(auto|none)"] }],
];
