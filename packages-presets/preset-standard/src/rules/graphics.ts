import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule, makeStaticRules, toAsciiLowerCase } from "@teacss/rule-helpers";
import * as constants from "../constants";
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
  if (invalidWillChangeIdents.has(toAsciiLowerCase(value))) return;
  return h.customIdent(value);
}

export const graphics: Rule<Theme>[] = [
  ...makeStaticRules("object-fit", constants.objectFitValues),
  ...makeStaticRules("object-position", constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeGlobalRules("will-change", constants.willChangeValues),
  ...makeGlobalRules("text-rendering", constants.textRenderingValues),
  ...makeGlobalRules("image-rendering", constants.imageRenderingValues),
  // image-resolution: single keywords/resolutions direct; combinations like `from-image 300dpi` use arbitrary brackets.
  ...makeGlobalRules("image-resolution", constants.imageResolutionValues),
  ...makeGlobalRules("dynamic-range-limit", constants.dynamicRangeLimitValues),
  [/^aspect-ratio:(.+)$/, ([, v]) => ({ "aspect-ratio": aspectRatioValue(v) }), { autocomplete: ["aspect-ratio:square", "aspect-ratio:video", "aspect-ratio:<num>/<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": willChangeValue(v) }), { autocomplete: "will-change:[]" }],
  makeGlobalValueRule(/^object-fit:(.+)$/, "object-fit", "object-fit:[]"),
  // The same bare <length-percentage> fallback as bg-position/mask-position.
  [/^object-position:(.+)$/, ([, s]) => ({ "object-position": h.bracket.cssvar.global(s) ?? (/rpx$/i.test(s) ? undefined : h.rem(s)) }), { autocomplete: "object-position:[]" }],
  makeArbitraryValueRule(/^text-rendering:(.+)$/, "text-rendering", "text-rendering:[]"),
  makeArbitraryValueRule(/^image-rendering:(.+)$/, "image-rendering", "image-rendering:[]"),
  [/^image-resolution:(.+)$/, ([, v]) => ({ "image-resolution": imageResolutionValue(v) }), { autocomplete: ["image-resolution:from-image", "image-resolution:300dpi", "image-resolution:[from-image_300dpi]"] }],
  makeGlobalValueRule(/^dynamic-range-limit:(.+)$/, "dynamic-range-limit", ["dynamic-range-limit:standard", "dynamic-range-limit:no-limit", "dynamic-range-limit:constrained", "dynamic-range-limit:[]"]),
];
