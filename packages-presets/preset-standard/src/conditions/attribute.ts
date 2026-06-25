/**
 * Attribute conditions for the `@` condition axis (feature #06, attributes).
 *
 * `aria-*` and `data-*` compile to attribute selectors on the subject (`suffix`),
 * per v00 §条件词汇:
 *   data-active          -> [data-active]           (boolean presence)
 *   data-[size=large]    -> [data-size="large"]     (arbitrary key=value)
 *   aria-checked         -> [aria-checked="true"]    (known aria booleans)
 *   aria-[expanded=true] -> [aria-expanded="true"]  (arbitrary)
 *
 * Because these are suffixes, NOT (#07) negates them as `:not([...])`.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

/** ARIA states exposed as booleans → `[aria-x="true"]`. */
const ARIA_BOOLEANS = new Set(["busy", "checked", "disabled", "expanded", "grabbed", "hidden", "pressed", "readonly", "required", "selected"]);

/** Turn `k=v` / `k` inside an arbitrary bracket into an attribute selector body. */
function bracketToAttr(prefix: string, body: string): string {
  const eq = body.indexOf("=");
  if (eq === -1) return `[${prefix}-${body}]`;
  const key = body.slice(0, eq);
  let val = body.slice(eq + 1);
  // strip surrounding quotes if the user wrote them, then re-quote canonically
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
  return `[${prefix}-${key}="${val}"]`;
}

/**
 * Resolve an `aria-*` / `data-*` condition value to its attribute-selector suffix
 * (e.g. `aria-checked` → `[aria-checked="true"]`, `data-active` → `[data-active]`),
 * or `undefined` when it isn't an attribute condition. Shared by the attribute
 * resolver and the relational resolver (`group-aria-*` / `peer-data-*` / `in-*`).
 */
export function resolveAttrSuffix(value: string): string | undefined {
  for (const prefix of ["data", "aria"] as const) {
    if (!value.startsWith(`${prefix}-`)) continue;
    const rest = value.slice(prefix.length + 1);

    // arbitrary: data-[size=large] / aria-[expanded=true]
    const arb = rest.match(/^\[([^\]]*)\]$/);
    if (arb) return bracketToAttr(prefix, arb[1]);

    // known aria boolean -> [aria-x="true"]; unknown aria leaves it for the arbitrary form
    if (prefix === "aria") return ARIA_BOOLEANS.has(rest) ? `[aria-${rest}="true"]` : undefined;

    // data-active -> [data-active] (boolean presence)
    return `[data-${rest}]`;
  }
  return undefined;
}

export const attributeConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const suffix = resolveAttrSuffix(cond.value);
  return suffix != null ? { suffix } : undefined;
};
