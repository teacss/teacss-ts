import { consumeCssEscape, isCssWhitespace } from "./css-identifier";

export interface CssTokenSpan {
  end: number;
  start: number;
  value: string;
}

type CssClosingToken = ")" | "]" | "}";

function closingToken(character: string): CssClosingToken {
  return character === "(" ? ")" : character === "[" ? "]" : "}";
}

function consumeCssComment(value: string, start: number): number {
  const end = value.indexOf("*/", start + 2);
  return end === -1 ? value.length : end + 2;
}

function visitTopLevel(value: string, visit: (character: string, index: number) => boolean | void): number | undefined {
  const closings: CssClosingToken[] = [];
  let quote: "'" | '"' | undefined;

  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      index = consumeCssComment(value, index) - 1;
      continue;
    }
    if (character === "(" || character === "[" || character === "{") {
      closings.push(closingToken(character));
      continue;
    }
    if (character === ")" || character === "]" || character === "}") {
      if (closings.at(-1) === character) closings.pop();
      continue;
    }
    if (closings.length === 0 && visit(character, index)) return index;
  }
}

export function splitTopLevelDelimiter(value: string, delimiter: string, { trim = true }: { trim?: boolean } = {}): string[] {
  const parts: string[] = [];
  let start = 0;
  visitTopLevel(value, (character, index) => {
    if (character !== delimiter) return;
    const part = value.slice(start, index);
    parts.push(trim ? part.trim() : part);
    start = index + 1;
  });
  const part = value.slice(start);
  parts.push(trim ? part.trim() : part);
  return parts;
}

export function splitTopLevelCommas(value: string, options?: { trim?: boolean }): string[] {
  return splitTopLevelDelimiter(value, ",", options);
}

export function splitTopLevelWhitespace(value: string): string[] {
  const spans = topLevelWhitespaceSpans(value);
  const parts: string[] = [];
  for (const span of spans) {
    let start = 0;
    visitTopLevel(span.value, (character, index) => {
      if (character !== "/") return;
      if (index > start) parts.push(span.value.slice(start, index));
      parts.push("/");
      start = index + 1;
    });
    if (start < span.value.length) parts.push(span.value.slice(start));
  }
  return parts;
}

export function topLevelWhitespaceSpans(value: string): CssTokenSpan[] {
  const spans: CssTokenSpan[] = [];
  let start = 0;

  visitTopLevel(value, (character, index) => {
    if (!isCssWhitespace(character)) return;
    const candidate = value.slice(start, index);
    const leadingWhitespace = [...candidate].findIndex((part) => !isCssWhitespace(part));
    if (leadingWhitespace >= 0) {
      const tokenStart = start + leadingWhitespace;
      spans.push({ start: tokenStart, end: index, value: value.slice(tokenStart, index) });
    }
    start = index + 1;
  });

  const candidate = value.slice(start);
  const leadingWhitespace = [...candidate].findIndex((part) => !isCssWhitespace(part));
  if (leadingWhitespace >= 0) {
    const tokenStart = start + leadingWhitespace;
    spans.push({ start: tokenStart, end: value.length, value: value.slice(tokenStart) });
  }
  return spans;
}

export function findLastTopLevelDelimiter(value: string, delimiter: string): number {
  let found = -1;
  visitTopLevel(value, (character, index) => {
    if (character === delimiter) found = index;
  });
  return found;
}

export function findFirstTopLevelDelimiter(value: string, delimiter: string): number {
  return visitTopLevel(value, (character) => character === delimiter) ?? -1;
}

export function hasTopLevelDelimiter(value: string, delimiter: string): boolean {
  return visitTopLevel(value, (character) => character === delimiter) != null;
}

export function findClosingParenthesis(value: string, openIndex: number): number | undefined {
  if (value[openIndex] !== "(") return;
  const closings: CssClosingToken[] = [];
  let quote: "'" | '"' | undefined;

  for (let index = openIndex; index < value.length; index++) {
    const character = value[index];
    if (quote != null) {
      if (character === "\\") index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      else if (character === quote) quote = undefined;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "\\") {
      index = (consumeCssEscape(value, index) ?? index + 2) - 1;
      continue;
    }
    if (character === "/" && value[index + 1] === "*") {
      index = consumeCssComment(value, index) - 1;
      continue;
    }
    if (character === "(" || character === "[" || character === "{") {
      closings.push(closingToken(character));
      continue;
    }
    if (character === ")" || character === "]" || character === "}") {
      if (closings.at(-1) !== character) return;
      closings.pop();
      if (closings.length === 0) return index;
    }
  }
}
