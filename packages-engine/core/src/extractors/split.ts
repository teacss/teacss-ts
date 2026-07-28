import { expandGroupsWithJsxPolicy, type SourceJsxPolicy } from "../group";
import { appendOwnArrayValue, isHostArrayStart, isHostStringArrayStart } from "../literal-internal";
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

function isHtmlDocumentId(id: string | undefined): boolean {
  return id !== undefined && /\.html?$/i.test(id.split(/[?#]/, 1)[0]);
}

function isScriptDocumentId(id: string | undefined): boolean {
  return id !== undefined && /\.(?:[cm]?[jt]sx?|mdx)$/i.test(id.split(/[?#]/, 1)[0]);
}

function sourceJsxPolicy(id: string | undefined): SourceJsxPolicy {
  if (id === undefined) return "auto";
  const path = id.split(/[?#]/, 1)[0];
  if (/\.(?:[cm]?ts)$/i.test(path)) return "none";
  if (/\.tsx$/i.test(path)) return "tsx";
  if (/\.(?:jsx|mdx)$/i.test(path)) return "raw";
  return "auto";
}

function normalizeUnquotedClassAttributes(code: string, allowBracedClassValue: boolean): string {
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
      for (const replacement of tagReplacements) appendOwnArrayValue(replacements, replacement);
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
    if (!code[valueStart] || (allowBracedClassValue ? /[\s"'`=<>]/ : /[\s"'`={<>]/).test(code[valueStart])) continue;

    let valueEnd = valueStart + 1;
    while (valueEnd < code.length && !/[\s"'`=<>]/.test(code[valueEnd])) valueEnd++;
    appendOwnArrayValue(tagReplacements, { end: valueEnd, start: index, valueStart });
    index = valueEnd - 1;
  }

  if (replacements.length === 0) return code;
  const normalized: string[] = [];
  let cursor = 0;
  for (const { end, start, valueStart } of replacements) {
    const value = code.slice(valueStart, end);
    appendOwnArrayValue(normalized, code.slice(cursor, start));
    appendOwnArrayValue(normalized, " ".repeat(end - start - value.length - 2));
    appendOwnArrayValue(normalized, `"${value}"`);
    cursor = end;
  }
  appendOwnArrayValue(normalized, code.slice(cursor));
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

function escapedCodeUnitEnd(code: string, slash: number): number {
  return code[slash + 1] === "\r" && code[slash + 2] === "\n" ? slash + 2 : slash + 1;
}

function isHostComputedKeyBeforeStringArray(code: string, end: number): boolean {
  let valueStart = end;
  while (/\s/.test(code[valueStart] ?? "")) valueStart++;
  if (code[valueStart] !== ":") return false;
  valueStart++;
  while (/\s/.test(code[valueStart] ?? "")) valueStart++;
  return code[valueStart] === "[" && isHostStringArrayStart(code, valueStart);
}

function bracketRanges(code: string, preserveHostComputedKeys = false): Array<readonly [start: number, end: number]> {
  const stack: number[] = [];
  const candidates: Array<readonly [number, number]> = [];
  let quotedRanges: Array<readonly [number, number]> = [];
  let blockComment = false;
  let quote: string | undefined;
  let quoteStart = -1;
  let lastSplitBoundary = -1;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (stack.length === 0) {
      if (ch === "[") {
        appendOwnArrayValue(stack, i);
        quotedRanges = [];
      }
      continue;
    }
    if (isSplitBoundary(ch)) lastSplitBoundary = i;
    if (isLineBreak(ch)) {
      stack.length = 0;
      quotedRanges = [];
      blockComment = false;
      quote = undefined;
      quoteStart = -1;
      continue;
    }
    if (blockComment) {
      if (ch === "*" && code[i + 1] === "/") {
        blockComment = false;
        i++;
      }
      continue;
    }
    if (quote) {
      if (ch === "\\") {
        if (isLineBreak(code[i + 1])) {
          stack.length = 0;
          quotedRanges = [];
          blockComment = false;
          quote = undefined;
          quoteStart = -1;
        } else if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
        i++;
      } else if (ch === quote) {
        appendOwnArrayValue(quotedRanges, [quoteStart + 1, i]);
        quote = undefined;
        quoteStart = -1;
      }
      continue;
    }
    if (ch === "/" && code[i + 1] === "*") {
      blockComment = true;
      i++;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      quoteStart = i;
    } else if (ch === "\\") {
      if (isLineBreak(code[i + 1])) {
        stack.length = 0;
        quotedRanges = [];
        blockComment = false;
        quote = undefined;
        quoteStart = -1;
      }
      if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
      i++;
    } else if (ch === "[") {
      appendOwnArrayValue(stack, i);
    } else if (ch === "]") {
      const start = stack.pop()!;
      const end = i + 1;
      let candidate = false;
      if (end !== start + 2 && lastSplitBoundary > start) {
        const attachedToValue = code[start - 1] === ":" || code[start - 1] === "@";
        const attachedToDeclaration = code[end] === ":" && !!code[end + 1] && !splitBoundaryRE.test(code[end + 1]);
        candidate = (attachedToValue && !isHostArrayStart(code, start)) || (attachedToDeclaration && !(preserveHostComputedKeys && isHostComputedKeyBeforeStringArray(code, end)));
        if (candidate) appendOwnArrayValue(candidates, [start, end]);
      }
      if (stack.length === 0) {
        if (!candidate) {
          // Host arrays stay unmasked, but their quoted elements may themselves
          // contain arbitrary TeaCSS values that still need atomic restoration.
          for (const [quotedStart, quotedEnd] of quotedRanges) {
            for (const [nestedStart, nestedEnd] of bracketRanges(code.slice(quotedStart, quotedEnd))) {
              appendOwnArrayValue(candidates, [quotedStart + nestedStart, quotedStart + nestedEnd]);
            }
          }
        }
        quotedRanges = [];
      }
    }
  }

  const ranges: Array<readonly [number, number]> = [];
  for (const candidate of candidates.sort(([leftStart, leftEnd], [rightStart, rightEnd]) => leftStart - rightStart || rightEnd - leftEnd)) {
    if (ranges.length === 0 || candidate[0] >= ranges.at(-1)![1]) appendOwnArrayValue(ranges, candidate);
  }
  return ranges;
}

const attachedPropertyRE = /^(?:--?[\w-]+|[A-Z_$][\w$-]*|@teacss-skip-bracket-[\da-z]{6})$/i;

function isAttachedFunctionStart(code: string, start: number): boolean {
  let functionStart = start;
  while (functionStart > 0 && /[\w-]/.test(code[functionStart - 1])) functionStart--;
  if (functionStart === start || code[functionStart - 1] !== ":") return false;
  const propertyEnd = functionStart - 1;
  let propertyStart = propertyEnd;
  while (propertyStart > 0 && /[\w$@-]/.test(code[propertyStart - 1])) propertyStart--;
  if (!attachedPropertyRE.test(code.slice(propertyStart, propertyEnd))) return false;

  let previous = propertyStart - 1;
  while (previous >= 0 && /\s/.test(code[previous])) previous--;
  return previous < 0 || !"{,?".includes(code[previous]);
}

function attachedParenthesisRanges(code: string): Array<readonly [start: number, end: number]> {
  interface ParenthesisFrame {
    attached: boolean;
    containsGroupBrace: boolean;
    outerQuote: string | undefined;
    start: number;
  }

  const candidates: Array<readonly [number, number]> = [];
  const stack: ParenthesisFrame[] = [];
  const bracketClosers: string[] = [];
  let blockComment = false;
  let outerQuote: string | undefined;
  let quote: string | undefined;
  let recoverableBracketClose = -1;

  const recoverMalformedBracket = (): void => {
    if (recoverableBracketClose < 0 || stack.length === 0) return;
    const frame = stack.at(-1)!;
    if (frame.attached && frame.containsGroupBrace) appendOwnArrayValue(candidates, [frame.start, recoverableBracketClose + 1]);
    recoverableBracketClose = -1;
  };

  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    if (stack.length === 0) {
      if (outerQuote) {
        if (outerQuote !== "`" && isLineBreak(char)) outerQuote = undefined;
        else if (char === "\\") index = escapedCodeUnitEnd(code, index);
        else if (char === outerQuote) outerQuote = undefined;
        else if (char === "(" && isAttachedFunctionStart(code, index)) appendOwnArrayValue(stack, { attached: true, containsGroupBrace: false, outerQuote, start: index });
      } else if (char === '"' || char === "'" || char === "`") {
        outerQuote = char;
      } else if (char === "(" && isAttachedFunctionStart(code, index)) {
        appendOwnArrayValue(stack, { attached: true, containsGroupBrace: false, outerQuote: undefined, start: index });
      }
      continue;
    }
    if (isLineBreak(char)) {
      recoverMalformedBracket();
      stack.length = 0;
      bracketClosers.length = 0;
      blockComment = false;
      quote = undefined;
      if (outerQuote !== "`") outerQuote = undefined;
      continue;
    }
    if (quote) {
      if (char === "\\") index = escapedCodeUnitEnd(code, index);
      else if (char === quote) quote = undefined;
      else if (char === "{") stack.at(-1)!.containsGroupBrace = true;
      continue;
    }
    if (blockComment) {
      if (char === "*" && code[index + 1] === "/") {
        blockComment = false;
        index++;
      }
      continue;
    }
    const sourceQuote = stack[0]!.outerQuote;
    if (char === "/" && code[index + 1] === "*") {
      blockComment = true;
      index++;
    } else if (sourceQuote && char === sourceQuote) {
      recoverMalformedBracket();
      stack.length = 0;
      bracketClosers.length = 0;
      blockComment = false;
      outerQuote = undefined;
    } else if (char === '"' || char === "'" || char === "`") {
      quote = char;
    } else if (char === "\\") {
      index = escapedCodeUnitEnd(code, index);
    } else if (bracketClosers.length > 0) {
      if (char === "[") {
        appendOwnArrayValue(bracketClosers, "]");
      } else if (char === "(") {
        appendOwnArrayValue(bracketClosers, ")");
      } else if (char === bracketClosers.at(-1)) {
        bracketClosers.pop();
        if (bracketClosers.length === 0) {
          recoverableBracketClose = -1;
        } else if (char === ")") {
          recoverableBracketClose = index;
        }
      } else if (char === "{") {
        stack.at(-1)!.containsGroupBrace = true;
      }
    } else if (char === "[") {
      appendOwnArrayValue(bracketClosers, "]");
    } else if (char === "{") {
      stack.at(-1)!.containsGroupBrace = true;
    } else if (char === "(") {
      appendOwnArrayValue(stack, { attached: isAttachedFunctionStart(code, index), containsGroupBrace: false, outerQuote: sourceQuote, start: index });
    } else if (char === ")") {
      const frame = stack.pop()!;
      if (frame.attached && frame.containsGroupBrace) appendOwnArrayValue(candidates, [frame.start, index + 1]);
      if (frame.containsGroupBrace && stack.length > 0) stack.at(-1)!.containsGroupBrace = true;
    }
  }
  recoverMalformedBracket();

  const ranges: Array<readonly [number, number]> = [];
  for (const candidate of candidates.sort(([leftStart, leftEnd], [rightStart, rightEnd]) => leftStart - rightStart || rightEnd - leftEnd)) {
    if (ranges.length === 0 || candidate[0] >= ranges.at(-1)![1]) appendOwnArrayValue(ranges, candidate);
  }
  return ranges;
}

function maskRanges(code: string, ranges: ReadonlyArray<readonly [start: number, end: number]>, map: Map<string, string>): string {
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
    appendOwnArrayValue(out, code.slice(cursor, start));
    appendOwnArrayValue(out, key);
    cursor = end;
  }
  appendOwnArrayValue(out, code.slice(cursor));
  return out.join("");
}

function maskBracketRegions(code: string, map: Map<string, string>, preserveHostComputedKeys = false): string {
  return maskRanges(code, bracketRanges(code, preserveHostComputedKeys), map);
}

function maskAttachedParentheses(code: string, map: Map<string, string>): string {
  return maskRanges(code, attachedParenthesisRanges(code), map);
}

function restoreBracketRegions(code: string, map: ReadonlyMap<string, string>): string {
  let restored = code;
  for (let depth = 0; depth < map.size && restored.includes(bracketSkipFlag); depth++) {
    const next = restored.replace(bracketSkipRE, (key) => map.get(key) ?? key);
    if (next === restored) break;
    restored = next;
  }
  return restored;
}

function splitCodeWithJsxPolicy(code: string, jsxPolicy: SourceJsxPolicy): string[] {
  const skipMap = new Map<string, string>();
  // Protect only utility-shaped bracket regions before group expansion. This
  // keeps group-like literal text intact without hiding JavaScript arrays whose
  // string elements may themselves contain native TeaCSS groups.
  if (code.includes("[")) code = maskBracketRegions(code, skipMap, true);
  if (code.includes("(")) code = maskAttachedParentheses(code, skipMap);

  // Expand `{decl;decl}@cond` grouping before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  code = expandGroupsWithJsxPolicy(code, jsxPolicy);
  // Group expansion can expose bracket literals that previously looked like a
  // host object value (`{content:[…];…}`). Mask those on the expanded text too.
  if (code.includes("[")) code = maskBracketRegions(code, skipMap);
  if (code.includes("(")) code = maskAttachedParentheses(code, skipMap);
  const tokens = code.split(defaultSplitRE);
  if (!skipMap.size) return tokens;
  return tokens.map((tok) => (tok.includes(bracketSkipFlag) ? restoreBracketRegions(tok, skipMap) : tok));
}

export function splitCode(code: string): string[] {
  return splitCodeWithJsxPolicy(code, "auto");
}

export const extractorSplit: Extractor = {
  name: "@teacss/core/extractor-split",
  order: 0,
  extract({ code, id }) {
    return splitCodeWithJsxPolicy(isScriptDocumentId(id) ? code : normalizeUnquotedClassAttributes(code, isHtmlDocumentId(id)), sourceJsxPolicy(id));
  },
};

export { extractorSplit as extractorDefault };
