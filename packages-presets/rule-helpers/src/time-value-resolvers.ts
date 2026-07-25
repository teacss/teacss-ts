import { splitTopLevelCommas } from "./css-syntax";
import { isCssTimeValue } from "./css-value-syntax/time";
import { h } from "./standard-value-handler";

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
  return h.cssvar.global.time(value);
}

const timeLiteralRE = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(?:ms|s)?$/i;

function isNegativeTimeLiteral(value: string): boolean {
  const match = value.match(timeLiteralRE);
  return match != null && Number(match[1]) < 0;
}
