/**
 * Attribute conditions for the `@` condition axis (feature #06, attributes).
 *
 * `aria-*` and `data-*` compile to attribute selectors on the subject (`suffix`),
 * per proposal-v0 §条件词汇:
 *   data-active          -> [data-active]           (boolean presence)
 *   data-[size=large]    -> [data-size="large"]     (arbitrary key=value)
 *   aria-checked         -> [aria-checked="true"]    (known aria booleans)
 *   aria-[expanded=true] -> [aria-expanded="true"]  (arbitrary)
 *
 * Because these are suffixes, NOT (#07) negates them as `:not([...])`.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";

/** ARIA states that Tailwind exposes as booleans → `[aria-x="true"]`. */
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

export const attributeConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const value = cond.value;

  for (const prefix of ["data", "aria"] as const) {
    if (!value.startsWith(`${prefix}-`)) continue;
    const rest = value.slice(prefix.length + 1);

    // arbitrary: data-[size=large] / aria-[expanded=true]
    const arb = rest.match(/^\[([^\]]*)\]$/);
    if (arb) return { suffix: bracketToAttr(prefix, arb[1]) };

    if (prefix === "aria") {
      // known aria boolean -> [aria-x="true"]; otherwise leave for arbitrary form
      if (ARIA_BOOLEANS.has(rest)) return { suffix: `[aria-${rest}="true"]` };
      return undefined;
    }

    // data-active -> [data-active] (boolean presence)
    return { suffix: `[data-${rest}]` };
  }

  return undefined;
};
