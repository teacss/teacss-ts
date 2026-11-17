import type { ColorRole } from "../types";

export const ROLE_DEFAULTS = { primary: "ink", neutral: "gray", focused: "primary", success: "jade", warning: "amber", failure: "red", general: "blue" } as const;
export const COLOR_ROLES = Object.keys(ROLE_DEFAULTS) as ColorRole[];
/** The twelve Radix-layout steps, light to dark in the default mode. */
export const SCALE_STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;
/** Every addressable step: `000` (Radix's contrast color, text on `800`/`850`) plus the scale. */
export const COLOR_STEPS = ["000", ...SCALE_STEPS] as const;

/** Text on a family's `800`/`850` solids when the family does not declare `000`. */
export const DEFAULT_CONTRAST_STEP = "white";

/** A role step's value: the selected palette's step, with `000` falling back to white. */
export function roleStepValue(palette: string, step: string): string {
  return step === "000" ? `var(--color-${palette}-000, ${DEFAULT_CONTRAST_STEP})` : `var(--color-${palette}-${step})`;
}
