import { escapeRegExp, isStaticRule, type Rule, toArray } from "@teacss/core";
import { globalKeywords, makeStaticRules, type StaticRuleNames, type StaticRuleOptions, type StaticRuleValue } from "@teacss/rule-helpers";

const globalKeywordPattern = globalKeywords.join("|");
const globalKeywordSet = new Set<string>(globalKeywords);
const globalRuleNames = new WeakMap<object, string>();

function normalizeNames(names: StaticRuleNames): string[] {
  const nameList = typeof names === "string" || names === false ? [names] : names;
  return [...new Set(nameList.filter((name): name is string => typeof name === "string" && name.length > 0))];
}

export function makeGlobalRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): Rule[] {
  const ruleNames = normalizeNames(names);
  const staticValues = values.filter((value) => !globalKeywordSet.has(String(value)));
  const rules: Rule[] = makeStaticRules(names, staticValues, options);
  if (ruleNames.length === 0) return rules;

  const normalizedOptions = { ...options, property: options.property ?? ruleNames[0] };
  const existingAutocomplete = options.meta?.autocomplete;
  const autocomplete = typeof existingAutocomplete === "string" ? [existingAutocomplete] : (existingAutocomplete ?? []);
  const prefixes = options.meta?.prefix == null ? [""] : toArray(options.meta.prefix);

  for (const name of ruleNames) {
    const globalRule: Rule = [
      new RegExp(`^${escapeRegExp(name)}:(${globalKeywordPattern})$`),
      ([, value]) => makeStaticRules(name, [value], normalizedOptions)[0]?.[1],
      {
        ...options.meta,
        autocomplete: [...autocomplete, ...prefixes.map((prefix) => `${prefix}${name}:<globalKeyword>`)],
      },
    ];
    globalRuleNames.set(globalRule, name);
    rules.push(globalRule);
  }

  return rules;
}

function isRegisteredGlobalToken(token: string, names: ReadonlySet<string>): boolean {
  const separator = token.lastIndexOf(":");
  if (separator <= 0 || !globalKeywordSet.has(token.slice(separator + 1))) return false;
  return names.has(token.slice(0, separator));
}

/**
 * Keep preset-local arbitrary-value fallbacks from shadowing the exact global
 * rule that owns each property's conflict order. User rules are added after
 * this routing step and therefore retain normal dynamic-rule priority.
 */
export function routeGlobalKeywordsToExactRules<Theme extends object>(rules: readonly Rule<Theme>[]): Rule<Theme>[] {
  const names = new Set<string>();
  for (const rule of rules) {
    const name = globalRuleNames.get(rule);
    if (name != null) names.add(name);
  }

  return rules.map((rule) => {
    if (isStaticRule(rule) || globalRuleNames.has(rule)) return rule;
    const [matcher, handler, meta] = rule;
    const routedHandler: typeof handler = (match, context) => {
      if (isRegisteredGlobalToken(match[0], names)) return;
      return handler(match, context);
    };
    return meta == null ? [matcher, routedHandler] : [matcher, routedHandler, meta];
  });
}
