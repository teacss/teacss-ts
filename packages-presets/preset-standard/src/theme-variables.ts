import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { standardThemeVariableName } from "./helpers/theme";
import { rewriteInternalVariableName } from "./postprocessors/theme-variable-usage";
import type { PresetStandardOptions, Theme } from "./types";

export type ThemeVariableValue = string | number;
export type ThemeVariables = Record<string, ThemeVariableValue>;

/** Flatten a color palette to `--color-<name>-<step>` entries. */
function paletteToEntries(colors: NonNullable<Theme["colors"]>): Record<string, string> {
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

function createPreflightBase(theme: Theme): NonNullable<Theme["preflightBase"]> {
  const base: NonNullable<Theme["preflightBase"]> = {};

  for (const themeKey of ["breakpoint", "container", "radius", "spacing", "fontFamily", "fontWeight", "fontSize", "lineHeight", "letterSpacing", "wordSpacing", "shadow", "insetShadow", "textShadow", "blur", "timing"] as const) {
    const values = getOwn(theme as unknown as Record<string, Theme[typeof themeKey]>, themeKey);
    if (!values) continue;

    for (const [name, value] of Object.entries(values)) {
      if (value == null) continue;
      // Shadow scales are layer lists → join into one raw theme value; scalar scales pass through.
      // Element-local color overrides are inserted by the shadow rule itself. Referencing them here
      // would resolve their fallback at :root before a utility can override the color on an element.
      const v = Array.isArray(value) ? value.join(",") : value;
      // `DEFAULT` is the un-suffixed base, compiled to the bare `--<group>`
      // variable (e.g. `--spacing`), not `--<group>-DEFAULT`.
      base[standardThemeVariableName(themeKey, name)] = v;
    }
  }

  // drop-shadow scale → `--drop-shadow[-<key>]`. Unlike box-shadow (a comma-joined
  // layer list), each drop-shadow layer is wrapped in `drop-shadow()` and space-joined,
  // since the value is composed into the `filter` chain. (Theme key is camelCase
  // `dropShadow`; the emitted var follows the `drop-shadow` utility name.)
  const dropShadow = getOwn(theme as unknown as Record<string, Theme["dropShadow"]>, "dropShadow");
  if (dropShadow) {
    for (const [name, layers] of Object.entries(dropShadow)) {
      if (layers == null) continue;
      // `@custom { --drop-shadow-<name>: … }` can only produce a string, and this
      // is a documented `@custom` namespace, so a lone layer arrives unwrapped —
      // the sibling shadow scales above already guard the same way.
      const wrapped = (Array.isArray(layers) ? layers : [layers]).map((layer) => `drop-shadow(${layer})`).join(" ");
      base[standardThemeVariableName("dropShadow", name)] = wrapped;
    }
  }

  // The named color palette becomes `--color-<name>-<step>` in the default mode.
  const colors = getOwn(theme as unknown as Record<string, Theme["colors"]>, "colors");
  if (colors) Object.assign(base, paletteToEntries(colors));

  // Semantic color roles -> `--color-<role>`.
  const semanticColors = getOwn(theme as unknown as Record<string, Theme["semanticColors"]>, "semanticColors");
  if (semanticColors) Object.assign(base, semanticColorsToEntries(semanticColors));

  return base;
}

export function themeModeNames(theme: Theme): string[] {
  return [...new Set(["dark", "light", getOwn(theme, "defaultMode") ?? "light", ...Object.keys(getOwn(theme, "modes") ?? {})])];
}

/** One effective graph serves emission, candidate validation, and dependency analysis.
 * Compare actual CSS identities before merging patches, but preserve the winning
 * source spelling/value so private prefixes are rewritten exactly once at output. */
export function themeVariables(theme: Theme, options: PresetStandardOptions = {}): { base: ThemeVariables; modes: Map<string, ThemeVariables> } {
  const normalize = (values: ThemeVariables) => new Map(Object.entries(values).map(([key, value]) => [decodeCssIdentifier(rewriteInternalVariableName(key, options.variablePrefix ?? "T-")), [key, value] as const]));
  const baseEntries = normalize({ ...createPreflightBase(theme), ...getOwn(theme, "preflightBase") });
  const defaultMode = getOwn(theme, "defaultMode") ?? "light";
  const patches = new Map(
    themeModeNames(theme).map((mode) => {
      const definition = mode === defaultMode ? undefined : getOwn(getOwn(theme, "modes"), mode);
      return [
        mode,
        normalize({
          ...paletteToEntries(getOwn(definition, "colors") ?? {}),
          ...semanticColorsToEntries(getOwn(definition, "semanticColors") ?? {}),
          // Mode-level non-color tokens, such as the dark ambient shadow color.
          ...(getOwn(definition, "preflightBase") ?? {}),
        }),
      ] as const;
    }),
  );
  // Explicit declaration points clear variables absent in the base mode.
  for (const patch of patches.values()) {
    for (const [identity, [key]] of patch) if (!baseEntries.has(identity)) baseEntries.set(identity, [key, "initial"]);
  }
  const base = Object.fromEntries(baseEntries.values());
  const modes = new Map(
    [...patches].map(([mode, patch]) => {
      const values = { ...base };
      for (const [identity, [, value]] of patch) values[baseEntries.get(identity)![0]] = value;
      return [mode, values] as const;
    }),
  );
  return { base, modes };
}
