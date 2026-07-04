import type { CSSEntries, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const breakProperties = ["column-rule-break", "row-rule-break"] as const;
const insetEndpointProperties = ["column-rule-inset-cap-start", "column-rule-inset-cap-end", "column-rule-inset-junction-start", "column-rule-inset-junction-end", "row-rule-inset-cap-start", "row-rule-inset-cap-end", "row-rule-inset-junction-start", "row-rule-inset-junction-end"] as const;
const visibilityItemsProperties = ["column-rule-visibility-items", "row-rule-visibility-items"] as const;
const colorProperties = ["column-rule-color", "row-rule-color"] as const;
const styleProperties = ["column-rule-style", "row-rule-style"] as const;
const widthProperties = ["column-rule-width", "row-rule-width"] as const;

function enumOrEscape(values: readonly string[], value: string): string | undefined {
  return values.includes(value) ? value : h.bracket.cssvar.global(value);
}

function insetValue(value: string, theme: Theme): string | number | undefined {
  if ((constants.gapRuleInsetValues as readonly string[]).includes(value)) return value;
  return resolveThemeVariable(theme, "spacing", value) ?? h.bracket.cssvar.spacing.global.rem(value);
}

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

function widthValue(value: string): string | undefined {
  if ((constants.gapRuleWidthValues as readonly string[]).includes(value)) return value;
  return h.bracket.cssvar.global.px(value);
}

function singlePropertyRule(property: string, autocomplete: string, resolve: (value: string, context: RuleContext<Theme>) => CSSValueInput | string | number | undefined): Rule<Theme> {
  return [
    new RegExp(`^${property}:(.+)$`),
    (([, value]: string[], context: RuleContext<Theme>) => {
      const out = resolve(value, context);
      return out == null ? undefined : { [property]: out };
    }) as never,
    { autocomplete },
  ];
}

/**
 * CSS Gaps Level 1 gap decoration utilities. Existing `gap:`/`gap-x:`/`gap-y:`
 * live in flexbox.ts; this file only covers the row/column decoration longhands.
 * W3C aggregate forms such as `rule-color` and `column-rule-inset` are shorthands
 * and intentionally stay out of presetStandard.
 */
export const gutters: Rule<Theme>[] = [
  [
    /^(gap|gap-x|gap-y):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      const prop = prefix === "gap-x" ? "column-gap" : prefix === "gap-y" ? "row-gap" : "gap";
      return [[prop, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(gap-x|gap-y):<num>"] },
  ],

  ...breakProperties.map((property) => singlePropertyRule(property, `${property}:(normal|none|intersection)`, (value) => enumOrEscape(constants.gapRuleBreakValues, value))),

  ...insetEndpointProperties.map((property) => singlePropertyRule(property, `${property}:<num>`, (value, { theme }) => insetValue(value, theme))),

  ...visibilityItemsProperties.map((property) => singlePropertyRule(property, `${property}:(all|around|between|normal)`, (value) => enumOrEscape(constants.gapRuleVisibilityItemsValues, value))),

  singlePropertyRule("rule-overlap", "rule-overlap:(row-over-column|column-over-row)", (value) => enumOrEscape(constants.ruleOverlapValues, value)),

  ...colorProperties.map((property): Rule<Theme> => [new RegExp(`^${property}:(.+)$`), colorHandler(property), { autocomplete: `${property}:$colors` }]),

  ...styleProperties.map((property) => singlePropertyRule(property, `${property}:(solid|dashed|dotted|double)`, (value) => enumOrEscape(constants.borderStyleValues, value))),

  ...widthProperties.map((property) => singlePropertyRule(property, `${property}:<num>`, (value) => widthValue(value))),
];
