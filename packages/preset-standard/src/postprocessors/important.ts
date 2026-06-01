import type { Postprocessor } from "@teacss/core";
import type { PresetStandardOptions } from "../types";

/**
 * The preset `important` option (force every declaration `!important`).
 *
 * Distinct from the token-level `!` suffix (`p:4!`, handled by `importantVariant`):
 * this is a global switch that marks *all* generated declarations important.
 *
 * `important: true` → append ` !important` to every declaration value.
 * `important: false` / unset → no-op.
 */
export function postprocessImportant({ important }: PresetStandardOptions): Postprocessor[] {
  if (!important) return [];

  return [
    (util) => {
      util.entries.forEach((entry) => {
        if (entry[1] != null && !String(entry[1]).endsWith("!important")) entry[1] += " !important";
      });
    },
  ];
}
