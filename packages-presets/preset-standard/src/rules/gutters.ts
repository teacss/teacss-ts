import type { CSSEntries, CSSValueInput, Rule, RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const breakProperties = ["column-rule-break", "row-rule-break"] as const;
const ruleProperties = ["column-rule", "row-rule"] as const;
const insetProperties = ["column-rule-inset", "row-rule-inset"] as const;
const visibilityItemsProperties = ["column-rule-visibility-items", "row-rule-visibility-items"] as const;
const colorProperties = ["column-rule-color", "row-rule-color"] as const;
const styleProperties = ["column-rule-style", "row-rule-style"] as const;
const widthProperties = ["column-rule-width", "row-rule-width"] as const;

function enumOrEscape(values: readonly string[], value: string): string | undefined {
  return values.includes(value) ? value : h.bracket.cssvar.global(value);
}

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

function widthValue(value: string): string | undefined {
  if ((constants.gapRuleWidthValues as readonly string[]).includes(value)) return value;
  return h.bracket.cssvar.global.px(value);
}

function insetValue(theme: Theme, value: string): string | number | undefined {
  if ((constants.gapRuleInsetValues as readonly string[]).includes(value)) return value;
  return spacingScale(theme, value);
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
 * CSS Gaps Level 1 gap and gap decoration utilities. Bidirectional aggregate
 * forms such as `rule-color`, inset endpoint controls, and `rule-visibility-items`
 * intentionally stay out of presetStandard.
 */
export const gutters: Rule<Theme>[] = [
  [
    /^(gap|column-gap|row-gap):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      return [[prefix, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(column-gap|row-gap):<num>"] },
  ],

  ...breakProperties.map((property) => singlePropertyRule(property, `${property}:(normal|none|intersection)`, (value) => enumOrEscape(constants.gapRuleBreakValues, value))),

  ...ruleProperties.map((property) => singlePropertyRule(property, `${property}:[]`, (value) => h.bracket.cssvar.global(value))),

  ...insetProperties.map((property) => singlePropertyRule(property, `${property}:<num>`, (value, { theme }) => insetValue(theme, value))),

  ...visibilityItemsProperties.map((property) => singlePropertyRule(property, `${property}:(all|around|between|normal)`, (value) => enumOrEscape(constants.gapRuleVisibilityItemsValues, value))),

  singlePropertyRule("rule-overlap", "rule-overlap:(row-over-column|column-over-row)", (value) => enumOrEscape(constants.ruleOverlapValues, value)),

  ...colorProperties.map((property): Rule<Theme> => [new RegExp(`^${property}:(.+)$`), colorHandler(property), { autocomplete: `${property}:$colors` }]),

  ...styleProperties.map((property) => singlePropertyRule(property, `${property}:(solid|dashed|dotted|double)`, (value) => enumOrEscape(constants.borderStyleValues, value))),

  ...widthProperties.map((property) => singlePropertyRule(property, `${property}:<num>`, (value) => widthValue(value))),
];
