import type { StaticRule } from "@teacss/core";
import { globalKeywords, makeStaticRules, type StaticRuleNames, type StaticRuleOptions, type StaticRuleValue } from "@teacss/rule-helpers";

type GlobalKeyword = (typeof globalKeywords)[number];

export function withGlobalKeywords<T extends StaticRuleValue>(values: readonly T[]): readonly (T | GlobalKeyword)[] {
  return [...values, ...globalKeywords];
}

export function makeGlobalStaticRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): StaticRule[] {
  return makeStaticRules(names, withGlobalKeywords(values), options);
}
