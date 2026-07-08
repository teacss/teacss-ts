import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, colorHandler, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

const bgColor = colorHandler("background-color");

/**
 * Background utilities map each prefix 1:1 to its property (no `bg:` overload,
 * no `background` shorthand). Gradients live in gradients.ts.
 */

export const backgrounds: Rule<Theme>[] = [
  ...makeStaticRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-position-x", constants.backgroundPositionXValues, { property: "background-position-x" }),
  ...makeStaticRules("bg-position-y", constants.backgroundPositionYValues, { property: "background-position-y" }),
  ...makeStaticRules("bg-position-a", constants.backgroundPositionLogicalValues, { property: "background-position-inline" }),
  ...makeStaticRules("bg-position-c", constants.backgroundPositionLogicalValues, { property: "background-position-block" }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin", valueMap: boxMap }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat", valueMap: repeatMap }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip", valueMap: boxMap }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attachment", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size", valueMap: { full: "100%" } }),
  // background-color — `bg-color:` only (no bare `bg:` / `background:` shorthand).
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$colors" }],

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:`. Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  [/^bg-position:(.+)$/, ([, s]) => ({ "background-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position:[]" }],
  [/^bg-position-x:(.+)$/, ([, s]) => ({ "background-position-x": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-x:[]" }],
  [/^bg-position-y:(.+)$/, ([, s]) => ({ "background-position-y": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-y:[]" }],
  [/^bg-position-a:(.+)$/, ([, s]) => ({ "background-position-inline": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-a:[]" }],
  [/^bg-position-c:(.+)$/, ([, s]) => ({ "background-position-block": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-position-c:[]" }],
  [/^bg-image:(.+)$/, ([, s]) => ({ "background-image": h.bracket.cssvar.global(s) }), { autocomplete: "bg-image:[]" }],
  [/^bg-size:(.+)$/, ([, s]) => ({ "background-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attachment:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
];
