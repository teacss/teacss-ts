import { getOwn } from "@teacss/rule-helpers";
import { extractCssVariableReferences } from "./postprocessors/theme-variable-usage";
import { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "./themes/roles";
import type { ColorRole, Theme } from "./types";

export { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "./themes/roles";

export function roleEntries(role: ColorRole, palette: string): [string, string][] {
  return COLOR_STEPS.map((step) => [`--color-${role}-${step}`, `var(--color-${palette}-${step})`]);
}

export function configuredRolePalettes(theme: Theme): [ColorRole, string][] {
  return COLOR_ROLES.flatMap((role) => [...new Set(getOwn(getOwn(theme, "rolePalettes"), role) ?? [])].sort().map((palette): [ColorRole, string] => [role, palette]));
}

/** Validate the merged configuration, including mode changes and indirect references. */
export function validateRolePalettes(theme: Theme): void {
  const palettes = getOwn(theme, "rolePalettes");
  if (palettes !== undefined && (!palettes || typeof palettes !== "object" || Array.isArray(palettes))) throw new TypeError("rolePalettes must be a role-to-palette-list record");
  for (const [role, list] of Object.entries(palettes ?? {})) {
    if (!Object.hasOwn(ROLE_DEFAULTS, role) || !Array.isArray(list) || list.some((name) => typeof name !== "string" || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name))) throw new TypeError(`Invalid rolePalettes.${role}: expected a list of lowercase palette names`);
  }
  const modes = getOwn(theme, "modes") ?? {};
  for (const [name, mode] of Object.entries(modes)) {
    if (mode && Object.hasOwn(mode, "rolePalettes")) throw new TypeError(`rolePalettes is global configuration; it cannot appear in mode ${name}`);
  }
  const schemes = configuredRolePalettes(theme);
  if (!schemes.length) return;
  const baseColors = getOwn(theme, "colors") ?? {};
  const roleKeys = new Set(COLOR_ROLES.flatMap((role) => COLOR_STEPS.map((step) => `--color-${role}-${step}`)));
  for (const [role, palette] of schemes) {
    const source = getOwn(baseColors, palette);
    if (Object.hasOwn(ROLE_DEFAULTS, palette) || COLOR_STEPS.some((step) => typeof getOwn(source, step) !== "string" || !getOwn(source, step)?.trim())) throw new TypeError(`rolePalettes.${role}: ${palette} must be a physical palette with all 12 base steps`);
  }
  for (const [modeName, mode] of [["base", undefined], ...Object.entries(modes)] as const) {
    const values = new Map<string, string>();
    for (const definition of [theme, mode]) {
      for (const [name, scale] of Object.entries(getOwn(definition, "colors") ?? {})) {
        for (const [step, value] of Object.entries(scale)) values.set(`--color-${name}-${step}`, value);
      }
      for (const [name, value] of Object.entries(getOwn(definition, "semanticColors") ?? {})) values.set(`--color-${name}`, String(value));
    }
    for (const [role, palette] of schemes) {
      const visited = new Set<string>();
      const pending: string[] = COLOR_STEPS.map((step) => `--color-${palette}-${step}`);
      for (let index = 0; index < pending.length; index++) {
        const key = pending[index];
        if (roleKeys.has(key)) throw new TypeError(`rolePalettes.${role}: ${palette} references role variable ${key} in ${modeName}`);
        if (visited.has(key)) continue;
        visited.add(key);
        pending.push(...extractCssVariableReferences(values.get(key) ?? ""));
      }
    }
  }
}
