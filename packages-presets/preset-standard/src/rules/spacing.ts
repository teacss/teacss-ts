import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, insetEdgeMap, notLastChildSelector, numberResolver, resolveSpacingValue, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const logicalDirectionPattern = "(?:xs|xe|ys|ye|x|y)";
const physicalDirectionPattern = "(?:r|l|t|b)";

const spacingDirectionMap = {
  "": [""],
  x: ["-inline"],
  y: ["-block"],
  xs: ["-inline-start"],
  xe: ["-inline-end"],
  ys: ["-block-start"],
  ye: ["-block-end"],
  t: ["-top"],
  r: ["-right"],
  b: ["-bottom"],
  l: ["-left"],
} as const;
type SpacingDirection = keyof typeof spacingDirectionMap;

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

function createSpacingRule(prefix: "p" | "m", property: "padding" | "margin", autocomplete: string[]): Rule<Theme> {
  // Negative is written in the value (`m:-4`), per v00 §值 4 — there is no
  // property-side `-m:4`. The value may therefore start with `-`.
  return [
    new RegExp(`^${prefix}(?:-(${logicalDirectionPattern})|(${physicalDirectionPattern}))?:(.+)$`),
    (([, logicalDirection, physicalDirection, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveSpacingValue(size, theme);
      if (v == null) return;
      const direction = (logicalDirection || physicalDirection || "") as SpacingDirection;
      return spacingDirectionMap[direction as SpacingDirection].map((item) => [`${property}${item}`, v]);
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

function edgeRule(token: string, properties: string[]): Rule<Theme> {
  return [
    new RegExp(`^${token}:(.+)$`),
    (([, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveInsetValue(size, theme);
      if (v == null) return;
      return properties.map((p) => [p, v]);
    }) as never,
    { autocomplete: [`${token}:<multiplier>`, `${token}:<num>`, `${token}:auto`, `${token}:full`] },
  ];
}

export const spacing: Rule<Theme>[] = [
  createSpacingRule("p", "padding", ["p:<multiplier>", "p-(x|y|xs|xe|ys|ye):<multiplier>", "p(t|r|b|l):<multiplier>", "p:0", "p-(x|y|xs|xe|ys|ye):0", "p(t|r|b|l):0", "p:<num>", "p-(x|y|xs|xe|ys|ye):<num>", "p(t|r|b|l):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m-(x|y|xs|xe|ys|ye):<multiplier>", "m(t|r|b|l):<multiplier>", "m:auto", "m-(x|y|xs|xe|ys|ye):auto", "m(t|r|b|l):auto", "m:0", "m-(x|y|xs|xe|ys|ye):0", "m(t|r|b|l):0", "m:<num>", "m-(x|y|xs|xe|ys|ye):<num>", "m(t|r|b|l):<num>"]),

  ...Object.entries(insetEdgeMap).map(([token, props]) => edgeRule(token, props)),

  [/^space-(x|y):(.+)$/, handlerSpace, { autocomplete: ["space-(x|y):$spacing", "space-(x|y):reverse"] }],
];
