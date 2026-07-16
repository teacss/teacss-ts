import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, makeGlobalValueRule, makeStaticRules } from "../helpers";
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
  makeGlobalValueRule(/^justify-content:(.+)$/, "justify-content", ["justify-content:[]", "justify-content:<cssvar>"]),
  makeGlobalValueRule(/^justify-items:(.+)$/, "justify-items", ["justify-items:[]", "justify-items:<cssvar>"]),
  makeGlobalValueRule(/^justify-self:(.+)$/, "justify-self", ["justify-self:[]", "justify-self:<cssvar>"]),
  makeGlobalValueRule(/^align-content:(.+)$/, "align-content", ["align-content:[]", "align-content:<cssvar>"]),
  makeGlobalValueRule(/^align-items:(.+)$/, "align-items", ["align-items:[]", "align-items:<cssvar>"]),
  makeGlobalValueRule(/^align-self:(.+)$/, "align-self", ["align-self:[]", "align-self:<cssvar>"]),
  makeGlobalValueRule(/^place-content:(.+)$/, "place-content", ["place-content:[]", "place-content:<cssvar>"]),
  makeGlobalValueRule(/^place-items:(.+)$/, "place-items", ["place-items:[]", "place-items:<cssvar>"]),
  makeGlobalValueRule(/^place-self:(.+)$/, "place-self", ["place-self:[]", "place-self:<cssvar>"]),
];
