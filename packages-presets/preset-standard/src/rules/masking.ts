import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

/** Standard mask and clipping properties. Generated gradients and edge masks live in gradients.ts. */

export const masking: Rule<Theme>[] = [
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^clip-path:(.+)$/, ([, value]) => ({ "clip-path": h.bracket.cssvar.none.global(value) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  [/^mask-clip:(.+)$/, ([, value]) => ({ "mask-clip": h.bracket.cssvar.global(value) }), { autocomplete: "mask-clip:[]" }],
  [/^mask-origin:(.+)$/, ([, value]) => ({ "mask-origin": h.bracket.cssvar.global(value) }), { autocomplete: "mask-origin:[]" }],
  [/^mask-repeat:(.+)$/, ([, value]) => ({ "mask-repeat": h.bracket.cssvar.global(value) }), { autocomplete: "mask-repeat:[]" }],
  [/^mask-type:(.+)$/, ([, value]) => ({ "mask-type": h.bracket.cssvar.global(value) }), { autocomplete: "mask-type:[]" }],
  [/^mask-mode:(.+)$/, ([, value]) => ({ "mask-mode": h.bracket.cssvar.global(value) }), { autocomplete: "mask-mode:[]" }],
  [/^mask-composite:(.+)$/, ([, value]) => ({ "mask-composite": h.bracket.cssvar.global(value) }), { autocomplete: "mask-composite:[]" }],
  [/^mask-size:(.+)$/, ([, value]) => ({ "mask-size": h.bracket.cssvar.global.rem(value) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, value]) => ({ "mask-position": h.bracket.cssvar.global.rem(value) }), { autocomplete: "mask-position:[]" }],
  [/^mask-image:(.+)$/, ([, value]) => ({ "mask-image": h.bracket.cssvar.global(value) }), { autocomplete: "mask-image:[]" }],
];
