import type { Rule } from "@teacss/core";
import { makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, makeGlobalStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Box-alignment utilities (CSS Box Alignment module), shared by flex and grid:
 * `justify-content/items/self`, `align-content/items/self`, `place-content/items/self`.
 */
export const alignments: Rule<Theme>[] = [
  ...makeGlobalStaticRules("justify-content", constants.justifyContentValues, { valueMap: flexboxAlignMap }),
  ...makeGlobalStaticRules("justify-items", constants.justifyItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeGlobalStaticRules("justify-self", constants.justifySelfValues, { valueMap: flexboxPlaceMap }),
  ...makeGlobalStaticRules("align-content", constants.alignContentValues, { valueMap: flexboxAlignMap }),
  ...makeGlobalStaticRules("align-items", constants.alignItemsValues, { valueMap: flexboxAlignMap }),
  ...makeGlobalStaticRules("align-self", constants.alignSelfValues, { valueMap: flexboxAlignMap }),
  ...makeGlobalStaticRules("place-content", constants.placeContentValues, { valueMap: flexboxPlaceMap }),
  ...makeGlobalStaticRules("place-items", constants.placeItemsValues, { valueMap: flexboxPlaceMap }),
  ...makeGlobalStaticRules("place-self", constants.placeSelfValues, { valueMap: flexboxPlaceMap }),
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
