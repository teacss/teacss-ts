import { decodeCssIdentifier } from "@teacss/rule-helpers";
import { extractCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "../postprocessors/theme-variable-usage";
import type { ThemeVariableValue } from "../theme-variables";

export interface ModeBlock {
  selector: string;
  entries: [string, ThemeVariableValue][];
}

export function prefixedEntries(entries: [string, ThemeVariableValue][], variablePrefix: string): [string, ThemeVariableValue][] {
  return entries.map(([key, value]) => [rewriteInternalVariableName(key, variablePrefix), typeof value === "string" ? rewriteInternalVariableReferences(value, variablePrefix) : value]);
}

export function referencedVariableClosure(prefixedInitialKeys: Iterable<string>, blocks: ModeBlock[], variablePrefix: string): Set<string> {
  const valuesByKey = new Map<string, ThemeVariableValue[]>();
  for (const block of blocks) {
    for (const [key, value] of prefixedEntries(block.entries, variablePrefix)) {
      const identity = decodeCssIdentifier(key);
      const values = valuesByKey.get(identity) ?? [];
      values.push(value);
      valuesByKey.set(identity, values);
    }
  }

  const includedKeys = new Set(prefixedInitialKeys);
  const pending = [...includedKeys];
  for (let index = 0; index < pending.length; index++) {
    for (const value of valuesByKey.get(pending[index]) ?? []) {
      for (const dependency of extractCssVariableReferences(String(value))) {
        if (includedKeys.has(dependency) || !valuesByKey.has(dependency)) continue;
        includedKeys.add(dependency);
        pending.push(dependency);
      }
    }
  }
  return includedKeys;
}

/** Theme variable identities a `--` safelist entry keeps: one exact name, or every name under a stem ending in `-*`. */
export function keptThemeVariables(identities: ReadonlySet<string>, entry: string): string[] {
  if (!entry.endsWith("*")) return identities.has(entry) ? [entry] : [];
  const stem = entry.slice(0, -1);
  return stem.endsWith("-") ? [...identities].filter((identity) => identity.startsWith(stem)) : [];
}
