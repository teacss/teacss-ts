import type { Preset } from "@teacss/core";
import { shortcuts } from "./shortcuts.generated";

export function presetShortcuts(): Preset<object> {
  return {
    name: "@teacss/preset-shortcuts",
    shortcuts,
  };
}

export default presetShortcuts;
