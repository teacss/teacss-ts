import type { Arrayable } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { camelToKebab } from "@teacss/rule-helpers/value-resolvers";
import type { Theme } from "../types";

type ThemeVariableGroup = Record<string, string | readonly string[]>;
type StandardThemeVariableGroupKey = {
  [Key in keyof Theme]-?: Theme[Key] extends ThemeVariableGroup | undefined ? Key : never;
}[keyof Theme] &
  string;

const standardThemePassthroughKeys: ReadonlySet<string> = new Set(["none", "auto", "base"]);

export function standardThemeVariableName(group: string, key: string, variablePrefix?: string): string {
  return `--${variablePrefix ?? camelToKebab(group)}${key === "DEFAULT" ? "" : `-${key}`}`;
}

export function resolveStandardThemeVariable<GroupKey extends StandardThemeVariableGroupKey>(theme: Theme | undefined, groupKey: GroupKey, props: Arrayable<string>, variablePrefix?: string): string | undefined {
  const key = typeof props === "string" ? props : props.join("-");
  const group = getOwn(theme as unknown as Record<string, ThemeVariableGroup> | undefined, groupKey);
  const value = getOwn(group, key);
  if (value == null) return;
  if (standardThemePassthroughKeys.has(key)) return typeof value === "string" ? value : value.join(" ");
  return `var(${standardThemeVariableName(groupKey, key, variablePrefix)})`;
}
