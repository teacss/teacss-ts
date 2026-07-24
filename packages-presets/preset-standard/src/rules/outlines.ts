import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalValueRule } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, makeGlobalStaticRules } from "../helpers";
import { isNonnegativeLengthValue } from "../helpers/shadow-syntax";
import type { Theme } from "../types";

function outlineWidth(value: string): string | number | undefined {
  if (value === "px") return;
  const global = h.global(value);
  if (global != null) return global;
  if (!isNonnegativeLengthValue(value)) return;
  return h.bracket.cssvar.px(value);
}

export const outlines: Rule<Theme>[] = [
  ...makeGlobalStaticRules("outline-width", constants.outlineWidthValues),
  ...makeGlobalStaticRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v]) => ({ "outline-width": outlineWidth(v) }), { autocomplete: "outline-width:<num>" }],
  makeArbitraryValueRule(/^outline-style:(.+)$/, "outline-style", "outline-style:[]"),
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": v === "px" ? undefined : h.bracket.cssvar.global.px(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color"), { autocomplete: "outline-color:$colors" }],
  makeGlobalValueRule(/^outline:(.+)$/, "outline", "outline:[]"),
];
