import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap, makeStaticRules } from "../helpers";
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
];
