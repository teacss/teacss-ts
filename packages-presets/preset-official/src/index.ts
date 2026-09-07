import type { Preset } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";
import { commonsShortcuts } from "./commons";
import { componentsShortcuts } from "./components";
import { designColors, designDensity, designVariables } from "./design";
import { proseRule } from "./prose";
import type { CustomShortcut } from "./types";

export type { CustomShortcut } from "./types";

export const shortcuts: CustomShortcut[] = [...commonsShortcuts, ...componentsShortcuts];

export function presetOfficial(): Preset<Theme> {
  return {
    name: "@teacss/preset-official",
    rules: [proseRule],
    shortcuts,
    theme: { semanticColors: designColors, preflightBase: designVariables },
    preflights: [designDensity],
  };
}

export default presetOfficial;
