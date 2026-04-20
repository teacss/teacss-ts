import type { Rule } from "@teacss/core";
import { directionSize } from "../helpers";
import type { Theme } from "../types";

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b|s|e)?";

function createSpacingRule(prefix: "p" | "m", property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  return [new RegExp(`^${prefix}(${directionPattern}):([^-].*)$`), directionSize(property), { autocomplete }];
}

export const spacings: Rule<Theme>[] = [
  createSpacingRule("p", "padding", ["p:<multiplier>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "p:0", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "p:<num>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "m:auto", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):auto", "m:0", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "m:<num>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),
];
