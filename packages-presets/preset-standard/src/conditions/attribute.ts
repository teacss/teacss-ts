/**
 * Attribute conditions for the `@` condition axis.
 *
 * `aria-*` and `data-*` compile to attribute selectors appended to the classed
 * subject (`suffix`):
 *   data-active          -> [data-active]           (boolean presence)
 *   data-[size=large]    -> [data-size="large"]     (arbitrary key=value)
 *   aria-checked         -> [aria-checked="true"]    (known aria booleans)
 *   aria-[expanded=true] -> [aria-expanded="true"]  (arbitrary)
 *
 * Because these are suffixes, `@!` negation wraps them as `:not([...])`.
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { isCssIdentifier } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { decodeConditionBracket } from "./bracket-value";

/** ARIA states exposed as booleans → `[aria-x="true"]`. */
const ARIA_BOOLEANS = new Set(["busy", "checked", "disabled", "expanded", "grabbed", "hidden", "pressed", "readonly", "required", "selected"]);

function quoteAttributeValue(value: string): string {
  if (value.startsWith('"') && value.endsWith('"')) return value;
  if (value.startsWith("'") && value.endsWith("'")) {
    let quoted = '"';
    for (let index = 1; index < value.length - 1; index++) {
      const character = value[index];
      if (character === "\\") {
        const escaped = value[index + 1];
        if (escaped === "'") {
          quoted += "'";
          index++;
        } else {
          quoted += character;
          if (escaped != null) {
            quoted += escaped;
            index++;
          }
        }
      } else {
        quoted += character === '"' ? '\\"' : character;
      }
    }
    return `${quoted}"`;
  }
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

/** One double-quoted CSS string: its only unescaped quotes are the two ends and it holds no line break. */
function isDoubleQuotedString(value: string): boolean {
  if (value.length < 2) return false;
  for (let index = 1; index < value.length - 1; index++) {
    const character = value[index];
    if (character === "\\") {
      if (++index === value.length - 1) return false;
    } else if (character === '"' || character === "\n" || character === "\r" || character === "\f") return false;
  }
  return true;
}

/** Turn `k=v` / `k` inside an arbitrary bracket into an attribute selector body. */
function bracketToAttr(prefix: string, body: string): string | undefined {
  const eq = findFirstTopLevelDelimiter(body, "=");
  const key = eq === -1 ? body : body.slice(0, eq);
  const attribute = `${prefix}-${key}`;
  if (!key || key.trim() !== key || !isCssIdentifier(attribute)) return undefined;
  if (eq === -1) return `[${attribute}]`;
  const value = body.slice(eq + 1);
  // A value written with double quotes is emitted as written, so it has to be one string.
  if (value.startsWith('"') && value.endsWith('"') && !isDoubleQuotedString(value)) return undefined;
  return `[${attribute}=${quoteAttributeValue(value)}]`;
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
    const arbitrary = decodeConditionBracket(rest);
    if (arbitrary != null) return bracketToAttr(prefix, arbitrary);
    if (rest.startsWith("[") || rest.endsWith("]")) return undefined;

    // known aria boolean -> [aria-x="true"]; unknown aria leaves it for the arbitrary form
    if (prefix === "aria") return ARIA_BOOLEANS.has(rest) ? `[aria-${rest}="true"]` : undefined;

    // data-active -> [data-active] (boolean presence)
    return rest && isCssIdentifier(`data-${rest}`) ? `[data-${rest}]` : undefined;
  }
  return undefined;
}

export const attributeConditionResolver: ConditionResolver = (cond: ParsedCondition): ResolvedCondition | undefined => {
  if (cond.kind !== "named") return undefined;
  const suffix = resolveAttrSuffix(cond.value);
  return suffix != null ? { suffix } : undefined;
};
