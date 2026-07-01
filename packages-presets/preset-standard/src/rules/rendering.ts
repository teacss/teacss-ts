import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Rendering utilities: hints that tune how the engine renders rather than what it
 * renders — `will-change`, `text-rendering`, `image-rendering`. (`font-smoothing` /
 * `font-synthesis` are font-rendering controls and live in `fonts.ts`; `contain` /
 * `content-visibility` live in `containment.ts`.)
 *
 * The enums carry a dynamic `[…]` / `$x` fallback, with static enums winning
 * first via `rulesStaticMap`.
 */
const resolutionRe = /^(?:\d+(?:\.\d+)?|\.\d+)(?:dpi|dpcm|dppx|x)$/i;

function imageResolutionValue(value: string) {
  return h.bracket.cssvar.global(value) ?? (resolutionRe.test(value) ? value : undefined);
}

export const rendering: Rule<Theme>[] = [
  ...makeStaticRules("will-change", constants.willChangeValues, { valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules("text-rendering", constants.textRenderingValues, { valueMap: { speed: "optimizeSpeed", legibility: "optimizeLegibility", precision: "geometricPrecision" } }),
  ...makeStaticRules("image-rendering", constants.imageRenderingValues, { valueMap: { edge: "crisp-edges" } }),
  // image-orientation: `from-image | none | [<angle>? flip?]`. Enums direct; `[90deg]` / `[flip]` / combos via `[…]`; `$var`/globals.
  ...makeStaticRules("image-orientation", constants.imageOrientationValues),
  // image-resolution: single keywords/resolutions direct; combinations like `from-image 300dpi` use arbitrary brackets.
  ...makeStaticRules("image-resolution", constants.imageResolutionValues),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": h.bracket.cssvar(v) ?? v }), { autocomplete: "will-change:[]" }],
  [/^text-rendering:(.+)$/, ([, v]) => ({ "text-rendering": h.bracket.cssvar(v) }), { autocomplete: "text-rendering:[]" }],
  [/^image-rendering:(.+)$/, ([, v]) => ({ "image-rendering": h.bracket.cssvar(v) }), { autocomplete: "image-rendering:[]" }],
  [/^image-orientation:(.+)$/, ([, v]) => ({ "image-orientation": h.bracket.cssvar.global(v) }), { autocomplete: ["image-orientation:from-image", "image-orientation:none", "image-orientation:[flip]"] }],
  [/^image-resolution:(.+)$/, ([, v]) => ({ "image-resolution": imageResolutionValue(v) }), { autocomplete: ["image-resolution:from-image", "image-resolution:300dpi", "image-resolution:[from-image_300dpi]"] }],
  // view-transition-name: `none | <custom-ident>`. `none`/`$var`/globals direct; custom idents (e.g. `header`) pass through via `?? v`.
  [/^view-transition-name:(.+)$/, ([, v]) => ({ "view-transition-name": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["view-transition-name:none", "view-transition-name:[]"] }],
  [/^view-transition-class:(.+)$/, ([, v]) => ({ "view-transition-class": h.bracket.cssvar.none.global(v) ?? v }), { autocomplete: ["view-transition-class:none", "view-transition-class:[]"] }],
  ...makeStaticRules("view-transition-group", constants.viewTransitionGroupValues),
  [/^view-transition-group:(.+)$/, ([, v]) => ({ "view-transition-group": h.bracket.cssvar.global(v) ?? v }), { autocomplete: ["view-transition-group:normal", "view-transition-group:contain", "view-transition-group:[]"] }],
  ...makeStaticRules("view-transition-scope", constants.viewTransitionScopeValues),
  [/^view-transition-scope:(.+)$/, ([, v]) => ({ "view-transition-scope": h.bracket.cssvar.global(v) }), { autocomplete: ["view-transition-scope:none", "view-transition-scope:all"] }],
];
