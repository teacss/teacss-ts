import type { Arrayable } from "@teacss/core";
import { getOwn } from "./object-access";

const noPassthroughKeys = new Set<string>();

type ThemeVariableValue = string | readonly string[];
type ThemeVariableGroup = Record<string, ThemeVariableValue>;
type ThemeVariableGroupKey<Theme> = {
  [K in keyof Theme]-?: Theme[K] extends ThemeVariableGroup | undefined ? K : never;
}[keyof Theme] &
  string;

/**
 * Convert a camelCase theme key to its kebab-case CSS variable segment.
 */
export function camelToKebab(value: string): string {
  return value.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`);
}

function toThemeKey(props: Arrayable<string>): string {
  return typeof props === "string" ? props : props.join("-");
}

export function resolveThemeVariable<Theme extends object, GroupKey extends ThemeVariableGroupKey<Theme>>(theme: Theme | undefined, groupKey: GroupKey, props: Arrayable<string>, variablePrefix?: string, passthrough: ReadonlySet<string> = noPassthroughKeys): string | undefined {
  const group = getOwn(theme as unknown as Record<string, ThemeVariableGroup> | undefined, groupKey);
  if (!group) return;

  const key = toThemeKey(props);
  const rawValue = getOwn(group, key);
  if (rawValue == null) return;

  if (passthrough.has(key)) {
    return typeof rawValue === "string" ? rawValue : rawValue.join(" ");
  }

  return `var(--${variablePrefix ?? camelToKebab(groupKey)}-${key})`;
}
