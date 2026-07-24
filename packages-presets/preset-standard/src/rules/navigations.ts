import type { Rule } from "@teacss/core";
import { h, makeStaticRules } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { makeGlobalStaticRules, withGlobalKeywords } from "../helpers";
import { inferNumericFunction, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import { isCssString, resolveKeyword } from "../helpers/keyword-syntax";
import type { Theme } from "../types";

const readingFlowValues = new Set(withGlobalKeywords(constants.readingFlowValues));
const spatialNavigationContainValues = new Set(withGlobalKeywords(constants.spatialNavigationContainValues));
const spatialNavigationActionValues = new Set(withGlobalKeywords(constants.spatialNavigationActionValues));
const spatialNavigationFunctionValues = new Set(withGlobalKeywords(constants.spatialNavigationFunctionValues));

function keywordRule(property: string, allowed: ReadonlySet<string>) {
  return ([, value]: RegExpMatchArray) => ({ [property]: resolveKeyword(value, allowed) });
}

function resolveReadingOrder(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return h.integer(value);
  if (h.integer(arbitrary) != null) return arbitrary;
  const type = inferNumericFunction(arbitrary, new Set());
  return type === "number" || type === "unknown" ? arbitrary : undefined;
}

function resolveNavigationTarget(value: string): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  if (value === "auto") return value;
  const arbitrary = h.bracket(value);
  if (arbitrary == null) return;
  const components = splitTopLevelWhitespace(arbitrary);
  if (components.length < 1 || components.length > 2 || !/^#(?:-?[_A-Za-z]|--)[-_A-Za-z0-9]*$/.test(components[0])) return;
  const target = components[1];
  return target == null || target === "current" || target === "root" || isCssString(target) ? arbitrary : undefined;
}

/**
 * Navigation and reading-order utilities: `reading-flow`, `reading-order`,
 * spatial navigation, directional nav targets, and the screen-reader visibility
 * helpers (`sr:only` / `sr:visible`).
 */

export const navigations: Rule<Theme>[] = [
  ...makeGlobalStaticRules("reading-flow", constants.readingFlowValues),
  ...makeGlobalStaticRules("nav-up", constants.navValues),
  ...makeGlobalStaticRules("nav-right", constants.navValues),
  ...makeGlobalStaticRules("nav-down", constants.navValues),
  ...makeGlobalStaticRules("nav-left", constants.navValues),
  ...makeGlobalStaticRules("spatial-nav-contain", constants.spatialNavigationContainValues, { property: "spatial-navigation-contain" }),
  ...makeGlobalStaticRules("spatial-nav-action", constants.spatialNavigationActionValues, { property: "spatial-navigation-action" }),
  ...makeGlobalStaticRules("spatial-nav-function", constants.spatialNavigationFunctionValues, { property: "spatial-navigation-function" }),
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
  [/^reading-flow:(.+)$/, keywordRule("reading-flow", readingFlowValues), { autocomplete: ["reading-flow:normal", "reading-flow:source-order", "reading-flow:grid-rows"] }],
  [/^reading-order:(.+)$/, ([, v]) => ({ "reading-order": resolveReadingOrder(v) }), { autocomplete: ["reading-order:<integer>"] }],
  [/^nav-(up|right|down|left):(.+)$/, ([, side, v]) => ({ [`nav-${side}`]: resolveNavigationTarget(v) }), { autocomplete: "nav-(up|right|down|left):[]" }],
  [/^spatial-nav-contain:(.+)$/, keywordRule("spatial-navigation-contain", spatialNavigationContainValues), { autocomplete: ["spatial-nav-contain:auto", "spatial-nav-contain:contain"] }],
  [/^spatial-nav-action:(.+)$/, keywordRule("spatial-navigation-action", spatialNavigationActionValues), { autocomplete: ["spatial-nav-action:auto", "spatial-nav-action:focus", "spatial-nav-action:scroll"] }],
  [/^spatial-nav-function:(.+)$/, keywordRule("spatial-navigation-function", spatialNavigationFunctionValues), { autocomplete: ["spatial-nav-function:normal", "spatial-nav-function:grid"] }],
];
