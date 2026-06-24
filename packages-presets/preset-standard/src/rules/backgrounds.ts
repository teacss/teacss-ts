import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

const bgColor = colorHandler("background-color");

/**
 * Background utilities, non-gradient part. Each prefix maps 1:1 to its property
 * (no `bg:` overload, no `background` shorthand — v00.01): `bg-color:` →
 * background-color, `bg-position:` → background-position, plus `bg-origin:` /
 * `bg-repeat:` / `bg-clip:` / `bg-image:` / `bg-attachment:` / `bg-blend:` / `bg-size:`.
 * Gradients live in background-gradients.
 */
export const backgrounds: Rule<Theme>[] = [
  // background-color — `bg-color:` only (no bare `bg:` / `background:` shorthand).
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$colors" }],
  ...makeStaticRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attachment", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-blend", constants.backgroundBlendModeValues, { property: "background-blend-mode" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:` (full) + `bg:` (keyword overload). Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attachment:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
  [/^bg-blend:(.+)$/, ([, s]) => ({ "background-blend-mode": h.bracket.cssvar.global(s) })],
];
