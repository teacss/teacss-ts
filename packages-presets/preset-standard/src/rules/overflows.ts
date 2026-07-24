import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { directionSize, makeGlobalStaticRules } from "../helpers";
import { isCssLengthValue, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

const overflowClipVisualBoxes = new Set(["content-box", "padding-box", "border-box"]);

function resolveOverflowClipMargin(value: string): string | number | undefined {
  const resolved = h.bracket.cssvar.global.px(value) ?? (overflowClipVisualBoxes.has(value) ? value : undefined);
  if (resolved == null) return;
  if (typeof resolved === "number" || h.global(resolved) != null) return resolved;
  const components = splitTopLevelWhitespace(resolved);
  const visualBoxes = components.filter((component) => overflowClipVisualBoxes.has(component));
  const lengths = components.filter(isCssLengthValue);
  return components.length >= 1 && components.length <= 2 && visualBoxes.length <= 1 && lengths.length <= 1 && visualBoxes.length + lengths.length === components.length ? resolved : undefined;
}

function resolveLineClamp(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value) ?? value;
  return /^[1-9]\d*$/.test(candidate) ? candidate : undefined;
}

export const overflows: Rule<Theme>[] = [
  ...makeGlobalStaticRules("overflow", constants.overflowValues),
  ...makeGlobalStaticRules("overflow-x", constants.overflowValues),
  ...makeGlobalStaticRules("overflow-y", constants.overflowValues),
  ...makeGlobalStaticRules("overflow-a", constants.overflowValues, { property: "overflow-inline" }),
  ...makeGlobalStaticRules("overflow-c", constants.overflowValues, { property: "overflow-block" }),

  ...makeGlobalStaticRules("overflow-anchor", constants.overflowAnchorValues),

  ...makeStaticRules("text-overflow", constants.textOverflowValues),

  ["text-overflow:truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  makeArbitraryValueRule(/^overflow:(.+)$/, "overflow", "overflow:[]"),
  makeArbitraryValueRule(/^overflow-x:(.+)$/, "overflow-x", "overflow-x:[]"),
  makeArbitraryValueRule(/^overflow-y:(.+)$/, "overflow-y", "overflow-y:[]"),
  makeArbitraryValueRule(/^overflow-a:(.+)$/, "overflow-inline", "overflow-a:[]"),
  makeArbitraryValueRule(/^overflow-c:(.+)$/, "overflow-block", "overflow-c:[]"),
  makeGlobalValueRule(/^overflow-anchor:(.+)$/, "overflow-anchor", "overflow-anchor:[]"),
  [/^overflow-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("overflow-clip-margin", resolveOverflowClipMargin), { autocomplete: ["overflow-m:<num>", "overflow-m-(x|y|a|c|s|e|u|n|t|r|b|l):<num>"] }],
  makeGlobalValueRule(/^text-overflow:(.+)$/, "text-overflow", "text-overflow:[]"),
  [
    /^line-clamp:(\d+|\[.+?\]|\$[\w-]+(?:\|.+)?)$/,
    ([, v]) => {
      const value = resolveLineClamp(v);
      return value == null ? undefined : { "-webkit-line-clamp": value, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" };
    },
    { autocomplete: "line-clamp:<integer>" },
  ],
];
