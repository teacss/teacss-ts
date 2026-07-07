import { type CSSEntries, LAYER_PRIMITIVES, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const DEFAULT_GAP_RULE = "1px solid var(--color-border, #D9D9D9)";
const GAP_RULE_SHORTHAND_META = { layer: LAYER_PRIMITIVES };
const gapProperties = {
  gap: "gap",
  "gap-x": "column-gap",
  "gap-y": "row-gap",
} as const;

function spacingScale(theme: Theme, size: string): string | number | undefined {
  return resolveThemeVariable(theme, "spacing", size) ?? h.bracket.cssvar.spacing.global.rem(size);
}

/**
 * CSS Gaps Level 1 gap and gap decoration utilities. Aggregate `rule*`
 * shorthands apply the same decoration value to both column and row rules.
 * Inset endpoint controls stay out of presetStandard until the draft settles.
 */
export const gutters: Rule<Theme>[] = [
  ["rule", { rule: DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],
  ["rule-x", { "column-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],
  ["rule-y", { "row-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],

  ...makeStaticRules("rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("rule-x-break", constants.gapRuleBreakValues, { property: "column-rule-break" }),
  ...makeStaticRules("rule-y-break", constants.gapRuleBreakValues, { property: "row-rule-break" }),
  ...makeStaticRules("rule-overlap", constants.ruleOverlapValues),
  ...makeStaticRules("rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("rule-x-inset", constants.gapRuleInsetValues, { property: "column-rule-inset" }),
  ...makeStaticRules("rule-y-inset", constants.gapRuleInsetValues, { property: "row-rule-inset" }),
  ...makeStaticRules("rule-style", constants.borderStyleValues),
  ...makeStaticRules("rule-x-style", constants.borderStyleValues, { property: "column-rule-style" }),
  ...makeStaticRules("rule-y-style", constants.borderStyleValues, { property: "row-rule-style" }),
  ...makeStaticRules("rule-visibility-items", constants.gapRuleVisibilityItemsValues),
  ...makeStaticRules("rule-x-visibility-items", constants.gapRuleVisibilityItemsValues, { property: "column-rule-visibility-items" }),
  ...makeStaticRules("rule-y-visibility-items", constants.gapRuleVisibilityItemsValues, { property: "row-rule-visibility-items" }),
  ...makeStaticRules("rule-width", constants.gapRuleWidthValues),
  ...makeStaticRules("rule-x-width", constants.gapRuleWidthValues, { property: "column-rule-width" }),
  ...makeStaticRules("rule-y-width", constants.gapRuleWidthValues, { property: "row-rule-width" }),

  [
    /^(gap|gap-x|gap-y):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      return [[gapProperties[prefix as keyof typeof gapProperties], v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(gap-x|gap-y):<num>"] },
  ],

  [/^rule:(.+)$/, ([, v]) => ({ rule: h.bracket.cssvar.global(v) }), { autocomplete: "rule:[]" }],
  [/^rule-x:(.+)$/, ([, v]) => ({ "column-rule": h.bracket.cssvar.global(v) }), { autocomplete: "rule-x:[]" }],
  [/^rule-y:(.+)$/, ([, v]) => ({ "row-rule": h.bracket.cssvar.global(v) }), { autocomplete: "rule-y:[]" }],

  [/^rule-break:(.+)$/, ([, v]) => ({ "rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-break:[]" }],
  [/^rule-x-break:(.+)$/, ([, v]) => ({ "column-rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-x-break:[]" }],
  [/^rule-y-break:(.+)$/, ([, v]) => ({ "row-rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-y-break:[]" }],
  [/^rule-overlap:(.+)$/, ([, v]) => ({ "rule-overlap": h.bracket.cssvar(v) }), { autocomplete: "rule-overlap:[]" }],

  [/^rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-inset:<num>" }],
  [/^rule-x-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-x-inset:<num>" }],
  [/^rule-y-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-y-inset:<num>" }],

  [/^rule-visibility-items:(.+)$/, ([, v]) => ({ "rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-visibility-items:[]" }],
  [/^rule-x-visibility-items:(.+)$/, ([, v]) => ({ "column-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-x-visibility-items:[]" }],
  [/^rule-y-visibility-items:(.+)$/, ([, v]) => ({ "row-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-y-visibility-items:[]" }],

  [/^rule-color:(.+)$/, colorHandler("rule-color"), { autocomplete: "rule-color:$colors" }],
  [/^rule-x-color:(.+)$/, colorHandler("column-rule-color"), { autocomplete: "rule-x-color:$colors" }],
  [/^rule-y-color:(.+)$/, colorHandler("row-rule-color"), { autocomplete: "rule-y-color:$colors" }],

  [/^rule-style:(.+)$/, ([, v]) => ({ "rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-style:[]" }],
  [/^rule-x-style:(.+)$/, ([, v]) => ({ "column-rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-x-style:[]" }],
  [/^rule-y-style:(.+)$/, ([, v]) => ({ "row-rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-y-style:[]" }],

  [/^rule-width:(.+)$/, ([, v]) => ({ "rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-width:<num>" }],
  [/^rule-x-width:(.+)$/, ([, v]) => ({ "column-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-x-width:<num>" }],
  [/^rule-y-width:(.+)$/, ([, v]) => ({ "row-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-y-width:<num>" }],
];
