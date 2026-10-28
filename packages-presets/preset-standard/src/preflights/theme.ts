import type { Preflight } from "@teacss/core";
import { entriesToCss, toArray } from "@teacss/core";
import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";
import { rootModeSelector, rootRoleSelector, validateContextNames } from "../context";
import { extractCssVariableReferences, rewriteInternalVariableName } from "../postprocessors/theme-variable-usage";
import { configuredRolePalettes, roleEntries, validateRolePalettes } from "../role-palettes";
import { themeVariables } from "../theme-variables";
import type { PresetStandardOptions, Theme } from "../types";
import { resetPreflightCSS } from "./reset";
import { type ModeBlock, prefixedEntries, referencedVariableClosure } from "./variable-demand";

const resetPreflightVariableReferences = extractCssVariableReferences(resetPreflightCSS);

/** Explicit declaration points use the page root's selected state. */
function declarationSelector(root: string, points: string[]): string {
  return `:where(${[root, ...points.map((point) => `${root} :is(${point})`)].join(",")})`;
}

/** An explicit `light` or `dark` html mode also switches native controls and scrollbars. */
export function preflightColorScheme(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS: () => (["light", "dark"] as const).map((mode) => `${declarationSelector(rootModeSelector(mode, options.modeSelectors), [])}{color-scheme:${mode};}`).join(""),
  };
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
