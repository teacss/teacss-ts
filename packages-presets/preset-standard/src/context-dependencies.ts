import { type CSSValueInput, entriesToCss, escapeSelector, symbols, type UtilObject } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";
import { cssContextString } from "./context";
import { COLOR_ROLES, configuredRolePalettes } from "./role-palettes";
import type { PresetStandardOptions, Theme } from "./types";

/** Gecko needs ordinary selector dependencies to invalidate @scope matching.
 * Distinct, invalid custom properties preserve each dependency through CSS
 * optimizers without changing application styles or managed theme values. */
export function contextDependencies(options: PresetStandardOptions, theme?: Theme): UtilObject[] {
  const selectors: [string, string][] = [["marker-mode", "[data-css-mode]"]];
  for (const role of COLOR_ROLES) selectors.push([`marker-${role}`, `[data-css-${role}]`]);
  const modes = new Set(["dark", "light", getOwn(theme, "defaultMode") ?? "light", ...Object.keys(getOwn(theme, "modes") ?? {})]);
  for (const mode of modes) selectors.push(["mode-" + mode, "[data-css-mode=" + cssContextString(mode) + "]"]);
  for (const [role, palette] of configuredRolePalettes(theme ?? {})) selectors.push([`${role}-${palette}`, `[data-css-${role}=${cssContextString(palette)}]`]);
  for (const mode of ["dark", "light"] as const) {
    const alias = getOwn(options.modeSelectors, mode);
    if (alias) selectors.push(["alias-" + mode, ":is(" + alias + ")"]);
  }
  return selectors.flatMap(([name, selector]) =>
    ["root", "descendants"].map(
      (target): UtilObject => ({
        selector: ":where(" + selector + ")" + (target === "root" ? "" : " *"),
        entries: [[escapeSelector("--" + (options.variablePrefix ?? "T-") + "context-" + name + "-" + target), "initial"]],
        parent: undefined,
        layer: "preflights",
        sort: undefined,
        noMerge: undefined,
      }),
    ),
  );
}

export function contextDependencyCSS(options: PresetStandardOptions, theme: Theme): string {
  return contextDependencies(options, theme)
    .map((util) => util.selector + "{" + entriesToCss(util.entries) + "}")
    .join("");
}

/** Rules that select a region need the same invalidation dependencies even when
 * preflights are disabled. Keep them independent of caller conditions/shortcuts. */
export function contextDependencyRules(options: PresetStandardOptions, theme: Theme): CSSValueInput[] {
  return contextDependencies(options, theme).map((util) => ({
    [symbols.shortcutsNoMerge]: true,
    [symbols.noMerge]: true,
    [symbols.variants]: () => [{ parent: "", layer: util.layer, selector: () => util.selector }],
    ...Object.fromEntries(util.entries),
  }));
}
