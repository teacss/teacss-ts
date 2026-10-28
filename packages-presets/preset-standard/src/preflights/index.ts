import type { Preflight } from "@teacss/core";
import type { PresetStandardOptions, Theme } from "../types";
import { preflightFonts } from "./fonts";
import { preflightReset } from "./reset";
import { preflightColorScheme, preflightTheme } from "./theme";

export function preflights(options: PresetStandardOptions): Preflight<Theme>[] | undefined {
  if (options.preflight) {
    return [preflightReset(), preflightTheme(options), preflightFonts(options), preflightColorScheme(options)];
  }
}
