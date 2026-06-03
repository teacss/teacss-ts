import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Background utilities (teasim/Master CSS "Background" group), non-gradient part.
 * `bg:` is overloaded (like `text:`): the static `bg:` position keywords
 * (`bg:center`, `bg:top-left`, …) win first → background-position; everything
 * else falls through to {@link colorHandler} → background-color. `background-color`
 * also takes the `bg-color:` abbrev and full name.
 *
 * Position globals/lengths/arbitrary use the explicit `bg-position:` prefix, so
 * `bg:inherit` stays background-color. Gradients are a separate follow-up.
 */
export const backgrounds: Rule<Theme>[] = [
  // background-color: `background-color:` (full) + `bg-color:` / `bg:` (abbrevs). Palette / arbitrary / $x / current / /NN opacity / globals.
  // `bg:` is overloaded: the static `bg:` position keywords below win first; color is the dynamic fallback.
  [/^(?:background-color|bg-color|bg):([^-].*)$/, colorHandler("background-color"), { autocomplete: "background-color:$colors" }],
  ...makeStaticRules(["background-position", "bg-position"], constants.backgroundPositionValues, { valueMap: placementMap }),
  // `bg:` position keywords (no globals — `bg:inherit` stays background-color; use `bg-position:` for global/length/arbitrary).
  ...makeStaticRules("bg", constants.placementKeywords, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attach", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-blend", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  // background-position: `background-position:` (full) + `bg-position:` (abbrev). Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^(?:background-position|bg-position):(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "background-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attach:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],
];
