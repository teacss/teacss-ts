import { type Postprocessor, VirtualKey } from "@teacss/core";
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
      if (util.selector.startsWith("@property ")) return;
      util.entries.forEach((entry) => {
        if (entry[0] !== VirtualKey && entry[1] != null && !String(entry[1]).endsWith("!important")) entry[1] += " !important";
      });
    },
  ];
}
