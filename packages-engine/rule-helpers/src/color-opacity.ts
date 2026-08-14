import { findLastTopLevelDelimiter } from "./css-syntax";
import { cssNumberRe, isCssNumberOrPercentageValue } from "./css-value-syntax";
import { h } from "./standard-value-handler";

export function isValidOpacityModifier(value: string): boolean {
  return /^\d{1,3}$/.test(value) && Number(value) <= 100;
}

export function resolveAlphaValue(value: string): string | undefined {
  const indirect = h.global.cssvar(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssNumberOrPercentageValue(arbitrary) ? arbitrary : undefined;
  if (cssNumberRe.test(value)) return `${value}%`;
  return h.alpha(value);
}

/**
 * Apply an optional `/NN` opacity (integer 0–100) to a color via
 * `color-mix(in oklab, …)`. An invalid modifier throws instead of silently
 * passing the color through — callers must pre-validate with
 * {@link isValidOpacityModifier}.
 */
export function applyOpacity(color: string, opacity?: string): string {
  if (opacity == null) return color;
  if (!isValidOpacityModifier(opacity)) throw new Error(`applyOpacity received an invalid opacity modifier: ${opacity}`);
  return `color-mix(in oklab, ${color} ${Number(opacity)}%, transparent)`;
}

/** Split a color value on a depth-0 `/` into [color, opacity?]. */
export function splitOpacity(value: string): [color: string, opacity?: string] {
  const separator = findLastTopLevelDelimiter(value, "/");
  return separator < 0 ? [value] : [value.slice(0, separator), value.slice(separator + 1)];
}
