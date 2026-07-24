import type { StaticRule } from "@teacss/core";
import { globalKeywords, makeStaticRules, type StaticRuleNames, type StaticRuleOptions, type StaticRuleValue } from "@teacss/rule-helpers";

export function makeGlobalStaticRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): StaticRule[] {
  return makeStaticRules(names, [...values, ...globalKeywords], options);
}
