import type { Preset } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";
import { commonsShortcuts } from "./commons";
import { componentsShortcuts } from "./components";
import { designColors } from "./design";
import { elementDisplayVariant } from "./display";
import { proseRule } from "./prose";
import type { CustomShortcut } from "./types";

export type { CustomShortcut } from "./types";

export const shortcuts: CustomShortcut[] = [...commonsShortcuts, ...componentsShortcuts];

export function presetOfficial(): Preset<Theme> {
  return {
    name: "@teacss/preset-official",
    rules: [proseRule],
    variants: [elementDisplayVariant],
    shortcuts,
    theme: { semanticColors: designColors },
  };
}

export default presetOfficial;
