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
  ...makeStaticRules(["bg-position"], { property: "background-position", values: constants.backgroundPositionValues, valueMap: placementMap }),
  ...makeStaticRules(["bg-origin"], { property: "background-origin", values: constants.backgroundOriginValues, valueMap: boxMap }),
  ...makeStaticRules(["bg-repeat"], { property: "background-repeat", values: constants.backgroundRepeatValues, valueMap: repeatMap }),
  ...makeStaticRules(["bg-clip"], { property: "background-clip", values: constants.backgroundClipValues, valueMap: boxMap }),
  ...makeStaticRules(["bg-image"], { property: "background-image", values: constants.backgroundImageValues }),
  ...makeStaticRules(["bg-attach"], { property: "background-attachment", values: constants.backgroundAttachmentValues }),
  ...makeStaticRules(["bg-blend"], { property: "background-blend-mode", values: constants.backgroundBlendModeValues }),
  ...makeStaticRules(["bg-size"], { property: "background-size", values: constants.backgroundSizeValues, valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attach:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],
];
