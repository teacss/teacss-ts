import type { Rule } from "@teacss/core";
import { h, makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { makeGlobalStaticRules } from "../helpers";
import { isCssLengthPercentageValue, isCssNumberOrPercentageValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

export const wrapping: Rule<Theme>[] = [
  ...makeGlobalStaticRules("shape-outside", constants.shapeOutsideValues),
  ...makeGlobalStaticRules("shape-inside", constants.shapeInsideValues),
  ...makeGlobalStaticRules("border-boundary", constants.borderBoundaryValues),
  ...makeGlobalStaticRules("wrap-flow", constants.wrapFlowValues),
  ...makeGlobalStaticRules("wrap-through", constants.wrapThroughValues),
  [/^shape-outside:(.+)$/, ([, v]) => ({ "shape-outside": h.bracket.cssvar.none.global(v) }), { autocomplete: ["shape-outside:(none|margin-box|border-box|padding-box|content-box)", "shape-outside:[circle(50%)]"] }],
  makeGlobalValueRule(/^shape-inside:(.+)$/, "shape-inside", ["shape-inside:(auto|outside-shape|display)", "shape-inside:[circle(50%)]"]),
  [
    /^shape-margin:(.+)$/,
    ([, v]) => {
      const value = h.bracket.cssvar.global.rem(v);
      if (value == null || typeof value === "number") return value == null || value < 0 ? undefined : { "shape-margin": value };
      if (h.global(value) != null) return { "shape-margin": value };
      return splitTopLevelWhitespace(value).length === 1 && isCssLengthPercentageValue(value) && !isNegativeNumericLiteral(value) ? { "shape-margin": value } : undefined;
    },
    { autocomplete: "shape-margin:<num>" },
  ],
  [
    /^shape-image-threshold:(.+)$/,
    ([, v]) => {
      const value = h.bracket.cssvar.global(v) ?? (isCssNumberOrPercentageValue(v) ? v : undefined);
      if (value == null || (h.global(value) == null && (splitTopLevelWhitespace(value).length !== 1 || !isCssNumberOrPercentageValue(value)))) return;
      return { "shape-image-threshold": value };
    },
    { autocomplete: "shape-image-threshold:<num>" },
  ],
  makeGlobalValueRule(/^border-boundary:(.+)$/, "border-boundary", ["border-boundary:none", "border-boundary:parent", "border-boundary:display"]),
  makeGlobalValueRule(/^wrap-flow:(.+)$/, "wrap-flow", ["wrap-flow:(auto|both|start|end|minimum|maximum|clear)", "wrap-flow:[]"]),
  makeGlobalValueRule(/^wrap-through:(.+)$/, "wrap-through", ["wrap-through:(wrap|none)", "wrap-through:[]"]),
];
