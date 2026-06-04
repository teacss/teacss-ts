import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { boxMap, h, makeStaticRules, placementMap, repeatMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Mask static (non-gradient) properties: clip / origin / repeat / type / mode /
 * composite / size / position / image, plus `clip-path`. Keywords & abbrevs are static
 * rules; `[…]` / `$var` / globals (and lengths where valid) go through the dynamic
 * fallbacks. The mask gradient image engine lives in mask-gradients.ts.
 */
export const masks: Rule<Theme>[] = [
  // clip-path: `none | <basic-shape> | <geometry-box> | url(…)`. `none`/`$var`/globals direct; shapes via `[…]`.
  [/^clip-path:(.+)$/, ([, s]) => ({ "clip-path": h.bracket.cssvar.none.global(s) }), { autocomplete: ["clip-path:none", "clip-path:[]"] }],
  ...makeStaticRules("mask-clip", constants.maskClipValues, { valueMap: { ...boxMap, none: "no-clip" } }),
  [/^mask-clip:(.+)$/, ([, s]) => ({ "mask-clip": h.bracket.cssvar.global(s) }), { autocomplete: "mask-clip:[]" }],
  ...makeStaticRules("mask-origin", constants.maskOriginValues, { valueMap: boxMap }),
  [/^mask-origin:(.+)$/, ([, s]) => ({ "mask-origin": h.bracket.cssvar.global(s) }), { autocomplete: "mask-origin:[]" }],
  ...makeStaticRules("mask-repeat", constants.maskRepeatValues, { valueMap: repeatMap }),
  [/^mask-repeat:(.+)$/, ([, s]) => ({ "mask-repeat": h.bracket.cssvar.global(s) }), { autocomplete: "mask-repeat:[]" }],
  ...makeStaticRules("mask-type", constants.maskTypeValues),
  [/^mask-type:(.+)$/, ([, s]) => ({ "mask-type": h.bracket.cssvar.global(s) }), { autocomplete: "mask-type:[]" }],
  ...makeStaticRules("mask-mode", constants.maskModeValues, { valueMap: { match: "match-source" } }),
  [/^mask-mode:(.+)$/, ([, s]) => ({ "mask-mode": h.bracket.cssvar.global(s) }), { autocomplete: "mask-mode:[]" }],
  ...makeStaticRules("mask-composite", constants.maskCompositeValues),
  [/^mask-composite:(.+)$/, ([, s]) => ({ "mask-composite": h.bracket.cssvar.global(s) }), { autocomplete: "mask-composite:[]" }],
  ...makeStaticRules("mask-size", constants.maskSizeValues, { valueMap: { full: "100%" } }),
  [/^mask-size:(.+)$/, ([, s]) => ({ "mask-size": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-size:[]" }],
  ...makeStaticRules("mask-position", constants.backgroundPositionValues, { valueMap: placementMap }),
  [/^mask-position:(.+)$/, ([, s]) => ({ "mask-position": h.bracket.cssvar.global.rem(s) }), { autocomplete: "mask-position:[]" }],
  // mask-image: `none | <image>`; image via `[…]`, `$var`, globals.
  ...makeStaticRules("mask-image", constants.maskImageValues),
  [/^mask-image:(.+)$/, ([, v]) => ({ "mask-image": h.bracket.cssvar.global(v) }), { autocomplete: "mask-image:[]" }],
];
