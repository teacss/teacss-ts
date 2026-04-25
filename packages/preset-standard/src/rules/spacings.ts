import type { Rule, RuleContext } from "@teacss/core";
import { defineProperty, directionMap, directionSize, h, resolveVariable } from "../helpers";
import type { Theme } from "../types";

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b|s|e)?";
const spaceDirectionMap = {
  x: directionMap.inline,
  y: directionMap.block,
} as const;

function createSpacingRule(prefix: "p" | "m", property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  return [new RegExp(`^${prefix}(${directionPattern}):([^-].*)$`), directionSize(property), { autocomplete }];
}

export const spacings: Rule<Theme>[] = [
  createSpacingRule("p", "padding", ["p:<multiplier>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "p:0", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "p:<num>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "m:auto", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):auto", "m:0", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "m:<num>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),

  [/^space-([xy])(?:-(reverse)|-(.+))$/, handlerSpace, { autocomplete: ["space-(x|y)", "space-(x|y)-$spacings", "space-(x|y)-reverse"] }],
];

function notLastChildSelector(s: string) {
  const not = ">:not(:last-child)";
  return s.includes(not) ? `:where(${s})` : `:where(${s}${not})`;
}

function getSpaceReverseProperty(direction: keyof typeof spaceDirectionMap) {
  return `--T-space-${direction}-reverse`;
}

function* handlerSpace([, direction, reverse, size]: string[], { theme, symbols }: RuleContext<Theme>) {
  const axis = direction as keyof typeof spaceDirectionMap;
  const reverseProperty = getSpaceReverseProperty(axis);

  if (reverse != null) {
    yield { [symbols.selector]: notLastChildSelector, [reverseProperty]: "1" };
    yield defineProperty(reverseProperty, { initialValue: 0 });
    return;
  }

  const value = resolveVariable("spacing", size, theme.spacing) ?? h.bracket.cssvar.auto.spacing.fraction.rem(size);
  if (value == null) return;

  yield {
    [symbols.selector]: notLastChildSelector,
    [reverseProperty]: "0",
    ...Object.fromEntries(spaceDirectionMap[axis].map((item, index): [string, string] => [`margin${item}`, ` calc(${value} * ${index === 0 ? `var(${reverseProperty})` : `calc(1 - var(${reverseProperty}))`})`])),
  };
  yield defineProperty(reverseProperty, { initialValue: 0 });
}
