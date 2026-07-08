import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { directionSize, h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

function resolveOverflowClipMargin(value: string): string | number | undefined {
  return h.bracket.cssvar.global.px(value) ?? value;
}

function resolveMaxLines(value: string): string | number | undefined {
  const escaped = h.bracket.cssvar.global.none(value);
  if (escaped != null) return escaped;
  if (/^[1-9]\d*$/.test(value)) return Number.parseInt(value, 10);
}

export const overflows: Rule<Theme>[] = [
  ...makeStaticRules("overflow", constants.overflowValues),
  ...makeStaticRules("overflow-x", constants.overflowValues),
  ...makeStaticRules("overflow-y", constants.overflowValues),
  ...makeStaticRules("overflow-a", constants.overflowValues, { property: "overflow-inline" }),
  ...makeStaticRules("overflow-c", constants.overflowValues, { property: "overflow-block" }),

  ...makeStaticRules("overflow-anchor", constants.overflowAnchorValues),

  ...makeStaticRules("text-overflow", constants.textOverflowValues, { valueMap: { truncate: "ellipsis" } }),

  ...makeStaticRules("block-ellipsis", constants.blockEllipsisValues),
  ...makeStaticRules("continue", constants.continueValues),
  ["text-truncate", { overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }],
  [/^overflow:(.+)$/, ([, v]) => ({ overflow: h.bracket.cssvar(v) }), { autocomplete: "overflow:[]" }],
  [/^overflow-x:(.+)$/, ([, v]) => ({ "overflow-x": h.bracket.cssvar(v) }), { autocomplete: "overflow-x:[]" }],
  [/^overflow-y:(.+)$/, ([, v]) => ({ "overflow-y": h.bracket.cssvar(v) }), { autocomplete: "overflow-y:[]" }],
  [/^overflow-a:(.+)$/, ([, v]) => ({ "overflow-inline": h.bracket.cssvar(v) }), { autocomplete: "overflow-a:[]" }],
  [/^overflow-c:(.+)$/, ([, v]) => ({ "overflow-block": h.bracket.cssvar(v) }), { autocomplete: "overflow-c:[]" }],
  [/^overflow-anchor:(.+)$/, ([, v]) => ({ "overflow-anchor": h.bracket.cssvar.global(v) }), { autocomplete: "overflow-anchor:[]" }],
  [/^overflow-m(?:-(x|y|a|c|s|e|u|d|t|r|b|l))?:(.+)$/, directionSize("overflow-clip-margin", resolveOverflowClipMargin), { autocomplete: ["overflow-m:<num>", "overflow-m-(x|y|a|c|s|e|u|d|t|r|b|l):<num>"] }],
  [/^text-overflow:(.+)$/, ([, s]) => ({ "text-overflow": h.bracket.cssvar.global(s) }), { autocomplete: "text-overflow:[]" }],
  [/^line-clamp:none$/, () => ({ "-webkit-line-clamp": "unset", overflow: "visible", display: "block", "-webkit-box-orient": "horizontal" })],
  [/^line-clamp:(\d+|\[.+?\]|\$[\w-]+(?:\|.+)?)$/, ([, v]) => ({ "-webkit-line-clamp": h.bracket.cssvar(v) ?? v, overflow: "hidden", display: "-webkit-box", "-webkit-box-orient": "vertical" }), { autocomplete: "line-clamp:<num>" }],
  [/^block-ellipsis:(.+)$/, ([, v]) => ({ "block-ellipsis": h.bracket.cssvar.global(v) }), { autocomplete: ["block-ellipsis:no-ellipsis", "block-ellipsis:auto", "block-ellipsis:[]"] }],
  [/^continue:(.+)$/, ([, v]) => ({ continue: h.bracket.cssvar.global(v) }), { autocomplete: ["continue:auto", "continue:discard", "continue:collapse"] }],
  [/^max-lines:(.+)$/, ([, v]) => ({ "max-lines": resolveMaxLines(v) }), { autocomplete: ["max-lines:<integer>", "max-lines:none"] }],
];
