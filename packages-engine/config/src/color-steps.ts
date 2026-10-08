/** Canonical palette steps shared by registration and diagnostics. */
export const COLOR_STEPS = ["000", "100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"] as const;

export const COLOR_STEP_SET: ReadonlySet<string> = new Set(COLOR_STEPS);
