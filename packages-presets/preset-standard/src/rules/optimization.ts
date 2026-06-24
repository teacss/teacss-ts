import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Optimization utilities: hints that tune how
 * the engine renders rather than what it renders — `will-change`, `contain`,
 * `text-rendering`, `image-rendering`. (`font-smoothing` / `font-synthesis` are
 * font-rendering controls and live in `fonts.ts`.)
 *
 * Accessibility utilities (`forced-color-adjust`, `sr`) are merged in here too.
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

  // ── accessibility (merged in from the former accessibility.ts) ───────────────
  ...makeStaticRules("forced-color-adjust", constants.forcedColorAdjustValues),
  ...makeStaticRules("sr", constants.screenReadersValues, {
    valueMap: {
      only: {
        position: "absolute",
        width: "1px",
        height: "1px",
        padding: "0",
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        "white-space": "nowrap",
        "border-width": 0,
      },
      visible: {
        position: "static",
        width: "auto",
        height: "auto",
        padding: "0",
        margin: "0",
        overflow: "visible",
        clip: "auto",
        "white-space": "normal",
      },
    },
  }),
];
