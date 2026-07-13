import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

function globalCssVar(property: string) {
  return ([, value]: RegExpMatchArray) => ({ [property]: h.bracket.cssvar.global(value) });
}

/**
 * Navigation and reading-order utilities: `reading-flow`, `reading-order`,
 * spatial navigation, directional nav targets, and the screen-reader visibility
 * helpers (`sr:only` / `sr:visible`).
 */

export const navigations: Rule<Theme>[] = [
  ...makeStaticRules("reading-flow", constants.readingFlowValues),
  ...makeStaticRules("nav-up", constants.navValues),
  ...makeStaticRules("nav-right", constants.navValues),
  ...makeStaticRules("nav-down", constants.navValues),
  ...makeStaticRules("nav-left", constants.navValues),
  ...makeStaticRules("spatial-nav-contain", constants.spatialNavigationContainValues, { property: "spatial-navigation-contain" }),
  ...makeStaticRules("spatial-nav-action", constants.spatialNavigationActionValues, { property: "spatial-navigation-action" }),
  ...makeStaticRules("spatial-nav-function", constants.spatialNavigationFunctionValues, { property: "spatial-navigation-function" }),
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
  [/^reading-flow:(.+)$/, globalCssVar("reading-flow"), { autocomplete: ["reading-flow:normal", "reading-flow:source-order", "reading-flow:grid-rows"] }],
  [/^reading-order:(.+)$/, ([, v]) => ({ "reading-order": h.bracket.cssvar.global.integer(v) }), { autocomplete: ["reading-order:<integer>"] }],
  [/^nav-(up|right|down|left):(.+)$/, ([, side, v]) => ({ [`nav-${side}`]: h.bracket.cssvar.global(v) }), { autocomplete: "nav-(up|right|down|left):[]" }],
  [/^spatial-nav-contain:(.+)$/, globalCssVar("spatial-navigation-contain"), { autocomplete: ["spatial-nav-contain:auto", "spatial-nav-contain:contain"] }],
  [/^spatial-nav-action:(.+)$/, globalCssVar("spatial-navigation-action"), { autocomplete: ["spatial-nav-action:auto", "spatial-nav-action:focus", "spatial-nav-action:scroll"] }],
  [/^spatial-nav-function:(.+)$/, globalCssVar("spatial-navigation-function"), { autocomplete: ["spatial-nav-function:normal", "spatial-nav-function:grid"] }],
];
