/**
 * Convert a camelCase theme key to its kebab-case CSS variable segment: every
 * uppercase letter becomes `-<lowercase>` (`fontFamily` → `font-family`,
 * `insetShadow` → `inset-shadow`, `dropShadow` → `drop-shadow`). Single-word
 * keys (`spacing`, `blur`) pass through unchanged. Lets the `Theme` interface use
 * consistent camelCase keys while the emitted variables stay kebab-case.
 */
export function camelToKebab(s: string): string {
  return s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
