import { PRESET_OPTIONS_KEYS, type Preset, tagPresetOptions } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";
import { commonsShortcuts } from "./commons";
import { componentsShortcuts } from "./components";
import { proseRule } from "./prose";
import type { CustomShortcut } from "./types";

export type { CustomShortcut } from "./types";

export const shortcuts: CustomShortcut[] = [...commonsShortcuts, ...componentsShortcuts];

export function presetOfficial(): Preset<Theme> {
  return tagPresetOptions({ name: "@teacss/preset-official", rules: [proseRule], shortcuts }, PRESET_OPTIONS_KEYS.official, {});
}

export default presetOfficial;
