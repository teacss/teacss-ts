import type { DynamicRule, RuleMeta } from "@teacss/core";
import { bracket, cssvar, global as globalValue } from "./standard-value-resolvers";

type RuleAutocomplete = NonNullable<RuleMeta["autocomplete"]>;

function arbitraryValue(value: string): string | undefined {
  return bracket(value) ?? cssvar(value);
}

function arbitraryOrGlobalValue(value: string): string | undefined {
  return arbitraryValue(value) ?? globalValue(value);
}

/** Create a dynamic fallback whose first capture accepts TeaCSS bracket values and CSS variables. */
export function makeArbitraryValueRule<Theme extends object = object>(matcher: RegExp, property: string, autocomplete: RuleAutocomplete): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: arbitraryValue(value) }), { autocomplete }];
}

/** Create a dynamic fallback whose first capture also accepts CSS-wide global keywords. */
export function makeGlobalValueRule<Theme extends object = object>(matcher: RegExp, property: string, autocomplete: RuleAutocomplete): DynamicRule<Theme> {
  return [matcher, ([, value]) => ({ [property]: arbitraryOrGlobalValue(value) }), { autocomplete }];
}
