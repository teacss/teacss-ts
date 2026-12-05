export const radiusSteps = { none: 0, small: 0.5, medium: 1, large: 1.5 } as const;

export type RadiusStep = keyof typeof radiusSteps;

const bases = [0.1875, 0.25, 0.375, 0.5, 0.75, 1, 1.5, 2, 3];

/** The nine `--radius-*` values an `@radius` step writes, for the preview's Radius switch. */
export function radiusScale(step: RadiusStep): Array<[string, string]> {
  return bases.map((rem, index) => [`--radius-${index + 1}x`, `${rem * radiusSteps[step]}rem`]);
}
