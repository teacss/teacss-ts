import type { Preflight } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";
import { preflightTheme } from "./theme";

export function preflights(options: PresetStandardOptions): Preflight<Theme>[] | undefined {
  if (options.preflight) {
    return [
      //
      preflightTheme(options),
    ].filter(Boolean) as Preflight<Theme>[];
  }
}
