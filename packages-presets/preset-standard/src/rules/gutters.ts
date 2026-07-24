import { type Rule, type RuleContext } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import * as constants from "../constants";
import { colorHandler, makeGlobalStaticRules, resolveThemeVariable } from "../helpers";
import { isNonnegativeCssLengthPercentageValue, splitTopLevelWhitespace } from "../helpers/css-value-syntax";
import type { Theme } from "../types";

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

function gapValue(theme: Theme, size: string, maxComponents: number): string | number | undefined {
  const indirect = h.cssvar(size) ?? h.global(size);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(size);
  if (arbitrary != null) {
    if (h.global(arbitrary) != null) return arbitrary;
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length >= 1 && components.length <= maxComponents && components.every(isNonnegativeCssLengthPercentageValue) ? arbitrary : undefined;
  }
  if (size.startsWith("-") || /rpx$/i.test(size)) return;
  return spacingScale(theme, size);
}

function insetEndpointValue(theme: Theme, value: string): string | number | undefined {
  if (value.startsWith("[") && value.includes("_")) return;
  return spacingScale(theme, value);
}

const insetShorthandDefinitions = [
  ["rule-inset-cap", "rule-inset-cap", /^rule-inset-cap:(.+)$/],
  ["rule-column-inset-cap", "column-rule-inset-cap", /^rule-column-inset-cap:(.+)$/],
  ["rule-row-inset-cap", "row-rule-inset-cap", /^rule-row-inset-cap:(.+)$/],
  ["rule-inset-junction", "rule-inset-junction", /^rule-inset-junction:(.+)$/],
  ["rule-column-inset-junction", "column-rule-inset-junction", /^rule-column-inset-junction:(.+)$/],
  ["rule-row-inset-junction", "row-rule-inset-junction", /^rule-row-inset-junction:(.+)$/],
] as const;

const insetEndpointDefinitions = [
  ["rule-inset-start", "rule-inset-start", /^rule-inset-start:(.+)$/],
  ["rule-column-inset-start", "column-rule-inset-start", /^rule-column-inset-start:(.+)$/],
  ["rule-row-inset-start", "row-rule-inset-start", /^rule-row-inset-start:(.+)$/],
  ["rule-inset-end", "rule-inset-end", /^rule-inset-end:(.+)$/],
  ["rule-column-inset-end", "column-rule-inset-end", /^rule-column-inset-end:(.+)$/],
  ["rule-row-inset-end", "row-rule-inset-end", /^rule-row-inset-end:(.+)$/],
] as const;

function insetComponentRules(token: string, property: string, matcher: RegExp, resolveValue: typeof spacingScale): Rule<Theme>[] {
  return [...makeGlobalStaticRules(token, constants.gapRuleInsetValues, { property }), [matcher, ([, value]: string[], { theme }: RuleContext<Theme>) => ({ [property]: resolveValue(theme, value) }), { autocomplete: `${token}:<num>` }]];
}

/**
 * CSS Gaps Level 1 gap and gap decoration utilities. Aggregate `rule*`
 * shorthands apply the same decoration value to both column and row rules.
 * Nested component-endpoint controls (for example, cap-start or junction-end)
 * stay out of presetStandard until the draft settles; whole-rule start/end and
 * the cap/junction component shorthands remain explicit supported boundaries.
 */
export const gutters: Rule<Theme>[] = [
  ...makeGlobalStaticRules("rule-break", constants.gapRuleBreakValues),
  ...makeGlobalStaticRules("rule-column-break", constants.gapRuleBreakValues, { property: "column-rule-break" }),
  ...makeGlobalStaticRules("rule-row-break", constants.gapRuleBreakValues, { property: "row-rule-break" }),
  ...makeGlobalStaticRules("rule-overlap", constants.ruleOverlapValues),
  ...makeGlobalStaticRules("rule-inset", constants.gapRuleInsetValues),
  ...makeGlobalStaticRules("rule-column-inset", constants.gapRuleInsetValues, { property: "column-rule-inset" }),
  ...makeGlobalStaticRules("rule-row-inset", constants.gapRuleInsetValues, { property: "row-rule-inset" }),
  ...makeGlobalStaticRules("rule-style", constants.borderStyleValues),
  ...makeGlobalStaticRules("rule-column-style", constants.borderStyleValues, { property: "column-rule-style" }),
  ...makeGlobalStaticRules("rule-row-style", constants.borderStyleValues, { property: "row-rule-style" }),
  ...makeGlobalStaticRules("rule-vis", constants.gapRuleVisibilityItemsValues, { property: "rule-visibility-items" }),
  ...makeGlobalStaticRules("rule-column-vis", constants.gapRuleVisibilityItemsValues, { property: "column-rule-visibility-items" }),
  ...makeGlobalStaticRules("rule-row-vis", constants.gapRuleVisibilityItemsValues, { property: "row-rule-visibility-items" }),
  ...makeGlobalStaticRules("rule-width", constants.gapRuleWidthValues),
  ...makeGlobalStaticRules("rule-column-width", constants.gapRuleWidthValues, { property: "column-rule-width" }),
  ...makeGlobalStaticRules("rule-row-width", constants.gapRuleWidthValues, { property: "row-rule-width" }),
  ...makeStaticRules("gap", ["normal"]),
  ...makeStaticRules("gap-column", ["normal"], { property: "column-gap" }),
  ...makeStaticRules("gap-row", ["normal"], { property: "row-gap" }),

  [/^gap:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ gap: gapValue(theme, v, 2) }), { autocomplete: ["gap:$spacing", "gap:<num>"] }],
  [/^gap-column:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-gap": gapValue(theme, v, 1) }), { autocomplete: "gap-column:<num>" }],
  [/^gap-row:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-gap": gapValue(theme, v, 1) }), { autocomplete: "gap-row:<num>" }],

  makeGlobalValueRule(/^rule:(.+)$/, "rule", "rule:[]"),
  makeGlobalValueRule(/^rule-column:(.+)$/, "column-rule", "rule-column:[]"),
  makeGlobalValueRule(/^rule-row:(.+)$/, "row-rule", "rule-row:[]"),

  makeArbitraryValueRule(/^rule-break:(.+)$/, "rule-break", "rule-break:[]"),
  makeArbitraryValueRule(/^rule-column-break:(.+)$/, "column-rule-break", "rule-column-break:[]"),
  makeArbitraryValueRule(/^rule-row-break:(.+)$/, "row-rule-break", "rule-row-break:[]"),
  makeArbitraryValueRule(/^rule-overlap:(.+)$/, "rule-overlap", "rule-overlap:[]"),

  [/^rule-inset:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ "rule-inset": spacingScale(theme, v) }), { autocomplete: "rule-inset:<num>" }],
  [/^rule-column-inset:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-rule-inset": spacingScale(theme, v) }), { autocomplete: "rule-column-inset:<num>" }],
  [/^rule-row-inset:(.+)$/, ([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-rule-inset": spacingScale(theme, v) }), { autocomplete: "rule-row-inset:<num>" }],

  ...insetShorthandDefinitions.flatMap(([token, property, matcher]) => insetComponentRules(token, property, matcher, spacingScale)),
  ...insetEndpointDefinitions.flatMap(([token, property, matcher]) => insetComponentRules(token, property, matcher, insetEndpointValue)),

  makeArbitraryValueRule(/^rule-vis:(.+)$/, "rule-visibility-items", "rule-vis:[]"),
  makeArbitraryValueRule(/^rule-column-vis:(.+)$/, "column-rule-visibility-items", "rule-column-vis:[]"),
  makeArbitraryValueRule(/^rule-row-vis:(.+)$/, "row-rule-visibility-items", "rule-row-vis:[]"),

  [/^rule-color:(.+)$/, colorHandler("rule-color"), { autocomplete: "rule-color:$colors" }],
  [/^rule-column-color:(.+)$/, colorHandler("column-rule-color"), { autocomplete: "rule-column-color:$colors" }],
  [/^rule-row-color:(.+)$/, colorHandler("row-rule-color"), { autocomplete: "rule-row-color:$colors" }],

  makeArbitraryValueRule(/^rule-style:(.+)$/, "rule-style", "rule-style:[]"),
  makeArbitraryValueRule(/^rule-column-style:(.+)$/, "column-rule-style", "rule-column-style:[]"),
  makeArbitraryValueRule(/^rule-row-style:(.+)$/, "row-rule-style", "rule-row-style:[]"),

  [/^rule-width:(.+)$/, ([, v]) => ({ "rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-width:<num>" }],
  [/^rule-column-width:(.+)$/, ([, v]) => ({ "column-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-column-width:<num>" }],
  [/^rule-row-width:(.+)$/, ([, v]) => ({ "row-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-row-width:<num>" }],
];
