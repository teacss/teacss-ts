import type { Theme } from "../types";

const RADIUS_BASES = { "1x": 0.1875, "2x": 0.25, "3x": 0.375, "4x": 0.5, "5x": 0.75, "6x": 1, "7x": 1.5, "8x": 2, "9x": 3 } as const;
const RADIUS_FACTORS = { none: 0, small: 0.5, medium: 1, large: 1.5 } as const;

type RadiusStep = keyof typeof RADIUS_FACTORS;
type RadiusScale = Readonly<Record<keyof typeof RADIUS_BASES, string>>;

/** The nine `--radius-<n>x` values of an `@radius` step: base × factor as a rem literal, `0rem` for none. */
function radiusScale(step: RadiusStep): RadiusScale {
  return Object.freeze(Object.fromEntries(Object.entries(RADIUS_BASES).map(([key, base]) => [key, `${base * RADIUS_FACTORS[step]}rem`])) as Record<keyof typeof RADIUS_BASES, string>);
}

/** @internal Every step's scale; the CSS entry's `@radius` reads it from the resolved config. */
export const RADIUS_SCALES: Readonly<Record<RadiusStep, RadiusScale>> = Object.freeze({ none: radiusScale("none"), small: radiusScale("small"), medium: radiusScale("medium"), large: radiusScale("large") });

export const radius = { ...RADIUS_SCALES.medium } satisfies Theme["radius"];
