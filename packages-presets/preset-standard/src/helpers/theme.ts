import type { Arrayable } from "@teacss/core";
import { resolveThemeVariable } from "@teacss/rule-helpers/value-resolvers";
import type { Theme } from "../types";

type ThemeVariableGroup = Record<string, string | readonly string[]>;
type StandardThemeVariableGroupKey = {
  [Key in keyof Theme]-?: Theme[Key] extends ThemeVariableGroup | undefined ? Key : never;
}[keyof Theme] &
  string;

const standardThemePassthroughKeys: ReadonlySet<string> = new Set(["DEFAULT", "none", "auto", "full", "base"]);

export function resolveStandardThemeVariable<GroupKey extends StandardThemeVariableGroupKey>(theme: Theme | undefined, groupKey: GroupKey, props: Arrayable<string>, variablePrefix?: string): string | undefined {
  return resolveThemeVariable(theme, groupKey, props, variablePrefix, standardThemePassthroughKeys);
}
