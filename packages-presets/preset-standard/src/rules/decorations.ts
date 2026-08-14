import type { Rule } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isCssLengthPercentageValue, isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { colorHandler, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

const textColor = colorHandler("color");
const decorationColor = colorHandler("text-decoration-color");
const lineWidthValues: ReadonlySet<string> = new Set(constants.lineWidthKeywords);
const decorationThicknessKeywords = new Set(["auto", "from-font"]);
const underlineOffsetKeywords = new Set(["auto"]);

function resolveTextStrokeWidth(value: string): string | number | undefined {
  if (value === "px") return;
  if (lineWidthValues.has(value)) return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const resolved = h.cssvar.global.px(value);
  if (resolved == null) return;
  if (typeof resolved === "number" || h.global(resolved) != null) return typeof resolved === "number" && resolved < 0 ? undefined : resolved;
  if (resolved.startsWith("var(")) return resolved;
  return isCssLengthValue(resolved) && !isNegativeNumericLiteral(resolved) ? resolved : undefined;
}

function resolveDecorationLength(value: string, keywords: ReadonlySet<string>): string | number | undefined {
  if (keywords.has(value)) return value;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const resolved = h.cssvar.global.px(value);
  if (resolved == null || typeof resolved === "number") return resolved;
  if (h.global(resolved) != null || resolved.startsWith("var(")) return resolved;
  return splitTopLevelWhitespace(resolved).length === 1 && isCssLengthPercentageValue(resolved) ? resolved : undefined;
}

export const decorations: Rule<Theme>[] = [
  // ── text-* longhands — each maps 1:1 to its property; there is no `text:` overload. ──────────────
  // text-align: `text-align:` (the full prefix takes enums + globals/arbitrary).
  ...makeStaticRules("text-align", constants.textAlignValues),
  // text-align-all / text-group-align: CSS Text L4 alignment controls; combinations or strings use `[…]`.
  ...makeGlobalRules("text-align-all", constants.textAlignAllValues),
  ...makeGlobalRules("text-group-align", constants.textGroupAlignValues),
  // text-align-last: W3C `auto | start | end | left | right | center | justify`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("text-align-last", constants.textAlignLastValues),
  // text-justify: `text-justify:` — `auto | none | inter-word | inter-character`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("text-justify", constants.textJustifyValues),
  // text-transform: `text-transform:`.
  ...makeStaticRules("text-transform", constants.textTransformValues),
  // text-wrap: `text-wrap:`.
  ...makeStaticRules("text-wrap", constants.textWrapValues),
  // text-wrap-mode: `text-wrap-mode:` — `wrap | nowrap`; `[…]`/`$var`/globals via fallback. Distinct anchored prefix from `text-wrap:`.
  ...makeGlobalRules("text-wrap-mode", constants.textWrapModeValues),
  // text-wrap-style: `text-wrap-style:` — `auto | balance | stable | pretty`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("text-wrap-style", constants.textWrapStyleValues),
  // text-autospace / text-spacing-trim / text-spacing: CSS Text L4 spacing controls; multi-keyword values use `[…]`.
  ...makeGlobalRules("text-autospace", constants.textAutospaceValues),
  ...makeGlobalRules("text-spacing-trim", constants.textSpacingTrimValues),
  ...makeGlobalRules("text-spacing", constants.textSpacingValues),
  // text-orientation: `text-orientation:`.
  ...makeStaticRules("text-orientation", constants.textOrientationValues),

  // ── Text decoration uses focused `decoration-{line,style,color,thickness}:` prefixes, with no `decoration:` family overload. ──
  // `decoration-line:` emits text-decoration-line using CSS values directly.
  ...makeStaticRules("decoration-line", constants.decorationLineValues, { property: "text-decoration-line" }),
  ...makeStaticRules("decoration-style", constants.decorationStyleValues, { property: "text-decoration-style" }),
  // text-decoration-thickness: `decoration-thickness:`; enum (auto/from-font) + bare→px.
  ...makeStaticRules("decoration-thickness", constants.decorationThicknessValues, { property: "text-decoration-thickness" }),
  // text-underline-position: `underline-position:`; combinations such as `under left` use `[…]`.
  ...makeGlobalRules("underline-position", constants.textUnderlinePositionValues, { property: "text-underline-position" }),
  ...makeGlobalRules("decoration-skip-box", constants.textDecorationSkipBoxValues, { property: "text-decoration-skip-box" }),
  ...makeGlobalRules("decoration-skip-self", constants.textDecorationSkipSelfValues, { property: "text-decoration-skip-self" }),
  ...makeGlobalRules("decoration-skip-spaces", constants.textDecorationSkipSpacesValues, { property: "text-decoration-skip-spaces" }),
  // text-decoration-skip-ink: `decoration-skip-ink:` — `auto | none | all`; `[…]`/`$var`/globals via fallback.
  ...makeGlobalRules("decoration-skip-ink", constants.textDecorationSkipInkValues, { property: "text-decoration-skip-ink" }),

  // ── text-emphasis shorthand values and longhands ───────────────────────────────
  // Direct style values remain native shorthand values. Focused longhands use
  // their full CSS property names, including explicit color selection.
  ...makeGlobalRules("text-emphasis", constants.textEmphasisStyleValues),
  // style keywords static; combos (`filled dot`) / strings via `[…]`. color reuses colorHandler.
  ...makeGlobalRules("text-emphasis-style", constants.textEmphasisStyleValues),
  // position: `over | under` (combos like `over right` via `[…]`).
  ...makeGlobalRules("text-emphasis-position", constants.textEmphasisPositionValues),
  ...makeGlobalRules("text-emphasis-skip", constants.textEmphasisSkipValues),
  makeGlobalValueRule(/^text-align:(.+)$/, "text-align", "text-align:[]"),
  makeGlobalValueRule(/^text-align-all:(.+)$/, "text-align-all", "text-align-all:[]"),
  makeGlobalValueRule(/^text-group-align:(.+)$/, "text-group-align", "text-group-align:[]"),
  makeGlobalValueRule(/^text-align-last:(.+)$/, "text-align-last", "text-align-last:[]"),
  makeGlobalValueRule(/^text-justify:(.+)$/, "text-justify", ["text-justify:(auto|none|inter-word|inter-character)"]),
  makeGlobalValueRule(/^text-transform:(.+)$/, "text-transform", "text-transform:[]"),
  makeGlobalValueRule(/^text-wrap:(.+)$/, "text-wrap", "text-wrap:[]"),
  makeGlobalValueRule(/^text-wrap-mode:(.+)$/, "text-wrap-mode", ["text-wrap-mode:(wrap|nowrap)"]),
  makeGlobalValueRule(/^text-wrap-style:(.+)$/, "text-wrap-style", ["text-wrap-style:(auto|balance|stable|pretty)"]),
  makeGlobalValueRule(/^text-autospace:(.+)$/, "text-autospace", ["text-autospace:(normal|auto|no-autospace|ideograph-alpha|ideograph-numeric|punctuation|insert|replace)", "text-autospace:[]"]),
  makeGlobalValueRule(/^text-spacing-trim:(.+)$/, "text-spacing-trim", ["text-spacing-trim:(space-all|normal|space-first|trim-start|trim-both|trim-all|auto)"]),
  makeGlobalValueRule(/^text-spacing:(.+)$/, "text-spacing", ["text-spacing:(none|auto)", "text-spacing:[]"]),
  makeGlobalValueRule(/^text-orientation:(.+)$/, "text-orientation", "text-orientation:[]"),
  // Color uses `text-color:` only; set alignment via `text-align:`, transform via `text-transform:`, and so on.
  [/^text-color:(.+)$/, textColor, { autocomplete: "text-color:$colors" }],
  // Bare numbers ride the shared --spacing scale with spacing theme keys.
  [/^text-indent:(.+)$/, ([, s], { theme }) => ({ "text-indent": /rpx$/i.test(s) ? undefined : (resolveStandardThemeVariable(theme, "spacing", s) ?? h.bracket.cssvar.global.fraction.spacing.rem(s)) }), { autocomplete: "text-indent:<num>" }],
  makeGlobalValueRule(/^decoration-line:(.+)$/, "text-decoration-line", "decoration-line:[]"),
  makeGlobalValueRule(/^decoration-style:(.+)$/, "text-decoration-style", "decoration-style:[]"),
  [/^decoration-color:(.+)$/, decorationColor, { autocomplete: "decoration-color:$colors" }],
  // text-decoration-thickness accepts `auto | from-font | <length> | <percentage>` only —
  // <line-width> keywords (thin/medium/thick) are not part of its grammar, unlike text-stroke-width.
  [/^decoration-thickness:(.+)$/, ([, b]) => ({ "text-decoration-thickness": resolveDecorationLength(b, decorationThicknessKeywords) }), { autocomplete: ["decoration-thickness:<num>", "decoration-thickness:(auto|from-font)"] }],
  // text-underline-offset: `underline-offset:`; auto | <length>(bare→px) | <percentage> | [...] | $var | globals.
  [/^underline-offset:(.+)$/, ([, s]) => ({ "text-underline-offset": resolveDecorationLength(s, underlineOffsetKeywords) }), { autocomplete: "underline-offset:<num>" }],
  makeGlobalValueRule(/^underline-position:(.+)$/, "text-underline-position", ["underline-position:(auto|under|left|right)", "underline-position:[]"]),
  // CSS Text Decoration L4 pending longhands use the shared decoration-* utility family.
  makeGlobalValueRule(/^decoration-skip-box:(.+)$/, "text-decoration-skip-box", ["decoration-skip-box:(none|all)"]),
  makeGlobalValueRule(/^decoration-skip-self:(.+)$/, "text-decoration-skip-self", ["decoration-skip-self:(auto|skip-all|skip-underline|skip-overline|skip-line-through|no-skip)", "decoration-skip-self:[]"]),
  makeGlobalValueRule(/^decoration-skip-spaces:(.+)$/, "text-decoration-skip-spaces", ["decoration-skip-spaces:(none|all|start|end)", "decoration-skip-spaces:[]"]),
  makeGlobalValueRule(/^decoration-skip-ink:(.+)$/, "text-decoration-skip-ink", ["decoration-skip-ink:(auto|none|all)"]),

  // ── text-emphasis shorthand and longhands ────────────────────────────────
  // Fully explicit shorthand values use `[…]`/`$var`; focused longhands remain
  // available when one component needs to cascade independently.
  makeGlobalValueRule(/^text-emphasis:(.+)$/, "text-emphasis", "text-emphasis:[]"),
  makeGlobalValueRule(/^text-emphasis-style:(.+)$/, "text-emphasis-style", "text-emphasis-style:[]"),
  [/^text-emphasis-color:(.+)$/, colorHandler("text-emphasis-color"), { autocomplete: "text-emphasis-color:$colors" }],
  makeGlobalValueRule(/^text-emphasis-position:(.+)$/, "text-emphasis-position", "text-emphasis-position:[]"),
  makeGlobalValueRule(/^text-emphasis-skip:(.+)$/, "text-emphasis-skip", ["text-emphasis-skip:(spaces|punctuation|symbols|narrow)", "text-emphasis-skip:[]"]),

  // ── text-stroke shorthand and longhands (non-standard `-webkit-*`) ─────────
  // Complete shorthand values use `[…]`/`$var`; focused longhands remain
  // available for width and color overrides.
  makeGlobalValueRule(/^text-stroke:(.+)$/, "-webkit-text-stroke", "text-stroke:[]"),
  [/^text-stroke-width:(.+)$/, ([, s]) => ({ "-webkit-text-stroke-width": resolveTextStrokeWidth(s) }), { autocomplete: "text-stroke-width:<num>" }],
  [/^text-stroke-color:(.+)$/, colorHandler("-webkit-text-stroke-color"), { autocomplete: "text-stroke-color:$colors" }],
];
