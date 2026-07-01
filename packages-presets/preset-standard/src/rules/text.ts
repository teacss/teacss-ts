import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

const textColor = colorHandler("color");
const decorationColor = colorHandler("text-decoration-color");

export const text: Rule<Theme>[] = [
  // ── text-* longhands — each maps 1:1 to its property (no `text:` overload, v00.01) ──────────────
  // text-align: `text-align:` (the full prefix takes enums + globals/arbitrary).
  ...makeStaticRules("text-align", constants.textAlignValues),
  [/^text-align:(.+)$/, ([, s]) => ({ "text-align": h.bracket.cssvar.global(s) }), { autocomplete: "text-align:[]" }],
  // text-align-all / text-group-align: CSS Text L4 alignment controls; combinations or strings use `[…]`.
  ...makeStaticRules("text-align-all", constants.textAlignAllValues),
  [/^text-align-all:(.+)$/, ([, s]) => ({ "text-align-all": h.bracket.cssvar.global(s) }), { autocomplete: "text-align-all:[]" }],
  ...makeStaticRules("text-group-align", constants.textGroupAlignValues),
  [/^text-group-align:(.+)$/, ([, s]) => ({ "text-group-align": h.bracket.cssvar.global(s) }), { autocomplete: "text-group-align:[]" }],
  // text-align-last: W3C `auto | start | end | left | right | center | justify`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-align-last", constants.textAlignLastValues),
  [/^text-align-last:(.+)$/, ([, s]) => ({ "text-align-last": h.bracket.cssvar.global(s) }), { autocomplete: "text-align-last:[]" }],
  // text-justify: `text-justify:` — `auto | none | inter-word | inter-character`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-justify", constants.textJustifyValues),
  [/^text-justify:(.+)$/, ([, s]) => ({ "text-justify": h.bracket.cssvar.global(s) }), { autocomplete: ["text-justify:(auto|none|inter-word|inter-character)"] }],
  // text-transform: `text-transform:` (`normalcase`→`none`).
  ...makeStaticRules("text-transform", constants.textTransformValues, { valueMap: { normalcase: "none" } }),
  [/^text-transform:(.+)$/, ([, s]) => ({ "text-transform": h.bracket.cssvar.global(s) }), { autocomplete: "text-transform:[]" }],
  // text-wrap: `text-wrap:`.
  ...makeStaticRules("text-wrap", constants.textWrapValues),
  [/^text-wrap:(.+)$/, ([, s]) => ({ "text-wrap": h.bracket.cssvar.global(s) }), { autocomplete: "text-wrap:[]" }],
  // text-wrap-mode: `text-wrap-mode:` — `wrap | nowrap`; `[…]`/`$var`/globals via fallback. Distinct anchored prefix from `text-wrap:`.
  ...makeStaticRules("text-wrap-mode", constants.textWrapModeValues),
  [/^text-wrap-mode:(.+)$/, ([, s]) => ({ "text-wrap-mode": h.bracket.cssvar.global(s) }), { autocomplete: ["text-wrap-mode:(wrap|nowrap)"] }],
  // text-wrap-style: `text-wrap-style:` — `auto | balance | stable | pretty`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-wrap-style", constants.textWrapStyleValues),
  [/^text-wrap-style:(.+)$/, ([, s]) => ({ "text-wrap-style": h.bracket.cssvar.global(s) }), { autocomplete: ["text-wrap-style:(auto|balance|stable|pretty)"] }],
  // text-autospace / text-spacing-trim / text-spacing: CSS Text L4 spacing controls; multi-keyword values use `[…]`.
  ...makeStaticRules("text-autospace", constants.textAutospaceValues),
  [/^text-autospace:(.+)$/, ([, s]) => ({ "text-autospace": h.bracket.cssvar.global(s) }), { autocomplete: ["text-autospace:(normal|auto|no-autospace|ideograph-alpha|ideograph-numeric|punctuation|insert|replace)", "text-autospace:[]"] }],
  ...makeStaticRules("text-spacing-trim", constants.textSpacingTrimValues),
  [/^text-spacing-trim:(.+)$/, ([, s]) => ({ "text-spacing-trim": h.bracket.cssvar.global(s) }), { autocomplete: ["text-spacing-trim:(space-all|normal|space-first|trim-start|trim-both|trim-all|auto)"] }],
  ...makeStaticRules("text-spacing", constants.textSpacingValues),
  [/^text-spacing:(.+)$/, ([, s]) => ({ "text-spacing": h.bracket.cssvar.global(s) }), { autocomplete: ["text-spacing:(none|auto)", "text-spacing:[]"] }],
  // text-orientation: `text-orientation:`.
  ...makeStaticRules("text-orientation", constants.textOrientationValues),
  [/^text-orientation:(.+)$/, ([, s]) => ({ "text-orientation": h.bracket.cssvar.global(s) }), { autocomplete: "text-orientation:[]" }],
  // text-overflow: `text-overflow:` (`truncate`→`ellipsis`).
  ...makeStaticRules("text-overflow", constants.textOverflowValues, { valueMap: { truncate: "ellipsis" } }),
  [/^text-overflow:(.+)$/, ([, s]) => ({ "text-overflow": h.bracket.cssvar.global(s) }), { autocomplete: "text-overflow:[]" }],
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  // color: `text-color:` only (no `text:` overload — v00.01); set alignment via `text-align:`, transform via `text-transform:`, etc.
  [/^text-color:(.+)$/, textColor, { autocomplete: "text-color:$colors" }],
  [/^text-indent:(.+)$/, ([, s]) => ({ "text-indent": h.bracket.cssvar.global.fraction.rem(s) }), { autocomplete: "text-indent:<num>" }],

  // ── text decoration: `text-decoration-{line,style,color,thickness}:` (full) + `decoration-{line,style,color,thickness}:` (abbrev). No `decoration:` family overload (v00.01). ──
  // `decoration-line:` prefix + bare `*line` family: underline / overline /
  // strikeline (→ line-through) / blinkline (→ blink) / noneline (→ none).
  ...makeStaticRules(["decoration-line", false], constants.decorationLineValues, { valueMap: { strikeline: "line-through" }, property: "text-decoration-line", bareExclude: ["none", "blink"] }),
  ["blinkline", { "text-decoration-line": "blink" }],
  ["noneline", { "text-decoration-line": "none" }],
  [/^decoration-line:(.+)$/, ([, s]) => ({ "text-decoration-line": h.bracket.cssvar.global(s) }), { autocomplete: "decoration-line:[]" }],
  ...makeStaticRules("decoration-style", constants.decorationStyleValues, { property: "text-decoration-style" }),
  [/^decoration-style:(.+)$/, ([, s]) => ({ "text-decoration-style": h.bracket.cssvar.global(s) }), { autocomplete: "decoration-style:[]" }],
  [/^decoration-color:(.+)$/, decorationColor, { autocomplete: "decoration-color:$colors" }],
  // text-decoration-thickness: `text-decoration-thickness:` (full) + `decoration-thickness:` (abbrev); enum (auto/from-font) + bare→px.
  ...makeStaticRules("decoration-thickness", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": b === "auto" || b === "from-font" ? b : h.bracket.cssvar.global.px(b) }), { autocomplete: ["decoration-thickness:<num>", "decoration-thickness:(auto|from-font)"] }],
  // text-underline-offset: `text-underline-offset:` (full) + `underline-offset:` (abbrev); auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: "underline-offset:<num>" }],
  // text-underline-position: full W3C property; combinations such as `under left` use `[…]`.
  ...makeStaticRules("text-underline-position", constants.textUnderlinePositionValues),
  [/^text-underline-position:(.+)$/, ([, s]) => ({ "text-underline-position": h.bracket.cssvar.global(s) }), { autocomplete: ["text-underline-position:(auto|under|left|right)", "text-underline-position:[]"] }],
  // CSS Text Decoration L4 pending longhands/shorthands. Full property prefixes only.
  [/^text-decoration-inset:(.+)$/, ([, s]) => ({ "text-decoration-inset": h.auto.bracket.cssvar.global.px(s) }), { autocomplete: ["text-decoration-inset:auto", "text-decoration-inset:<num>", "text-decoration-inset:[]"] }],
  ...makeStaticRules("text-decoration-skip", constants.textDecorationSkipValues),
  [/^text-decoration-skip:(.+)$/, ([, s]) => ({ "text-decoration-skip": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip:(none|auto)"] }],
  ...makeStaticRules("text-decoration-skip-box", constants.textDecorationSkipBoxValues),
  [/^text-decoration-skip-box:(.+)$/, ([, s]) => ({ "text-decoration-skip-box": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip-box:(none|all)"] }],
  ...makeStaticRules("text-decoration-skip-inset", constants.textDecorationSkipInsetValues),
  [/^text-decoration-skip-inset:(.+)$/, ([, s]) => ({ "text-decoration-skip-inset": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip-inset:(none|auto)"] }],
  ...makeStaticRules("text-decoration-skip-self", constants.textDecorationSkipSelfValues),
  [/^text-decoration-skip-self:(.+)$/, ([, s]) => ({ "text-decoration-skip-self": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip-self:(auto|skip-all|skip-underline|skip-overline|skip-line-through|no-skip)", "text-decoration-skip-self:[]"] }],
  ...makeStaticRules("text-decoration-skip-spaces", constants.textDecorationSkipSpacesValues),
  [/^text-decoration-skip-spaces:(.+)$/, ([, s]) => ({ "text-decoration-skip-spaces": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip-spaces:(none|all|start|end)", "text-decoration-skip-spaces:[]"] }],
  // text-decoration-skip-ink: `text-decoration-skip-ink:` — `auto | none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("text-decoration-skip-ink", constants.textDecorationSkipInkValues),
  [/^text-decoration-skip-ink:(.+)$/, ([, s]) => ({ "text-decoration-skip-ink": h.bracket.cssvar.global(s) }), { autocomplete: ["text-decoration-skip-ink:(auto|none|all)"] }],

  // ── text-stroke (non-standard `-webkit-text-stroke-*`) ───────────────────────
  // longhands: `text-stroke-width:` (bare→px) and `text-stroke-color:` (color grammar).
  [/^text-stroke-width:(.+)$/, ([, s]) => ({ "-webkit-text-stroke-width": h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke-width:<num>" }],
  [/^text-stroke-color:(.+)$/, colorHandler("-webkit-text-stroke-color"), { autocomplete: "text-stroke-color:$colors" }],
  // shorthand: `text-stroke:` → `-webkit-text-stroke` (bare number → px width; `[2px_red]` for width+color; `$var`/globals).
  [/^text-stroke:(.+)$/, ([, s]) => ({ "-webkit-text-stroke": h.bracket.cssvar.global.px(s) }), { autocomplete: "text-stroke:<num>" }],

  // ── text-emphasis (style / color / position + shorthand) ─────────────────────
  // Longhands keep their established short prefixes; shorthand uses the full
  // `text-emphasis:` prefix to avoid hiding that it writes a text-* property.
  // style keywords static; combos (`filled dot`) / strings via `[…]`. color reuses colorHandler.
  ...makeStaticRules("emphasis-style", constants.textEmphasisStyleValues, { property: "text-emphasis-style" }),
  [/^emphasis-style:(.+)$/, ([, s]) => ({ "text-emphasis-style": h.bracket.cssvar.global(s) }), { autocomplete: "emphasis-style:[]" }],
  [/^emphasis-color:(.+)$/, colorHandler("text-emphasis-color"), { autocomplete: "emphasis-color:$colors" }],
  // position: `over | under` (combos like `over right` via `[…]`).
  ...makeStaticRules("emphasis-position", constants.textEmphasisPositionValues, { property: "text-emphasis-position" }),
  [/^emphasis-position:(.+)$/, ([, s]) => ({ "text-emphasis-position": h.bracket.cssvar.global(s) }), { autocomplete: "emphasis-position:[]" }],
  ...makeStaticRules("text-emphasis-skip", constants.textEmphasisSkipValues),
  [/^text-emphasis-skip:(.+)$/, ([, s]) => ({ "text-emphasis-skip": h.bracket.cssvar.global(s) }), { autocomplete: ["text-emphasis-skip:(spaces|punctuation|symbols|narrow)", "text-emphasis-skip:[]"] }],
  // shorthand: `none` + `[filled_red]`-style combos + `$var`/globals.
  [/^text-emphasis:(.+)$/, ([, s]) => ({ "text-emphasis": h.bracket.cssvar.none.global(s) }), { autocomplete: ["text-emphasis:none", "text-emphasis:[]"] }],
];
