import type { Arrayable } from "@teacss/core";
import { toArray } from "@teacss/core";

export function notLastChildSelector(s: string) {
  const not = ">:not(:last-child)";
  return s.includes(not) ? `:where(${s})` : `:where(${s}${not})`;
}

export const passThemeKey = ["DEFAULT", "none", "auto", "full", "base"];

const defaultPassthroughSet = new Set(passThemeKey);

export function resolveVariable(prefix: string, props: Arrayable<string>, group?: Record<string, string | string[]>, passthrough: Set<string> = defaultPassthroughSet): string | undefined {
  if (!group) return;
  const key = toArray(props).join("-");
  const rawValue = group[key];
  if (rawValue == null) return;
  if (passthrough.has(key)) return Array.isArray(rawValue) ? rawValue.join(" ") : rawValue;
  return `var(--${prefix}-${toArray(props).join("-")})`;
}
