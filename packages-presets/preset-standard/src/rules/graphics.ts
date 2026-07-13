import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import { isCssAngleValue, isCssWholeValueFunction } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

/**
 * Rendering utilities: hints that tune how the engine renders rather than what it
 * renders — `will-change`, `text-rendering`, `image-rendering`. (`font-smoothing` /
 * `font-synthesis-*` are font-rendering controls and live in `fonts.ts`; `contain` /
 * `content-visibility` live in `containment.ts`.)
 *
 * The enums carry a dynamic `[…]` / `$x` fallback, with static enums winning
 * first via `rulesStaticMap`.
 */
const resolutionRe = /^(?:\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?:dpi|dpcm|dppx|x)$/i;
function imageResolutionValue(value: string) {
  return h.bracket.cssvar.global(value) ?? (resolutionRe.test(value) ? value : undefined);
}

function isImageOrientationSyntax(normalized: string): boolean {
  if (normalized === "flip" || isCssAngleValue(normalized)) return true;
  const angle = normalized.startsWith("flip ") ? normalized.slice(5).trim() : normalized.endsWith(" flip") ? normalized.slice(0, -5).trim() : "";
  return isCssAngleValue(angle);
}

function imageOrientationValue(value: string) {
  const variable = h.cssvar(value);
  if (variable != null) return variable;

  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const normalized = arbitrary.trim();
  if (isImageOrientationSyntax(normalized) || isCssWholeValueFunction(normalized, isImageOrientationSyntax)) return arbitrary;
}

const nonnegativeNumberRe = /^(?:\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)$/i;
const invalidWillChangeIdents = new Set(["all", "default", "none", "will-change"]);

function aspectRatioValue(value: string) {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (value === "auto") return value;
  if (value === "square") return "1/1";
  if (value === "video") return "16/9";
  const parts = value.split("/");
  if ((parts.length === 1 || parts.length === 2) && parts.every((part) => nonnegativeNumberRe.test(part))) return value;
}

function willChangeValue(value: string) {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (invalidWillChangeIdents.has(value.toLowerCase())) return;
  return h.customIdent(value);
}

export const graphics: Rule<Theme>[] = [
  ...makeStaticRules("object-fit", constants.objectFitValues),
  ...makeStaticRules("object-position", constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeStaticRules("will-change", constants.willChangeValues),
  ...makeStaticRules("text-rendering", constants.textRenderingValues),
  ...makeStaticRules("image-rendering", constants.imageRenderingValues),
  // Angle/flip values remain in CSS Images 3 but are deprecated and optional for implementations.
  ...makeStaticRules("image-orientation", constants.imageOrientationValues),
  // image-resolution: single keywords/resolutions direct; combinations like `from-image 300dpi` use arbitrary brackets.
  ...makeStaticRules("image-resolution", constants.imageResolutionValues),
  ...makeStaticRules("dynamic-range-limit", constants.dynamicRangeLimitValues),
  [/^aspect-ratio:(.+)$/, ([, v]) => ({ "aspect-ratio": aspectRatioValue(v) }), { autocomplete: ["aspect-ratio:square", "aspect-ratio:video", "aspect-ratio:<num>/<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": willChangeValue(v) }), { autocomplete: "will-change:[]" }],
  [/^object-fit:(.+)$/, ([, v]) => ({ "object-fit": h.bracket.cssvar.global(v) }), { autocomplete: "object-fit:[]" }],
  [/^object-position:(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: "object-position:[]" }],
  [/^text-rendering:(.+)$/, ([, v]) => ({ "text-rendering": h.bracket.cssvar(v) }), { autocomplete: "text-rendering:[]" }],
  [/^image-rendering:(.+)$/, ([, v]) => ({ "image-rendering": h.bracket.cssvar(v) }), { autocomplete: "image-rendering:[]" }],
  [/^image-orientation:(.+)$/, ([, v]) => ({ "image-orientation": imageOrientationValue(v) }), { autocomplete: ["image-orientation:from-image", "image-orientation:none", "image-orientation:flip", "image-orientation:[90deg]", "image-orientation:[90deg_flip]"] }],
  [/^image-resolution:(.+)$/, ([, v]) => ({ "image-resolution": imageResolutionValue(v) }), { autocomplete: ["image-resolution:from-image", "image-resolution:300dpi", "image-resolution:[from-image_300dpi]"] }],
  [/^dynamic-range-limit:(.+)$/, ([, v]) => ({ "dynamic-range-limit": h.bracket.cssvar.global(v) }), { autocomplete: ["dynamic-range-limit:standard", "dynamic-range-limit:no-limit", "dynamic-range-limit:constrained", "dynamic-range-limit:[]"] }],
];
