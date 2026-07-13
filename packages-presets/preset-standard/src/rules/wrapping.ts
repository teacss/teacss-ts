import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import { isCssLengthPercentageValue, isCssNumberOrPercentageValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

export const wrapping: Rule<Theme>[] = [
  ...makeStaticRules("shape-outside", constants.shapeOutsideValues),
  ...makeStaticRules("shape-inside", constants.shapeInsideValues),
  ...makeStaticRules("border-boundary", constants.borderBoundaryValues),
  ...makeStaticRules("wrap-flow", constants.wrapFlowValues),
  ...makeStaticRules("wrap-through", constants.wrapThroughValues),
  [/^shape-outside:(.+)$/, ([, v]) => ({ "shape-outside": h.bracket.cssvar.none.global(v) }), { autocomplete: ["shape-outside:(none|margin-box|border-box|padding-box|content-box)", "shape-outside:[circle(50%)]"] }],
  [/^shape-inside:(.+)$/, ([, v]) => ({ "shape-inside": h.bracket.cssvar.global(v) }), { autocomplete: ["shape-inside:(auto|outside-shape|display)", "shape-inside:[circle(50%)]"] }],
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
  [/^border-boundary:(.+)$/, ([, v]) => ({ "border-boundary": h.bracket.cssvar.global(v) }), { autocomplete: ["border-boundary:none", "border-boundary:parent", "border-boundary:display"] }],
  [/^wrap-flow:(.+)$/, ([, v]) => ({ "wrap-flow": h.bracket.cssvar.global(v) }), { autocomplete: ["wrap-flow:(auto|both|start|end|minimum|maximum|clear)", "wrap-flow:[]"] }],
  [/^wrap-through:(.+)$/, ([, v]) => ({ "wrap-through": h.bracket.cssvar.global(v) }), { autocomplete: ["wrap-through:(wrap|none)", "wrap-through:[]"] }],
];
