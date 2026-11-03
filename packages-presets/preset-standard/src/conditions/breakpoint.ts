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
import { isCssLengthValue } from "@teacss/rule-helpers/css-value-syntax";
import { decodeConditionBracket } from "./bracket-value";
import { type BreakpointMap, DEFAULT_BREAKPOINTS } from "./vocabulary";

export { type BreakpointMap, DEFAULT_BREAKPOINTS } from "./vocabulary";

function mediaMin(value: string): string {
  return `@media (min-width: ${value})`;
}
function mediaMax(value: string): string {
  return `@media (max-width: ${value})`;
}

/** Named breakpoints come from the resolved `theme.breakpoint`, else the shipped default. */
export const breakpointsOf = (theme?: object): BreakpointMap => getOwn(theme as Record<string, BreakpointMap> | undefined, "breakpoint") ?? DEFAULT_BREAKPOINTS;

export const breakpointConditionResolver: ConditionResolver = (cond: ParsedCondition, ctx: ConditionResolveContext): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const value = cond.value;

  // Standard owns this prefix even when the language tag is invalid.
  if (value.startsWith("lang-")) return undefined;

  // arbitrary: min-[600px] / max-[600px] (no theme needed)
  for (const kind of ["min", "max"] as const) {
    if (!value.startsWith(`${kind}-[`)) continue;
    const width = decodeConditionBracket(value.slice(kind.length + 1));
    return width != null && isCssLengthValue(width.trim()) ? { parent: kind === "min" ? mediaMin(width) : mediaMax(width) } : undefined;
  }

  const breakpoints = breakpointsOf(ctx?.theme);

  // max-<name>
  if (value.startsWith("max-")) {
    const bp = getOwn(breakpoints, value.slice(4));
    return typeof bp === "string" && isCssLengthValue(bp.trim()) ? { parent: mediaMax(bp) } : undefined;
  }

  // bare <name> = min-width (viewport)
  // A theme written in JavaScript can give a number; teacss-rs skips any value that is no string.
  const bp = getOwn(breakpoints, value);
  return typeof bp === "string" && isCssLengthValue(bp.trim()) ? { parent: mediaMin(bp) } : undefined;
};
