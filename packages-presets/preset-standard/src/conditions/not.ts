/**
 * Negation prefix `@!x` for the `@` condition axis.
 *
 * Negation is the `!` prefix after `@`, positionally distinct from the value
 * suffix `!` that emits `!important`. The core parser already strips the
 * leading `!` into `cond.negate`; this module turns that flag into `:not(…)` around
 * suffix contributions or `not` in query-bearing at-rule parents without each
 * vocabulary resolver implementing negation itself.
 *
 * Negation applies to *suffix* conditions (pseudo-classes, self classes, state
 * attributes → `:not(…)`) and to query-bearing *at-rule parents* (media /
 * supports / container → `@media not (…)` etc.). Conditions that cannot be
 * negated stay unresolved instead of silently becoming their positive form.
 */

import { type ConditionResolver, consumeCssIdentifier, decodeCssIdentifier } from "@teacss/core";

/**
 * Negate an at-rule parent: `@media (q)` → `@media not (q)`, likewise `@supports`
 * and `@container [name] (q)`. A media type such as `@media print` becomes
 * `@media not print`. Otherwise, `not` is inserted before the first `(` (after any
 * container name); a compound query (top-level `and`/`or`) is wrapped once more so
 * `not` binds the whole condition. At-rules without a negatable prelude
 * (`@starting-style`) leave the condition unresolved.
 */
function negateAtRule(parent: string): string | undefined {
  if (!/^@(media|supports|container)\b/.test(parent)) return undefined;
  const open = parent.indexOf("(");
  if (open === -1) {
    const mediaType = parent.match(/^@media\s+(\S+)$/);
    return mediaType ? `@media not ${mediaType[1]}` : undefined;
  }
  const head = parent.slice(0, open); // "@media " / "@container sidebar "
  const query = parent.slice(open); // "(forced-colors: active)" / "(a) and (b)"
  const wrapped = /\s(?:and|or)\s/.test(query) ? `(${query})` : query;
  return `${head}not ${wrapped}`;
}

const LEGACY_PSEUDO_ELEMENTS = new Set(["before", "after", "first-line", "first-letter"]);

function skipComments(selector: string, start: number): number {
  let index = start;
  while (selector[index] === "/" && selector[index + 1] === "*") {
    const close = selector.indexOf("*/", index + 2);
    if (close === -1) return index;
    index = close + 2;
  }
  return index;
}

/** A single-colon legacy pseudo-element, read as Core reads one: case, escapes and comments do not hide it. */
function isLegacyPseudoElement(selector: string, colon: number): boolean {
  const start = skipComments(selector, colon + 1);
  const end = consumeCssIdentifier(selector, start);
  return end !== undefined && LEGACY_PSEUDO_ELEMENTS.has(decodeCssIdentifier(selector.slice(start, end)).toLowerCase());
}

function hasPseudoElement(selector: string): boolean {
  let quote: '"' | "'" | undefined;

  for (let index = 0; index < selector.length; index++) {
    const character = selector[index];
    if (character === "\\") {
      index++;
      continue;
    }
    if (quote) {
      if (character === quote) quote = undefined;
      continue;
    }
    if (character === "/" && selector[index + 1] === "*") {
      const close = selector.indexOf("*/", index + 2);
      if (close === -1) return false;
      index = close + 1;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character !== ":") continue;
    if (selector[skipComments(selector, index + 1)] === ":" || isLegacyPseudoElement(selector, index)) return true;
  }

  return false;
}

function canNegateSuffix(suffix: string): boolean {
  if (/^\s|^(?:[>+~]|\|\|)/.test(suffix)) return false;
  return !hasPseudoElement(suffix);
}

/**
 * Wrap a resolver so that when `cond.negate` is set, the resolver runs as if it
 * weren't, and the result is negated: a `suffix` becomes `:not(...)`, an at-rule
 * `parent` becomes `@media not (...)`.
 *
 * @example withNot(pseudoConditionResolver) // @!disabled -> :not(:disabled)
 * @example withNot(createMediaConditionResolver())  // @!forced-colors -> @media not (forced-colors: active)
 */
export function withNot(resolver: ConditionResolver): ConditionResolver {
  return (cond, ctx) => {
    if (!cond.negate) return resolver(cond, ctx);

    const positive = resolver({ ...cond, negate: false }, ctx);
    if (!positive) return undefined;
    if (positive.parent?.startsWith("@scope ")) return undefined;
    if (positive.prefix != null || positive.combinator != null || positive.pseudoElement != null) return undefined;
    // A plain suffix negates with :not(); an at-rule parent negates with `not`.
    if (positive.suffix != null) return canNegateSuffix(positive.suffix) ? { ...positive, suffix: `:not(${positive.suffix})` } : undefined;
    if (positive.parent != null) {
      const parent = negateAtRule(positive.parent);
      return parent ? { ...positive, parent } : undefined;
    }
    return undefined;
  };
}
