import { splitTopLevelCommas } from "./css-syntax";
import { isCssTimeValue } from "./css-timing-syntax";
import { h } from "./standard-value-handler";

function withoutCssComments(value: string): string {
  return value.replace(/\/\*[\s\S]*?\*\//g, " ").trim();
}

export function resolveNonnegativeTime(value: string, keywords: readonly string[] = []): string | undefined {
  const bracketValue = h.bracket(value);
  if (bracketValue != null) {
    const items = splitTopLevelCommas(bracketValue);
    return items.length > 0 &&
      items.every((item) => {
        const candidate = withoutCssComments(item);
        return keywords.includes(candidate) || (isCssTimeValue(candidate) && !isNegativeTimeLiteral(candidate));
      })
      ? bracketValue
      : undefined;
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
    return items.length > 0 && items.every((item) => isCssTimeValue(withoutCssComments(item))) ? bracketValue : undefined;
  }
  return h.cssvar.global.time(value);
}

const timeLiteralRE = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(?:ms|s)?$/i;

function isNegativeTimeLiteral(value: string): boolean {
  const match = value.match(timeLiteralRE);
  return match != null && Number(match[1]) < 0;
}
