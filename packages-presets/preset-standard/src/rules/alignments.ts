import type { Rule } from "@teacss/core";
import { makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { flexboxAlignMap, flexboxPlaceMap } from "../helpers";
import type { Theme } from "../types";

/**
 * Box-alignment utilities (CSS Box Alignment module), shared by flex and grid:
 * `juc/jui/jus` (justify-*), `alc/ali/als` (align-*) and `plc/pli/pls` (place-*), each
 * generating the full CSS property for content / items / self.
 */
export const alignments: Rule<Theme>[] = [
  ...makeGlobalRules("plc", constants.placeContentValues, { property: "place-content", valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^plc:(.+)$/, "place-content", ["plc:[]", "plc:<cssvar>"]),
  ...makeGlobalRules("juc", constants.justifyContentValues, { property: "justify-content", valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^juc:(.+)$/, "justify-content", ["juc:[]", "juc:<cssvar>"]),
  ...makeGlobalRules("alc", constants.alignContentValues, { property: "align-content", valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^alc:(.+)$/, "align-content", ["alc:[]", "alc:<cssvar>"]),

  ...makeGlobalRules("pli", constants.placeItemsValues, { property: "place-items", valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^pli:(.+)$/, "place-items", ["pli:[]", "pli:<cssvar>"]),
  ...makeGlobalRules("jui", constants.justifyItemsValues, { property: "justify-items", valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^jui:(.+)$/, "justify-items", ["jui:[]", "jui:<cssvar>"]),
  ...makeGlobalRules("ali", constants.alignItemsValues, { property: "align-items", valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^ali:(.+)$/, "align-items", ["ali:[]", "ali:<cssvar>"]),

  ...makeGlobalRules("pls", constants.placeSelfValues, { property: "place-self", valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^pls:(.+)$/, "place-self", ["pls:[]", "pls:<cssvar>"]),
  ...makeGlobalRules("jus", constants.justifySelfValues, { property: "justify-self", valueMap: flexboxPlaceMap }),
  makeGlobalValueRule(/^jus:(.+)$/, "justify-self", ["jus:[]", "jus:<cssvar>"]),
  ...makeGlobalRules("als", constants.alignSelfValues, { property: "align-self", valueMap: flexboxAlignMap }),
  makeGlobalValueRule(/^als:(.+)$/, "align-self", ["als:[]", "als:<cssvar>"]),
];
