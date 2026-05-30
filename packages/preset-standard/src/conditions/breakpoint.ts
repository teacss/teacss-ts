/**
 * Breakpoint conditions for the `@` condition axis (feature #08).
 *
 * Mobile-first viewport breakpoints. A bare `@sm` is the viewport (container
 * queries use the `@container-*` prefix, #11). Values come from `theme.breakpoint`.
 * Each produces an at-rule `parent`, per proposal-v0 §结构规则 3:
 *   sm … 2xl         -> @media (min-width: <value>)
 *   max-sm … max-2xl -> @media (max-width: <value>)
 *   min-[600px]      -> @media (min-width: 600px)
 *   max-[600px]      -> @media (max-width: 600px)
 *   ranges           -> two conditions, e.g. @sm@max-lg (AND, two parents)
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

export type BreakpointMap = Record<string, string>;

/** Default viewport breakpoints (mirrors `theme.breakpoint`). */
export const DEFAULT_BREAKPOINTS: BreakpointMap = {
  sm: "40rem",
  md: "48rem",
  lg: "64rem",
  xl: "80rem",
  "2xl": "96rem",
};

function mediaMin(value: string): string {
  return `@media (min-width: ${value})`;
}
function mediaMax(value: string): string {
  return `@media (max-width: ${value})`;
}

/** Create the breakpoint resolver bound to a breakpoint map. */
export function createBreakpointConditionResolver(breakpoints: BreakpointMap = DEFAULT_BREAKPOINTS): ConditionResolver {
  return (cond: ParsedCondition): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    const value = cond.value;

    // arbitrary: min-[600px] / max-[600px]
    const arb = value.match(/^(min|max)-\[([^\]]*)\]$/);
    if (arb) {
      return { parent: arb[1] === "min" ? mediaMin(arb[2]) : mediaMax(arb[2]) };
    }

    // max-<name>
    if (value.startsWith("max-")) {
      const bp = breakpoints[value.slice(4)];
      if (bp) return { parent: mediaMax(bp) };
      return undefined;
    }

    // bare <name> = min-width (viewport)
    const bp = breakpoints[value];
    if (bp) return { parent: mediaMin(bp) };

    return undefined;
  };
}

/** Default breakpoint resolver. */
export const breakpointConditionResolver: ConditionResolver = createBreakpointConditionResolver();
