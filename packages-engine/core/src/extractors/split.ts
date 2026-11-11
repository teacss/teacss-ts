import { expandGroupsReportingNesting, groupExpansionLimit, MAX_GROUP_NESTING, type SourceJsxPolicy } from "../group";
import { appendOwnArrayValue, balancedLiteralEnd, isHostArrayStart, isHostStringArrayStart, isStringList } from "../literal-internal";
import type { Extractor } from "../types";
import { hash } from "../utils/source";

// Split source on whitespace, quotes, backticks, semicolons, and braces.
const defaultSplitMatcher = /[\\:]?[\s'"`;{}]+/g;
export const defaultSplitRE = new RegExp(defaultSplitMatcher);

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
const structuralConditionRE = /^!?[.#>_+~:]/;
// CSS identifier characters that JS treats as whitespace, excluding source line breaks.
const conditionUnicodeSpaceRE = /[^\S\t\n\v\f\r \u2028\u2029]/;

function isMarkupTagStart(code: string, index: number): boolean {
  return /[A-Z_$]/i.test(code[index + 1] ?? "");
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
  if (/\.(?:[cm]?js|[cm]jsx)$/i.test(path)) return "script";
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
      if (isLineBreak(char)) lineComment = false;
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
    while (valueEnd < code.length && !/[ \t\n\r\f"'`=<>]/.test(code[valueEnd])) valueEnd++;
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

const hostRegexBoundaryCharacters = "=([{,:;!?&|+-*%^~<>";
const hostRegexBoundaryWords = new Set(["await", "break", "case", "continue", "debugger", "delete", "do", "else", "in", "instanceof", "new", "of", "return", "throw", "typeof", "void", "yield"]);
const hostRegexControlHeadWords = new Set(["for", "if", "while", "with"]);

function isEscapedHostCharacter(code: string, index: number): boolean {
  let slashes = 0;
  while (index > 0 && code[--index] === "\\") slashes++;
  return slashes % 2 === 1;
}

function followsHostControlHead(code: string, close: number): boolean {
  let depth = 0;
  for (let index = close; index >= 0; index--) {
    const char = code[index];
    if (char === '"' || char === "'" || char === "`") {
      let opening = index - 1;
      while (opening >= 0 && (code[opening] !== char || isEscapedHostCharacter(code, opening))) opening--;
      if (opening < 0) return false;
      index = opening;
    } else if (char === "/" && code[index - 1] === "*") {
      const opening = code.lastIndexOf("/*", index - 2);
      if (opening < 0) return false;
      index = opening;
    } else if (char === ")") {
      depth++;
    } else if (char === "(") {
      depth--;
      if (depth !== 0) continue;

      let wordEnd = index;
      while (wordEnd > 0 && /\s/.test(code[wordEnd - 1])) wordEnd--;
      let wordStart = wordEnd;
      while (wordStart > 0 && /[\w$]/.test(code[wordStart - 1])) wordStart--;
      if (wordStart > 0 && /[\w$.]/.test(code[wordStart - 1])) return false;
      return hostRegexControlHeadWords.has(code.slice(wordStart, wordEnd));
    }
  }
  return false;
}

function matchingHostBraceStart(code: string, close: number): number {
  let depth = 0;
  for (let index = close; index >= 0; index--) {
    const char = code[index];
    if (char === '"' || char === "'" || char === "`") {
      let opening = index - 1;
      while (opening >= 0 && (code[opening] !== char || isEscapedHostCharacter(code, opening))) opening--;
      if (opening < 0) return -1;
      index = opening;
    } else if (char === "/" && code[index - 1] === "*") {
      const opening = code.lastIndexOf("/*", index - 2);
      if (opening < 0) return -1;
      index = opening;
    } else if (char === "}") {
      depth++;
    } else if (char === "{") {
      depth--;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function wordBefore(code: string, end: number): { start: number; value: string } {
  while (end > 0 && /\s/.test(code[end - 1])) end--;
  let start = end;
  while (start > 0 && /[\w$]/.test(code[start - 1])) start--;
  return { start, value: code.slice(start, end) };
}

function followsHostStatementBlock(code: string, close: number): boolean {
  const open = matchingHostBraceStart(code, close);
  if (open < 0) return false;
  let before = open;
  while (before > 0 && /\s/.test(code[before - 1])) before--;
  if (before === 0) return true;

  const character = code[before - 1];
  if (character === ")") return true;
  if (character === ">" && code[before - 2] === "=") return true;
  if (";{}:".includes(character)) return true;

  const immediate = wordBefore(code, before);
  if (["catch", "class", "do", "else", "finally", "static", "try"].includes(immediate.value)) return true;
  if (!immediate.value) return false;
  return wordBefore(code, immediate.start).value === "class";
}

function startsHostRegexLiteral(code: string, slash: number): boolean {
  if (code[slash + 1] === "/" || code[slash + 1] === "*") return false;
  // The `/` of a block comment's `*/`: outside brackets the split does not track comments.
  if (code[slash - 1] === "*") return false;
  if (code[slash - 1] === "<" && (code[slash + 1] === ">" || /[A-Z_$]/i.test(code[slash + 1] ?? ""))) return false;
  let before = slash - 1;
  while (before >= 0 && /\s/.test(code[before])) before--;
  if (before < 0) return true;
  if ((code[before] === "+" || code[before] === "-") && code[before - 1] === code[before]) return false;
  if (code[before] === "!" && before > 0 && /[\w$)\]]/.test(code[before - 1] ?? "")) return false;
  if (code[before] === ">" && before > 0 && /[\w$)>]/.test(code[before - 1] ?? "")) return false;
  if (hostRegexBoundaryCharacters.includes(code[before])) return true;
  if (code[before] === ")" && followsHostControlHead(code, before)) return true;
  if (code[before] === "}" && followsHostStatementBlock(code, before)) return true;

  const wordEnd = before + 1;
  while (before >= 0 && /[\w$]/.test(code[before])) before--;
  const word = code.slice(before + 1, wordEnd);
  if (hostRegexBoundaryWords.has(word)) return true;
  return word === "default" && wordBefore(code, before + 1).value === "export";
}

function hostRegexLiteralEnd(code: string, slash: number): number {
  let inClass = false;
  for (let index = slash + 1; index < code.length; index++) {
    const char = code[index];
    if (isLineBreak(char)) return -1;
    if (char === "\\") {
      index++;
    } else if (char === "[") {
      inClass = true;
    } else if (char === "]") {
      inClass = false;
    } else if (char === "/" && !inClass) {
      index++;
      while (/[a-z]/i.test(code[index] ?? "")) index++;
      return index;
    }
  }
  return -1;
}

function bracketRanges(code: string, preserveHostComputedKeys = false): Array<readonly [start: number, end: number]> {
  const stack: number[] = [];
  const candidates: Array<readonly [number, number]> = [];
  let quotedRanges: Array<readonly [number, number]> = [];
  let blockComment = false;
  let hostRegexLikeBracket = false;
  let quote: string | undefined;
  let quoteStart = -1;
  let rootEnd: number | undefined;
  let lastSplitBoundary = -1;
  let tokenHasSlash = false;
  let structuralCondition = false;
  // The `:` right after a host string array or computed key, as in `c?["p:4"]:["m:2"]`.
  let hostListColon = -1;

  function resetBracket() {
    structuralCondition = false;
    stack.length = 0;
    quotedRanges = [];
    blockComment = false;
    hostRegexLikeBracket = false;
    quote = undefined;
    rootEnd = undefined;
  }

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (!blockComment && !quote && ch === "/" && startsHostRegexLiteral(code, i)) {
      const regexEnd = hostRegexLiteralEnd(code, i);
      if (regexEnd !== -1) {
        i = regexEnd - 1;
        tokenHasSlash = false;
        structuralCondition = false;
        continue;
      }
    }
    if (stack.length === 0) {
      if (isSplitBoundary(ch)) structuralCondition = tokenHasSlash = false;
      else if (ch === "/") tokenHasSlash = true;
      if (ch === "@" && !code.startsWith(bracketSkipFlag, i) && !isEscapedHostCharacter(code, i)) structuralCondition = i > 0 && (!isSplitBoundary(code[i - 1]) || code[i - 1] === "}") && structuralConditionRE.test(code.slice(i + 1));
      if (structuralCondition && ch === "\\") {
        if (/\s/.test(code[i + 1])) structuralCondition = false;
        i++;
        continue;
      }
      if (ch === "[") {
        appendOwnArrayValue(stack, i);
        hostRegexLikeBracket = tokenHasSlash && code[i - 1] !== ":" && code[i - 1] !== "@";
      }
      continue;
    }
    if (isSplitBoundary(ch)) lastSplitBoundary = i;
    if (isLineBreak(ch)) {
      resetBracket();
      continue;
    }
    if ((blockComment || quote) && /\s/.test(ch)) {
      rootEnd ??= balancedLiteralEnd(code, stack.at(-1)!, false, structuralCondition ? code.length : i);
      if (rootEnd === undefined) {
        // The quote may hold a whole class token (a host string array element), so
        // rescan its text as code instead of dropping its bracket literals.
        if (quote) i = quoteStart;
        resetBracket();
        tokenHasSlash = false;
        continue;
      }
    }
    // A host regex such as `/[[]/` contains a literal `[` inside its character
    // class. Bracket nesting is meaningful for TeaCSS literals but not for
    // regex character classes, so the inner `[` would otherwise leave this
    // stack open and absorb a later, unrelated `content:[…]` token.
    if (!blockComment && !quote && ch === "/" && hostRegexLikeBracket) {
      resetBracket();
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
          resetBracket();
        } else if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
        i++;
      } else if (ch === quote) {
        appendOwnArrayValue(quotedRanges, [quoteStart + 1, i]);
        quote = undefined;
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
        resetBracket();
      }
      if (isSplitBoundary(code[i + 1])) lastSplitBoundary = i + 1;
      i++;
    } else if (ch === "[") {
      appendOwnArrayValue(stack, i);
    } else if (ch === "]") {
      const start = stack.pop()!;
      const end = i + 1;
      let candidate = false;
      if (lastSplitBoundary > start) {
        const attachedToValue = structuralCondition || (code[start - 1] === ":" && hostListColon !== start - 1) || code[start - 1] === "@";
        // `[&]:content:…` prefixes a declaration; `["p:4"]:` is a host array or key.
        let colon = end;
        while (/\s/.test(code[colon] ?? "")) colon++;
        const hostList = code[colon] === ":" && isStringList(code, start, end);
        if (hostList) hostListColon = colon;
        const attachedToDeclaration = code[end] === ":" && !!code[end + 1] && !splitBoundaryRE.test(code[end + 1]) && !hostList;
        candidate = (attachedToValue && !isHostArrayStart(code, start)) || (attachedToDeclaration && !(preserveHostComputedKeys && isHostComputedKeyBeforeStringArray(code, end)));
        if (candidate) appendOwnArrayValue(candidates, [start, end]);
      }
      if (stack.length === 0) {
        hostRegexLikeBracket = false;
        rootEnd = undefined;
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
  let rootEnd: number | undefined;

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
        else if (char === "(" && isAttachedFunctionStart(code, index)) {
          appendOwnArrayValue(stack, { attached: true, containsGroupBrace: false, outerQuote, start: index });
          rootEnd = undefined;
        }
      } else if (char === '"' || char === "'" || char === "`") {
        outerQuote = char;
      } else if (char === "(" && isAttachedFunctionStart(code, index)) {
        appendOwnArrayValue(stack, { attached: true, containsGroupBrace: false, outerQuote: undefined, start: index });
        rootEnd = undefined;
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
      rootEnd = undefined;
      continue;
    }
    if ((quote || blockComment) && /\s/.test(char)) {
      rootEnd ??= balancedLiteralEnd(code, stack.at(-1)!.start, true, index);
      if (rootEnd === undefined) {
        stack.length = 0;
        bracketClosers.length = 0;
        blockComment = false;
        quote = undefined;
        recoverableBracketClose = -1;
        continue;
      }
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
      if (stack.length === 0) rootEnd = undefined;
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
  const sourceKeys = new Set(code.match(bracketSkipRE));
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
      if (!sourceKeys.has(key) && (!map.has(key) || map.get(key) === matched)) break;
    }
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

function maskConditionLiterals(code: string, map: Map<string, string>): string {
  const ranges: Array<readonly [number, number]> = [];
  let condition = 0; // 0: none, 1: other condition, 2: structural selector
  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    if (char === "\\") {
      const next = code[index + 1];
      if (condition && next && (/['"`;{}]/.test(next) || (condition === 2 && conditionUnicodeSpaceRE.test(next)))) appendOwnArrayValue(ranges, [index, index + 2]);
      else if (isSplitBoundary(next)) condition = 0;
      index++;
    } else if (isSplitBoundary(char)) {
      if (condition === 2 && conditionUnicodeSpaceRE.test(char)) appendOwnArrayValue(ranges, [index, index + 1]);
      else condition = 0;
    } else if (char === "@") condition = structuralConditionRE.test(code.slice(index + 1)) ? 2 : 1;
  }
  return maskRanges(code, ranges, map);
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
  const limit = groupExpansionLimit(code.length);
  const skipMap = new Map<string, string>();
  // Keep Unicode selector characters intact before group and attribute scanning.
  if (conditionUnicodeSpaceRE.test(code)) code = maskConditionLiterals(code, skipMap);
  // Protect only utility-shaped bracket regions before group expansion. This
  // keeps group-like literal text intact without hiding JavaScript arrays whose
  // string elements may themselves contain native TeaCSS groups.
  if (code.includes("[")) code = maskBracketRegions(code, skipMap, true);
  if (code.includes("(")) code = maskAttachedParentheses(code, skipMap);

  // Expand `{decl;decl}@cond` grouping before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  let expansion = expandGroupsReportingNesting(code, jsxPolicy, limit);
  code = expansion.code;
  // A group body may hold another group: that pass expanded the inner one and
  // left the outer brace, so repeat. A pass reports when it actually stopped on
  // a nested opening, so ordinary source pays for no extra round — repeating
  // over a whole file on the chance one is there costs more than the feature.
  // Each round re-masks first: an expansion can expose an attached literal the
  // round before had no reason to protect, and expanding it would shred it.
  for (let round = 1; round < MAX_GROUP_NESTING && expansion.nestedOpening; round++) {
    let masked = code;
    if (masked.includes("[")) masked = maskBracketRegions(masked, skipMap);
    if (masked.includes("(")) masked = maskAttachedParentheses(masked, skipMap);
    expansion = expandGroupsReportingNesting(masked, jsxPolicy, limit);
    if (expansion.code === masked) break;
    code = expansion.code;
  }
  // Group expansion can expose bracket literals that previously looked like a
  // host object value (`{content:[…];…}`). Mask those on the expanded text too.
  if (code.includes("[")) code = maskBracketRegions(code, skipMap);
  if (code.includes("(")) code = maskAttachedParentheses(code, skipMap);
  // Preserve selector escapes without changing ordinary host quote/newline splits.
  if (code.includes("\\")) code = maskConditionLiterals(code, skipMap);
  const tokens = code.split(defaultSplitMatcher);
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
