import type { Preset, UserConfig } from "@teacss/core";
import { definePreset } from "@teacss/core";
import { conflicts } from "./conflicts";
import { standardMergePlugin } from "./merge-plugin";
import { postprocessors } from "./postprocessors";
import { preflights } from "./preflights";
import { rules } from "./rules";
import { shortcuts } from "./shortcuts";
import { shorthands } from "./shorthands";
import { theme } from "./themes";
import transformerCompileClass from "./transformers/compile-class";
import type { PresetStandardOptions, Theme } from "./types";
import { variants } from "./variants";

export type { CompileClassOptions } from "./transformers/compile-class";
export { default as transformerCompileClass } from "./transformers/compile-class";
export type { CustomRule, CustomShortcut, Theme } from "./types";

function blocksCommaCssVarFallback(raw: string) {
  let bracketDepth = 0;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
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
    if (bracketDepth !== 0 || char !== ":" || raw[i + 1] !== "$") continue;

    for (let j = i + 2; j < raw.length; j++) {
      const valueChar = raw[j];
      if (valueChar === ",") return true;
      if (valueChar === "|" || valueChar === "@" || valueChar === "!" || /\s/.test(valueChar)) return false;
    }
  }

  return false;
}

export const presetStandard = definePreset<object, PresetStandardOptions>((options: PresetStandardOptions = {}) => {
  options.preflight = options.preflight ?? true;
  options.variablePrefix = options.variablePrefix ?? "T-";

  // `:css: …` → hashed shortcut class, on by default (configurable / disable with
  // `compileClass: false`). Runs in vite & cli; rsbuild's direct-transform path
  // doesn't run source transformers.
  const compileClass = options.compileClass ?? true;

  const preset: Preset<object> = {
    name: "@teacss/preset-standard",
    rules,
    conflicts,
    blocklist: [blocksCommaCssVarFallback],
    mergePlugins: [standardMergePlugin],
    shortcuts,
    theme,
    variants: variants(options),
    preflights: preflights(options),
    postprocess: postprocessors(options),
    autocomplete: { shorthands },
    ...(compileClass ? { transformers: [transformerCompileClass(typeof compileClass === "object" ? compileClass : {})] } : {}),
  };
  return preset;
});

/** Default export = the preset factory, so `@preset "@teacss/preset-standard"` resolves it. */
export default presetStandard;

export function defineConfig<T extends object = Theme>(config: UserConfig<T>) {
  return config;
}
