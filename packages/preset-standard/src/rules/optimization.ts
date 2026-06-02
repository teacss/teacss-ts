import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Optimization utilities (Master CSS "Optimization" group): hints that tune how
 * the engine renders rather than what it renders — `will-change`, `contain`,
 * `text-rendering`, `image-rendering`, `font-smoothing`, `font-synthesis`.
 *
 * `font-smoothing` has no standard property; the two presets each emit the
 * vendor-prefixed pair (`-webkit-font-smoothing` + `-moz-osx-font-smoothing`).
 * The others are plain enums. All carry a dynamic `[…]` / `$x` fallback, with
 * static enums winning first via `rulesStaticMap`.
 */
// font-synthesis keywords (none | weight | style | small-caps | position); combinations via arbitrary `[…]`.
const fontSynthesisKeywordSet = new Set<string>(constants.fontSynthesisValues);

export const optimization: Rule<Theme>[] = [
  ...makeStaticRules("will-change", constants.willChangeValues, { valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules("contain", constants.containValues),
  ...makeStaticRules("text-rendering", constants.textRenderingValues, { valueMap: { speed: "optimizeSpeed", legibility: "optimizeLegibility", precision: "geometricPrecision" } }),
  ...makeStaticRules("image-rendering", constants.imageRenderingValues, { valueMap: { edge: "crisp-edges" } }),
  // font-smoothing: no standard property — emit the vendor-prefixed pair.
  ...makeStaticRules("font-smoothing", constants.fontSmoothingValues, {
    valueMap: {
      antialiased: { "-webkit-font-smoothing": "antialiased", "-moz-osx-font-smoothing": "grayscale" },
      "subpixel-antialiased": { "-webkit-font-smoothing": "auto", "-moz-osx-font-smoothing": "auto" },
    },
  }),

  // Dynamic arbitrary-value / css-var fallbacks (static enums above win first).
  // will-change values are <custom-ident> (property names) — pass bare idents through (e.g. opacity, scroll-position).
  [/^will-change:(.+)$/, ([, v]) => ({ "will-change": h.bracket.cssvar(v) ?? v }), { autocomplete: "will-change:[]" }],
  [/^contain:(.+)$/, ([, v]) => ({ contain: h.bracket.cssvar(v) }), { autocomplete: "contain:[]" }],
  [/^text-rendering:(.+)$/, ([, v]) => ({ "text-rendering": h.bracket.cssvar(v) }), { autocomplete: "text-rendering:[]" }],
  [/^image-rendering:(.+)$/, ([, v]) => ({ "image-rendering": h.bracket.cssvar(v) }), { autocomplete: "image-rendering:[]" }],
  // `font-synthesis:` — keyword (none | weight | style | small-caps | position), combinations via `[weight_style]`.
  [/^font-synthesis:(.+)$/, ([, s]) => ({ "font-synthesis": fontSynthesisKeywordSet.has(s) ? s : h.bracket.cssvar.global(s) }), { autocomplete: ["font-synthesis:(none|weight|style|small-caps|position)"] }],
];
