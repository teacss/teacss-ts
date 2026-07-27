import { expandGroups } from "../group";
import { isHostStringArrayValue } from "../literal-internal";
import type { Extractor } from "../types";
import { hash } from "../utils/source";

// Split source on whitespace, quotes, backticks, semicolons, and braces.
export const defaultSplitRE = /[\\:]?[\s'"`;{}]+/g;

// A different rule than the plain-whitespace split, for handling `:(...)` syntax.
export const splitWithVariantGroupRE = /([\\:]?[\s"'`;<>]|:\(|\)"|\)\s)/g;

// Arbitrary values / selectors live in `[…]` and may hold characters the split RE
// treats as boundaries — the quotes in `content:[""]`, an interior space, a `;`.
// Mask bracket regions attached to a TeaCSS value/condition (or followed by an
// arbitrary-selector declaration) with a split-safe key before splitting, then
// restore them. Limiting the match to utility-shaped brackets keeps ordinary
// JavaScript arrays available for class extraction.
//
// Arbitrary values are single-line but may be long (for example inline data
// URLs). Refuse newlines so a prose `[` cannot swallow a multi-line document,
// without imposing a silent length limit on valid tokens.
const bracketSkipFlag = "@teacss-skip-bracket-";
const bracketSkipRE = /@teacss-skip-bracket-[\da-z]{6}/g;
const splitBoundaryRE = /[\s'"`;{}]/;

function isMarkupTagStart(code: string, index: number): boolean {
  return code[index + 1] !== "/" && /[A-Z_$]/i.test(code[index + 1] ?? "");
}

function isSourceCommentStart(code: string, index: number, braceDepth: number): boolean {
  if (braceDepth > 0) return true;
  if (!/\s/.test(code[index - 1] ?? "")) return false;

  let previousIndex = index - 1;
  while (previousIndex >= 0 && /\s/.test(code[previousIndex])) previousIndex--;
  return code[previousIndex] !== "=";
}

function normalizeUnquotedClassAttributes(code: string): string {
  const replacements: Array<{ end: number; start: number; valueStart: number }> = [];
  let tagReplacements: Array<{ end: number; start: number; valueStart: number }> = [];
  let blockComment = false;
  let braceDepth = 0;
  let inTag = false;
  let lineComment = false;
  let quote: "'" | '"' | "`" | undefined;

  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    const next = code[index + 1];

    if (!inTag) {
      if (code.startsWith("<!--", index)) {
        const commentEnd = code.indexOf("-->", index + 4);
        if (commentEnd === -1) break;
        index = commentEnd + 2;
      } else if (char === "<" && isMarkupTagStart(code, index)) {
        inTag = true;
        tagReplacements = [];
      }
      continue;
    }
    if (lineComment) {
      if (char === "\n" || char === "\r" || char === "\u2028" || char === "\u2029") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
      continue;
    }
    if (char === "/" && next === "*" && isSourceCommentStart(code, index, braceDepth)) {
      blockComment = true;
      index++;
      continue;
    }
    if (char === "/" && next === "/" && isSourceCommentStart(code, index, braceDepth)) {
      lineComment = true;
      index++;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (braceDepth > 0) {
      if (char === "{") {
        braceDepth++;
      } else if (char === "}") {
        braceDepth--;
      }
      continue;
    }
    if (char === "{") {
      braceDepth = 1;
      continue;
    }
    if (char === ">") {
      replacements.push(...tagReplacements);
      tagReplacements = [];
      inTag = false;
      continue;
    }
    if (!/\s/.test(code[index - 1] ?? "") || code.slice(index, index + 5).toLowerCase() !== "class") continue;

    let valueStart = index + 5;
    while (/\s/.test(code[valueStart] ?? "")) valueStart++;
    if (code[valueStart] !== "=") continue;
    valueStart++;
    while (/\s/.test(code[valueStart] ?? "")) valueStart++;
    if (!code[valueStart] || /[\s"'`={<>]/.test(code[valueStart])) continue;

    let valueEnd = valueStart + 1;
    while (valueEnd < code.length && !/[\s"'`=<>]/.test(code[valueEnd])) valueEnd++;
    tagReplacements.push({ end: valueEnd, start: index, valueStart });
    index = valueEnd - 1;
  }

  if (replacements.length === 0) return code;
  const normalized: string[] = [];
  let cursor = 0;
  for (const { end, start, valueStart } of replacements) {
    const value = code.slice(valueStart, end);
    normalized.push(code.slice(cursor, start), " ".repeat(end - start - value.length - 2), `"${value}"`);
    cursor = end;
  }
  normalized.push(code.slice(cursor));
  return normalized.join("");
}

function isSplitBoundary(char: string | undefined): boolean {
  if (!char) return false;
  const charCode = char.charCodeAt(0);
  switch (charCode) {
    case 9:
    case 10:
    case 11:
    case 12:
    case 13:
    case 32:
    case 34:
    case 39:
    case 59:
    case 96:
    case 123:
    case 125:
      return true;
    default:
      return charCode > 127 && splitBoundaryRE.test(char);
  }
}

function isLineBreak(char: string | undefined): boolean {
  const charCode = char?.charCodeAt(0);
  return charCode === 10 || charCode === 13 || charCode === 0x2028 || charCode === 0x2029;
}

function bracketRanges(code: string): Array<readonly [start: number, end: number]> {
  const stack: number[] = [];
  const candidates: Array<readonly [number, number]> = [];
  let quotedRanges: Array<readonly [number, number]> = [];
  let quote: string | undefined;
  let quoteStart = -1;
  let lastSplitBoundary = -1;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (stack.length === 0) {
      if (ch === "[") {
        stack.push(i);
        quotedRanges = [];
      }
      continue;
    }
    if (isSplitBoundary(ch)) lastSplitBoundary = i;
    if (isLineBreak(ch)) {
      stack.length = 0;
      quotedRanges = [];
      quote = undefined;
      quoteStart = -1;
      continue;
    }
    if (quote) {
      if (ch === "\\") {
        if (isLineBreak(code[i + 1])) {
          stack.length = 0;
          quotedRanges = [];
          quote = undefined;
          quoteStart = -1;
        } else if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
        i++;
      } else if (ch === quote) {
        quotedRanges.push([quoteStart + 1, i]);
        quote = undefined;
        quoteStart = -1;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      quoteStart = i;
    } else if (ch === "\\") {
      if (isLineBreak(code[i + 1])) {
        stack.length = 0;
        quotedRanges = [];
        quote = undefined;
        quoteStart = -1;
      }
      if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
      i++;
    } else if (ch === "[") {
      stack.push(i);
    } else if (ch === "]") {
      const start = stack.pop()!;
      const end = i + 1;
      let candidate = false;
      if (end !== start + 2 && lastSplitBoundary > start) {
        const attachedToValue = code[start - 1] === ":" || code[start - 1] === "@";
        const attachedToDeclaration = code[end] === ":" && !!code[end + 1] && !splitBoundaryRE.test(code[end + 1]);
        candidate = (attachedToValue && !isHostStringArrayValue(code, start, end)) || attachedToDeclaration;
        if (candidate) candidates.push([start, end]);
      }
      if (stack.length === 0) {
        if (!candidate) {
          // Host arrays stay unmasked, but their quoted elements may themselves
          // contain arbitrary TeaCSS values that still need atomic restoration.
          for (const [quotedStart, quotedEnd] of quotedRanges) {
            for (const [nestedStart, nestedEnd] of bracketRanges(code.slice(quotedStart, quotedEnd))) {
              candidates.push([quotedStart + nestedStart, quotedStart + nestedEnd]);
            }
          }
        }
        quotedRanges = [];
      }
    }
  }

  const ranges: Array<readonly [number, number]> = [];
  for (const candidate of candidates.sort(([leftStart, leftEnd], [rightStart, rightEnd]) => leftStart - rightStart || rightEnd - leftEnd)) {
    if (ranges.length === 0 || candidate[0] >= ranges.at(-1)![1]) ranges.push(candidate);
  }
  return ranges;
}

function maskBracketRegions(code: string, map: Map<string, string>): string {
  const ranges = bracketRanges(code);
  if (!ranges.length) return code;
  const sourceKeys = new Set([...code.matchAll(bracketSkipRE)].map((match) => match[0]));
  const occupied = new Set([...map.keys(), ...sourceKeys]);
  const out: string[] = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    const matched = code.slice(start, end);
    let salt = 0;
    let key: string;
    while (true) {
      key = `${bracketSkipFlag}${hash(salt ? `${matched}:${salt}` : matched)}`;
      salt++;
      // Repeated values can share a key; a placeholder already authored in the
      // source cannot, or restoration would rewrite user text too.
      if (map.get(key) === matched && !sourceKeys.has(key)) break;
      if (!occupied.has(key)) break;
    }
    occupied.add(key);
    map.set(key, matched);
    out.push(code.slice(cursor, start), key);
    cursor = end;
  }
  out.push(code.slice(cursor));
  return out.join("");
}

function restoreBracketRegions(code: string, map: ReadonlyMap<string, string>): string {
  return code.replace(bracketSkipRE, (key) => map.get(key) ?? key);
}

export function splitCode(code: string): string[] {
  // Expand `{decl;decl}@cond` grouping before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  code = expandGroups(code);

  if (!code.includes("[")) return code.split(defaultSplitRE);

  const skipMap = new Map<string, string>();
  code = maskBracketRegions(code, skipMap);
  const tokens = code.split(defaultSplitRE);
  if (!skipMap.size) return tokens;
  return tokens.map((tok) => (tok.includes(bracketSkipFlag) ? restoreBracketRegions(tok, skipMap) : tok));
}

export const extractorSplit: Extractor = {
  name: "@teacss/core/extractor-split",
  order: 0,
  extract({ code }) {
    return splitCode(normalizeUnquotedClassAttributes(code));
  },
};

export { extractorSplit as extractorDefault };
