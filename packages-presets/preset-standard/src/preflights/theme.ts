import type { Preflight } from "@teacss/core";
import { entriesToCss, toArray } from "@teacss/core";
import { modeSelector } from "../conditions/media";
import { camelToKebab } from "../helpers/camelToKebab";
import type { ModeSelectors, PresetStandardOptions, Theme } from "../types";

/** Flatten a color palette to `--color-<name>-<step>` entries. */
function paletteToEntries(colors: NonNullable<Theme["paletteColors"]>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, scale] of Object.entries(colors)) {
    if (!scale) continue;
    for (const [step, value] of Object.entries(scale)) {
      if (value == null) continue;
      out[`--color-${name}-${step}`] = value;
    }
  }
  return out;
}

/** Flatten semantic color roles to `--color-<role>` entries. */
function semanticColorsToEntries(colors: NonNullable<Theme["semanticColors"]>): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [role, value] of Object.entries(colors)) {
    if (value == null) continue;
    out[`--color-${role}`] = value;
  }
  return out;
}

// shadow scales whose layers get their trailing color wired to a color var, so `shadow:<color>` /
// `inset-shadow:<color>` / `text-shadow:<color>` can recolor them.
const SHADOW_COLOR_VARS: Partial<Record<string, string>> = { shadow: "--T-shadow-color", insetShadow: "--T-inset-shadow-color", textShadow: "--T-text-shadow-color" };

/** Wrap a box-shadow layer's trailing color in `var(<colorVar>, <color>)` so `shadow:<color>` can recolor it. */
function wrapShadowColor(layer: string, colorVar: string): string {
  return layer.replace(/(?:[\w-]+\([^()]*\)|#[\da-fA-F]{3,8}|[a-zA-Z][\w-]*)$/, (color) => `var(${colorVar}, ${color})`);
}

function createPreflightBase(theme: Theme): NonNullable<Theme["preflightBase"]> {
  const base: NonNullable<Theme["preflightBase"]> = {};

  for (const themeKey of ["breakpoint", "container", "radius", "spacing", "fontFamily", "fontWeight", "fontSize", "lineHeight", "letterSpacing", "wordSpacing", "shadow", "insetShadow", "textShadow", "blur", "timing"] as const) {
    const values = theme[themeKey];
    if (!values) continue;

    for (const [name, value] of Object.entries(values)) {
      if (value == null) continue;
      // shadow scales are layer lists → join into one value; scalar scales pass through.
      // shadow / inset-shadow layers get their color wired to the matching color var.
      const colorVar = SHADOW_COLOR_VARS[themeKey];
      const v = Array.isArray(value) ? (colorVar ? value.map((l) => wrapShadowColor(l, colorVar)) : value).join(",") : value;
      // `DEFAULT` is the un-suffixed base, compiled to the bare `--<group>`
      // variable (e.g. `--spacing`), not `--<group>-DEFAULT`.
      const cssKey = camelToKebab(themeKey);
      base[name === "DEFAULT" ? `--${cssKey}` : `--${cssKey}-${name}`] = v;
    }
  }

  // drop-shadow scale → `--drop-shadow[-<key>]`. Unlike box-shadow (a comma-joined
  // layer list), each drop-shadow layer is wrapped in `drop-shadow()` and space-joined,
  // since the value is composed into the `filter` chain. (Theme key is camelCase
  // `dropShadow`; the emitted var follows the `drop-shadow` utility name.)
  if (theme.dropShadow) {
    for (const [name, layers] of Object.entries(theme.dropShadow)) {
      if (layers == null) continue;
      base[name === "DEFAULT" ? "--drop-shadow" : `--drop-shadow-${name}`] = layers.map((l) => `drop-shadow(${l})`).join(" ");
    }
  }

  // Named color palette -> `--color-<name>-<NN>` (#13), i.e. the default mode (#16).
  if (theme.paletteColors) Object.assign(base, paletteToEntries(theme.paletteColors));

  // Semantic color roles -> `--color-<role>`.
  if (theme.semanticColors) Object.assign(base, semanticColorsToEntries(theme.semanticColors));

  return base;
}

/**
 * Mode override CSS (#16). `theme.paletteColors` and `theme.semanticColors` are
 * the default mode (emitted into the base `:root`); each entry in `theme.modes`
 * overrides color variables under the mode's class ancestor (`dark`/`light` use
 * the configured selectors). The default mode itself is skipped (it is already
 * the base). OS preference uses `@os-dark` / `@os-light` on utilities, not here.
 */
function createModeCSS(theme: Theme, selectors?: ModeSelectors): string {
  if (!theme.modes) return "";
  const defaultMode = theme.defaultMode ?? "light";

  const blocks: string[] = [];
  for (const [mode, def] of Object.entries(theme.modes)) {
    if (mode === defaultMode || !def) continue;
    const entries = {
      ...(def.paletteColors ? paletteToEntries(def.paletteColors) : {}),
      ...(def.semanticColors ? semanticColorsToEntries(def.semanticColors) : {}),
    };
    const body = entriesToCss(Object.entries(entries));
    if (!body) continue;
    blocks.push(`:where(${modeSelector(mode, selectors)}){${body}}`);
  }
  return blocks.join("");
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

      const applyPrefix = (input: string) => (options.variablePrefix && options.variablePrefix !== "T-" ? input.replace(/--T-/g, `--${options.variablePrefix}`) : input);

      // Mode overrides (#16) are independent of on-demand filtering of the base.
      const modeCSS = applyPrefix(createModeCSS(theme, options.modeSelectors));

      if (entries.length > 0) {
        const css = applyPrefix(entriesToCss(entries));
        const roots = toArray(theme.preflightRoot ?? [":where(:root)"]);
        const rootCSS = roots.map((root) => `${root}{${css}}`).join("");
        return rootCSS + modeCSS;
      }
      return modeCSS || undefined;
    },
  };
}
