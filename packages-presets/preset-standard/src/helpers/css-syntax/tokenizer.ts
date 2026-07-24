import { consumeCssIdentifier, decodeCssIdentifier, isCssIdentifier } from "@teacss/rule-helpers";
import { globalKeywords } from "@teacss/rule-helpers/constants";
import { findClosingParenthesis } from "@teacss/rule-helpers/css-syntax";

const excludedCustomIdentifiers = new Set(["default", ...globalKeywords]);

export function normalizedCssIdentifier(value: string): string {
  if (!value.includes("\\")) return value.toLowerCase();
  return isCssIdentifier(value) ? decodeCssIdentifier(value).toLowerCase() : value.toLowerCase();
}

export function isCssDashedIdentifier(value: string): boolean {
  if (!isCssIdentifier(value)) return false;
  const decoded = decodeCssIdentifier(value);
  return decoded.startsWith("--") && decoded.length > 2;
}

export function isCssCustomIdentifier(value: string): boolean {
  return isCssIdentifier(value) && !excludedCustomIdentifiers.has(decodeCssIdentifier(value).toLowerCase());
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
    name: decodeCssIdentifier(value.slice(0, openIndex)).toLowerCase(),
    args: value.slice(openIndex + 1, closeIndex).trim(),
  };
}
