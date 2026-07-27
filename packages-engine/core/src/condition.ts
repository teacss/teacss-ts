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
  else if (value[0] in COMBINATORS) kind = "target";
  else if (value[0] === "[") kind = "arbitrary";
  else kind = "named";

  return { raw, kind, negate, value };
}

/** Classify a list of condition segments (e.g. `ParsedClassToken.conditions`). */
export function parseConditions(conditions: string[]): ParsedCondition[] {
  return conditions.map(parseCondition);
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

/** Resolve the purely-structural kinds that core owns (self, pseudo-element, target). */
function resolveStructural(cond: ParsedCondition): ResolvedCondition | undefined {
  switch (cond.kind) {
    case "self": {
      // `@.cls` / `@#id` → subject suffix; `@!.cls` → :not(.cls).
      return { suffix: cond.negate ? `:not(${cond.value})` : cond.value };
    }
    case "pseudo-element": {
      return { pseudoElement: cond.value };
    }
    case "target": {
      // First char is the combinator, the rest is the target selector (kept verbatim,
      // so `@>li:hover` keeps its state on the target — write the state onto the
      // target within the same segment).
      const combinator = COMBINATORS[cond.value[0]];
      const target = cond.value.slice(1);
      return { combinator: `${combinator}${target}` };
    }
    default:
      return undefined;
  }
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
  const ctx: ConditionResolveContext = { conditions, theme };
  const resolved: ResolvedCondition[] = [];
  const unresolved: ParsedCondition[] = [];

  for (const cond of conditions) {
    if (cond.negate && (cond.kind === "pseudo-element" || cond.kind === "target")) {
      unresolved.push(cond);
      continue;
    }
    let result = resolveStructural(cond);
    if (!result) {
      for (const resolver of resolvers) {
        result = resolver(cond, ctx);
        if (result) break;
        // A resolver may own only a negative form. When it does not, probe the
        // positive form so an unsupported negation cannot fall through to a
        // different vocabulary.
        if (cond.negate && resolver({ ...cond, negate: false }, ctx)) break;
      }
    }
    if (result) resolved.push(result);
    else unresolved.push(cond);
  }

  const pseudoElements = resolved.filter((r) => r.pseudoElement).length;
  if (pseudoElements > 1) throw new Error(`[Teacss] a token may use at most one pseudo-element, found ${pseudoElements}`);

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
 * Because assembly is by role (field), the output is **stable regardless of the
 * order conditions were written** — `a@_svg@group-hover@md` and `a@md@group-hover@_svg`
 * produce the same selector + parents. Within one role, source order is preserved.
 */
export function buildConditionSelector(subject: string, resolved: ResolvedCondition[]): BuiltConditionSelector {
  const prefixes = resolved.map((r) => r.prefix).filter(Boolean) as string[];
  const suffixes = resolved.map((r) => r.suffix).filter(Boolean) as string[];
  const combinators = resolved.map((r) => r.combinator).filter(Boolean) as string[];
  const pseudoElements = resolved.map((r) => r.pseudoElement).filter(Boolean) as string[];
  const parents = resolved.map((r) => r.parent).filter(Boolean) as string[];

  const selector = `${prefixes.join("")}${subject}${suffixes.join("")}${combinators.join("")}${pseudoElements.join("")}`;
  return { selector, parents };
}
