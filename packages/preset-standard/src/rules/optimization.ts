import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Optimization utilities (Master CSS "Optimization" group): hints that tune how
 * the engine renders rather than what it renders — `will-change`, `contain`,
 * `text-rendering`, `image-rendering`. (`font-smoothing` / `font-synthesis` are
 * font-rendering controls and live in `fonts.ts`.)
 *
 * The enums carry a dynamic `[…]` / `$x` fallback, with static enums winning
 * first via `rulesStaticMap`.
 */
export const optimization: Rule<Theme>[] = [
  ...makeStaticRules("will-change", constants.willChangeValues, { valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules("contain", constants.containValues),
  ...makeStaticRules("text-rendering", constants.textRenderingValues, { valueMap: { speed: "optimizeSpeed", legibility: "optimizeLegibility", precision: "geometricPrecision" } }),
  ...makeStaticRules("image-rendering", constants.imageRenderingValues, { valueMap: { edge: "crisp-edges" } }),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": h.bracket.cssvar(v) ?? v }), { autocomplete: "will-change:[]" }],
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  [/^text-rendering:(.+)$/, ([, v]) => ({ "text-rendering": h.bracket.cssvar(v) }), { autocomplete: "text-rendering:[]" }],
  [/^image-rendering:(.+)$/, ([, v]) => ({ "image-rendering": h.bracket.cssvar(v) }), { autocomplete: "image-rendering:[]" }],
];
