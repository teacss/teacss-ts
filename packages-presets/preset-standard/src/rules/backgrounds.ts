import type { Rule } from "@teacss/core";
import { h, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isNegativeNumericLiteral } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { colorHandler, placementMap, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

const bgColor = colorHandler("background-color");

/**
 * Background utilities map each prefix 1:1 to its property (no `bg:` overload,
 * no `background` shorthand). Gradients live in gradients.ts.
 */

export const backgrounds: Rule<Theme>[] = [
  ...makeGlobalRules("bg-position", constants.backgroundPositionValues, { property: "background-position", valueMap: placementMap }),
  ...makeStaticRules("bg-origin", constants.backgroundOriginValues, { property: "background-origin" }),
  ...makeStaticRules("bg-repeat", constants.backgroundRepeatValues, { property: "background-repeat" }),
  ...makeStaticRules("bg-clip", constants.backgroundClipValues, { property: "background-clip" }),
  ...makeStaticRules("bg-image", constants.backgroundImageValues, { property: "background-image" }),
  ...makeStaticRules("bg-attachment", constants.backgroundAttachmentValues, { property: "background-attachment" }),
  ...makeStaticRules("bg-size", constants.backgroundSizeValues, { property: "background-size" }),
  // background-color — `bg-color:` only (no bare `bg:` / `background:` shorthand).
  [/^bg-color:([^-].*)$/, bgColor, { autocomplete: "bg-color:$colors" }],

  // Arbitrary-value / css-var fallbacks.
  // background-position: `bg-position:`. Keywords/combos static; <length-percentage> (`rem`)/`[…]`/`$var`/global via fallback.
  // Bare numbers ride the shared --spacing scale with spacing theme keys.
  [/^bg-position:(.+)$/, ([, s], { theme }) => ({ "background-position": h.bracket.cssvar.global(s) ?? (/rpx$/i.test(s) ? undefined : (resolveStandardThemeVariable(theme, "spacing", s) ?? h.spacing.rem(s))) }), { autocomplete: "bg-position:[]" }],
  makeGlobalValueRule(/^bg-image:(.+)$/, "background-image", "bg-image:[]"),
  [/^bg-size:(.+)$/, ([, s], { theme }) => ({ "background-size": h.bracket.cssvar.global(s) ?? (isNegativeNumericLiteral(s) || /rpx$/i.test(s) ? undefined : (resolveStandardThemeVariable(theme, "spacing", s) ?? h.spacing.rem(s))) }), { autocomplete: "bg-size:[]" }],
  [/^bg-repeat:(.+)$/, ([, s]) => ({ "background-repeat": h.bracket.cssvar.global(s) })],
  [/^bg-clip:(.+)$/, ([, s]) => ({ "background-clip": h.bracket.cssvar.global(s) })],
  [/^bg-origin:(.+)$/, ([, s]) => ({ "background-origin": h.bracket.cssvar.global(s) })],
  [/^bg-attachment:(.+)$/, ([, s]) => ({ "background-attachment": h.bracket.cssvar.global(s) })],
];
