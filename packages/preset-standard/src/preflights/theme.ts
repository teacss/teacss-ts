import type { Preflight } from "@teacss/core";
import { entriesToCss, toArray } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";

function createPreflightBase(theme: Theme): NonNullable<Theme["preflightBase"]> {
  const base: NonNullable<Theme["preflightBase"]> = {};

  for (const themeKey of ["breakpoint", "container", "radius", "spacing"] as const) {
    const values = theme[themeKey];
    if (!values) continue;

    for (const [name, value] of Object.entries(values)) {
      if (value == null) continue;
      base[`--${themeKey}-${name}`] = value;
    }
  }

  return base;
}

export function preflightTheme(options: PresetStandardOptions): Preflight<Theme> {
  return {
    getCSS({ theme, generator }) {
      const preflightBase = { ...createPreflightBase(theme), ...theme.preflightBase };

      let entries = Object.entries(preflightBase);
      if (options.preflight === "on-demand") {
        const keys = new Set(
          Array.from(generator.activatedRules)
            .map((r) => r[2]?.custom?.preflightKeys)
            .filter(Boolean)
            .flat(),
        );
        entries = entries.filter(([k]) => keys.has(k));
      }

      if (entries.length > 0) {
        let css = entriesToCss(entries);
        if (options.variablePrefix && options.variablePrefix !== "T-") {
          css = css.replace(/--T-/g, `--${options.variablePrefix}`);
        }
        const roots = toArray(theme.preflightRoot ?? [":where(:root)"]);
        return roots.map((root) => `${root}{${css}}`).join("");
      }
    },
  };
}
