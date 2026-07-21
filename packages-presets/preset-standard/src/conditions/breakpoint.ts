/**
 * Breakpoint conditions for the `@` condition axis.
 *
 * Mobile-first viewport breakpoints. A bare `@sm` is the viewport (container
 * queries use the `@container-*` prefix). Named breakpoints come from
 * `theme.breakpoint` — read from the resolve context, so user overrides apply;
 * the preset default (`themes/breakpoint.ts`) is the single source for the
 * shipped scale. Each produces an at-rule `parent` wrapper:
 *   sm … xl     -> @media (min-width: <value>)
 *   max-sm …    -> @media (max-width: <value>)
 *   min-[600px] -> @media (min-width: 600px)
 *   max-[600px] -> @media (max-width: 600px)
 *   ranges      -> two conditions, e.g. @sm@max-lg (AND, two parents)
 */

import type { ConditionResolveContext, ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { breakpoint } from "../themes/breakpoint";

export type BreakpointMap = Record<string, string>;

/** Default viewport breakpoints = the preset's `theme.breakpoint` (single source). */
export const DEFAULT_BREAKPOINTS: BreakpointMap = breakpoint;

function mediaMin(value: string): string {
  return `@media (min-width: ${value})`;
}
function mediaMax(value: string): string {
  return `@media (max-width: ${value})`;
}

/** Named breakpoints come from the resolved `theme.breakpoint`, else the shipped default. */
const breakpointsOf = (ctx?: ConditionResolveContext): BreakpointMap => getOwn(ctx?.theme as Record<string, BreakpointMap> | undefined, "breakpoint") ?? DEFAULT_BREAKPOINTS;

export const breakpointConditionResolver: ConditionResolver = (cond: ParsedCondition, ctx: ConditionResolveContext): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const value = cond.value;

  // arbitrary: min-[600px] / max-[600px] (no theme needed)
  const arb = value.match(/^(min|max)-\[([^\]]*)\]$/);
  if (arb) return { parent: arb[1] === "min" ? mediaMin(arb[2]) : mediaMax(arb[2]) };

  const breakpoints = breakpointsOf(ctx);

  // max-<name>
  if (value.startsWith("max-")) {
    const bp = getOwn(breakpoints, value.slice(4));
    return bp ? { parent: mediaMax(bp) } : undefined;
  }

  // bare <name> = min-width (viewport)
  const bp = getOwn(breakpoints, value);
  return bp ? { parent: mediaMin(bp) } : undefined;
};
