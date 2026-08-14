import type { Rule } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { placementMap } from "../helpers";
import type { Theme } from "../types";

/** Standard mask and clipping properties. Generated gradients and edge masks live in gradients.ts. */

export const masking: Rule<Theme>[] = [
  ...makeStaticRules("mask-clip", constants.maskClipValues),
  ...makeStaticRules("mask-origin", constants.maskOriginValues),
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues),
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  ...makeStaticRules("mask-mode", constants.maskModeValues),
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  ...makeStaticRules("mask-size", constants.maskSizeValues),
  ...makeGlobalRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^clip-path:(.+)$/, ([, value]) => ({ "clip-path": h.bracket.cssvar.none.global(value) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  makeGlobalValueRule(/^mask-clip:(.+)$/, "mask-clip", "mask-clip:[]"),
  makeGlobalValueRule(/^mask-origin:(.+)$/, "mask-origin", "mask-origin:[]"),
  makeGlobalValueRule(/^mask-repeat:(.+)$/, "mask-repeat", "mask-repeat:[]"),
  makeGlobalValueRule(/^mask-type:(.+)$/, "mask-type", "mask-type:[]"),
  makeGlobalValueRule(/^mask-mode:(.+)$/, "mask-mode", "mask-mode:[]"),
  makeGlobalValueRule(/^mask-composite:(.+)$/, "mask-composite", "mask-composite:[]"),
  [/^mask-size:(.+)$/, ([, value]) => ({ "mask-size": h.bracket.cssvar.global(value) ?? (/rpx$/i.test(value) ? undefined : h.rem(value)) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, value]) => ({ "mask-position": h.bracket.cssvar.global(value) ?? (/rpx$/i.test(value) ? undefined : h.rem(value)) }), { autocomplete: "mask-position:[]" }],
  makeGlobalValueRule(/^mask-image:(.+)$/, "mask-image", "mask-image:[]"),
];
