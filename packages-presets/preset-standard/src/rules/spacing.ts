import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { defineProperty, directionMap, h, insetDirectionMap, insetEdgeMap, notLastChildSelector, numberResolver, resolveSpacingValue, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

type SpacingDirection = keyof typeof directionMap;
type InsetEdgeToken = keyof typeof insetEdgeMap;
type InsetDirection = keyof typeof insetDirectionMap;

const spaceDirectionMap = {
  x: { directions: ["-inline-start", "-inline-end"], reverseProperty: "--T-space-x-reverse" },
  y: { directions: ["-block-start", "-block-end"], reverseProperty: "--T-space-y-reverse" },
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

function createSpacingRule(matcher: RegExp, property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  // Negative is written in the value (`m:-4`), per v00 §值 4 — there is no
  // property-side `-m:4`. The value may therefore start with `-`.
  return [
    matcher,
    (([, matchedDirection, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveSpacingValue(size, theme);
      if (v == null) return;
      const direction = (matchedDirection || "") as SpacingDirection;
      return directionMap[direction].map((item) => [`${property}${item}`, v]);
    }) as never,
    { autocomplete },
  ];
}

// Inset values mirror the spacing scale for integers/named keys, but fractions
// and `full` resolve to containing-block percentages (`top:1/2` -> 50%).
function resolveInsetValue(size: string, theme: Theme): string | number | undefined {
  if (size === "full" || /^-?\d+\/\d+$/.test(size)) {
    const pct = h.fraction(size);
    if (pct != null) return pct;
  }
  return resolveSpacingValue(size, theme);
}

function edgeAutocomplete(token?: InsetEdgeToken): string[] {
  const tokens = token == null ? ["inset", "inset-(s|e|u|d|x|y|t|r|b|l)"] : [token];
  return tokens.flatMap((item) => [`${item}:<multiplier>`, `${item}:<num>`, `${item}:auto`, `${item}:full`]);
}

function edgeRule(matcher: RegExp, token?: InsetEdgeToken): Rule<Theme> {
  return [
    matcher,
    ((matches: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const edgeToken = token ?? insetDirectionMap[(matches[1] || "") as InsetDirection];
      const size = matches[matches.length - 1];
      const v = resolveInsetValue(size, theme);
      if (v == null) return;
      return insetEdgeMap[edgeToken].map((p) => [p, v]);
    }) as never,
    { autocomplete: edgeAutocomplete(token) },
  ];
}

export const spacing: Rule<Theme>[] = [
  createSpacingRule(/^p(?:-(s|e|u|d|x|y|r|l|t|b))?:(.+)$/, "padding", ["p:<multiplier>", "p-(x|y|s|e|u|d|t|r|b|l):<multiplier>", "p:0", "p-(x|y|s|e|u|d|t|r|b|l):0", "p:<num>", "p-(x|y|s|e|u|d|t|r|b|l):<num>"]),
  createSpacingRule(/^m(?:-(s|e|u|d|x|y|r|l|t|b))?:(.+)$/, "margin", ["m:<multiplier>", "m-(x|y|s|e|u|d|t|r|b|l):<multiplier>", "m:auto", "m-(x|y|s|e|u|d|t|r|b|l):auto", "m:0", "m-(x|y|s|e|u|d|t|r|b|l):0", "m:<num>", "m-(x|y|s|e|u|d|t|r|b|l):<num>"]),

  edgeRule(/^inset(?:-(s|e|u|d|x|y|t|r|b|l))?:(.+)$/),
  edgeRule(/^top:(.+)$/, "top"),
  edgeRule(/^right:(.+)$/, "right"),
  edgeRule(/^bottom:(.+)$/, "bottom"),
  edgeRule(/^left:(.+)$/, "left"),

  [/^space-(x|y):(.+)$/, handlerSpace, { autocomplete: ["space-(x|y):$spacing", "space-(x|y):reverse"] }],
];
