import type { DynamicRule, Rule, RuleContext, RuleMeta } from "@teacss/core";
import * as constants from "../constants";
import { h, makeShorthandRules, makeStaticRules, resolveThemeVariable, wordBreakMap } from "../helpers";
import { cssNumberRe, inferNumericFunction, isCssLengthPercentageValue, isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import * as primitives from "../primitives";
import type { Theme } from "../types";

function nonNegativeLength(value: string): string | undefined {
  const arbitrary = h.bracket.cssvar.global(value);
  if (arbitrary != null) {
    if (h.global(arbitrary) != null || arbitrary.startsWith("var(")) return arbitrary;
    return splitTopLevelWhitespace(arbitrary).length === 1 && isCssLengthValue(arbitrary) && !isNegativeNumericLiteral(arbitrary) ? arbitrary : undefined;
  }
  if (value.startsWith("-") || value.includes("%")) return;
  return h.rem(value);
}

function resolveInitialLetter(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (value === "normal") return value;
  const candidate = h.bracket(value) ?? value;
  const components = splitTopLevelWhitespace(candidate);
  const size = (component: string) => cssNumberRe.test(component) && Number(component) >= 1;
  const sink = (component: string) => /^[1-9]\d*$/.test(component);
  if (components.length === 1) return size(components[0]) ? candidate : undefined;
  if (components.length !== 2) return;
  if (size(components[0]) && (sink(components[1]) || components[1] === "drop" || components[1] === "raise")) return candidate;
  return (components[0] === "drop" || components[0] === "raise") && size(components[1]) ? candidate : undefined;
}

function resolveLineHeight(value: string, theme: Theme): string | number | undefined {
  if (value === "none") return "1";
  if (value === "normal") return value;
  const themed = resolveThemeVariable(theme, "lineHeight", value);
  if (themed != null) return themed;
  const resolved = h.bracket.cssvar.global.number.rem(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  if (splitTopLevelWhitespace(resolved).length !== 1 || isNegativeNumericLiteral(resolved)) return;
  if (cssNumberRe.test(resolved) || isCssLengthPercentageValue(resolved)) return resolved;
  const type = inferNumericFunction(resolved, new Set(), false, true);
  return type === "number" || type === "length" || type === "percentage" || type === "length-percentage" || type === "unknown" ? resolved : undefined;
}

function resolveInitialLetterWrap(value: string): string | number | undefined {
  const resolved = h.bracket.cssvar.global.rem(value);
  if (resolved == null || typeof resolved === "number") return resolved;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthPercentageValue(resolved) ? resolved : undefined;
}

function resolveHyphenateLimitChars(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value) ?? value;
  const components = splitTopLevelWhitespace(candidate);
  return components.length >= 1 && components.length <= 3 && components.every((component) => component === "auto" || /^\d+$/.test(component)) ? candidate : undefined;
}

function resolveNonNegativeInteger(value: string, keyword?: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null || value === keyword) return indirect ?? value;
  const candidate = h.bracket(value) ?? value;
  return /^\d+$/.test(candidate) ? candidate : undefined;
}

function resolveLinePadding(value: string): string | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.px(value);
  return candidate != null && isCssLengthValue(candidate) ? candidate : undefined;
}

function resolveTextCombineUpright(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const candidate = h.bracket(value);
  if (candidate == null) return;
  const components = splitTopLevelWhitespace(candidate);
  if (components.length === 1) return components[0] === "digits" ? candidate : undefined;
  return components.length === 2 && components[0] === "digits" && /^[2-4]$/.test(components[1]) ? candidate : undefined;
}

function resolveTabSize(value: string): string | number | undefined {
  const resolved = h.bracket.cssvar.global.number.rem(value);
  if (resolved == null) return;
  if (typeof resolved === "number") return resolved >= 0 ? resolved : undefined;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  if (splitTopLevelWhitespace(resolved).length !== 1 || isNegativeNumericLiteral(resolved)) return;
  return cssNumberRe.test(resolved) || isCssLengthValue(resolved) ? resolved : undefined;
}

function globalValueRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: h.bracket.cssvar.global(value) }), { autocomplete }];
}

export const typography: Rule<Theme>[] = [
  ...makeShorthandRules("block-step", primitives.blockStepValue),

  // CSS Line Grid L1 controls. These draft properties define a baseline grid and opt lines/blocks into snapping.
  ...makeStaticRules("line-grid", constants.lineGridValues),
  ...makeStaticRules("line-snap", constants.lineSnapValues),
  ...makeStaticRules("box-snap", constants.boxSnapValues),
  // CSS Rhythm L1 block/line step controls. The bare shorthand enables a one-line-height step;
  // focused longhands keep non-negative lengths and individual rhythm controls explicit.
  ...makeStaticRules("block-step-size", constants.blockStepSizeValues),
  ...makeStaticRules("block-step-insert", constants.blockStepInsertValues),
  ...makeStaticRules("block-step-align", constants.blockStepAlignValues),
  ...makeStaticRules("block-step-round", constants.blockStepRoundValues),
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
  // writing-mode: `writing-mode:` (full name only). W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("writing-mode", constants.writingModeValues),
  // text-combine-upright: `text-combine-upright:` — W3C `none | all | digits <n>`; `digits` is canonical direct syntax; `digits 2` uses `[digits_2]`; `$var`/globals.
  ...makeStaticRules("text-combine-upright", constants.textCombineUprightValues),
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
  [/^line-height:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "line-height": resolveLineHeight(s, theme) }), { autocomplete: "line-height:$line-height" }],
  // initial-letter: W3C `normal | <number> [<integer>]?`. `normal` direct; bare number passes through; `[2_1]` → `2 1` (size + sink); `$var`/globals.
  [/^initial-letter:(.+)$/, ([, s]) => ({ "initial-letter": resolveInitialLetter(s) }), { autocomplete: ["initial-letter:normal", "initial-letter:<num>", "initial-letter:[2_1]"] }],
  globalValueRule(/^line-grid:(.+)$/, "line-grid", ["line-grid:match-parent", "line-grid:create", "line-grid:[]"]),
  globalValueRule(/^line-snap:(.+)$/, "line-snap", ["line-snap:none", "line-snap:baseline", "line-snap:contain", "line-snap:[]"]),
  globalValueRule(/^box-snap:(.+)$/, "box-snap", ["box-snap:none", "box-snap:block-start", "box-snap:first-baseline", "box-snap:[]"]),
  globalValueRule(/^block-step:(.+)$/, "block-step", "block-step:[]"),
  [/^block-step-size:(.+)$/, ([, s]) => ({ "block-step-size": nonNegativeLength(s) }), { autocomplete: ["block-step-size:none", "block-step-size:6", "block-step-size:[]"] }],
  globalValueRule(/^block-step-insert:(.+)$/, "block-step-insert", ["block-step-insert:margin-box", "block-step-insert:padding-box", "block-step-insert:content-box"]),
  globalValueRule(/^block-step-align:(.+)$/, "block-step-align", ["block-step-align:auto", "block-step-align:center", "block-step-align:start", "block-step-align:end"]),
  globalValueRule(/^block-step-round:(.+)$/, "block-step-round", ["block-step-round:up", "block-step-round:down", "block-step-round:nearest"]),
  [/^line-height-step:(.+)$/, ([, s]) => ({ "line-height-step": nonNegativeLength(s) }), { autocomplete: ["line-height-step:0", "line-height-step:6", "line-height-step:[]"] }],

  // ── spacing / wrapping / misc ─────────────────────────────────────────────
  // letter-spacing: `letter-spacing:`. W3C `normal | <length>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^letter-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "letter-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "letterSpacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "letter-spacing:$letter-spacing" }],
  // word-spacing: `word-spacing:`. W3C `normal | <length> | <percentage>` + globals; theme key → var; bare number → spacing-scale length; `[…]`/`$var` passthrough.
  [/^word-spacing:(.+)$/, ([, s], { theme }: RuleContext<Theme>) => ({ "word-spacing": s === "normal" ? "normal" : (resolveThemeVariable(theme, "wordSpacing", s) ?? h.bracket.cssvar.spacing.global.rem(s)) }), { autocomplete: "word-spacing:$word-spacing" }],
  // line-padding: CSS Text L4 `<length>` for line start/end padding; bare numbers become px.
  [/^line-padding:(.+)$/, ([, s]) => ({ "line-padding": resolveLinePadding(s) }), { autocomplete: "line-padding:<num>" }],
  globalValueRule(/^word-break:(.+)$/, "word-break", "word-break:[]"),
  globalValueRule(/^line-break:(.+)$/, "line-break", ["line-break:(auto|loose|normal|strict|anywhere)"]),
  globalValueRule(/^white-space:(.+)$/, "white-space", "white-space:[]"),
  globalValueRule(/^white-space-collapse:(.+)$/, "white-space-collapse", ["white-space-collapse:(collapse|discard|preserve|preserve-breaks|preserve-spaces|break-spaces)"]),
  globalValueRule(/^white-space-trim:(.+)$/, "white-space-trim", ["white-space-trim:(none|discard-before|discard-after|discard-inner)", "white-space-trim:[]"]),
  [/^vertical-align:(.+)$/, ([, s]) => ({ "vertical-align": h.bracket.cssvar.global.rem(s) }), { autocomplete: "vertical-align:[]" }],
  globalValueRule(/^dominant-baseline:(.+)$/, "dominant-baseline", ["dominant-baseline:(auto|alphabetic|ideographic|central|mathematical|hanging)"]),
  globalValueRule(/^baseline-source:(.+)$/, "baseline-source", ["baseline-source:(auto|first|last)"]),
  globalValueRule(/^alignment-baseline:(.+)$/, "alignment-baseline", ["alignment-baseline:(baseline|alphabetic|ideographic|middle|central|mathematical)", "alignment-baseline:[]"]),
  [/^baseline-shift:(.+)$/, ([, s]) => ({ "baseline-shift": h.bracket.cssvar.global.rem(s) }), { autocomplete: ["baseline-shift:(sub|super|top|center|bottom)", "baseline-shift:[]"] }],
  globalValueRule(/^line-fit-edge:(.+)$/, "line-fit-edge", ["line-fit-edge:(leading|text|ideographic|ideographic-ink)", "line-fit-edge:[cap_alphabetic]"]),
  globalValueRule(/^text-box-trim:(.+)$/, "text-box-trim", ["text-box-trim:(none|trim-start|trim-end|trim-both)"]),
  globalValueRule(/^text-box-edge:(.+)$/, "text-box-edge", ["text-box-edge:(auto|text|ideographic|ideographic-ink)", "text-box-edge:[cap_alphabetic]"]),
  globalValueRule(/^inline-sizing:(.+)$/, "inline-sizing", ["inline-sizing:(normal|stretch)"]),
  globalValueRule(/^initial-letter-align:(.+)$/, "initial-letter-align", ["initial-letter-align:(alphabetic|ideographic|hanging|leading|border-box)", "initial-letter-align:[border-box_ideographic]"]),
  [/^initial-letter-wrap:(.+)$/, ([, s]) => ({ "initial-letter-wrap": resolveInitialLetterWrap(s) }), { autocomplete: ["initial-letter-wrap:(none|first|all|grid)", "initial-letter-wrap:[]"] }],
  globalValueRule(/^writing-mode:(.+)$/, "writing-mode", "writing-mode:[]"),
  [/^text-combine-upright:(.+)$/, ([, s]) => ({ "text-combine-upright": resolveTextCombineUpright(s) }), { autocomplete: ["text-combine-upright:(none|all|digits)", "text-combine-upright:[digits_2]"] }],
  globalValueRule(/^direction:(.+)$/, "direction", "direction:[]"),
  globalValueRule(/^unicode-bidi:(.+)$/, "unicode-bidi", ["unicode-bidi:(normal|embed|isolate|bidi-override|isolate-override|plaintext)"]),
  globalValueRule(/^hyphens:(.+)$/, "hyphens", "hyphens:[]"),
  // hyphenate-character: `hyphenate-character:` — W3C `auto | <string>`. `auto` direct; otherwise `[…]`/`$var`/globals. CSS string values need quotes which `[…]` cannot emit (same limit as `font-feature`), so a custom hyphen glyph must come through a `$var`.
  [/^hyphenate-character:(.+)$/, ([, s]) => ({ "hyphenate-character": s === "auto" ? "auto" : h.bracket.cssvar.global(s) }), { autocomplete: ["hyphenate-character:auto"] }],
  // hyphenate limit properties: zone takes a length-percentage; chars/lines use non-negative integer grammar.
  [/^hyphenate-limit-zone:(.+)$/, ([, s]) => ({ "hyphenate-limit-zone": h.bracket.cssvar.global.px(s) }), { autocomplete: "hyphenate-limit-zone:<num>" }],
  [/^hyphenate-limit-chars:(.+)$/, ([, s]) => ({ "hyphenate-limit-chars": resolveHyphenateLimitChars(s) }), { autocomplete: ["hyphenate-limit-chars:auto", "hyphenate-limit-chars:<num>", "hyphenate-limit-chars:[]"] }],
  [/^hyphenate-limit-lines:(.+)$/, ([, s]) => ({ "hyphenate-limit-lines": resolveNonNegativeInteger(s, "no-limit") }), { autocomplete: ["hyphenate-limit-lines:no-limit", "hyphenate-limit-lines:<num>"] }],
  globalValueRule(/^hyphenate-limit-last:(.+)$/, "hyphenate-limit-last", ["hyphenate-limit-last:(none|always|column|page|spread)"]),
  // tab-size: `tab-size:`. W3C `<number> | <length>` + globals; bare number → unitless integer, length passthrough; `[…]`/`$var`/globals.
  [/^tab-size:(.+)$/, ([, s]) => ({ "tab-size": resolveTabSize(s) }), { autocomplete: "tab-size:<num>" }],
  globalValueRule(/^overflow-wrap:(.+)$/, "overflow-wrap", "overflow-wrap:[]"),
  globalValueRule(/^word-space-transform:(.+)$/, "word-space-transform", ["word-space-transform:(none|space|ideographic-space|auto-phrase)", "word-space-transform:[]"]),
  globalValueRule(/^wrap-before:(.+)$/, "wrap-before", ["wrap-before:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-before:[]"]),
  globalValueRule(/^wrap-after:(.+)$/, "wrap-after", ["wrap-after:(auto|avoid|avoid-line|avoid-flex|line|flex)", "wrap-after:[]"]),
  globalValueRule(/^wrap-inside:(.+)$/, "wrap-inside", ["wrap-inside:(auto|avoid)", "wrap-inside:[]"]),
  globalValueRule(/^ruby-position:(.+)$/, "ruby-position", ["ruby-position:(alternate|over|under|inter-character)", "ruby-position:[]"]),
  globalValueRule(/^ruby-merge:(.+)$/, "ruby-merge", ["ruby-merge:(separate|merge|auto)"]),
  globalValueRule(/^ruby-align:(.+)$/, "ruby-align", ["ruby-align:(start|center|space-between|space-around)"]),
  globalValueRule(/^ruby-overhang:(.+)$/, "ruby-overhang", ["ruby-overhang:(auto|spaces|none)"]),
];
