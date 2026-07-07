import { type CSSEntries, LAYER_PRIMITIVES, type Rule, type RuleContext } from "@teacss/core";
import * as constants from "../constants";
import { colorHandler, h, makeStaticRules, resolveThemeVariable } from "../helpers";
import type { Theme } from "../types";

const DEFAULT_GAP_RULE = "1px solid var(--color-border, #D9D9D9)";
const GAP_RULE_SHORTHAND_META = { layer: LAYER_PRIMITIVES };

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
  ["column-rule", { "column-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],
  ["row-rule", { "row-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],

  ...makeStaticRules("rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("column-rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("row-rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("rule-overlap", constants.ruleOverlapValues),
  ...makeStaticRules("rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("column-rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("row-rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("rule-style", constants.borderStyleValues),
  ...makeStaticRules("column-rule-style", constants.borderStyleValues),
  ...makeStaticRules("row-rule-style", constants.borderStyleValues),
  ...makeStaticRules("rule-visibility-items", constants.gapRuleVisibilityItemsValues),
  ...makeStaticRules("column-rule-visibility-items", constants.gapRuleVisibilityItemsValues),
  ...makeStaticRules("row-rule-visibility-items", constants.gapRuleVisibilityItemsValues),
  ...makeStaticRules("rule-width", constants.gapRuleWidthValues),
  ...makeStaticRules("column-rule-width", constants.gapRuleWidthValues),
  ...makeStaticRules("row-rule-width", constants.gapRuleWidthValues),

  [
    /^(gap|column-gap|row-gap):(.+)$/,
    (([, prefix, size]: string[], { theme }: RuleContext<Theme>): CSSEntries | undefined => {
      const v = size === "normal" ? "normal" : spacingScale(theme, size);
      if (v == null) return;
      return [[prefix, v]];
    }) as never,
    { autocomplete: ["gap:$spacing", "gap:<num>", "gap:normal", "(column-gap|row-gap):<num>"] },
  ],

  [/^rule:(.+)$/, ([, v]) => ({ rule: h.bracket.cssvar.global(v) }), { autocomplete: "rule:[]" }],
  [/^column-rule:(.+)$/, ([, v]) => ({ "column-rule": h.bracket.cssvar.global(v) }), { autocomplete: "column-rule:[]" }],
  [/^row-rule:(.+)$/, ([, v]) => ({ "row-rule": h.bracket.cssvar.global(v) }), { autocomplete: "row-rule:[]" }],

  [/^rule-break:(.+)$/, ([, v]) => ({ "rule-break": h.bracket.cssvar(v) }), { autocomplete: "rule-break:[]" }],
  [/^column-rule-break:(.+)$/, ([, v]) => ({ "column-rule-break": h.bracket.cssvar(v) }), { autocomplete: "column-rule-break:[]" }],
  [/^row-rule-break:(.+)$/, ([, v]) => ({ "row-rule-break": h.bracket.cssvar(v) }), { autocomplete: "row-rule-break:[]" }],
  [/^rule-overlap:(.+)$/, ([, v]) => ({ "rule-overlap": h.bracket.cssvar(v) }), { autocomplete: "rule-overlap:[]" }],

  [/^rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "rule-inset:<num>" }],
  [/^column-rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "column-rule-inset:<num>" }],
  [/^row-rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "row-rule-inset:<num>" }],

  [/^rule-visibility-items:(.+)$/, ([, v]) => ({ "rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "rule-visibility-items:[]" }],
  [/^column-rule-visibility-items:(.+)$/, ([, v]) => ({ "column-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "column-rule-visibility-items:[]" }],
  [/^row-rule-visibility-items:(.+)$/, ([, v]) => ({ "row-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "row-rule-visibility-items:[]" }],

  [/^rule-color:(.+)$/, colorHandler("rule-color"), { autocomplete: "rule-color:$colors" }],
  [/^column-rule-color:(.+)$/, colorHandler("column-rule-color"), { autocomplete: "column-rule-color:$colors" }],
  [/^row-rule-color:(.+)$/, colorHandler("row-rule-color"), { autocomplete: "row-rule-color:$colors" }],

  [/^rule-style:(.+)$/, ([, v]) => ({ "rule-style": h.bracket.cssvar(v) }), { autocomplete: "rule-style:[]" }],
  [/^column-rule-style:(.+)$/, ([, v]) => ({ "column-rule-style": h.bracket.cssvar(v) }), { autocomplete: "column-rule-style:[]" }],
  [/^row-rule-style:(.+)$/, ([, v]) => ({ "row-rule-style": h.bracket.cssvar(v) }), { autocomplete: "row-rule-style:[]" }],

  [/^rule-width:(.+)$/, ([, v]) => ({ "rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "rule-width:<num>" }],
  [/^column-rule-width:(.+)$/, ([, v]) => ({ "column-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "column-rule-width:<num>" }],
  [/^row-rule-width:(.+)$/, ([, v]) => ({ "row-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "row-rule-width:<num>" }],
];
