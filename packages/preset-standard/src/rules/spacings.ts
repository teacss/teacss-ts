import type { Rule, RuleContext } from "@teacss/core";
import { defineProperty, directionMap, directionSize, h, notLastChildSelector, numberResolver, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const directionPattern = "(?:bs|be|is|ie|x|y|r|l|t|b|s|e)?";

const spaceDirectionMap = {
  x: { directions: directionMap.inline, reverseProperty: "--T-space-x-reverse" },
  y: { directions: directionMap.block, reverseProperty: "--T-space-y-reverse" },
} as const;
type SpaceAxis = keyof typeof spaceDirectionMap;

function* handlerSpace([, direction, size]: string[], { theme, symbols }: RuleContext<Theme>) {
  const { directions, reverseProperty } = spaceDirectionMap[direction as SpaceAxis];
  const selector = notLastChildSelector;

  if (size === "reverse") {
    yield { [symbols.selector]: selector, [reverseProperty]: "1" };
    yield defineProperty(reverseProperty, { initialValue: 0 });
    return;
  }

  // Negative named scale key (`space-x:-1x` → `calc(var(--spacing-1x) * -1)`);
  // numeric negatives (`-4`, `-0.5`) are handled by the `.spacing` resolver below.
  let value: string | number | undefined;
  if (size.startsWith("-")) {
    const key = size.slice(1);
    if (theme.spacing?.[key] != null && numberResolver(key) == null) value = `calc(var(--spacing-${key}) * -1)`;
  }
  // No `.auto`: the value is always wrapped in `calc(… * reverse)`, and
  // `calc(auto * …)` is invalid CSS — so `space-*:auto` must not resolve.
  value ??= resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.fraction.rem(size);
  if (value == null) return;

  yield {
    [symbols.selector]: selector,
    [reverseProperty]: "0",
    ...Object.fromEntries(directions.map((item, index): [string, string] => [`margin${item}`, ` calc(${value} * ${index === 0 ? `var(${reverseProperty})` : `calc(1 - var(${reverseProperty}))`})`])),
  };
  yield defineProperty(reverseProperty, { initialValue: 0 });
}

function createSpacingRule(prefix: "p" | "m", property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  // Negative is written in the value (`m:-4`), per proposal-v0 §值 4 — there is no
  // property-side `-m:4`. The value may therefore start with `-`.
  return [new RegExp(`^${prefix}(${directionPattern}):(.+)$`), directionSize(property), { autocomplete }];
}

export const spacings: Rule<Theme>[] = [
  createSpacingRule("p", "padding", ["p:<multiplier>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "p:0", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "p:<num>", "p(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<multiplier>", "m:auto", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):auto", "m:0", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):0", "m:<num>", "m(x|y|t|r|b|l|s|e|bs|be|is|ie):<num>"]),

  [/^space-([xy]):(.+)$/, handlerSpace, { autocomplete: ["space-(x|y):$spacing", "space-(x|y):reverse"] }],
];
