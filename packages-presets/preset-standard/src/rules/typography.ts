import type { Rule, RuleContext } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { areCssSubstitutionFallbacksValid, cssNumberRe, inferNumericFunction, isCssLengthPercentageValue, isCssLengthValue, isCssVariableSubstitutionValue, isNegativeNumericLiteral, normalizedCssIdentifier, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

const letterSpacingIntentKeywords: Record<string, string> = { tighter: "-0.05em", tight: "-0.025em", wide: "0.025em", wider: "0.05em" };

function nonNegativeLength(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (value.startsWith("-") || value.includes("%")) return;
  return h.rem(value);
}

function resolveInitialLetter(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  if (value === "normal") return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the native component budget
  // (`<number> && [<integer> | drop | raise]?` — two components at most).
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length <= 2 ? arbitrary : undefined;
  const size = (component: string) => cssNumberRe.test(component) && Number(component) >= 1;
  return size(value) ? value : undefined;
}

function resolveLineHeight(value: string, theme: Theme): string | number | undefined {
  if (value === "none") return;
  if (value === "1" || value === "normal") return value;
  const themed = resolveStandardThemeVariable(theme, "lineHeight", value);
  if (themed != null) return themed;
  const lineHeightArbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (lineHeightArbitrary != null) return splitTopLevelWhitespace(lineHeightArbitrary).length === 1 ? lineHeightArbitrary : undefined;
  const resolved = h.cssvar.global.number.rem(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  if (splitTopLevelWhitespace(resolved).length !== 1 || isNegativeNumericLiteral(resolved)) return;
  if (cssNumberRe.test(resolved) || isCssLengthPercentageValue(resolved)) return resolved;
  const type = inferNumericFunction(resolved, new Set(), false, true);
  return type === "number" || type === "length" || type === "percentage" || type === "length-percentage" || type === "unknown" ? resolved : undefined;
}

function resolveInitialLetterWrap(value: string): string | number | undefined {
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const resolved = h.cssvar.global.rem(value);
  if (resolved == null || typeof resolved === "number") return resolved;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthPercentageValue(resolved) ? resolved : undefined;
}

function resolveHyphenateLimitChars(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  const components = splitTopLevelWhitespace(candidate);
  return components.length >= 1 && components.length <= 3 && components.every((component) => component === "auto" || /^\d+$/.test(component)) ? candidate : undefined;
}

function resolveNonNegativeInteger(value: string, keyword?: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null || value === keyword) return indirect ?? value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  return /^\d+$/.test(value) ? value : undefined;
}

function resolveLinePadding(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.px(value);
  return candidate != null && isCssLengthValue(candidate) ? candidate : undefined;
}

function isBoxSnapSyntax(value: string): boolean {
  const keyword = normalizedCssIdentifier(value);
  if (h.global(keyword) != null || (constants.boxSnapValues as readonly string[]).includes(keyword)) return true;
  return isCssVariableSubstitutionValue(value);
}

function isBoxSnapValue(value: string): boolean {
  return areCssSubstitutionFallbacksValid(value, isBoxSnapSyntax);
}

function resolveBoxSnap(value: string): string | undefined {
  const variable = h.cssvar(value);
  if (variable != null) {
    const separator = value.indexOf("|");
    return separator < 0 || isBoxSnapValue(value.slice(separator + 1)) ? variable : undefined;
  }
  const global = h.global(value);
  if (global != null) return global;
  const arbitrary = h.bracket(value);
  return arbitrary != null && isBoxSnapValue(arbitrary) ? arbitrary : undefined;
}

function resolveTextCombineUpright(value: string): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value);
  if (candidate == null) return;
  // Raw escape hatch: structural checks plus the native component budget
  // (`digits <integer [2,4]>?` — two components at most).
  return splitTopLevelWhitespace(candidate).length <= 2 ? candidate : undefined;
}

function resolveTabSize(value: string): string | number | undefined {
  const resolved = h.bracket.cssvar.global.number.rem(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  if (splitTopLevelWhitespace(resolved).length !== 1 || isNegativeNumericLiteral(resolved)) return;
  return cssNumberRe.test(resolved) || isCssLengthValue(resolved) ? resolved : undefined;
}

export const typography: Rule<Theme>[] = [
  // CSS Line Grid L1 controls. These draft properties define a baseline grid and opt lines/blocks into snapping.
  ...makeGlobalRules("line-grid", constants.lineGridValues),
  ...makeGlobalRules("line-snap", constants.lineSnapValues),
  ...makeGlobalRules("box-snap", constants.boxSnapValues),
  // CSS Rhythm L1 block/line step controls. The complete shorthand is available
  // through `block-step:[…]`; focused longhands keep individual controls explicit.
  ...makeGlobalRules("block-step-size", constants.blockStepSizeValues),
  ...makeGlobalRules("block-step-insert", constants.blockStepInsertValues),
  ...makeGlobalRules("block-step-align", constants.blockStepAlignValues),
  ...makeGlobalRules("block-step-round", constants.blockStepRoundValues),
  // word-break: full W3C keywords; dynamic fallback for `[…]`/`$var`/globals.
  ...makeStaticRules("word-break", constants.wordBreakValues),
  // line-break: `line-break:` — W3C `auto | loose | normal | strict | anywhere`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("line-break", constants.lineBreakValues),
  // white-space: `white-space:` (full name only). W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("white-space", constants.whiteSpaceValues),
  // white-space-collapse: `white-space-collapse:` — W3C `collapse | discard | preserve | preserve-breaks | preserve-spaces | break-spaces`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("white-space-collapse", constants.whiteSpaceCollapseValues),
  // white-space-trim: CSS Text L4 longhand; multi-keyword values use `[…]`.
  ...makeGlobalRules("white-space-trim", constants.whiteSpaceTrimValues),
  // vertical-align: `vertical-align:`. W3C keywords + `<length>`/`<percentage>` (bare→rem); `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("vertical-align", constants.verticalAlignValues),
  // CSS Inline L3 baseline controls. `vertical-align:` is the shorthand; these longhands keep baseline selection, source, and shift explicit.
  ...makeGlobalRules("dominant-baseline", constants.dominantBaselineValues),
  ...makeGlobalRules("baseline-source", constants.baselineSourceValues),
  ...makeGlobalRules("alignment-baseline", constants.alignmentBaselineValues),
  ...makeGlobalRules("baseline-shift", constants.baselineShiftValues),
  // CSS Inline L3 text-edge controls. Two-part `<text-edge>` values such as `cap alphabetic` use bracket syntax.
  ...makeGlobalRules("line-fit-edge", constants.lineFitEdgeValues),
  ...makeGlobalRules("text-box-trim", constants.textBoxTrimValues),
  ...makeGlobalRules("text-box-edge", constants.textBoxEdgeValues),
  ...makeGlobalRules("inline-sizing", constants.inlineSizingValues),
  ...makeGlobalRules("initial-letter-align", constants.initialLetterAlignValues),
  ...makeGlobalRules("initial-letter-wrap", constants.initialLetterWrapValues),
  // writing-mode: `writing-mode:` (full name only). W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("writing-mode", constants.writingModeValues),
  // text-combine-upright: `text-combine-upright:` — W3C `none | all | digits <n>`; `digits` is canonical direct syntax; `digits 2` uses `[digits_2]`; `$var`/globals.
  ...makeGlobalRules("text-combine-upright", constants.textCombineUprightValues),
  // direction: W3C `ltr | rtl`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("direction", constants.directionValues),
  // unicode-bidi: full CSS Writing Modes property; full prefix avoids bare bidi shortcuts.
  ...makeGlobalRules("unicode-bidi", constants.unicodeBidiValues),
  // hyphens: `hyphens:` (full name only). W3C `none | manual | auto`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("hyphens", constants.hyphensValues),
  ...makeGlobalRules("hyphenate-limit-last", constants.hyphenateLimitLastValues),
  // overflow-wrap: `overflow-wrap:` (full name only). `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("overflow-wrap", constants.overflowWrapValues),
  // word-space-transform / wrap-before / wrap-after / wrap-inside: CSS Text L4 controls.
  ...makeGlobalRules("word-space-transform", constants.wordSpaceTransformValues),
  ...makeGlobalRules("wrap-before", constants.wrapBeforeAfterValues),
  ...makeGlobalRules("wrap-after", constants.wrapBeforeAfterValues),
  ...makeGlobalRules("wrap-inside", constants.wrapInsideValues),
  // CSS Ruby L1 controls. Alternate/side combinations use bracket values, e.g. `ruby-position:[alternate_under]`.
  ...makeGlobalRules("ruby-position", constants.rubyPositionValues),
  ...makeGlobalRules("ruby-merge", constants.rubyMergeValues),
  ...makeGlobalRules("ruby-align", constants.rubyAlignValues),
  ...makeGlobalRules("ruby-overhang", constants.rubyOverhangValues),
  // ── line-height ─────────────────────────────────────────────────────────
  // `line-height:`. W3C: `normal | <number> | <length-percentage>` + globals.
  // theme key → var; `none` rejected (retired value); `normal` → `normal`; bare number stays unitless; length/%/[…]/$var/global passthrough.
  [/^line-height:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": resolveLineHeight(s, theme) }), { autocomplete: "line-height:$lineHeight" }],
  // initial-letter: W3C `normal | <number> [<integer>]?`. `normal` direct; bare number passes through; `[2_1]` → `2 1` (size + sink); `$var`/globals.
  [/^initial-letter:(.+)$/, ([, s]) => ({ "initial-letter": resolveInitialLetter(s) }), { autocomplete: ["initial-letter:normal", "initial-letter:<integer>", "initial-letter:[2_1]"] }],
  makeGlobalValueRule(/^line-grid:(.+)$/, "line-grid", ["line-grid:match-parent", "line-grid:create", "line-grid:[]"]),
  makeGlobalValueRule(/^line-snap:(.+)$/, "line-snap", ["line-snap:none", "line-snap:baseline", "line-snap:contain", "line-snap:[]"]),
  [/^box-snap:(.+)$/, ([, s]) => ({ "box-snap": resolveBoxSnap(s) }), { autocomplete: ["box-snap:none", "box-snap:block-start", "box-snap:baseline", "box-snap:[]"] }],
  makeGlobalValueRule(/^block-step:(.+)$/, "block-step", "block-step:[]"),
  [/^block-step-size:(.+)$/, ([, s]) => ({ "block-step-size": nonNegativeLength(s) }), { autocomplete: ["block-step-size:none", "block-step-size:6", "block-step-size:[]"] }],
  makeGlobalValueRule(/^block-step-insert:(.+)$/, "block-step-insert", ["block-step-insert:margin-box", "block-step-insert:padding-box", "block-step-insert:content-box"]),
  makeGlobalValueRule(/^block-step-align:(.+)$/, "block-step-align", ["block-step-align:auto", "block-step-align:center", "block-step-align:start", "block-step-align:end"]),
  makeGlobalValueRule(/^block-step-round:(.+)$/, "block-step-round", ["block-step-round:up", "block-step-round:down", "block-step-round:nearest"]),
  [/^line-height-step:(.+)$/, ([, s]) => ({ "line-height-step": nonNegativeLength(s) }), { autocomplete: ["line-height-step:0", "line-height-step:6", "line-height-step:[]"] }],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  // letter-spacing: `letter-spacing:`. W3C `normal | <length>` + globals; theme key → var; intent keyword → fixed em; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  // The `Nx` ladder pairs optically with `font-size:Nx` (display sizes track
  // tighter), so larger steps are tighter; the intent keywords below are the
  // width-ordered spellings.
  [
    /^letter-spacing:(.+)$/,
    ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": s === "normal" ? "normal" : (resolveStandardThemeVariable(theme, "letterSpacing", s) ?? (Object.hasOwn(letterSpacingIntentKeywords, s) ? letterSpacingIntentKeywords[s] : undefined) ?? h.bracket.cssvar.spacing.global.rem(s)) }),
    { autocomplete: ["letter-spacing:$letterSpacing", "letter-spacing:(tighter|tight|wide|wider)"] },
  ],
  // word-spacing: `word-spacing:`. W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": s === "normal" ? "normal" : (resolveStandardThemeVariable(theme, "wordSpacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "word-spacing:$wordSpacing" }],
  // line-padding: CSS Text L4 `<length>` for line start/end padding; bare numbers become px.
  [/^line-padding:(.+)$/, ([, s]) => ({ "line-padding": resolveLinePadding(s) }), { autocomplete: "line-padding:<num>" }],
  makeGlobalValueRule(/^word-break:(.+)$/, "word-break", "word-break:[]"),
  makeGlobalValueRule(/^line-break:(.+)$/, "line-break", ["line-break:(auto|loose|normal|strict|anywhere)"]),
  makeGlobalValueRule(/^white-space:(.+)$/, "white-space", "white-space:[]"),
  makeGlobalValueRule(/^white-space-collapse:(.+)$/, "white-space-collapse", ["white-space-collapse:(collapse|discard|preserve|preserve-breaks|preserve-spaces|break-spaces)"]),
  makeGlobalValueRule(/^white-space-trim:(.+)$/, "white-space-trim", ["white-space-trim:(none|discard-before|discard-after|discard-inner)", "white-space-trim:[]"]),
  [/^vertical-align:(.+)$/, ([, s]) => ({ "vertical-align": h.bracket.cssvar.global.rem(s) }), { autocomplete: "vertical-align:[]" }],
  makeGlobalValueRule(/^dominant-baseline:(.+)$/, "dominant-baseline", ["dominant-baseline:(auto|alphabetic|ideographic|central|mathematical|hanging)"]),
  makeGlobalValueRule(/^baseline-source:(.+)$/, "baseline-source", ["baseline-source:(auto|first|last)"]),
  makeGlobalValueRule(/^alignment-baseline:(.+)$/, "alignment-baseline", ["alignment-baseline:(baseline|alphabetic|ideographic|middle|central|mathematical)", "alignment-baseline:[]"]),
  [/^baseline-shift:(.+)$/, ([, s]) => ({ "baseline-shift": h.bracket.cssvar.global.rem(s) }), { autocomplete: ["baseline-shift:(sub|super|top|center|bottom)", "baseline-shift:[]"] }],
  makeGlobalValueRule(/^line-fit-edge:(.+)$/, "line-fit-edge", ["line-fit-edge:(leading|text|ideographic|ideographic-ink)", "line-fit-edge:[cap_alphabetic]"]),
  makeGlobalValueRule(/^text-box-trim:(.+)$/, "text-box-trim", ["text-box-trim:(none|trim-start|trim-end|trim-both)"]),
  makeGlobalValueRule(/^text-box-edge:(.+)$/, "text-box-edge", ["text-box-edge:(auto|text|ideographic|ideographic-ink)", "text-box-edge:[cap_alphabetic]"]),
  makeGlobalValueRule(/^inline-sizing:(.+)$/, "inline-sizing", ["inline-sizing:(normal|stretch)"]),
  makeGlobalValueRule(/^initial-letter-align:(.+)$/, "initial-letter-align", ["initial-letter-align:(alphabetic|ideographic|hanging|leading|border-box)", "initial-letter-align:[border-box_ideographic]"]),
  [/^initial-letter-wrap:(.+)$/, ([, s]) => ({ "initial-letter-wrap": resolveInitialLetterWrap(s) }), { autocomplete: ["initial-letter-wrap:(none|first|all|grid)", "initial-letter-wrap:[]"] }],
  makeGlobalValueRule(/^writing-mode:(.+)$/, "writing-mode", "writing-mode:[]"),
  [/^text-combine-upright:(.+)$/, ([, s]) => ({ "text-combine-upright": resolveTextCombineUpright(s) }), { autocomplete: ["text-combine-upright:(none|all|digits)", "text-combine-upright:[digits_2]"] }],
  makeGlobalValueRule(/^direction:(.+)$/, "direction", "direction:[]"),
  makeGlobalValueRule(/^unicode-bidi:(.+)$/, "unicode-bidi", ["unicode-bidi:(normal|embed|isolate|bidi-override|isolate-override|plaintext)"]),
  makeGlobalValueRule(/^hyphens:(.+)$/, "hyphens", "hyphens:[]"),
  // hyphenate-character: `hyphenate-character:` — W3C `auto | <string>`. `auto` direct; otherwise `[…]`/`$var`/globals. CSS string values need quotes which `[…]` cannot emit (same limit as `font-feature`), so a custom hyphen glyph must come through a `$var`.
  [/^hyphenate-character:(.+)$/, ([, s]) => ({ "hyphenate-character": s === "auto" ? "auto" : h.bracket.cssvar.global(s) }), { autocomplete: ["hyphenate-character:auto"] }],
  // hyphenate limit properties: zone takes a length-percentage; chars/lines use non-negative integer grammar.
  [/^hyphenate-limit-zone:(.+)$/, ([, s]) => ({ "hyphenate-limit-zone": h.bracket.cssvar.global.px(s) }), { autocomplete: "hyphenate-limit-zone:<num>" }],
  [/^hyphenate-limit-chars:(.+)$/, ([, s]) => ({ "hyphenate-limit-chars": resolveHyphenateLimitChars(s) }), { autocomplete: ["hyphenate-limit-chars:auto", "hyphenate-limit-chars:<num>", "hyphenate-limit-chars:[]"] }],
  [/^hyphenate-limit-lines:(.+)$/, ([, s]) => ({ "hyphenate-limit-lines": resolveNonNegativeInteger(s, "no-limit") }), { autocomplete: ["hyphenate-limit-lines:no-limit", "hyphenate-limit-lines:<num>"] }],
  makeGlobalValueRule(/^hyphenate-limit-last:(.+)$/, "hyphenate-limit-last", ["hyphenate-limit-last:(none|always|column|page|spread)"]),
  // tab-size: `tab-size:`. W3C `<number> | <length>` + globals; bare number → unitless integer, length passthrough; `[…]`/`$var`/globals.
  [/^tab-size:(.+)$/, ([, s]) => ({ "tab-size": resolveTabSize(s) }), { autocomplete: "tab-size:<num>" }],
  makeGlobalValueRule(/^overflow-wrap:(.+)$/, "overflow-wrap", "overflow-wrap:[]"),
  makeGlobalValueRule(/^word-space-transform:(.+)$/, "word-space-transform", ["word-space-transform:(none|space|ideographic-space|auto-phrase)", "word-space-transform:[]"]),
  makeGlobalValueRule(/^wrap-before:(.+)$/, "wrap-before", ["wrap-before:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-before:[]"]),
  makeGlobalValueRule(/^wrap-after:(.+)$/, "wrap-after", ["wrap-after:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-after:[]"]),
  makeGlobalValueRule(/^wrap-inside:(.+)$/, "wrap-inside", ["wrap-inside:(auto|avoid)", "wrap-inside:[]"]),
  makeGlobalValueRule(/^ruby-position:(.+)$/, "ruby-position", ["ruby-position:(alternate|over|under|inter-character)", "ruby-position:[]"]),
  makeGlobalValueRule(/^ruby-merge:(.+)$/, "ruby-merge", ["ruby-merge:(separate|merge|auto)"]),
  makeGlobalValueRule(/^ruby-align:(.+)$/, "ruby-align", ["ruby-align:(start|center|space-between|space-around)"]),
  makeGlobalValueRule(/^ruby-overhang:(.+)$/, "ruby-overhang", ["ruby-overhang:(auto|spaces|none)"]),
];
