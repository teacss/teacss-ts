import type { DynamicRule, Rule, RuleMeta } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeShorthandRules, makeStaticRules } from "../helpers";
import { isCssLengthPercentageValue, isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import * as primitives from "../primitives";
import type { Theme } from "../types";

const textColor = colorHandler("color");
const decorationColor = colorHandler("text-decoration-color");
const lineWidthValues = new Set(["thin", "medium", "thick"]);
const decorationThicknessKeywords = new Set(["auto", "from-font"]);
const underlineOffsetKeywords = new Set(["auto"]);

function resolveTextStrokeWidth(value: string): string | number | undefined {
  if (value === "px") return;
  const resolved = h.bracket.cssvar.global.px(value);
  if (resolved == null) return;
  if (typeof resolved === "number" || h.global(resolved) != null) return typeof resolved === "number" && resolved < 0 ? undefined : resolved;
  if (resolved.startsWith("var(") || lineWidthValues.has(resolved)) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthValue(resolved) && !isNegativeNumericLiteral(resolved) ? resolved : undefined;
}

function resolveDecorationLength(value: string, keywords: ReadonlySet<string>, allowLineWidth = false): string | number | undefined {
  if (keywords.has(value)) return value;
  const resolved = h.bracket.cssvar.global.px(value);
  if (resolved == null || typeof resolved === "number") return resolved;
  if (h.global(resolved) != null || resolved.startsWith("var(") || (allowLineWidth && lineWidthValues.has(resolved))) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthPercentageValue(resolved) ? resolved : undefined;
}

function globalValueRule(matcher: RegExp, property: string, autocomplete: NonNullable<RuleMeta["autocomplete"]>): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: h.bracket.cssvar.global(value) }), { autocomplete }];
}

export const decorations: Rule<Theme>[] = [
  ...makeShorthandRules("text-emphasis", primitives.textEmphasisValue),
  ...makeShorthandRules("text-stroke", primitives.textStrokeValue, { property: "-webkit-text-stroke" }),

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
  // `decoration-line:` emits text-decoration-line; `strikeline` maps to the CSS `line-through` value.
  ...makeStaticRules("decoration-line", constants.decorationLineValues, { valueMap: { strikeline: "line-through" }, property: "text-decoration-line" }),
  ...makeStaticRules("decoration-style", constants.decorationStyleValues, { property: "text-decoration-style" }),
  // text-decoration-thickness: `text-decoration-thickness:` (full) + `decoration-thickness:` (abbrev); enum (auto/from-font) + bare→px.
  ...makeStaticRules("decoration-thickness", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  // text-underline-position: `underline-position:`; combinations such as `under left` use `[…]`.
  ...makeStaticRules("underline-position", constants.textUnderlinePositionValues, { property: "text-underline-position" }),
  ...makeStaticRules("decoration-skip-box", constants.textDecorationSkipBoxValues, { property: "text-decoration-skip-box" }),
  ...makeStaticRules("decoration-skip-self", constants.textDecorationSkipSelfValues, { property: "text-decoration-skip-self" }),
  ...makeStaticRules("decoration-skip-spaces", constants.textDecorationSkipSpacesValues, { property: "text-decoration-skip-spaces" }),
  // text-decoration-skip-ink: `decoration-skip-ink:` — `auto | none | all`; `[…]`/`$var`/globals via fallback.
  ...makeStaticRules("decoration-skip-ink", constants.textDecorationSkipInkValues, { property: "text-decoration-skip-ink" }),

  // ── text-emphasis longhands ───────────────────────────────────────────────────
  // The bare `text-emphasis` primitive enables the writing-mode-aware default;
  // focused longhands use their full CSS property names.
  // style keywords static; combos (`filled dot`) / strings via `[…]`. color reuses colorHandler.
  ...makeStaticRules("text-emphasis-style", constants.textEmphasisStyleValues),
  // position: `over | under` (combos like `over right` via `[…]`).
  ...makeStaticRules("text-emphasis-position", constants.textEmphasisPositionValues),
  ...makeStaticRules("text-emphasis-skip", constants.textEmphasisSkipValues),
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
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": resolveDecorationLength(b, decorationThicknessKeywords, true) }), { autocomplete: ["decoration-thickness:<num>", "decoration-thickness:(auto|from-font)"] }],
  // text-underline-offset: `text-underline-offset:` (full) + `underline-offset:` (abbrev); auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": resolveDecorationLength(s, underlineOffsetKeywords) }), { autocomplete: "underline-offset:<num>" }],
  globalValueRule(/^underline-position:(.+)$/, "text-underline-position", ["underline-position:(auto|under|left|right)", "underline-position:[]"]),
  // CSS Text Decoration L4 pending longhands use the shared decoration-* utility family.
  globalValueRule(/^decoration-skip-box:(.+)$/, "text-decoration-skip-box", ["decoration-skip-box:(none|all)"]),
  globalValueRule(/^decoration-skip-self:(.+)$/, "text-decoration-skip-self", ["decoration-skip-self:(auto|skip-all|skip-underline|skip-overline|skip-line-through|no-skip)", "decoration-skip-self:[]"]),
  globalValueRule(/^decoration-skip-spaces:(.+)$/, "text-decoration-skip-spaces", ["decoration-skip-spaces:(none|all|start|end)", "decoration-skip-spaces:[]"]),
  globalValueRule(/^decoration-skip-ink:(.+)$/, "text-decoration-skip-ink", ["decoration-skip-ink:(auto|none|all)"]),

  // ── text-emphasis shorthand and longhands ────────────────────────────────
  // Complete shorthand values use `[…]`/`$var`; focused longhands remain available
  // when one component needs to cascade independently.
  globalValueRule(/^text-emphasis:(.+)$/, "text-emphasis", "text-emphasis:[]"),
  globalValueRule(/^text-emphasis-style:(.+)$/, "text-emphasis-style", "text-emphasis-style:[]"),
  [/^text-emphasis-color:(.+)$/, colorHandler("text-emphasis-color"), { autocomplete: "text-emphasis-color:$colors" }],
  globalValueRule(/^text-emphasis-position:(.+)$/, "text-emphasis-position", "text-emphasis-position:[]"),
  globalValueRule(/^text-emphasis-skip:(.+)$/, "text-emphasis-skip", ["text-emphasis-skip:(spaces|punctuation|symbols|narrow)", "text-emphasis-skip:[]"]),

  // ── text-stroke shorthand and longhands (non-standard `-webkit-*`) ─────────
  // The bare `text-stroke` primitive enables a 1px current-color glyph outline;
  // complete shorthand values use `[…]`/`$var`; focused longhands remain available for width and color overrides.
  globalValueRule(/^text-stroke:(.+)$/, "-webkit-text-stroke", "text-stroke:[]"),
  [/^text-stroke-width:(.+)$/, ([, s]) => ({ "-webkit-text-stroke-width": resolveTextStrokeWidth(s) }), { autocomplete: "text-stroke-width:<num>" }],
  [/^text-stroke-color:(.+)$/, colorHandler("-webkit-text-stroke-color"), { autocomplete: "text-stroke-color:$colors" }],
];
