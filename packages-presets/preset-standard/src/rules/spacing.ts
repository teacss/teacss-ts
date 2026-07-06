import type { CSSEntries, Rule, RuleContext } from "@teacss/core";
import { defineProperty, h, insetEdgeMap, notLastChildSelector, numberResolver, resolveSpacingValue, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const directionPattern = "(?:x|y|r|l|t|b)?";

const spacingDirectionMap = {
  "": [""],
  x: ["-left", "-right"],
  y: ["-top", "-bottom"],
  t: ["-top"],
  r: ["-right"],
  b: ["-bottom"],
  l: ["-left"],
} as const;
type SpacingDirection = keyof typeof spacingDirectionMap;

const spaceDirectionMap = {
  x: { directions: ["-left", "-right"], reverseProperty: "--T-space-x-reverse" },
  y: { directions: ["-top", "-bottom"], reverseProperty: "--T-space-y-reverse" },
  inline: { directions: ["-inline-start", "-inline-end"], reverseProperty: "--T-space-inline-reverse" },
  block: { directions: ["-block-start", "-block-end"], reverseProperty: "--T-space-block-reverse" },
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
    new RegExp(`^${prefix}(${directionPattern}):(.+)$`),
    (([, direction, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveSpacingValue(size, theme);
      if (v == null) return;
      return spacingDirectionMap[direction as SpacingDirection].map((item) => [`${property}${item}`, v]);
    }) as never,
    { autocomplete },
  ];
}

function spacingPropertyRule(token: string, property: string): Rule<Theme> {
  return [
    new RegExp(`^${token}:(.+)$`),
    (([, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = resolveSpacingValue(size, theme);
      if (v == null) return;
      return [[property, v]];
    }) as never,
    { autocomplete: [`${token}:<multiplier>`, `${token}:<num>`, `${token}:auto`] },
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
  createSpacingRule("p", "padding", ["p:<multiplier>", "p(x|y|t|r|b|l):<multiplier>", "p:0", "p(x|y|t|r|b|l):0", "p:<num>", "p(x|y|t|r|b|l):<num>"]),
  createSpacingRule("m", "margin", ["m:<multiplier>", "m(x|y|t|r|b|l):<multiplier>", "m:auto", "m(x|y|t|r|b|l):auto", "m:0", "m(x|y|t|r|b|l):0", "m:<num>", "m(x|y|t|r|b|l):<num>"]),

  ...["padding-inline", "padding-block", "padding-inline-start", "padding-inline-end", "padding-block-start", "padding-block-end"].map((property) => spacingPropertyRule(property, property)),
  ...["margin-inline", "margin-block", "margin-inline-start", "margin-inline-end", "margin-block-start", "margin-block-end"].map((property) => spacingPropertyRule(property, property)),

  ...Object.entries(insetEdgeMap).map(([token, props]) => edgeRule(token, props)),

  [/^space-(x|y|inline|block):(.+)$/, handlerSpace, { autocomplete: ["space-(x|y|inline|block):$spacing", "space-(x|y|inline|block):reverse"] }],
];
