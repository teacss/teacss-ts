import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { directionSize } from "../helpers";
import type { Theme } from "../types";

const overflowClipVisualBoxes = new Set(["content-box", "padding-box", "border-box"]);

// Grammar: `<visual-box> || <length [0,∞]>` — negative length literals are invalid.
function resolveOverflowClipMargin(value: string): string | number | undefined {
  const resolved = h.bracket.cssvar.global.px(value) ?? (overflowClipVisualBoxes.has(value) ? value : undefined);
  if (resolved == null) return;
  if (typeof resolved === "number" || h.global(resolved) != null) return resolved;
  const components = splitTopLevelWhitespace(resolved);
  const visualBoxes = components.filter((component) => overflowClipVisualBoxes.has(component));
  const lengths = components.filter((component) => isCssLengthValue(component) && !isNegativeNumericLiteral(component));
  return components.length >= 1 && components.length <= 2 && visualBoxes.length <= 1 && lengths.length <= 1 && visualBoxes.length + lengths.length === components.length ? resolved : undefined;
}

function resolveLineClamp(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value) ?? value;
  return /^[1-9]\d*$/.test(candidate) ? candidate : undefined;
}

export const overflows: Rule<Theme>[] = [
  [
    /^line-clamp:(none|\d+|\[.+?\]|\$[\w-]+(?:\|.+)?)$/,
    ([, v]) => {
      if (v === "none" || h.bracket(v) === "none") return { "-webkit-line-clamp": "none" };
      const value = resolveLineClamp(v);
      return value == null ? undefined : { "-webkit-line-clamp": value, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" };
    },
    { autocomplete: ["line-clamp:<integer>", "line-clamp:none"] },
  ],
  ...makeGlobalRules("overflow", constants.overflowValues),
  makeArbitraryValueRule(/^overflow:(.+)$/, "overflow", "overflow:[]"),
  ...makeGlobalRules("overflow-x", constants.overflowValues),
  makeArbitraryValueRule(/^overflow-x:(.+)$/, "overflow-x", "overflow-x:[]"),
  ...makeGlobalRules("overflow-y", constants.overflowValues),
  makeArbitraryValueRule(/^overflow-y:(.+)$/, "overflow-y", "overflow-y:[]"),
  ...makeGlobalRules("overflow-inline", constants.overflowValues),
  makeArbitraryValueRule(/^overflow-inline:(.+)$/, "overflow-inline", "overflow-inline:[]"),
  ...makeGlobalRules("overflow-block", constants.overflowValues),
  makeArbitraryValueRule(/^overflow-block:(.+)$/, "overflow-block", "overflow-block:[]"),

  ...makeGlobalRules("overflow-anchor", constants.overflowAnchorValues),
  makeGlobalValueRule(/^overflow-anchor:(.+)$/, "overflow-anchor", "overflow-anchor:[]"),

  ...makeStaticRules("text-overflow", constants.textOverflowValues),
  makeGlobalValueRule(/^text-overflow:(.+)$/, "text-overflow", "text-overflow:[]"),

  [/^overflow-clip-m(?:-(x|y|inline|block|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("overflow-clip-margin", resolveOverflowClipMargin), { autocomplete: ["overflow-clip-m:<num>", "overflow-clip-m-(x|y|inline|block|s|e|u|n|t|r|b|l):<num>"] }],
];
