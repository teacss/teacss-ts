import { globalKeywords } from "@teacss/rule-helpers/constants";
import { consumeCssEscape, consumeCssName, decodeCssIdentifier, isCssNameStartCharacter } from "../css-identifier";
import { findClosingParenthesis } from "../css-scanner";

const excludedCustomIdentifiers = new Set(["default", ...globalKeywords]);

function startsCssIdentifier(value: string, index = 0): boolean {
  if (isCssNameStartCharacter(value[index])) return true;
  if (value[index] === "\\") return consumeCssEscape(value, index) != null;
  if (value[index] !== "-") return false;
  return value[index + 1] === "-" || isCssNameStartCharacter(value[index + 1]) || (value[index + 1] === "\\" && consumeCssEscape(value, index + 1) != null);
}

export function consumeCssIdentifier(value: string, index = 0): number | undefined {
  if (!startsCssIdentifier(value, index)) return;
  return consumeCssName(value, index);
}

export function isCssIdentifier(value: string): boolean {
  return consumeCssIdentifier(value) === value.length;
}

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
