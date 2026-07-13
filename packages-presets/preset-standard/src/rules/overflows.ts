import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { directionSize, h, makeStaticRules } from "../helpers";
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

function bracketCssVar(property: string) {
  return ([, value]: RegExpMatchArray) => ({ [property]: h.bracket.cssvar(value) });
}

function resolveLineClamp(value: string): string | undefined {
  const cssVar = h.cssvar(value);
  if (cssVar != null) return cssVar;
  const candidate = h.bracket(value) ?? value;
  return /^[1-9]\d*$/.test(candidate) ? candidate : undefined;
}

export const overflows: Rule<Theme>[] = [
  ...makeStaticRules("overflow", constants.overflowValues),
  ...makeStaticRules("overflow-x", constants.overflowValues),
  ...makeStaticRules("overflow-y", constants.overflowValues),
  ...makeStaticRules("overflow-a", constants.overflowValues, { property: "overflow-inline" }),
  ...makeStaticRules("overflow-c", constants.overflowValues, { property: "overflow-block" }),

  ...makeStaticRules("overflow-anchor", constants.overflowAnchorValues),

  ...makeStaticRules("text-overflow", constants.textOverflowValues),

  ["text-overflow:truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  [/^overflow:(.+)$/, bracketCssVar("overflow"), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, bracketCssVar("overflow-x"), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, bracketCssVar("overflow-y"), { autocomplete: "overflow-y:[]" }],
  [/^overflow-a:(.+)$/, bracketCssVar("overflow-inline"), { autocomplete: "overflow-a:[]" }],
  [/^overflow-c:(.+)$/, bracketCssVar("overflow-block"), { autocomplete: "overflow-c:[]" }],
  [/^overflow-anchor:(.+)$/, ([, v]) => ({ "overflow-anchor": h.bracket.cssvar.global(v) }), { autocomplete: "overflow-anchor:[]" }],
  [/^overflow-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:(.+)$/, directionSize("overflow-clip-margin", resolveOverflowClipMargin), { autocomplete: ["overflow-m:<num>", "overflow-m-(x|y|a|c|s|e|u|n|t|r|b|l):<num>"] }],
  [/^text-overflow:(.+)$/, ([, s]) => ({ "text-overflow": h.bracket.cssvar.global(s) }), { autocomplete: "text-overflow:[]" }],
  [/^line-clamp:none$/, () => ({ "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" })],
  [
    /^line-clamp:(\d+|\[.+?\]|\$[\w-]+(?:\|.+)?)$/,
    ([, v]) => {
      const value = resolveLineClamp(v);
      return value == null ? undefined : { "-webkit-line-clamp": value, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" };
    },
    { autocomplete: "line-clamp:<num>" },
  ],
];
