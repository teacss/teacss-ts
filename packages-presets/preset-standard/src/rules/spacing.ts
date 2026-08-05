import type { CSSValueInput, Rule, RuleContext } from "@teacss/core";
import { defineProperty, getOwn, h, notLastChildSelector } from "@teacss/rule-helpers";
import { cssLengthPercentageRe, cssNumberRe, inferNumericFunction, isNonnegativeCssLengthPercentageValue, normalizedCssIdentifier, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { resolveNumber } from "@teacss/rule-helpers/value-resolvers";
import { directionMap, directionMaximumComponents, directionSort, insetEdgeMap, resolveSpacingValue, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

type SpacingDirection = keyof typeof directionMap;
type SpacingProperty = "padding" | "margin" | "inset";

const spaceDirectionMap = {
  x: { directions: ["-left", "-right"], reverseProperty: "--T-space-x-reverse" },
  y: { directions: ["-top", "-bottom"], reverseProperty: "--T-space-y-reverse" },
  a: { directions: ["-inline-start", "-inline-end"], reverseProperty: "--T-space-a-reverse" },
  c: { directions: ["-block-start", "-block-end"], reverseProperty: "--T-space-c-reverse" },
} as const;
type SpaceAxis = keyof typeof spaceDirectionMap;

function isSpaceLengthPercentage(value: string): boolean {
  if (cssLengthPercentageRe.test(value)) return true;
  if (cssNumberRe.test(value)) return Number(value) === 0;
  const type = inferNumericFunction(value, new Set(), false, true);
  return type === "length" || type === "percentage" || type === "length-percentage" || type === "unknown";
}

function* handlerSpace([, direction, size]: string[], { theme, symbols }: RuleContext<Theme>) {
  const { directions, reverseProperty } = spaceDirectionMap[direction as SpaceAxis];
  const selector = notLastChildSelector;

  // Negative named scale key (`space-x:-1x` → `calc(var(--spacing-1x) * -1)`);
  // numeric negatives (`-4`, `-0.5`) are handled by the `.spacing` resolver below.
  let value: string | number | undefined;
  if (size.startsWith("-")) {
    const key = size.slice(1);
    const spacing = getOwn(theme as unknown as Record<string, Theme["spacing"]>, "spacing");
    if (getOwn(spacing, key) != null && resolveNumber(key) == null) value = `calc(var(--spacing-${key}) * -1)`;
  }
  // No `.auto`: the value is always wrapped in `calc(… * reverse)`, and
  // `calc(auto * …)` is invalid CSS — so `space-*:auto` must not resolve.
  value ??= resolveStandardThemeVariable(theme, "spacing", size);
  if (value == null) {
    const arbitrary = h.bracket(size);
    if (arbitrary != null) {
      const components = splitTopLevelWhitespace(arbitrary);
      if (components.length !== 1 || !isSpaceLengthPercentage(components[0])) return;
      value = arbitrary;
    } else {
      value = h.cssvar.spacing.fraction.rem(size);
    }
  }
  if (value == null) return;

  yield {
    [symbols.selector]: selector,
    [reverseProperty]: "0",
    ...Object.fromEntries(directions.map((item, index): [string, string] => [`margin${item}`, ` calc(${value} * ${index === 0 ? `var(${reverseProperty})` : `calc(1 - var(${reverseProperty}))`})`])),
  };
  yield defineProperty(reverseProperty, { initialValue: 0 });
}

function* handlerSpaceReverse([, direction]: string[], { symbols }: RuleContext<Theme>) {
  const { reverseProperty } = spaceDirectionMap[direction as SpaceAxis];
  yield { [symbols.selector]: notLastChildSelector, [reverseProperty]: "1" };
  yield defineProperty(reverseProperty, { initialValue: 0 });
}

function createSpacingRule(matcher: RegExp, property: SpacingProperty, autocomplete: string[]): Rule<Theme> {
  // Negative spacing is written in the value (`m:-4`); there is no
  // property-side `-m:4`. The value may therefore start with `-`.
  return [
    matcher,
    ([, matchedDirection, size]: string[], context: RuleContext<Theme>): CSSValueInput | undefined => {
      const { symbols, theme } = context;
      const direction = (matchedDirection || "") as SpacingDirection;
      const v = property === "inset" ? resolveInsetValue(size, theme, direction) : property === "padding" ? resolvePaddingValue(size, theme, direction) : resolveSpacingValue(size, theme, directionMaximumComponents(direction));
      if (v == null) return;
      if (property === "inset") {
        return {
          [symbols.sort]: directionSort(direction),
          ...Object.fromEntries(insetEdgeMap[direction].map((name) => [name, v])),
        };
      }
      return {
        [symbols.sort]: directionSort(direction),
        ...Object.fromEntries(directionMap[direction].map((suffix) => [`${property}${suffix}`, v])),
      };
    },
    { autocomplete },
  ];
}

function resolvePaddingValue(size: string, theme: Theme, direction: SpacingDirection): string | number | undefined {
  const arbitrary = h.bracket(size);
  if (arbitrary != null) {
    if (h.global(normalizedCssIdentifier(arbitrary.trim())) != null) return arbitrary;
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length >= 1 && components.length <= directionMaximumComponents(direction) && components.every(isNonnegativeCssLengthPercentageValue) ? arbitrary : undefined;
  }
  if (size === "auto" || size.startsWith("-")) return;
  const fraction = h.fraction(size);
  if (typeof fraction === "string" && fraction.startsWith("-")) return;
  return resolveSpacingValue(size, theme);
}

// Inset values mirror the spacing scale for integers/named keys, but fractions
// resolve to containing-block percentages (`i-t:1/2` -> 50%). `full` is not a
// CSS inset keyword, so keep it out of this resolver even though spacing accepts it.
function resolveInsetValue(size: string, theme: Theme, direction: SpacingDirection): string | number | undefined {
  if (size === "full") return;
  if (/^-?\d+\/\d+$/.test(size)) {
    const pct = h.fraction(size);
    if (pct != null) return pct;
  }
  return resolveSpacingValue(size, theme, directionMaximumComponents(direction));
}

export const spacing: Rule<Theme>[] = [
  createSpacingRule(/^p(?:-(s|e|u|n|x|y|a|c|r|l|t|b))?:(.+)$/, "padding", ["p:<multiplier>", "p-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "p:0", "p-(x|y|a|c|s|e|u|n|t|r|b|l):0", "p:<num>", "p-(x|y|a|c|s|e|u|n|t|r|b|l):<num>"]),
  createSpacingRule(/^m(?:-(s|e|u|n|x|y|a|c|r|l|t|b))?:(.+)$/, "margin", ["m:<multiplier>", "m-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "m:auto", "m-(x|y|a|c|s|e|u|n|t|r|b|l):auto", "m:0", "m-(x|y|a|c|s|e|u|n|t|r|b|l):0", "m:<num>", "m-(x|y|a|c|s|e|u|n|t|r|b|l):<num>"]),
  createSpacingRule(/^i(?:-(s|e|u|n|x|y|a|c|t|r|b|l))?:(.+)$/, "inset", ["i:<multiplier>", "i-(x|y|a|c|s|e|u|n|t|r|b|l):<multiplier>", "i:<num>", "i-(x|y|a|c|s|e|u|n|t|r|b|l):<num>", "i:auto", "i-(x|y|a|c|s|e|u|n|t|r|b|l):auto"]),

  [/^space-(x|y|a|c):(.+)$/, handlerSpace, { autocomplete: ["space-(x|y|a|c):$spacing"] }],
  [/^space-(x|y|a|c)-reverse$/, handlerSpaceReverse, { autocomplete: ["space-(x|y|a|c)-reverse"] }],
];
