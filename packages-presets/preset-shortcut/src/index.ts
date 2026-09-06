import type { Preset } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";
import { commonsShortcuts } from "./commons";
import { componentsShortcuts } from "./components";
import { proseRule } from "./prose";
import type { CustomShortcut } from "./types";

export type { CustomShortcut } from "./types";

export const shortcuts: CustomShortcut[] = [...commonsShortcuts, ...componentsShortcuts];

export function presetShortcut(): Preset<Theme> {
  return {
    name: "@teacss/preset-shortcut",
    rules: [proseRule],
    shortcuts,
  };
}

export default presetShortcut;
