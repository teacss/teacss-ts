import { decodeArbitraryValue } from "./arbitrary-value";
import { cssLengthUnitRESource, globalKeywords } from "./constants";
import { isCssVariableToken } from "./css-variable-token";
import { splitTopLevelCommas, topLevelWhitespaceSpans } from "./css-syntax";
import { hasDefiniteNegativeComponent, isCssLengthValue } from "./css-value-syntax";
import { unitOnlyRE } from "./css-value-patterns";
import { h } from "./standard-value-handler";

const cssLengthRe = new RegExp(`^([+-]?(?:\\d+|\\d*\\.\\d+)(?:e[+-]?\\d+)?)(${cssLengthUnitRESource})?$`, "i");
const cssPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i;
const globalKeywordSet = new Set<string>(globalKeywords);

function shadowComponents(value: string): string[] {
  return topLevelWhitespaceSpans(value).map((span) => span.value);
}

function isDirectLength(value: string): boolean {
  if (/rpx$/i.test(value) || cssPercentageRe.test(value)) return false;
  return unitOnlyRE.test(value) || cssLengthRe.test(value);
}

export function normalizeShadowLength(value: string): string | undefined {
  if (/rpx$/i.test(value)) return undefined;
  const existing = h.px(value);
  if (existing != null) return existing;
  const match = value.match(cssLengthRe);
  if (!match) return;
  const number = Number(match[1]);
  if (!Number.isFinite(number)) return;
  const normalized = Number(number.toFixed(10));
  return match[2] ? `${normalized}${match[2]}` : `${normalized}px`;
}

export function isNonnegativeLengthValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return splitShadowLayers(arbitrary).length === 1 && shadowComponents(arbitrary).length === 1 && isCssLengthValue(arbitrary) && !hasDefiniteNegativeComponent(arbitrary);
  if (value.startsWith("[") || value.endsWith("]")) return false;
  if (isCssVariableToken(value)) return true;
  if (value.startsWith("-") || globalKeywordSet.has(value)) return false;
  return isDirectLength(value);
}

export function splitShadowLayers(value: string): string[] {
  return splitTopLevelCommas(value);
}

export function hasInvalidTextShadowRadius(value: string): boolean {
  return splitShadowLayers(value).some((layer) => {
    const lengths = shadowComponents(layer).filter((component) => cssLengthRe.test(component));
    return lengths.slice(2, 4).some((component) => Number(component.match(cssLengthRe)?.[1]) < 0);
  });
}
