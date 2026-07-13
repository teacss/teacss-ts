import { globalKeywords } from "@teacss/rule-helpers/constants";
import { isCssLengthValue, isCssWholeValueFunction } from "./css-value-syntax";
import { decodeArbitraryValue, isCssVariableToken } from "./merge-value-syntax";

const cssLengthRe = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(px|pt|pc|q|r?(?:em|ex|lh|cap|ch|ic)|(?:[sld]?v|cq)(?:[whib]|min|max)|in|cm|mm)?$/i;
const cssPercentageRe = /^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?%$/i;
const unitOnlyLengthRe = /^(?:px|[sld]?v[wh])$/i;
const globalKeywordSet = new Set<string>(globalKeywords);

function hasNegativeTopLevelNumber(value: string): boolean {
  let depth = 0;
  let quote: string | undefined;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === "(") {
      depth++;
      continue;
    }
    if (character === ")") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth === 0 && character === "-" && (index === 0 || /[\s,]/.test(value[index - 1])) && /[\d.]/.test(value[index + 1] ?? "")) return true;
  }

  return false;
}

function isDirectLength(value: string): boolean {
  if (/rpx$/i.test(value) || cssPercentageRe.test(value)) return false;
  return unitOnlyLengthRe.test(value) || cssLengthRe.test(value);
}

export function isBoxShadowLengthValue(value: string, { allowNegative = true } = {}): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) {
    if (isCssWholeValueFunction(arbitrary)) return true;
    const groups = splitTopLevelCommas(arbitrary);
    const lengths = groups.flatMap(splitTopLevelWhitespace);
    const validLengths = groups.length === 1 && globalKeywordSet.has(groups[0]) ? true : lengths.length > 0 && lengths.every((length) => isCssLengthValue(length));
    return validLengths && (allowNegative || !hasNegativeTopLevelNumber(arbitrary));
  }
  if (value.startsWith("[") || value.endsWith("]")) return false;
  if (isCssVariableToken(value) || globalKeywordSet.has(value)) return true;
  if (!allowNegative && value.startsWith("-")) return false;
  return isDirectLength(value);
}

export function isRingLengthValue(value: string): boolean {
  const arbitrary = decodeArbitraryValue(value);
  if (arbitrary != null) return splitTopLevelCommas(arbitrary).length === 1 && splitTopLevelWhitespace(arbitrary).length === 1 && isCssLengthValue(arbitrary) && !hasNegativeTopLevelNumber(arbitrary);
  if (value.startsWith("[") || value.endsWith("]")) return false;
  if (isCssVariableToken(value)) return true;
  if (value.startsWith("-") || globalKeywordSet.has(value)) return false;
  return isDirectLength(value);
}

function splitTopLevelCommas(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = 0;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index++;
      continue;
    }
    if (character === "(") depth++;
    else if (character === ")") depth = Math.max(0, depth - 1);
    else if (character === "," && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }

  parts.push(value.slice(start).trim());
  return parts;
}

function splitTopLevelWhitespace(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = -1;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote) {
      if (character === "\\") index++;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      if (start < 0) start = index;
      quote = character;
      continue;
    }
    if (character === "(") depth++;
    else if (character === ")") depth = Math.max(0, depth - 1);

    if (depth === 0 && /\s/.test(character)) {
      if (start >= 0) parts.push(value.slice(start, index));
      start = -1;
    } else if (start < 0) {
      start = index;
    }
  }

  if (start >= 0) parts.push(value.slice(start));
  return parts;
}

export function hasInvalidTextShadowRadius(value: string): boolean {
  return splitTopLevelCommas(value).some((layer) => {
    const lengths = splitTopLevelWhitespace(layer).filter((component) => cssLengthRe.test(component));
    return lengths.slice(2, 4).some((component) => Number(component.match(cssLengthRe)?.[1]) < 0);
  });
}

export function isBoxShadowOffsetValue(value: string): boolean {
  return value === "none" || isBoxShadowLengthValue(value);
}

export function isBoxShadowPositionValue(value: string): boolean {
  if (decodeArbitraryValue(value) != null || isCssVariableToken(value) || globalKeywordSet.has(value)) return true;
  return value === "outset" || value === "inset";
}
