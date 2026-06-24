import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Accessibility utilities: `forced-color-adjust` (forced-colors mode opt-out) and
 * the screen-reader visibility helpers (`sr:only` / `sr:visible`).
 */
export const a11y: Rule<Theme>[] = [
  ...makeStaticRules("forced-color-adjust", constants.forcedColorAdjustValues),
  ...makeStaticRules("sr", constants.screenReadersValues, {
    valueMap: {
      only: {
        position: "absolute",
        width: "1px",
        height: "1px",
        padding: "0",
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        "white-space": "nowrap",
        "border-width": 0,
      },
      visible: {
        position: "static",
        width: "auto",
        height: "auto",
        padding: "0",
        margin: "0",
        overflow: "visible",
        clip: "auto",
        "white-space": "normal",
      },
    },
  }),
];
