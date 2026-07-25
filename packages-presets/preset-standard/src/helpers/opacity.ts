import { h } from "@teacss/rule-helpers";
import { cssNumberRe, isCssNumberOrPercentageValue } from "@teacss/rule-helpers/css-value-syntax";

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
