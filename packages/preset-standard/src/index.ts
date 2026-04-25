import type { Preset, UserConfig } from "@teacss/core";
import { definePreset } from "@teacss/core";
import { transformerVariantGroup } from "@teacss/transformer-variant-group";
import { postprocessors } from "./postprocessors";
import { preflights } from "./preflights";
import { recipes } from "./recipes";
import { rules } from "./rules";
import { shortcuts } from "./shortcuts";
import { shorthands } from "./shorthands";
import { theme } from "./theme";
import type { PresetStandardOptions, Theme } from "./types";
import { variants } from "./variants";

export type { CustomRule, CustomShortcut, Theme } from "./types";

export const presetStandard = definePreset<object, PresetStandardOptions>((options: PresetStandardOptions = {}) => {
  options.dark = options.dark ?? "class";
  options.preflight = options.preflight ?? true;
  options.important = options.important ?? false;
  options.variablePrefix = options.variablePrefix ?? "T-";
  options.attributifyPseudo = options.attributifyPseudo ?? false;

  const preset: Preset<object> = {
    name: "@teacss/preset-standard",
    rules,
    shortcuts,
    recipes,
    theme,
    variants: variants(options),
    preflights: preflights(options),
    postprocess: postprocessors(options),
    transformers: [transformerVariantGroup()],
    autocomplete: { shorthands },
  };
  return preset;
});

export function defineConfig<T extends object = Theme>(config: UserConfig<T>) {
  return config;
}
