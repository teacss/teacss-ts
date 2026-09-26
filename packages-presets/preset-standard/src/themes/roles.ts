import type { ColorRole } from "../types";

export const ROLE_DEFAULTS = { primary: "gray", neutral: "sage", focused: "neutral", success: "jade", warning: "amber", failure: "red", general: "blue" } as const;
export const COLOR_ROLES = Object.keys(ROLE_DEFAULTS) as ColorRole[];
export const COLOR_STEPS = ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;
