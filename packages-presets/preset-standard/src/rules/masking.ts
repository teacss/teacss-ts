import type { Rule } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isNegativeNumericLiteral } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { placementMap, resolveStandardThemeVariable } from "../helpers";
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
  // Bare numbers ride the shared --spacing scale with spacing theme keys.
  [/^mask-size:(.+)$/, ([, value], { theme }) => ({ "mask-size": h.bracket.cssvar.global(value) ?? (isNegativeNumericLiteral(value) || /rpx$/i.test(value) ? undefined : (resolveStandardThemeVariable(theme, "spacing", value) ?? h.spacing.rem(value))) }), { autocomplete: "mask-size:[]" }],
  [/^mask-position:(.+)$/, ([, value], { theme }) => ({ "mask-position": h.bracket.cssvar.global(value) ?? (/rpx$/i.test(value) ? undefined : (resolveStandardThemeVariable(theme, "spacing", value) ?? h.spacing.rem(value))) }), { autocomplete: "mask-position:[]" }],
  makeGlobalValueRule(/^mask-image:(.+)$/, "mask-image", "mask-image:[]"),
];
