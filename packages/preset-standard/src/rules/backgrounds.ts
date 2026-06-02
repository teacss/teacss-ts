import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Background utilities (teasim/Master CSS "Background" group), non-gradient part.
 * `bg:` color lives in colors.ts; gradients (from/via/to, linear/radial/conic)
 * are a separate follow-up.
 *
 * Background-position uses the explicit `bg-position:` prefix (not bare `bg:`) to
 * avoid clashing with `bg:<color>` — `bg:center` would otherwise be parsed as a
 * color.
 */
export const backgrounds: Rule<Theme>[] = [
  ...makeStaticRules(false, "bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules(false, "bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules(false, "bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules(false, "bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules(false, "bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules(false, "bg-attach", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules(false, "bg-blend", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  ...makeStaticRules(false, "bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attach:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],
];
