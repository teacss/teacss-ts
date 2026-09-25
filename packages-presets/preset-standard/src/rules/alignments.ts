import type { Rule } from "@teacss/core";
import { makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Box-alignment utilities (CSS Box Alignment module), shared by flex and grid:
 * `justify-content/items/self`, `align-content/items/self`, `place-content/items/self`.
 */
export const alignments: Rule<Theme>[] = [
  ...makeGlobalRules("place-content", constants.placeContentValues, { valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^place-content:(.+)$/, "place-content", ["place-content:[]", "place-content:<cssvar>"]),
  ...makeGlobalRules("justify-content", constants.justifyContentValues, { valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^justify-content:(.+)$/, "justify-content", ["justify-content:[]", "justify-content:<cssvar>"]),
  ...makeGlobalRules("align-content", constants.alignContentValues, { valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^align-content:(.+)$/, "align-content", ["align-content:[]", "align-content:<cssvar>"]),

  ...makeGlobalRules("place-items", constants.placeItemsValues, { valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^place-items:(.+)$/, "place-items", ["place-items:[]", "place-items:<cssvar>"]),
  ...makeGlobalRules("justify-items", constants.justifyItemsValues, { valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^justify-items:(.+)$/, "justify-items", ["justify-items:[]", "justify-items:<cssvar>"]),
  ...makeGlobalRules("align-items", constants.alignItemsValues, { valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^align-items:(.+)$/, "align-items", ["align-items:[]", "align-items:<cssvar>"]),

  ...makeGlobalRules("place-self", constants.placeSelfValues, { valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^place-self:(.+)$/, "place-self", ["place-self:[]", "place-self:<cssvar>"]),
  ...makeGlobalRules("justify-self", constants.justifySelfValues, { valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^justify-self:(.+)$/, "justify-self", ["justify-self:[]", "justify-self:<cssvar>"]),
  ...makeGlobalRules("align-self", constants.alignSelfValues, { valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^align-self:(.+)$/, "align-self", ["align-self:[]", "align-self:<cssvar>"]),
];
