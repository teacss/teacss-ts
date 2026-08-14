import { type Rule, type RuleContext } from "@teacss/core";
import { h, makeArbitraryValueRule, makeGlobalRules, makeGlobalValueRule, makeStaticRules } from "@teacss/rule-helpers";
import { isCssLengthValue, isNegativeNumericLiteral, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import * as constants from "../constants";
import { colorHandler, resolveStandardThemeVariable } from "../helpers";
import type { Theme } from "../types";

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveStandardThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

function gapValue(theme: Theme, size: string, maxComponents: number): string | number | undefined {
  const indirect = h.cssvar.global(size);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(size);
  if (arbitrary != null) {
    // Raw escape hatch: structural checks plus the native component budget.
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length >= 1 && components.length <= maxComponents ? arbitrary : undefined;
  }
  if (size.startsWith("-") || /rpx$/i.test(size)) return;
  return spacingScale(theme, size);
}

// Bare `<line-width>` entries are nonnegative lengths. Brackets stay raw so
// future CSS grammar can pass through without another Standard vocabulary edit.
function ruleWidthValue(value: string, theme: Theme): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return arbitrary;
  // Spacing theme keys resolve like border-width.
  const themed = resolveStandardThemeVariable(theme, "spacing", value);
  if (themed != null) return themed;
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const resolved = h.px(value);
  return resolved != null && isCssLengthValue(String(resolved)) && !isNegativeNumericLiteral(String(resolved)) ? resolved : undefined;
}

function insetEndpointValue(theme: Theme, value: string): string | number | undefined {
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return splitTopLevelWhitespace(arbitrary).length === 1 ? arbitrary : undefined;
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
  return [...makeGlobalRules(token, constants.gapRuleInsetValues, { property }), [matcher, ([, value]: string[], { theme }: RuleContext<Theme>) => ({ [property]: resolveValue(theme, value) }), { autocomplete: `${token}:<num>` }]];
}

/**
 * CSS Gaps Level 1 gap and gap decoration utilities. Aggregate `rule*`
 * shorthands apply the same decoration value to both column and row rules.
 * Nested component-endpoint controls (for example, cap-start or junction-end)
 * stay out of presetStandard until the draft settles; whole-rule start/end and
 * the cap/junction component shorthands remain explicit supported boundaries.
 */
export const gutters: Rule<Theme>[] = [
  ...makeGlobalRules("rule-break", constants.gapRuleBreakValues),
  ...makeGlobalRules("rule-column-break", constants.gapRuleBreakValues, { property: "column-rule-break" }),
  ...makeGlobalRules("rule-row-break", constants.gapRuleBreakValues, { property: "row-rule-break" }),
  ...makeGlobalRules("rule-overlap", constants.ruleOverlapValues),
  ...makeGlobalRules("rule-inset", constants.gapRuleInsetValues),
  ...makeGlobalRules("rule-column-inset", constants.gapRuleInsetValues, { property: "column-rule-inset" }),
  ...makeGlobalRules("rule-row-inset", constants.gapRuleInsetValues, { property: "row-rule-inset" }),
  ...makeGlobalRules("rule-style", constants.borderStyleValues),
  ...makeGlobalRules("rule-column-style", constants.borderStyleValues, { property: "column-rule-style" }),
  ...makeGlobalRules("rule-row-style", constants.borderStyleValues, { property: "row-rule-style" }),
  ...makeGlobalRules("rule-vis", constants.gapRuleVisibilityItemsValues, { property: "rule-visibility-items" }),
  ...makeGlobalRules("rule-column-vis", constants.gapRuleVisibilityItemsValues, { property: "column-rule-visibility-items" }),
  ...makeGlobalRules("rule-row-vis", constants.gapRuleVisibilityItemsValues, { property: "row-rule-visibility-items" }),
  ...makeGlobalRules("rule-width", constants.gapRuleWidthValues),
  ...makeGlobalRules("rule-column-width", constants.gapRuleWidthValues, { property: "column-rule-width" }),
  ...makeGlobalRules("rule-row-width", constants.gapRuleWidthValues, { property: "row-rule-width" }),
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

  [/^rule-width:(.+)$/, ([, v], { theme }: RuleContext<Theme>) => ({ "rule-width": ruleWidthValue(v, theme) }), { autocomplete: "rule-width:<num>" }],
  [/^rule-column-width:(.+)$/, ([, v], { theme }: RuleContext<Theme>) => ({ "column-rule-width": ruleWidthValue(v, theme) }), { autocomplete: "rule-column-width:<num>" }],
  [/^rule-row-width:(.+)$/, ([, v], { theme }: RuleContext<Theme>) => ({ "row-rule-width": ruleWidthValue(v, theme) }), { autocomplete: "rule-row-width:<num>" }],
];
