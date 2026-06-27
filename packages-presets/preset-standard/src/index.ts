import type { Preset, UserConfig } from "@teacss/core";
import { definePreset } from "@teacss/core";
import { postprocessors } from "./postprocessors";
import { preflights } from "./preflights";
import { rules } from "./rules";
import { shortcuts } from "./shortcuts";
import { shorthands } from "./shorthands";
import { theme } from "./themes";
import type { PresetStandardOptions, Theme } from "./types";
import { variants } from "./variants";

export type { CompileClassOptions } from "./transformers/compile-class";
export { default as transformerCompileClass } from "./transformers/compile-class";
export type { CustomRule, CustomShortcut, Theme } from "./types";

export const presetStandard = definePreset<object, PresetStandardOptions>((options: PresetStandardOptions = {}) => {
  options.preflight = options.preflight ?? true;
  options.variablePrefix = options.variablePrefix ?? "T-";

  const preset: Preset<object> = {
    name: "@teacss/preset-standard",
    rules,
    shortcuts,
    theme,
    variants: variants(options),
    preflights: preflights(options),
    postprocess: postprocessors(options),
    autocomplete: { shorthands },
  };
  return preset;
});

/** Default export = the preset factory, so `@preset "@teacss/preset-standard"` resolves it. */
export default presetStandard;

export function defineConfig<T extends object = Theme>(config: UserConfig<T>) {
  return config;
}
