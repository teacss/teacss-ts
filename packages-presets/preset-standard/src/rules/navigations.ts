import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

/**
 * Navigation and reading-order utilities: `reading-flow`, `reading-order`,
 * spatial navigation, directional nav targets, and the screen-reader visibility
 * helpers (`sr:only` / `sr:visible`).
 */
function resolveInteger(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global(value);
  if (escaped != null) return escaped;
  if (/^-?\d+$/.test(value)) return Number.parseInt(value, 10);
}

export const navigations: Rule<Theme>[] = [
  ...makeStaticRules("reading-flow", constants.readingFlowValues),
  [/^reading-flow:(.+)$/, ([, v]) => ({ "reading-flow": h.bracket.cssvar.global(v) }), { autocomplete: ["reading-flow:normal", "reading-flow:source-order", "reading-flow:grid-rows"] }],
  [/^reading-order:(.+)$/, ([, v]) => ({ "reading-order": resolveInteger(v) }), { autocomplete: ["reading-order:<integer>"] }],
  ...makeStaticRules("nav-up", constants.navValues),
  ...makeStaticRules("nav-right", constants.navValues),
  ...makeStaticRules("nav-down", constants.navValues),
  ...makeStaticRules("nav-left", constants.navValues),
  [/^nav-(up|right|down|left):(.+)$/, ([, side, v]) => ({ [`nav-${side}`]: h.bracket.cssvar.global(v) }), { autocomplete: "nav-(up|right|down|left):[]" }],
  ...makeStaticRules("spatial-navigation-contain", constants.spatialNavigationContainValues),
  ...makeStaticRules("spatial-navigation-action", constants.spatialNavigationActionValues),
  ...makeStaticRules("spatial-navigation-function", constants.spatialNavigationFunctionValues),
  [/^spatial-navigation-contain:(.+)$/, ([, v]) => ({ "spatial-navigation-contain": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-contain:auto", "spatial-navigation-contain:contain"] }],
  [/^spatial-navigation-action:(.+)$/, ([, v]) => ({ "spatial-navigation-action": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-action:auto", "spatial-navigation-action:focus", "spatial-navigation-action:scroll"] }],
  [/^spatial-navigation-function:(.+)$/, ([, v]) => ({ "spatial-navigation-function": h.bracket.cssvar.global(v) }), { autocomplete: ["spatial-navigation-function:normal", "spatial-navigation-function:grid"] }],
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
