import type { Rule, RuleContext } from "@teacss/core";
import { defineProperty, directionMap, directionSize, h, notLastChildSelector, resolveVariable } from "../helpers";
import type { Theme } from "../types";

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b|s|e)?";

function createSpacingRule(prefix: "p" | "m", property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  return [new RegExp(`^${prefix}(${directionPattern}):([^-].*)$`), directionSize(property), { autocomplete }];
}

export const spacings: Rule<Theme>[] = [
  createSpacingRule("p", "padding", ["p:<multiplier>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "p:0", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "p:<num>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "m:auto", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):auto", "m:0", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "m:<num>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),

  [/^space-([xy])-(.+)$/, handlerSpaceDefault, { autocomplete: ["space-(x|y)", "space-(x|y)-$spacings"] }],
  [/^space-([xy])-reverse$/, handlerSpaceReverse, { autocomplete: ["space-(x|y)-reverse"] }],
];

function* handlerSpaceDefault([, d, s]: string[], { theme, symbols }: RuleContext<Theme>) {
  const v = resolveVariable("spacing", s, theme.spacing) ?? h.bracket.cssvar.auto.spacing.fraction.rem(s || "1");
  if (v != null) {
    const results = directionMap[d === "x" ? "inline" : "block"].map((item, index): [string, string] => {
      const key = `margin${item}`;
      const value = ` calc(${v} * ${index === 0 ? `var(--ts-space-${d}-reverse)` : `calc(1 - var(--ts-space-${d}-reverse))`})`;
      return [key, value];
    });
    if (results) {
      yield { [symbols.selector]: notLastChildSelector, [`--ts-space-${d}-reverse`]: "0", ...Object.fromEntries(results) };
      yield defineProperty(`--ts-space-${d}-reverse`, { initialValue: 0 });
    }
  }
}

function* handlerSpaceReverse([, d]: string[], { symbols }: RuleContext<Theme>) {
  yield { [symbols.selector]: notLastChildSelector, [`--ts-space-${d}-reverse`]: "1" };
  yield defineProperty(`--ts-space-${d}-reverse`, { initialValue: 0 });
}
