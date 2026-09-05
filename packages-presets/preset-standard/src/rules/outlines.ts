import type { Rule } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule } from "@teacss/rule-helpers";
import { isCssLengthValue, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { isNonnegativeLengthValue } from "@teacss/rule-helpers/value-resolvers";
import * as constants from "../constants";
import { colorHandler, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

function outlineWidth(value: string, theme: Theme): string | number | undefined {
  if (value === "px") return;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  // Spacing theme keys resolve like border-width.
  const themed = resolveStandardThemeVariable(theme, "spacing", value);
  if (themed != null) return themed;
  const global = h.global(value);
  if (global != null) return global;
  if (!isNonnegativeLengthValue(value)) return;
  return h.cssvar.px(value);
}

function outlineOffset(value: string): string | number | undefined {
  if (value === "px") return;
  const arbitrary = h.bracket(value);
  // Raw escape hatch: structural checks plus the single-value budget.
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const resolved = h.px(value);
  return resolved != null && isCssLengthValue(String(resolved)) ? resolved : undefined;
}

export const outlines: Rule<Theme>[] = [
  makeGlobalValueRule(/^outline:(.+)$/, "outline", "outline:[]"),
  ...makeGlobalRules("outline-width", constants.outlineWidthValues),
  ...makeGlobalRules("outline-style", constants.outlineStyleValues),

  [/^outline-width:(.+)$/, ([, v], { theme }) => ({ "outline-width": outlineWidth(v, theme) }), { autocomplete: "outline-width:<num>" }],
  makeArbitraryValueRule(/^outline-style:(.+)$/, "outline-style", "outline-style:[]"),
  [/^outline-offset:(.+)$/, ([, v]) => ({ "outline-offset": outlineOffset(v) }), { autocomplete: "outline-offset:<num>" }],
  [/^outline-color:(.+)$/, colorHandler("outline-color", new Set(["auto"])), { autocomplete: ["outline-color:$colors", "outline-color:auto"] }],
];
