import { globalKeywords } from "./constants";
import { consumeCssIdentifier, decodeCssIdentifier, isCssIdentifier, toAsciiLowerCase } from "./css-identifier";
import { findClosingParenthesis } from "./css-syntax";

const excludedCustomIdentifiers = new Set(["default", ...globalKeywords]);

export function normalizedCssIdentifier(value: string): string {
  return toAsciiLowerCase(value.includes("\\") && isCssIdentifier(value) ? decodeCssIdentifier(value) : value);
}

export function isCssDashedIdentifier(value: string): boolean {
  if (!isCssIdentifier(value)) return false;
  const decoded = decodeCssIdentifier(value);
  return decoded.startsWith("--") && decoded.length > 2;
}

export function isCssCustomIdentifier(value: string): boolean {
  return isCssIdentifier(value) && !excludedCustomIdentifiers.has(toAsciiLowerCase(decodeCssIdentifier(value)));
}

export interface CssFunctionCall {
  args: string;
  name: string;
}

export function parseCompleteFunction(value: string): CssFunctionCall | undefined {
  if (!value.endsWith(")")) return;
  const openIndex = consumeCssIdentifier(value);
  if (openIndex == null || value[openIndex] !== "(") return;
  const closeIndex = findClosingParenthesis(value, openIndex);
  if (closeIndex !== value.length - 1) return;
  return {
    name: toAsciiLowerCase(decodeCssIdentifier(value.slice(0, openIndex))),
    args: value.slice(openIndex + 1, closeIndex).trim(),
  };
}
