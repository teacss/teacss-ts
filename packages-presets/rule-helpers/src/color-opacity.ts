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
  if (cssNumberRe.test(value)) return /[.e]/i.test(value) ? value : `${value}%`;
  return h.alpha(value);
}

/** Apply an optional `/NN` opacity (number 0–100) to a color via `color-mix(in oklab, …)`; otherwise return the color unchanged. */
export function applyOpacity(color: string, opacity?: string): string {
  if (opacity != null && isValidOpacityModifier(opacity)) return `color-mix(in oklab, ${color} ${Number(opacity)}%, transparent)`;
  return color;
}

/** Split a color value on a depth-0 `/` into [color, opacity?]. */
export function splitOpacity(value: string): [color: string, opacity?: string] {
  const separator = findLastTopLevelDelimiter(value, "/");
  return separator < 0 ? [value] : [value.slice(0, separator), value.slice(separator + 1)];
}
