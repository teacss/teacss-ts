import type { Preset, ResolvedConfig, UserConfig } from "@teacss/core";
import { definePreset, PRESET_OPTIONS_KEYS, tagPresetOptions } from "@teacss/core";
import { conditionAutocomplete } from "./conditions";
import { validateContextNames } from "./context";
import { postprocessors } from "./postprocessors";
import { preflights } from "./preflights";
import { BUILTIN_ROLE_PALETTES, validateRolePalettes } from "./role-palettes";
import { rules } from "./rules";
import { sizingThemeAutocomplete } from "./rules/sizing";
import { shorthands } from "./shorthands";
import { theme } from "./themes";
import { RADIUS_SCALES } from "./themes/radius";
import transformerCompileClass from "./transformers/compile-class";
import type { PresetStandardOptions, Theme } from "./types";
import { conditionOptions, variants } from "./variants";

export type { CompileClassOptions } from "./transformers/compile-class";
export { default as transformerCompileClass } from "./transformers/compile-class";
export type { CustomRule, Theme } from "./types";

function blocksCommaCssVarFallback(raw: string) {
  if (!raw.includes(":$")) return false;
  let bracketDepth = 0;
  let scanningFallback = false;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    if (scanningFallback) {
      if (char === ",") return true;
      if (char === "|" || char === "@" || char === "!" || /\s/.test(char)) return false;
      continue;
    }
    if (char === "\\") {
      i++;
      continue;
    }
    if (char === "[") {
      bracketDepth++;
      continue;
    }
    if (char === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      continue;
    }
    if (bracketDepth === 0 && char === ":" && raw[i + 1] === "$") {
      scanningFallback = true;
      i++;
    }
  }

  return false;
}

export const presetStandard = definePreset<object, PresetStandardOptions>((options: PresetStandardOptions = {}) => {
  const resolvedOptions: PresetStandardOptions = {
    ...options,
    preflight: options.preflight ?? "on-demand",
    variablePrefix: options.variablePrefix ?? "T-",
  };

  // `:css: …` → hashed shortcut class, on by default (configurable / disable with
  // `compileClass: false`). Runs in the vite and cli pipelines.
  const compileClass = resolvedOptions.compileClass ?? true;

  const preset: Preset<object> = {
    name: "@teacss/preset-standard",
    rules,
    blocklist: [blocksCommaCssVarFallback],
    theme,
    variants: variants(resolvedOptions),
    preflights: preflights(resolvedOptions),
    postprocess: postprocessors(resolvedOptions),
    autocomplete: { shorthands },
    configResolved(config) {
      Object.defineProperty(config, Symbol.for("@teacss/preset-standard/physical-palettes"), { value: BUILTIN_ROLE_PALETTES, configurable: true });
      Object.defineProperty(config, Symbol.for("@teacss/preset-standard/radius-scales"), { value: RADIUS_SCALES, configurable: true });
      const key = Symbol.for("@teacss/core/config-validators");
      type FinalConfig = Pick<ResolvedConfig<Theme>, "theme" | "autocomplete">;
      const target = config as unknown as Record<symbol, ((config: FinalConfig) => void)[]>;
      let derivedTemplates: string[] = [];
      let previousTemplates: FinalConfig["autocomplete"]["templates"] | undefined;
      const validate = (resolved: FinalConfig) => {
        validateContextNames(resolved.theme);
        validateRolePalettes(resolved, resolvedOptions);
        // Derive after every configResolved hook. Prepared configs are checked
        // again on commit, so replace only our previous template occurrences.
        const templates = resolved.autocomplete.templates;
        if (templates === previousTemplates) {
          for (const template of derivedTemplates) {
            const index = templates.lastIndexOf(template);
            if (index >= 0) templates.splice(index, 1);
          }
        }
        derivedTemplates = [...sizingThemeAutocomplete(resolved.theme), ...conditionAutocomplete(resolved.theme, conditionOptions(resolvedOptions))];
        templates.push(...derivedTemplates);
        previousTemplates = templates;
      };
      Object.defineProperty(target, key, { value: [...(target[key] ?? []), validate], configurable: true });
    },
    ...(compileClass ? { transformers: [transformerCompileClass(typeof compileClass === "object" ? compileClass : {})] } : {}),
  };
  return tagPresetOptions(preset, PRESET_OPTIONS_KEYS.standard, options);
});

/** Default export = the preset factory behind the `@presets "standard"` built-in name. */
export default presetStandard;

export function defineConfig<T extends object = Theme>(config: UserConfig<T>) {
  return config;
}
