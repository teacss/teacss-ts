import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Box-alignment utilities (CSS Box Alignment module), shared by flex and grid:
 * `justify-content/items/self`, `align-content/items/self`, `place-content/items/self`.
 */
export const alignments: Rule<Theme>[] = [
  ...makeStaticRules("justify-content", constants.justifyContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules("justify-items", constants.justifyItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules("justify-self", constants.justifySelfValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules("align-content", constants.alignContentValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules("align-items", constants.alignItemsValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules("align-self", constants.alignSelfValues, { valueMap: flexboxAlignMap }),
  ...makeStaticRules("place-content", constants.placeContentValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules("place-items", constants.placeItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeStaticRules("place-self", constants.placeSelfValues, { valueMap: flexboxPlaceMap }),
  [/^justify-content:(.+)$/, ([, value]) => ({ "justify-content": h.bracket.cssvar.global(value) }), { autocomplete: ["justify-content:[]", "justify-content:<cssvar>"] }],
  [/^justify-items:(.+)$/, ([, value]) => ({ "justify-items": h.bracket.cssvar.global(value) }), { autocomplete: ["justify-items:[]", "justify-items:<cssvar>"] }],
  [/^justify-self:(.+)$/, ([, value]) => ({ "justify-self": h.bracket.cssvar.global(value) }), { autocomplete: ["justify-self:[]", "justify-self:<cssvar>"] }],
  [/^align-content:(.+)$/, ([, value]) => ({ "align-content": h.bracket.cssvar.global(value) }), { autocomplete: ["align-content:[]", "align-content:<cssvar>"] }],
  [/^align-items:(.+)$/, ([, value]) => ({ "align-items": h.bracket.cssvar.global(value) }), { autocomplete: ["align-items:[]", "align-items:<cssvar>"] }],
  [/^align-self:(.+)$/, ([, value]) => ({ "align-self": h.bracket.cssvar.global(value) }), { autocomplete: ["align-self:[]", "align-self:<cssvar>"] }],
  [/^place-content:(.+)$/, ([, value]) => ({ "place-content": h.bracket.cssvar.global(value) }), { autocomplete: ["place-content:[]", "place-content:<cssvar>"] }],
  [/^place-items:(.+)$/, ([, value]) => ({ "place-items": h.bracket.cssvar.global(value) }), { autocomplete: ["place-items:[]", "place-items:<cssvar>"] }],
  [/^place-self:(.+)$/, ([, value]) => ({ "place-self": h.bracket.cssvar.global(value) }), { autocomplete: ["place-self:[]", "place-self:<cssvar>"] }],
];
