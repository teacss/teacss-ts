import { escapeRegExp, isStaticRule, type Rule, type RuleMeta, toArray } from "@teacss/core";
import { globalKeywords } from "./constants";
import { bracket, cssvar } from "./standard-value-resolvers";
import { createStaticRuleBodyResolver, makeStaticRules, normalizeStaticRuleNames, type StaticRuleNames, type StaticRuleOptions, type StaticRuleValue } from "./static-rule-builders";

const globalKeywordPattern = globalKeywords.join("|");
const globalKeywordSet = new Set<string>(globalKeywords);
const globalRuleName = Symbol.for("@teacss/rule-helpers/global-rule-name");

type GlobalRuleMeta = RuleMeta & {
  [globalRuleName]?: string;
};

function getGlobalRuleName<Theme extends object>(rule: Rule<Theme>): string | undefined {
  return (rule[2] as GlobalRuleMeta | undefined)?.[globalRuleName];
}

function literalRulePrefix(matcher: RegExp): string | undefined {
  if (matcher.flags) return;
  const source = matcher.source;
  if (!source.startsWith("^")) return;

  let end = 1;
  while (end < source.length && /[A-Za-z0-9_-]/.test(source[end])) end++;
  return source[end] === ":" ? source.slice(1, end) : undefined;
}

/**
 * Build static enum rules plus one exact dynamic CSS-wide-keyword rule per
 * property name. Exact global rules preserve the enum rule's property,
 * value-map, metadata, and conflict position without expanding every keyword
 * into the static rule map.
 */
export function makeGlobalRules(names: StaticRuleNames, values: readonly StaticRuleValue[], options: StaticRuleOptions = {}): Rule[] {
  const nameList = typeof names === "string" || names === false ? [names] : names;
  const ruleNames = normalizeStaticRuleNames(nameList.filter((name): name is string => typeof name === "string"));
  const staticValues = values.filter((value) => !globalKeywordSet.has(String(value)));
  const rules: Rule[] = makeStaticRules(names, staticValues, options);
  if (ruleNames.length === 0) return rules;

  const bodyFor = createStaticRuleBodyResolver(options.property ?? ruleNames[0], options.valueMap);
  const existingAutocomplete = options.meta?.autocomplete;
  const autocomplete = typeof existingAutocomplete === "string" ? [existingAutocomplete] : (existingAutocomplete ?? []);
  const prefixes = options.meta?.prefix == null ? [""] : toArray(options.meta.prefix);

  for (const name of ruleNames) {
    const meta: GlobalRuleMeta = {
      ...options.meta,
      autocomplete: [...autocomplete, ...prefixes.map((prefix) => `${prefix}${name}:<globalKeyword>`)],
      [globalRuleName]: name,
    };
    const globalRule: Rule = [new RegExp(`^${escapeRegExp(name)}:(${globalKeywordPattern})$`), ([, value]) => bodyFor(value), meta];
    rules.push(globalRule);
  }

  if (options.escapeHatch) {
    const property = (options.property ?? ruleNames[0] ?? "").trim();
    if (!property) throw new Error("escapeHatch requires a rule name or property");
    for (const name of ruleNames) {
      const meta: RuleMeta = {
        ...options.meta,
        autocomplete: [...autocomplete, ...prefixes.map((prefix) => `${prefix}${name}:[]`)],
      };
      rules.push([new RegExp(`^${escapeRegExp(name)}:(.+)$`), ([, value]) => ({ [property]: bracket(value) ?? cssvar(value) }), meta]);
    }
  }

  return rules;
}

function isRegisteredGlobalToken(token: string, names: ReadonlySet<string>): boolean {
  const separator = token.lastIndexOf(":");
  if (separator <= 0 || !globalKeywordSet.has(token.slice(separator + 1))) return false;
  return names.has(token.slice(0, separator));
}

/**
 * Prevent broad preset fallbacks from shadowing exact global rules at their
 * property-local conflict position. Apply this before appending user rules so
 * later user-defined dynamic rules retain their normal priority.
 */
export function routeGlobalKeywordsToExactRules<Theme extends object>(rules: readonly Rule<Theme>[]): Rule<Theme>[] {
  const names = new Set<string>();
  for (const rule of rules) {
    const name = getGlobalRuleName(rule);
    if (name != null) names.add(name);
  }
  if (names.size === 0) return [...rules];

  return rules.map((rule) => {
    if (isStaticRule(rule) || getGlobalRuleName(rule) != null) return rule;
    const [matcher, handler, meta] = rule;
    const literalPrefix = literalRulePrefix(matcher);
    if (literalPrefix != null && !names.has(literalPrefix)) return rule;
    const routedHandler: typeof handler = (match, context) => {
      if (isRegisteredGlobalToken(match[0], names)) return;
      return handler(match, context);
    };
    return meta == null ? [matcher, routedHandler] : [matcher, routedHandler, meta];
  });
}
