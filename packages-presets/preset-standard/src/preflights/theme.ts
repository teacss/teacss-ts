import type { Preflight } from "@teacss/core";
import { entriesToCss, toArray } from "@teacss/core";
import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { rootModeSelector, rootRoleSelector, validateContextNames } from "../context";
import { extractCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "../postprocessors/theme-variable-usage";
import { configuredRolePalettes, roleEntries, validateRolePalettes } from "../role-palettes";
import { type ThemeVariableValue, themeVariables } from "../theme-variables";
import type { PresetStandardOptions, Theme } from "../types";
import { resetPreflightCSS } from "./reset";

interface ModeBlock {
  selector: string;
  entries: [string, ThemeVariableValue][];
}

const resetPreflightVariableReferences = extractCssVariableReferences(resetPreflightCSS);

function prefixedEntries(entries: [string, ThemeVariableValue][], variablePrefix: string): [string, ThemeVariableValue][] {
  return entries.map(([key, value]) => [rewriteInternalVariableName(key, variablePrefix), typeof value === "string" ? rewriteInternalVariableReferences(value, variablePrefix) : value]);
}

function referencedVariableClosure(initialKeys: Iterable<string>, blocks: ModeBlock[], variablePrefix: string): Set<string> {
  const valuesByKey = new Map<string, ThemeVariableValue[]>();
  for (const block of blocks) {
    for (const [key, value] of prefixedEntries(block.entries, variablePrefix)) {
      const identity = decodeCssIdentifier(key);
      const values = valuesByKey.get(identity) ?? [];
      values.push(value);
      valuesByKey.set(identity, values);
    }
  }

  // Generated CSS already has its final prefix; do not rewrite it twice.
  const includedKeys = new Set(initialKeys);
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

/** Explicit declaration points use the page root's selected state. */
function declarationSelector(root: string, points: string[]): string {
  return `:where(${[root, ...points.map((point) => `${root} :is(${point})`)].join(",")})`;
}

export function preflightTheme(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS({ generated = [], theme, generator }) {
      validateContextNames(theme);
      validateRolePalettes(generator.config, options);
      const { base, modes } = themeVariables(theme, options);
      const blocks: ModeBlock[] = [
        { selector: "html", entries: Object.entries(base) },
        ...[...modes].map(([mode, values]) => ({
          selector: rootModeSelector(mode, options.modeSelectors),
          entries: Object.entries(values).filter(([key, value]) => value !== base[key]),
        })),
      ];
      const roleBlocks: ModeBlock[] = configuredRolePalettes(generator.config).map(([role, palette]) => ({
        selector: rootRoleSelector(role, palette),
        entries: roleEntries(role, palette),
      }));
      const variablePrefix = options.variablePrefix ?? "T-";
      const included =
        options.preflight === "on-demand"
          ? referencedVariableClosure(
              [...resetPreflightVariableReferences, ...generated.flatMap((utility) => extractCssVariableReferences(utility[2])), ...generated.flatMap((utility) => utility[4]?.custom?.preflightKeys ?? []).map((key) => decodeCssIdentifier(rewriteInternalVariableName(key, variablePrefix)))],
              [...blocks, ...roleBlocks],
              variablePrefix,
            )
          : undefined;
      const points = toArray(getOwn(theme, "preflightRoot") ?? []).flatMap(splitTopLevelCommas);
      return [...blocks, ...roleBlocks]
        .map((block) => {
          const entries = block.entries.filter(([key]) => !included || included.has(decodeCssIdentifier(rewriteInternalVariableName(key, variablePrefix))));
          if (!entries.length) return "";
          return `${declarationSelector(block.selector, points)}{${entriesToCss(prefixedEntries(entries, variablePrefix))}}`;
        })
        .join("");
    },
  };
}
