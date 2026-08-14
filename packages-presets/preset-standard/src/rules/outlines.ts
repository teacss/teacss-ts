import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { isCssLengthValue } from "@teacss/rule-helpers/css-value-syntax";
import { isNonnegativeLengthValue } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { colorHandler } from "../helpers";
import type { Theme } from "../types";

function outlineWidth(value: string): string | number | undefined {
  if (value === "px") return;
  const global = h.global(value);
  if (global != null) return global;
  if (!isNonnegativeLengthValue(value)) return;
  return h.bracket.cssvar.px(value);
}

function outlineOffset(value: string): string | number | undefined {
  if (value === "px") return;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const resolved = h.px(value);
  return resolved != null && isCssLengthValue(String(resolved)) ? resolved : undefined;
}

export const outlines: Rule<Theme>[] = [
  ...makeGlobalRules("outline-width", constants.outlineWidthValues),
  ...makeGlobalRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v]) => ({ "outline-width": outlineWidth(v) }), { autocomplete: "outline-width:<num>" }],
  makeArbitraryValueRule(/^outline-style:(.+)$/, "outline-style", "outline-style:[]"),
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": outlineOffset(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color", new Set(["auto"])), { autocomplete: ["outline-color:$colors", "outline-color:auto"] }],
  makeGlobalValueRule(/^outline:(.+)$/, "outline", "outline:[]"),
];
