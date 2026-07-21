import { getOwn } from "@teacss/rule-helpers";
import { easingKeywords } from "../constants";
import type { Theme } from "../types";
import { cssNumberRe, cssPercentageRe, inferNumericFunction, splitTopLevelCommas, splitTopLevelWhitespace } from "./css-value-syntax";
import { h } from "./index";

/**
 * Resolve a transition/animation `timing-function` value (shared by `timing:` and
 * `animation-timing:`): bracket/cssvar/global or a CSS easing keyword stays literal;
 * otherwise a named theme curve becomes `var(--timing-<key>)`. Unknown bare values
 * return undefined (no blind pass-through).
 */
export function resolveTimingFunction(value: string, theme: Theme): string | undefined {
  const indirect = h.cssvar(value) ?? h.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssEasingValue(arbitrary) ? arbitrary : undefined;
  if ((easingKeywords as readonly string[]).includes(value)) return value;
  const timing = getOwn(theme as unknown as Record<string, Theme["timing"]>, "timing");
  if (getOwn(timing, value) != null) return `var(--timing-${value})`;
}

export function resolveNonnegativeTime(value: string, keywords: readonly string[] = []): string | undefined {
  const bracketValue = h.bracket(value);
  if (bracketValue != null) {
    const items = splitTopLevelCommas(bracketValue);
    return items.length > 0 && items.every((item) => keywords.includes(item) || (isCssTimeValue(item) && !isNegativeTimeLiteral(item))) ? bracketValue : undefined;
  }

  const indirectValue = h.cssvar.global(value);
  if (indirectValue != null) return indirectValue;
  if (keywords.includes(value)) return value;

  const timeValue = h.time(value);
  return timeValue?.startsWith("-") ? undefined : timeValue;
}

export function resolveTime(value: string): string | undefined {
  const bracketValue = h.bracket(value);
  if (bracketValue != null) {
    const items = splitTopLevelCommas(bracketValue);
    return items.length > 0 && items.every(isCssTimeValue) ? bracketValue : undefined;
  }
  return h.cssvar(value) ?? h.global(value) ?? h.time(value);
}

const timeLiteralRE = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(?:ms|s)?$/i;

function isNegativeTimeLiteral(value: string): boolean {
  const match = value.match(timeLiteralRE);
  return match != null && Number(match[1]) < 0;
}

export function isCssTimeValue(value: string): boolean {
  if (/^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?(?:ms|s)$/i.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "time" || type === "unknown";
}

function isCssNumberValue(value: string): boolean {
  if (cssNumberRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "number" || type === "unknown";
}

function isCssPercentageValue(value: string): boolean {
  if (cssPercentageRe.test(value)) return true;
  const type = inferNumericFunction(value, new Set());
  return type === "percentage" || type === "unknown";
}

function easingFunctionArguments(value: string, name: string): string | undefined {
  const prefix = `${name}(`;
  return value.startsWith(prefix) && value.endsWith(")") ? value.slice(prefix.length, -1) : undefined;
}

function isCubicBezier(value: string): boolean {
  const args = easingFunctionArguments(value, "cubic-bezier");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length !== 4 || components.some((component) => !isCssNumberValue(component))) return false;
  return [components[0], components[2]].every((component) => !cssNumberRe.test(component) || (Number(component) >= 0 && Number(component) <= 1));
}

function isSteps(value: string): boolean {
  const args = easingFunctionArguments(value, "steps");
  if (args == null) return false;
  const components = splitTopLevelCommas(args);
  if (components.length < 1 || components.length > 2) return false;
  const count = components[0];
  const position = components[1] ?? "end";
  const positions = new Set(["jump-start", "jump-end", "jump-none", "jump-both", "start", "end"]);
  if (!positions.has(position)) return false;
  if (cssNumberRe.test(count)) return Number.isInteger(Number(count)) && Number(count) >= (position === "jump-none" ? 2 : 1);
  const type = inferNumericFunction(count, new Set());
  return type === "number" || type === "unknown";
}

function isLinear(value: string): boolean {
  const args = easingFunctionArguments(value, "linear");
  if (args == null) return false;
  const stops = splitTopLevelCommas(args);
  return (
    stops.length > 0 &&
    stops.every((stop) => {
      const components = splitTopLevelWhitespace(stop);
      return components.length >= 1 && components.length <= 3 && isCssNumberValue(components[0]) && components.slice(1).every(isCssPercentageValue);
    })
  );
}

export function isCssEasingValue(value: string): boolean {
  const items = splitTopLevelCommas(value);
  return items.length > 0 && items.every((item) => (easingKeywords as readonly string[]).includes(item) || isCubicBezier(item) || isSteps(item) || isLinear(item) || inferNumericFunction(item, new Set()) === "unknown");
}
