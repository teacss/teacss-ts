import { escapeSelector } from "@teacss/core";

function isCssWhitespace(character: string): boolean {
  return character === " " || character === "\t" || character === "\n" || character === "\r" || character === "\f";
}

function isCssNameCharacter(character: string): boolean {
  return character === "-" || character === "_" || /[a-z0-9]/i.test(character) || character.charCodeAt(0) >= 0x80;
}

function consumeCssEscape(value: string, start: number): number | undefined {
  let cursor = start + 1;
  if (cursor >= value.length || value[cursor] === "\n" || value[cursor] === "\r" || value[cursor] === "\f") return;

  if (!/[0-9a-f]/i.test(value[cursor])) return cursor + 1;
  let digits = 0;
  while (cursor < value.length && digits < 6 && /[0-9a-f]/i.test(value[cursor])) {
    cursor++;
    digits++;
  }
  if (value[cursor] === "\r" && value[cursor + 1] === "\n") return cursor + 2;
  return isCssWhitespace(value[cursor]) ? cursor + 1 : cursor;
}

function consumeCssName(value: string, start: number): number {
  let cursor = start;
  while (cursor < value.length) {
    if (isCssNameCharacter(value[cursor])) {
      cursor++;
      continue;
    }
    if (value[cursor] !== "\\") break;
    const next = consumeCssEscape(value, cursor);
    if (next == null) break;
    cursor = next;
  }
  return cursor;
}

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

/** Decode CSS identifier escapes so equivalent custom-property spellings share one identity. */
export function decodeCssIdentifier(value: string): string {
  let decoded = "";
  for (let index = 0; index < value.length; ) {
    if (value[index] !== "\\") {
      decoded += value[index];
      index++;
      continue;
    }

    index++;
    if (index >= value.length) break;
    if (!/[0-9a-f]/i.test(value[index])) {
      decoded += value[index];
      index++;
      continue;
    }

    const hexStart = index;
    while (index < value.length && index - hexStart < 6 && /[0-9a-f]/i.test(value[index])) index++;
    const codePoint = Number.parseInt(value.slice(hexStart, index), 16);
    decoded += codePoint === 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff) ? "�" : String.fromCodePoint(codePoint);
    if (value[index] === "\r" && value[index + 1] === "\n") index += 2;
    else if (isCssWhitespace(value[index])) index++;
  }
  return decoded;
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
        functions.push({ name: decoded.toLowerCase(), firstArgument: true });
        index = end;
        continue;
      }

      const insideUrl = functions.some((frame) => frame.name === "url");
      if (!insideUrl && decoded.startsWith("--")) {
        const currentFunction = functions.at(-1);
        if (currentFunction?.name === "var" && currentFunction.firstArgument) visit({ decoded, start: index, end, kind: "reference" });
        if (includeDeclarations && value[skipWhitespaceAndComments(value, end)] === ":") visit({ decoded, start: index, end, kind: "declaration" });
      }
      index = end - 1;
      continue;
    }

    if (character === "(") functions.push({ firstArgument: true });
    else if (character === ")") functions.pop();
    else if (character === "," && functions.length > 0) functions[functions.length - 1].firstArgument = false;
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
  const replacements: CssVariableToken[] = [];
  scanCssVariableTokens(value, includeDeclarations, (token) => {
    if (token.decoded.startsWith("--T-")) replacements.push(token);
  });
  if (replacements.length === 0) return value;

  let output = "";
  let cursor = 0;
  for (const token of replacements) {
    if (token.start < cursor) continue;
    output += value.slice(cursor, token.start);
    output += rewriteInternalVariableName(token.decoded, variablePrefix);
    cursor = token.end;
  }
  return output + value.slice(cursor);
}
