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
 * CSS Gaps Level 1 gap and gap decoration utilities. Bidirectional aggregate
 * forms such as `rule-color`, inset endpoint controls, and `rule-visibility-items`
 * intentionally stay out of presetStandard.
 */
export const gutters: Rule<Theme>[] = [
  ["column-rule", { "column-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],
  ["row-rule", { "row-rule": DEFAULT_GAP_RULE }, GAP_RULE_SHORTHAND_META],

  ...makeStaticRules("column-rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("row-rule-break", constants.gapRuleBreakValues),
  ...makeStaticRules("rule-overlap", constants.ruleOverlapValues),
  ...makeStaticRules("column-rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("row-rule-inset", constants.gapRuleInsetValues),
  ...makeStaticRules("column-rule-style", constants.borderStyleValues),
  ...makeStaticRules("row-rule-style", constants.borderStyleValues),
  ...makeStaticRules("column-rule-visibility-items", constants.gapRuleVisibilityItemsValues),
  ...makeStaticRules("row-rule-visibility-items", constants.gapRuleVisibilityItemsValues),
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

  [/^column-rule:(.+)$/, ([, v]) => ({ "column-rule": h.bracket.cssvar.global(v) }), { autocomplete: "column-rule:[]" }],
  [/^row-rule:(.+)$/, ([, v]) => ({ "row-rule": h.bracket.cssvar.global(v) }), { autocomplete: "row-rule:[]" }],

  [/^column-rule-break:(.+)$/, ([, v]) => ({ "column-rule-break": h.bracket.cssvar(v) }), { autocomplete: "column-rule-break:[]" }],
  [/^row-rule-break:(.+)$/, ([, v]) => ({ "row-rule-break": h.bracket.cssvar(v) }), { autocomplete: "row-rule-break:[]" }],
  [/^rule-overlap:(.+)$/, ([, v]) => ({ "rule-overlap": h.bracket.cssvar(v) }), { autocomplete: "rule-overlap:[]" }],

  [/^column-rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "column-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "column-rule-inset:<num>" }],
  [/^row-rule-inset:(.+)$/, (([, v]: string[], { theme }: RuleContext<Theme>) => ({ "row-rule-inset": spacingScale(theme, v) })) as never, { autocomplete: "row-rule-inset:<num>" }],

  [/^column-rule-visibility-items:(.+)$/, ([, v]) => ({ "column-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "column-rule-visibility-items:[]" }],
  [/^row-rule-visibility-items:(.+)$/, ([, v]) => ({ "row-rule-visibility-items": h.bracket.cssvar(v) }), { autocomplete: "row-rule-visibility-items:[]" }],

  [/^column-rule-color:(.+)$/, colorHandler("column-rule-color"), { autocomplete: "column-rule-color:$colors" }],
  [/^row-rule-color:(.+)$/, colorHandler("row-rule-color"), { autocomplete: "row-rule-color:$colors" }],

  [/^column-rule-style:(.+)$/, ([, v]) => ({ "column-rule-style": h.bracket.cssvar(v) }), { autocomplete: "column-rule-style:[]" }],
  [/^row-rule-style:(.+)$/, ([, v]) => ({ "row-rule-style": h.bracket.cssvar(v) }), { autocomplete: "row-rule-style:[]" }],

  [/^column-rule-width:(.+)$/, ([, v]) => ({ "column-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "column-rule-width:<num>" }],
  [/^row-rule-width:(.+)$/, ([, v]) => ({ "row-rule-width": h.bracket.cssvar.px(v) }), { autocomplete: "row-rule-width:<num>" }],
];
