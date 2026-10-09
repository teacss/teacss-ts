import type { ResolvedConfig } from "@teacss/core";
import { decodeCssIdentifier, getOwn } from "@teacss/rule-helpers";
import { extractCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "./postprocessors/theme-variable-usage";
import { themeVariables } from "./theme-variables";
import { colors } from "./themes/colors";
import { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS, roleStepValue, SCALE_STEPS } from "./themes/roles";
import type { ColorRole, PresetStandardOptions, Theme } from "./types";

export { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "./themes/roles";

/** Original palette identity never depends on the merged application colors. */
export const BUILTIN_ROLE_PALETTES = Object.freeze(
  Object.keys(colors)
    .filter((name) => !Object.hasOwn(ROLE_DEFAULTS, name))
    .sort(),
);
const candidateKey = Symbol.for("@teacss/config/role-palettes");
type CandidateConfig = Pick<ResolvedConfig<Theme>, "theme">;
type Candidates = Readonly<Partial<Record<ColorRole, readonly string[]>>>;

export function roleEntries(role: ColorRole, palette: string): [string, string][] {
  return COLOR_STEPS.map((step) => [`--color-${role}-${step}`, roleStepValue(palette, step)]);
}

export function configuredRolePalettes(config: CandidateConfig): [ColorRole, string][] {
  const palettes = (config as unknown as Record<symbol, Candidates>)[candidateKey];
  return COLOR_ROLES.filter((role) => role !== "focused").flatMap((role) => [...new Set(getOwn(palettes, role) ?? [])].sort().map((palette): [ColorRole, string] => [role, palette]));
}

/** Validate the final graph after hooks and again before prepared commits. */
export function validateRolePalettes(config: CandidateConfig, options: PresetStandardOptions = {}): void {
  const { theme } = config;
  for (const definition of [theme, ...Object.values(getOwn(theme, "modes") ?? {})]) {
    if (definition && Object.hasOwn(definition, "rolePalettes")) throw new TypeError('theme.rolePalettes was removed; declare candidates with CSS lists such as @primary "red,blue";');
  }
  const candidates = configuredRolePalettes(config);
  if (!candidates.length) return;
  for (const [role, palette] of candidates) {
    if (!BUILTIN_ROLE_PALETTES.includes(palette)) throw new TypeError(`@${role}: ${palette} must be a built-in physical palette`);
  }
  const { base, modes } = themeVariables(theme, options);
  const roleKeys = new Set(COLOR_ROLES.flatMap((role) => COLOR_STEPS.map((step) => `--color-${role}-${step}`)));
  for (const [modeName, rawValues] of [["base", base], ...modes] as const) {
    const prefix = options.variablePrefix ?? "T-";
    const values = Object.fromEntries(Object.entries(rawValues).map(([key, value]) => [decodeCssIdentifier(rewriteInternalVariableName(key, prefix)), rewriteInternalVariableReferences(String(value), prefix)]));
    for (const [role, palette] of candidates) {
      const pending: string[] = SCALE_STEPS.map((step) => `--color-${palette}-${step}`);
      if (pending.some((key) => typeof values[key] !== "string" || !values[key].trim() || values[key] === "initial")) throw new TypeError(`@${role}: ${palette} must provide all 12 steps in ${modeName}`);
      // `000` is optional (it falls back to white) but must not reference a role either.
      if (typeof values[`--color-${palette}-000`] === "string") pending.push(`--color-${palette}-000`);
      const visited = new Set<string>();
      for (let index = 0; index < pending.length; index++) {
        const key = pending[index];
        if (roleKeys.has(key)) throw new TypeError(`@${role}: ${palette} references role variable ${key} in ${modeName}`);
        if (visited.has(key)) continue;
        visited.add(key);
        pending.push(...extractCssVariableReferences(String(values[key] ?? "")));
      }
    }
  }
}
