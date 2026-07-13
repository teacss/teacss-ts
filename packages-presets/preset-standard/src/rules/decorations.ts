import type { DynamicRule, Rule, RuleMeta } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

const textColor = colorHandler("color");
const decorationColor = colorHandler("text-decoration-color");

function globalValueRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: h.bracket.cssvar.global(value) }), { autocomplete }];
}

export const decorations: Rule<Theme>[] = [
  // ── text-* longhands — each maps 1:1 to its property (no `text:` overload, v00.01) ──────────────
  // text-align: `text-align:` (the full prefix takes enums + globals/arbitrary).
  ...makeStaticRules("text-align", constants.textAlignValues),
  // text-align-all / text-group-align: CSS Text L4 alignment controls; combinations or strings use `[…]`.
  ...makeStaticRules("text-align-all", constants.textAlignAllValues),
  ...makeStaticRules("text-group-align", constants.textGroupAlignValues),
  // text-align-last: W3C `auto | start | end | left | right | center | justify`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-align-last", constants.textAlignLastValues),
  // text-justify: `text-justify:` — `auto | none | inter-word | inter-character`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-justify", constants.textJustifyValues),
  // text-transform: `text-transform:` (`normalcase`→`none`).
  ...makeStaticRules("text-transform", constants.textTransformValues, { valueMap: { normalcase: "none" } }),
  // text-wrap: `text-wrap:`.
  ...makeStaticRules("text-wrap", constants.textWrapValues),
  // text-wrap-mode: `text-wrap-mode:` — `wrap | nowrap`; `[…]`/`$var`/globals via fallback. Distinct anchored prefix from `text-wrap:`.
  ...makeStaticRules("text-wrap-mode", constants.textWrapModeValues),
  // text-wrap-style: `text-wrap-style:` — `auto | balance | stable | pretty`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-wrap-style", constants.textWrapStyleValues),
  // text-autospace / text-spacing-trim / text-spacing: CSS Text L4 spacing controls; multi-keyword values use `[…]`.
  ...makeStaticRules("text-autospace", constants.textAutospaceValues),
  ...makeStaticRules("text-spacing-trim", constants.textSpacingTrimValues),
  ...makeStaticRules("text-spacing", constants.textSpacingValues),
  // text-orientation: `text-orientation:`.
  ...makeStaticRules("text-orientation", constants.textOrientationValues),

  // ── text decoration: `text-decoration-{line,style,color,thickness}:` (full) + `decoration-{line,style,color,thickness}:` (abbrev). No `decoration:` family overload (v00.01). ──
  // `decoration-line:` prefix + bare `*line` family: underline / overline /
  // strikeline (→ line-through) / blinkline (→ blink) / noneline (→ none).
  ...makeStaticRules(["decoration-line", false], constants.decorationLineValues, { valueMap: { strikeline: "line-through" }, property: "text-decoration-line", bareExclude: ["none", "blink"] }),
  ...makeStaticRules("decoration-style", constants.decorationStyleValues, { property: "text-decoration-style" }),
  // text-decoration-thickness: `text-decoration-thickness:` (full) + `decoration-thickness:` (abbrev); enum (auto/from-font) + bare→px.
  ...makeStaticRules("decoration-thickness", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  // text-underline-position: `underline-position:`; combinations such as `under left` use `[…]`.
  ...makeStaticRules("underline-position", constants.textUnderlinePositionValues, { property: "text-underline-position" }),
  ...makeStaticRules("decoration-skip-box", constants.textDecorationSkipBoxValues, { property: "text-decoration-skip-box" }),
  ...makeStaticRules("decoration-skip-inset", constants.textDecorationSkipInsetValues, { property: "text-decoration-skip-inset" }),
  ...makeStaticRules("decoration-skip-self", constants.textDecorationSkipSelfValues, { property: "text-decoration-skip-self" }),
  ...makeStaticRules("decoration-skip-spaces", constants.textDecorationSkipSpacesValues, { property: "text-decoration-skip-spaces" }),
  // text-decoration-skip-ink: `decoration-skip-ink:` — `auto | none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("decoration-skip-ink", constants.textDecorationSkipInkValues, { property: "text-decoration-skip-ink" }),

  // ── text-emphasis (style / color / position + shorthand) ─────────────────────
  // Longhands keep their established short prefixes; shorthand uses the full
  // `text-emphasis:` prefix to avoid hiding that it writes a text-* property.
  // style keywords static; combos (`filled dot`) / strings via `[…]`. color reuses colorHandler.
  ...makeStaticRules("emphasis-style", constants.textEmphasisStyleValues, { property: "text-emphasis-style" }),
  // position: `over | under` (combos like `over right` via `[…]`).
  ...makeStaticRules("emphasis-position", constants.textEmphasisPositionValues, { property: "text-emphasis-position" }),
  ...makeStaticRules("emphasis-skip", constants.textEmphasisSkipValues, { property: "text-emphasis-skip" }),
  ["blinkline", { "text-decoration-line": "blink" }],
  ["noneline", { "text-decoration-line": "none" }],
  globalValueRule(/^text-align:(.+)$/, "text-align", "text-align:[]"),
  globalValueRule(/^text-align-all:(.+)$/, "text-align-all", "text-align-all:[]"),
  globalValueRule(/^text-group-align:(.+)$/, "text-group-align", "text-group-align:[]"),
  globalValueRule(/^text-align-last:(.+)$/, "text-align-last", "text-align-last:[]"),
  globalValueRule(/^text-justify:(.+)$/, "text-justify", ["text-justify:(auto|none|inter-word|inter-character)"]),
  globalValueRule(/^text-transform:(.+)$/, "text-transform", "text-transform:[]"),
  globalValueRule(/^text-wrap:(.+)$/, "text-wrap", "text-wrap:[]"),
  globalValueRule(/^text-wrap-mode:(.+)$/, "text-wrap-mode", ["text-wrap-mode:(wrap|nowrap)"]),
  globalValueRule(/^text-wrap-style:(.+)$/, "text-wrap-style", ["text-wrap-style:(auto|balance|stable|pretty)"]),
  globalValueRule(/^text-autospace:(.+)$/, "text-autospace", ["text-autospace:(normal|auto|no-autospace|ideograph-alpha|ideograph-numeric|punctuation|insert|replace)", "text-autospace:[]"]),
  globalValueRule(/^text-spacing-trim:(.+)$/, "text-spacing-trim", ["text-spacing-trim:(space-all|normal|space-first|trim-start|trim-both|trim-all|auto)"]),
  globalValueRule(/^text-spacing:(.+)$/, "text-spacing", ["text-spacing:(none|auto)", "text-spacing:[]"]),
  globalValueRule(/^text-orientation:(.+)$/, "text-orientation", "text-orientation:[]"),
  // color: `text-color:` only (no `text:` overload — v00.01); set alignment via `text-align:`, transform via `text-transform:`, etc.
  [/^text-color:(.+)$/, textColor, { autocomplete: "text-color:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],
  globalValueRule(/^decoration-line:(.+)$/, "text-decoration-line", "decoration-line:[]"),
  globalValueRule(/^decoration-style:(.+)$/, "text-decoration-style", "decoration-style:[]"),
  [/^decoration-color:(.+)$/, decorationColor, { autocomplete: "decoration-color:$colors" }],
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": b === "auto" || b === "from-font" ? b : h.bracket.cssvar.global.px(b) }), { autocomplete: ["decoration-thickness:<num>", "decoration-thickness:(auto|from-font)"] }],
  // text-underline-offset: `text-underline-offset:` (full) + `underline-offset:` (abbrev); auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "underline-offset:<num>" }],
  globalValueRule(/^underline-position:(.+)$/, "text-underline-position", ["underline-position:(auto|under|left|right)", "underline-position:[]"]),
  // CSS Text Decoration L4 pending longhands use the shared decoration-* utility family.
  globalValueRule(/^decoration-skip-box:(.+)$/, "text-decoration-skip-box", ["decoration-skip-box:(none|all)"]),
  globalValueRule(/^decoration-skip-inset:(.+)$/, "text-decoration-skip-inset", ["decoration-skip-inset:(none|auto)"]),
  globalValueRule(/^decoration-skip-self:(.+)$/, "text-decoration-skip-self", ["decoration-skip-self:(auto|skip-all|skip-underline|skip-overline|skip-line-through|no-skip)", "decoration-skip-self:[]"]),
  globalValueRule(/^decoration-skip-spaces:(.+)$/, "text-decoration-skip-spaces", ["decoration-skip-spaces:(none|all|start|end)", "decoration-skip-spaces:[]"]),
  globalValueRule(/^decoration-skip-ink:(.+)$/, "text-decoration-skip-ink", ["decoration-skip-ink:(auto|none|all)"]),

  // ── text-stroke (non-standard `-webkit-text-stroke-*`) ───────────────────────
  // longhands: `text-stroke-width:` (bare→px) and `text-stroke-color:` (color grammar).
  [/^text-stroke-width:(.+)$/, ([, s]) => ({ "-webkit-text-stroke-width": s === "px" ? undefined : h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke-width:<num>" }],
  [/^text-stroke-color:(.+)$/, colorHandler("-webkit-text-stroke-color"), { autocomplete: "text-stroke-color:$colors" }],
  // shorthand: `text-stroke:` → `-webkit-text-stroke` (bare number → px width; `[2px_red]` for width+color; `$var`/globals).
  [/^text-stroke:(.+)$/, ([, s]) => ({ "-webkit-text-stroke": h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke:<num>" }],
  globalValueRule(/^emphasis-style:(.+)$/, "text-emphasis-style", "emphasis-style:[]"),
  [/^emphasis-color:(.+)$/, colorHandler("text-emphasis-color"), { autocomplete: "emphasis-color:$colors" }],
  globalValueRule(/^emphasis-position:(.+)$/, "text-emphasis-position", "emphasis-position:[]"),
  globalValueRule(/^emphasis-skip:(.+)$/, "text-emphasis-skip", ["emphasis-skip:(spaces|punctuation|symbols|narrow)", "emphasis-skip:[]"]),
  // shorthand: `none` + `[filled_red]`-style combos + `$var`/globals.
  [/^text-emphasis:(.+)$/, ([, s]) => ({ "text-emphasis": h.bracket.cssvar.none.global(s) }), { autocomplete: ["text-emphasis:none", "text-emphasis:[]"] }],
];
