import { escapeSelector } from "@teacss/core";
import { consumeCssName, decodeCssIdentifier, isCssNameCharacter, isCssWhitespace } from "@teacss/rule-helpers";

function skipCssComment(value: string, start: number): number {
  const end = value.indexOf("*/", start + 2);
  return end === -1 ? value.length : end + 2;
}

function skipWhitespaceAndComments(value: string, start: number): number {
  let cursor = start;
  while (cursor < value.length) {
    if (isCssWhitespace(value[cursor])) {
      cursor++;
      continue;
    }
    if (value[cursor] !== "/" || value[cursor + 1] !== "*") break;
    cursor = skipCssComment(value, cursor);
  }
  return cursor;
}

function skipCssString(value: string, start: number): number {
  const quote = value[start];
  let cursor = start + 1;
  while (cursor < value.length) {
    if (value[cursor] === "\\") {
      cursor += 2;
      continue;
    }
    if (value[cursor] === quote) return cursor + 1;
    cursor++;
  }
  return cursor;
}

interface FunctionFrame {
  firstArgument: boolean;
  name?: string;
}

interface CssVariableToken {
  decoded: string;
  end: number;
  kind: "declaration" | "reference";
  start: number;
}

function scanCssVariableTokens(value: string, includeDeclarations: boolean, visit: (token: CssVariableToken) => void): void {
  const functions: FunctionFrame[] = [];
  let urlDepth = 0;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (character === '"' || character === "'") {
      index = skipCssString(value, index) - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      index = skipCssComment(value, index) - 1;
      continue;
    }

    if (isCssNameCharacter(character) || character === "\\") {
      const end = consumeCssName(value, index);
      const rawName = value.slice(index, end);
      const decoded = decodeCssIdentifier(rawName);
      if (value[end] === "(") {
        const name = decoded.toLowerCase();
        functions.push({ name, firstArgument: true });
        if (name === "url") urlDepth++;
        index = end;
        continue;
      }

      if (urlDepth === 0 && decoded.startsWith("--")) {
        const currentFunction = functions.at(-1);
        if (currentFunction?.name === "var" && currentFunction.firstArgument) visit({ decoded, start: index, end, kind: "reference" });
        if (includeDeclarations && value[skipWhitespaceAndComments(value, end)] === ":") visit({ decoded, start: index, end, kind: "declaration" });
      }
      index = end - 1;
      continue;
    }

    if (character === "(") functions.push({ firstArgument: true });
    else if (character === ")") {
      if (functions.pop()?.name === "url") urlDepth--;
    } else if (character === "," && functions.length > 0) functions[functions.length - 1].firstArgument = false;
  }
}

export function extractCssVariableReferences(value: string): string[] {
  const references: string[] = [];
  scanCssVariableTokens(value, false, ({ decoded }) => references.push(decoded));
  return references;
}

export function rewriteInternalVariableName(value: string, variablePrefix: string): string {
  const decoded = decodeCssIdentifier(value);
  return decoded.startsWith("--T-") ? escapeSelector(`--${variablePrefix}${decoded.slice(4)}`) : value;
}

/** Rewrite actual internal custom-property tokens while preserving strings, comments, and URL payloads. */
export function rewriteInternalVariableReferences(value: string, variablePrefix: string, includeDeclarations = false): string {
  return rewriteVariableTokens(value, (name) => (name.startsWith("--T-") ? escapeSelector(`--${variablePrefix}${name.slice(4)}`) : undefined), includeDeclarations);
}

/** Remap real var() references, preserving their surrounding CSS verbatim. */
export function rewriteCssVariableReferences(value: string, replace: (name: string) => string | undefined): string {
  return rewriteVariableTokens(value, replace, false);
}

function rewriteVariableTokens(value: string, replace: (name: string) => string | undefined, includeDeclarations: boolean): string {
  const replacements: (CssVariableToken & { replacement: string })[] = [];
  scanCssVariableTokens(value, includeDeclarations, (token) => {
    const replacement = replace(token.decoded);
    if (replacement !== undefined) replacements.push({ ...token, replacement });
  });
  if (replacements.length === 0) return value;

  let output = "";
  let cursor = 0;
  for (const token of replacements) {
    if (token.start < cursor) continue;
    output += value.slice(cursor, token.start);
    output += token.replacement;
    cursor = token.end;
  }
  return output + value.slice(cursor);
}
