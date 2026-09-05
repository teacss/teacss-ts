/**
 * The `@` condition axis — the spine of the v0 language.
 *
 * In TeaCSS, `@` unifies every "selector / condition relative to `&` (the classed
 * element)": pseudo-classes, pseudo-elements, target combinators, relations, media,
 * and arbitrary selectors are all the same axis. A token may carry many `@cond`
 * segments; they are always AND (there is no OR), and the rightmost element is the
 * one styled. See `docs/proposals/v00-teacss.md` for the current language contract.
 *
 * This module is the **core parsing primitive**, consistent with `parseClassToken`:
 * it classifies each condition by first-character dispatch, resolves the
 * purely-structural kinds (self-class/id, pseudo-element, target combinator) itself,
 * and routes everything it cannot resolve — named conditions (`hover`, `md`,
 * `group-hover`, `media(...)`) and arbitrary selectors (`[…]`) — through a
 * **resolver hook** so presets can register named and arbitrary-selector
 * vocabulary without moving that vocabulary into core.
 *
 * Core owns the mechanism (classification, the hook registry, canonical assembly);
 * presets own the vocabulary.
 */

import { countTopLevelPseudoElements, findTopLevelPseudoElement, hasNamedTopLevelPseudoElements, isSupportedTopLevelPseudoElementChain } from "./condition-pseudo-elements";
import { toArray } from "./utils/basic";
import { isValidTargetSelector } from "./utils/selector-target";

function extensionValue<T>(source: object, key: PropertyKey): T | undefined {
  let owner: object | null = source;
  while (owner !== null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(source, key) as T;
    owner = Object.getPrototypeOf(owner);
  }
}

/** How an `@cond` segment is classified by its first character (after a NOT `!`). */
export type ConditionKind =
  /** `@.cls` / `@#id` — a class/id on the subject itself. */
  | "self"
  /** `@::after` — a pseudo-element on the subject. */
  | "pseudo-element"
  /** `@>li` `@_p` `@+span` `@~span` `@>*` — a combinator + target; the target is styled. */
  | "target"
  /** `@[…]` — an arbitrary selector (`&` implicit). Resolved by a hook. */
  | "arbitrary"
  /** Letter-first: a named condition (pseudo-class / media / relation / breakpoint / at-rule). Resolved by hooks. */
  | "named";

/** A single `@cond` segment parsed into structured form (no CSS resolved yet). */
export interface ParsedCondition {
  /** The segment without its leading `@`, exactly as written (e.g. `hover`, `.is-dragging`, `>li:hover`, `!disabled`). */
  raw: string;
  kind: ConditionKind;
  /** True when the segment began with `!` (NOT). The `!` is stripped from `value`. */
  negate: boolean;
  /** The classification payload, after stripping a leading `!` (e.g. `hover`, `.is-dragging`, `>li:hover`, `[…]`). */
  value: string;
}

/** Target combinator characters and the CSS combinator each maps to. */
const COMBINATORS: Record<string, string> = {
  ">": " > ",
  _: " ",
  "+": " + ",
  "~": " ~ ",
};

function getCombinator(value: string): string | undefined {
  const key = value[0];
  return key !== undefined && Object.hasOwn(COMBINATORS, key) ? COMBINATORS[key] : undefined;
}

/**
 * Classify a single condition segment (without its leading `@`).
 *
 * Pure and total. A leading `!` sets `negate` and is stripped before dispatch.
 * First-character dispatch follows the current condition grammar:
 *   `::` → pseudo-element · `.`/`#` → self · `> _ + ~` → target · `[` → arbitrary · else → named.
 */
export function parseCondition(raw: string): ParsedCondition {
  const negate = raw.startsWith("!");
  const value = negate ? raw.slice(1) : raw;

  let kind: ConditionKind;
  if (value.startsWith("::")) kind = "pseudo-element";
  else if (value[0] === "." || value[0] === "#") kind = "self";
  else if (getCombinator(value) !== undefined) kind = "target";
  else if (value[0] === "[") kind = "arbitrary";
  else kind = "named";

  return { raw, kind, negate, value };
}

/** Classify a list of condition segments (e.g. `ParsedClassToken.conditions`). */
export function parseConditions(conditions: string[]): ParsedCondition[] {
  return toArray(conditions).map(parseCondition);
}

/**
 * The contribution of one resolved condition to the final rule, split by role so
 * assembly can place each part canonically (selector-first), independent of the
 * order conditions were written in.
 */
export interface ResolvedCondition {
  /** Ancestor prepended before the subject, e.g. `.group:hover `. */
  prefix?: string;
  /** Combinator + target appended after the subject, shifting the styled element, e.g. ` > li`. */
  combinator?: string;
  /** Appended directly to the subject, e.g. `:hover`, `.is-dragging`, `[data-open]`. */
  suffix?: string;
  /** Pseudo-element on the styled element, e.g. `::after`. At most one per token. */
  pseudoElement?: string;
  /** At-rule wrapping the whole rule, e.g. `@media (min-width: 48rem)`. */
  parent?: string;
}

/** Context handed to resolver hooks. */
export interface ConditionResolveContext {
  /** The full parsed condition list, for hooks that need siblings (e.g. named container). */
  conditions: ParsedCondition[];
  /** The resolved theme, for hooks whose vocabulary is theme-driven (e.g. breakpoints). */
  theme?: object;
}

/**
 * A resolver hook. Returns a {@link ResolvedCondition} when it handles `cond`,
 * or `undefined` to defer to the next hook. Presets register hooks for named
 * and arbitrary conditions.
 */
export type ConditionResolver = (cond: ParsedCondition, ctx: ConditionResolveContext) => ResolvedCondition | undefined;

function isSingleStructuralSelector(value: string): boolean {
  const delimiters: ("[" | "(")[] = [];
  let quote: string | undefined;

  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (quote) {
      if (char === "\\") {
        if (index + 1 >= value.length) return false;
        index++;
      } else if (char === quote) {
        quote = undefined;
      }
      continue;
    }
    if (char === "\\") {
      if (index + 1 >= value.length) return false;
      index++;
      continue;
    }
    if (char === "/" && value[index + 1] === "*") {
      const end = value.indexOf("*/", index + 2);
      if (end === -1) return false;
      index = end + 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "[") {
      delimiters.push(char);
      continue;
    }
    if (char === "]") {
      if (delimiters.pop() !== "[") return false;
      continue;
    }
    if (char === "(") {
      delimiters.push(char);
      continue;
    }
    if (char === ")") {
      if (delimiters.pop() !== "(") return false;
      continue;
    }
    if (delimiters.length === 0 && (char === "," || char === ";" || char === "{" || char === "}" || char === ">" || char === "+" || char === "~" || /\s/.test(char))) return false;
  }

  return quote === undefined && delimiters.length === 0;
}

function isInvalidStructuralCondition(cond: ParsedCondition): boolean {
  if (cond.kind !== "self" && cond.kind !== "pseudo-element" && cond.kind !== "target") return false;
  const value = cond.kind === "target" ? cond.value.slice(1) : cond.value;
  if (!value || (cond.kind === "self" && value.length === 1)) return true;
  // A pseudo-element with no name emits a selector the browser drops whole, on
  // any of the three structural paths — `@::`, `@>li::`, `@.cls::` alike.
  if (!hasNamedTopLevelPseudoElements(value)) return true;
  if (!isSingleStructuralSelector(value)) return true;
  if (cond.kind === "self") {
    const pseudoElementStart = findTopLevelPseudoElement(value);
    if (cond.negate && pseudoElementStart !== -1) return true;
    return !isValidTargetSelector(pseudoElementStart === -1 ? value : value.slice(0, pseudoElementStart));
  }
  return false;
}

/** Resolve the purely-structural kinds that core owns (self, pseudo-element, target). */
function resolveStructural(cond: ParsedCondition): ResolvedCondition | undefined {
  switch (cond.kind) {
    case "self": {
      // `@.cls` / `@#id` → subject suffix; `@!.cls` → :not(.cls).
      if (cond.negate) return { suffix: `:not(${cond.value})` };
      const pseudoElementStart = findTopLevelPseudoElement(cond.value);
      if (pseudoElementStart === -1) return { suffix: cond.value };
      return {
        suffix: cond.value.slice(0, pseudoElementStart),
        pseudoElement: cond.value.slice(pseudoElementStart),
      };
    }
    case "pseudo-element": {
      return { pseudoElement: cond.value };
    }
    case "target": {
      // First char is the combinator, the rest is the target selector (kept verbatim,
      // so `@>li:hover` keeps its state on the target — write the state onto the
      // target within the same segment).
      const combinator = getCombinator(cond.value);
      if (combinator === undefined) return undefined;
      const target = cond.value.slice(1);
      const pseudoElementStart = findTopLevelPseudoElement(target);
      // Text that cannot begin a compound selector would emit a rule the
      // browser drops whole (`@_5` → `.…\@_5 5{…}`), so leave the condition
      // unresolved and let the token go unmatched.
      if (!isValidTargetSelector(pseudoElementStart === -1 ? target : target.slice(0, pseudoElementStart))) return undefined;
      if (pseudoElementStart === -1) return { combinator: `${combinator}${target}` };
      return {
        combinator: `${combinator}${target.slice(0, pseudoElementStart)}`,
        pseudoElement: target.slice(pseudoElementStart),
      };
    }
    default:
      return undefined;
  }
}

function snapshotResolvedCondition(condition: ResolvedCondition): ResolvedCondition {
  const snapshot: ResolvedCondition = {};
  const prefix = extensionValue<string>(condition, "prefix");
  const suffix = extensionValue<string>(condition, "suffix");
  const combinator = extensionValue<string>(condition, "combinator");
  const pseudoElement = extensionValue<string>(condition, "pseudoElement");
  const parent = extensionValue<string>(condition, "parent");
  Object.defineProperties(snapshot, {
    prefix: { configurable: true, enumerable: prefix !== undefined, value: prefix, writable: true },
    suffix: { configurable: true, enumerable: suffix !== undefined, value: suffix, writable: true },
    combinator: { configurable: true, enumerable: combinator !== undefined, value: combinator, writable: true },
    pseudoElement: { configurable: true, enumerable: pseudoElement !== undefined, value: pseudoElement, writable: true },
    parent: { configurable: true, enumerable: parent !== undefined, value: parent, writable: true },
  });
  return snapshot;
}

function normalizeResolvedCondition(condition: ResolvedCondition): ResolvedCondition {
  const suffix = condition.suffix;
  if (!suffix) return condition;
  const pseudoElementStart = findTopLevelPseudoElement(suffix);
  if (pseudoElementStart === -1) return condition;

  return {
    ...condition,
    suffix: suffix.slice(0, pseudoElementStart) || undefined,
    pseudoElement: `${suffix.slice(pseudoElementStart)}${condition.pseudoElement ?? ""}`,
  };
}

function validatePseudoElementContribution(condition: ResolvedCondition): ResolvedCondition {
  const pseudoElement = condition.pseudoElement;
  if (!pseudoElement) return condition;
  const pseudoElements = countTopLevelPseudoElements(pseudoElement);
  if (pseudoElements > 1 && !isSupportedTopLevelPseudoElementChain(pseudoElement)) throw new Error(`[Teacss] a token may use at most one pseudo-element, found ${pseudoElements}`);
  return condition;
}

export interface ResolveConditionsResult {
  /** Conditions resolved to structured contributions (by core or a hook). */
  resolved: ResolvedCondition[];
  /** Conditions no hook handled — surfaced so callers/tests can detect missing vocabulary. */
  unresolved: ParsedCondition[];
}

/**
 * Resolve a list of parsed conditions. Core resolves the structural kinds; the
 * arbitrary and named kinds are offered to `resolvers` in order (first match wins).
 * Anything left over is returned in `unresolved` (it stays unresolved until a
 * feature registers a hook for it).
 *
 * Enforces at most one pseudo-element per token.
 */
export function resolveConditions(conditions: ParsedCondition[], resolvers: ConditionResolver[] = [], theme?: object): ResolveConditionsResult {
  const conditionList = toArray(conditions);
  const resolverList = toArray(resolvers);
  const ctx: ConditionResolveContext = { conditions: conditionList, theme };
  const resolved: ResolvedCondition[] = [];
  const unresolved: ParsedCondition[] = [];

  for (const cond of conditionList) {
    if (isInvalidStructuralCondition(cond) || (cond.negate && (cond.kind === "pseudo-element" || cond.kind === "target"))) {
      unresolved.push(cond);
      continue;
    }
    if (cond.kind === "self" || cond.kind === "pseudo-element" || cond.kind === "target") {
      const value = cond.kind === "target" ? cond.value.slice(1) : cond.value;
      const pseudoElements = countTopLevelPseudoElements(value);
      if (pseudoElements > 1 && !isSupportedTopLevelPseudoElementChain(value)) throw new Error(`[Teacss] a token may use at most one pseudo-element, found ${pseudoElements}`);
    }
    let result = resolveStructural(cond);
    if (!result) {
      for (const resolver of resolverList) {
        result = resolver(cond, ctx);
        if (result) break;
        // A resolver may own only a negative form. When it does not, probe the
        // positive form so an unsupported negation cannot fall through to a
        // different vocabulary.
        if (cond.negate && resolver({ ...cond, raw: cond.value, negate: false }, ctx)) break;
      }
    }
    if (result) resolved.push(validatePseudoElementContribution(normalizeResolvedCondition(snapshotResolvedCondition(result))));
    else unresolved.push(cond);
  }

  const pseudoElement = resolved.map((condition) => condition.pseudoElement ?? "").join("");
  const pseudoElements = countTopLevelPseudoElements(pseudoElement);
  if (pseudoElements > 1 && !isSupportedTopLevelPseudoElementChain(pseudoElement)) throw new Error(`[Teacss] a token may use at most one pseudo-element, found ${pseudoElements}`);

  return { resolved, unresolved };
}

export interface BuiltConditionSelector {
  /** The assembled selector, e.g. `.group:hover .bg\:red:hover > li`. */
  selector: string;
  /** At-rule parents wrapping the rule, outermost-last (e.g. `["@media (min-width: 48rem)"]`). */
  parents: string[];
}

/**
 * Assemble resolved conditions onto a subject selector, canonically (selector-first):
 *
 *   `<prefixes><subject><suffixes><combinators><pseudoElement>`, wrapped by `<parents>`.
 *
 * Assembly canonicalizes conditions that contribute different roles, so
 * `a@_svg@group-hover@md` and `a@md@group-hover@_svg` produce the same selector
 * + parents. Conditions within the same role retain their authored order.
 */
export function buildConditionSelector(subject: string, resolved: ResolvedCondition[]): BuiltConditionSelector {
  const conditionList = toArray(resolved).map(snapshotResolvedCondition);
  const prefixes = conditionList.map((r) => r.prefix).filter(Boolean) as string[];
  const suffixes = conditionList.map((r) => r.suffix).filter(Boolean) as string[];
  const combinators = conditionList.map((r) => r.combinator).filter(Boolean) as string[];
  const pseudoElements = conditionList.map((r) => r.pseudoElement).filter(Boolean) as string[];
  const parents = conditionList.map((r) => r.parent).filter(Boolean) as string[];

  const selector = `${prefixes.join("")}${subject}${suffixes.join("")}${combinators.join("")}${pseudoElements.join("")}`;
  return { selector, parents };
}
