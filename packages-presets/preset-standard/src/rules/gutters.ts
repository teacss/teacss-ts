import { type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeShorthandRules, makeStaticRules, resolveThemeVariable } from "../helpers";
import * as primitives from "../primitives";
import type { Theme } from "../types";

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

function insetValue(theme: Theme, value: string, allowPair: boolean): string | number | undefined {
  if (!allowPair && value.startsWith("[") && value.includes("_")) return undefined;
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
  ["rule-column-inset-cap-start", "column-rule-inset-cap-start", /^rule-column-inset-cap-start:(.+)$/],
  ["rule-row-inset-cap-start", "row-rule-inset-cap-start", /^rule-row-inset-cap-start:(.+)$/],
  ["rule-column-inset-cap-end", "column-rule-inset-cap-end", /^rule-column-inset-cap-end:(.+)$/],
  ["rule-row-inset-cap-end", "row-rule-inset-cap-end", /^rule-row-inset-cap-end:(.+)$/],
  ["rule-column-inset-junction-start", "column-rule-inset-junction-start", /^rule-column-inset-junction-start:(.+)$/],
  ["rule-row-inset-junction-start", "row-rule-inset-junction-start", /^rule-row-inset-junction-start:(.+)$/],
  ["rule-column-inset-junction-end", "column-rule-inset-junction-end", /^rule-column-inset-junction-end:(.+)$/],
  ["rule-row-inset-junction-end", "row-rule-inset-junction-end", /^rule-row-inset-junction-end:(.+)$/],
  ["rule-inset-start", "rule-inset-start", /^rule-inset-start:(.+)$/],
  ["rule-column-inset-start", "column-rule-inset-start", /^rule-column-inset-start:(.+)$/],
  ["rule-row-inset-start", "row-rule-inset-start", /^rule-row-inset-start:(.+)$/],
  ["rule-inset-end", "rule-inset-end", /^rule-inset-end:(.+)$/],
  ["rule-column-inset-end", "column-rule-inset-end", /^rule-column-inset-end:(.+)$/],
  ["rule-row-inset-end", "row-rule-inset-end", /^rule-row-inset-end:(.+)$/],
] as const;

function insetEndpointRules(token: string, property: string, matcher: RegExp, allowPair = false): Rule<Theme>[] {
  return [...makeStaticRules(token, constants.gapRuleInsetValues, { property }), [matcher, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ [property]: insetValue(theme, v, allowPair) })) as never, { autocomplete: `${token}:<num>` }]];
}

/**
 * CSS Gaps Level 1 gap and gap decoration utilities. Aggregate `rule*`
 * shorthands apply the same decoration value to both column and row rules.
 * Inset endpoint controls stay out of presetStandard until the draft settles.
 */
export const gutters: Rule<Theme>[] = [
  ...makeShorthandRules("rule", primitives.borderValue),

  ...makeStaticRules("rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("rule-column-break", constants.gapRuleBreakValues, { property: "column-rule-break" }),
  ...makeStaticRules("rule-row-break", constants.gapRuleBreakValues, { property: "row-rule-break" }),
  ...makeStaticRules("rule-overlap", constants.ruleOverlapValues),
  ...makeStaticRules("rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("rule-column-inset", constants.gapRuleInsetValues, { property: "column-rule-inset" }),
  ...makeStaticRules("rule-row-inset", constants.gapRuleInsetValues, { property: "row-rule-inset" }),
  ...makeStaticRules("rule-style", constants.borderStyleValues),
  ...makeStaticRules("rule-column-style", constants.borderStyleValues, { property: "column-rule-style" }),
  ...makeStaticRules("rule-row-style", constants.borderStyleValues, { property: "row-rule-style" }),
  ...makeStaticRules("rule-vis", constants.gapRuleVisibilityItemsValues, { property: "rule-visibility-items" }),
  ...makeStaticRules("rule-column-vis", constants.gapRuleVisibilityItemsValues, { property: "column-rule-visibility-items" }),
  ...makeStaticRules("rule-row-vis", constants.gapRuleVisibilityItemsValues, { property: "row-rule-visibility-items" }),
  ...makeStaticRules("rule-width", constants.gapRuleWidthValues),
  ...makeStaticRules("rule-column-width", constants.gapRuleWidthValues, { property: "column-rule-width" }),
  ...makeStaticRules("rule-row-width", constants.gapRuleWidthValues, { property: "row-rule-width" }),
  ...makeStaticRules("gap", ["normal"]),
  ...makeStaticRules("gap-column", ["normal"], { property: "column-gap" }),
  ...makeStaticRules("gap-row", ["normal"], { property: "row-gap" }),

  [/^gap:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ gap: spacingScale(theme, v) })) as never, { autocomplete: ["gap:$spacing", "gap:<num>"] }],
  [/^gap-column:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-gap": spacingScale(theme, v) })) as never, { autocomplete: "gap-column:<num>" }],
  [/^gap-row:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-gap": spacingScale(theme, v) })) as never, { autocomplete: "gap-row:<num>" }],

  [/^rule:(.+)$/, ([, v]) => ({ rule: h.bracket.cssvar.global(v) }), { autocomplete: "rule:[]" }],
  [/^rule-column:(.+)$/, ([, v]) => ({ "column-rule": h.bracket.cssvar.global(v) }), { autocomplete: "rule-column:[]" }],
  [/^rule-row:(.+)$/, ([, v]) => ({ "row-rule": h.bracket.cssvar.global(v) }), { autocomplete: "rule-row:[]" }],

  [/^rule-break:(.+)$/, ([, v]) => ({ "rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-break:[]" }],
  [/^rule-column-break:(.+)$/, ([, v]) => ({ "column-rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-column-break:[]" }],
  [/^rule-row-break:(.+)$/, ([, v]) => ({ "row-rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-row-break:[]" }],
  [/^rule-overlap:(.+)$/, ([, v]) => ({ "rule-overlap": h.bracket.cssvar(v) }), { autocomplete: "rule-overlap:[]" }],

  [/^rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-inset:<num>" }],
  [/^rule-column-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-column-inset:<num>" }],
  [/^rule-row-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-row-inset:<num>" }],

  ...insetShorthandDefinitions.flatMap(([token, property, matcher]) => insetEndpointRules(token, property, matcher, true)),
  ...insetEndpointDefinitions.flatMap(([token, property, matcher]) => insetEndpointRules(token, property, matcher)),

  [/^rule-vis:(.+)$/, ([, v]) => ({ "rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-vis:[]" }],
  [/^rule-column-vis:(.+)$/, ([, v]) => ({ "column-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-column-vis:[]" }],
  [/^rule-row-vis:(.+)$/, ([, v]) => ({ "row-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-row-vis:[]" }],

  [/^rule-color:(.+)$/, colorHandler("rule-color"), { autocomplete: "rule-color:$colors" }],
  [/^rule-column-color:(.+)$/, colorHandler("column-rule-color"), { autocomplete: "rule-column-color:$colors" }],
  [/^rule-row-color:(.+)$/, colorHandler("row-rule-color"), { autocomplete: "rule-row-color:$colors" }],

  [/^rule-style:(.+)$/, ([, v]) => ({ "rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-style:[]" }],
  [/^rule-column-style:(.+)$/, ([, v]) => ({ "column-rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-column-style:[]" }],
  [/^rule-row-style:(.+)$/, ([, v]) => ({ "row-rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-row-style:[]" }],

  [/^rule-width:(.+)$/, ([, v]) => ({ "rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-width:<num>" }],
  [/^rule-column-width:(.+)$/, ([, v]) => ({ "column-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-column-width:<num>" }],
  [/^rule-row-width:(.+)$/, ([, v]) => ({ "row-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-row-width:<num>" }],
];
