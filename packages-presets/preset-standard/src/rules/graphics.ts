import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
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
const resolutionRe = /^(?:\d+(?:\.\d+)?|\.\d+)(?:dpi|dpcm|dppx|x)$/i;

function imageResolutionValue(value: string) {
  return h.bracket.cssvar.global(value) ?? (resolutionRe.test(value) ? value : undefined);
}

export const graphics: Rule<Theme>[] = [
  ...makeStaticRules("object-fit", constants.objectFitValues),
  ...makeStaticRules("object-position", constants.objectPositionValues, { valueMap: { "top-left": "top left", "top-right": "top right", "bottom-left": "bottom left", "bottom-right": "bottom right" } }),
  ...makeStaticRules("will-change", constants.willChangeValues, { valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules("text-rendering", constants.textRenderingValues, { valueMap: { speed: "optimizeSpeed", legibility: "optimizeLegibility", precision: "geometricPrecision" } }),
  ...makeStaticRules("image-rendering", constants.imageRenderingValues, { valueMap: { edge: "crisp-edges" } }),
  // image-orientation: `from-image | none | [<angle>? flip?]`. Enums direct; `[90deg]` / `[flip]` / combos via `[…]`; `$var`/globals.
  ...makeStaticRules("image-orientation", constants.imageOrientationValues),
  // image-resolution: single keywords/resolutions direct; combinations like `from-image 300dpi` use arbitrary brackets.
  ...makeStaticRules("image-resolution", constants.imageResolutionValues),
  ...makeStaticRules("dynamic-range-limit", constants.dynamicRangeLimitValues),
  [/^aspect-ratio:(.+)$/, ([, v]) => ({ "aspect-ratio": h.square.video.cssvar.bracket(v) ?? v }), { autocomplete: ["aspect-ratio:square", "aspect-ratio:video", "aspect-ratio:<num>/<num>"] }],

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": h.bracket.cssvar(v) ?? v }), { autocomplete: "will-change:[]" }],
  [/^object-fit:(.+)$/, ([, v]) => ({ "object-fit": h.bracket.cssvar.global(v) }), { autocomplete: "object-fit:[]" }],
  [/^object-position:(.+)$/, ([, v]) => ({ "object-position": h.bracket.cssvar.global(v) }), { autocomplete: "object-position:[]" }],
  [/^text-rendering:(.+)$/, ([, v]) => ({ "text-rendering": h.bracket.cssvar(v) }), { autocomplete: "text-rendering:[]" }],
  [/^image-rendering:(.+)$/, ([, v]) => ({ "image-rendering": h.bracket.cssvar(v) }), { autocomplete: "image-rendering:[]" }],
  [/^image-orientation:(.+)$/, ([, v]) => ({ "image-orientation": h.bracket.cssvar.global(v) }), { autocomplete: ["image-orientation:from-image", "image-orientation:none", "image-orientation:[flip]"] }],
  [/^image-resolution:(.+)$/, ([, v]) => ({ "image-resolution": imageResolutionValue(v) }), { autocomplete: ["image-resolution:from-image", "image-resolution:300dpi", "image-resolution:[from-image_300dpi]"] }],
  [/^dynamic-range-limit:(.+)$/, ([, v]) => ({ "dynamic-range-limit": h.bracket.cssvar.global(v) }), { autocomplete: ["dynamic-range-limit:standard", "dynamic-range-limit:no-limit", "dynamic-range-limit:constrained", "dynamic-range-limit:[]"] }],
];
