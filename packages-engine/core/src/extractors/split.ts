import { expandGroups } from "../group";
import type { Extractor } from "../types";
import { hash, restoreSkipCode } from "../utils/source";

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
const splitBoundaryRE = /[\s'"`;{}]/;

function bracketRanges(code: string): Array<readonly [start: number, end: number]> {
  const stack: number[] = [];
  const candidates: Array<readonly [number, number]> = [];
  let quote: string | undefined;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (stack.length === 0) {
      if (ch === "[") stack.push(i);
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      stack.length = 0;
      quote = undefined;
      continue;
    }
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = undefined;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "\\") {
      if (code[i + 1] === "\n" || code[i + 1] === "\r") {
        stack.length = 0;
        quote = undefined;
      }
      i++;
    } else if (ch === "[") {
      stack.push(i);
    } else if (ch === "]") {
      const start = stack.pop()!;
      const end = i + 1;
      if (end !== start + 2) {
        const attachedToValue = code[start - 1] === ":" || code[start - 1] === "@";
        const attachedToDeclaration = code[end] === ":" && !!code[end + 1] && !splitBoundaryRE.test(code[end + 1]);
        if (attachedToValue || attachedToDeclaration) candidates.push([start, end]);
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
  let out = "";
  let cursor = 0;
  for (const [start, end] of bracketRanges(code)) {
    const matched = code.slice(start, end);
    let salt = 0;
    let key: string;
    do {
      key = `${bracketSkipFlag}${hash(salt ? `${matched}:${salt}` : matched)}`;
      salt++;
    } while (map.has(key) || code.includes(key));
    map.set(key, matched);
    out += code.slice(cursor, start) + key;
    cursor = end;
  }
  return out + code.slice(cursor);
}

export function splitCode(code: string): string[] {
  // Expand `{decl;decl}@cond` grouping (#24) before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  code = expandGroups(code);

  if (!code.includes("[")) return code.split(defaultSplitRE);

  const skipMap = new Map<string, string>();
  code = maskBracketRegions(code, skipMap);
  return code.split(defaultSplitRE).map((tok) => (tok.includes(bracketSkipFlag) ? restoreSkipCode(tok, skipMap) : tok));
}

export const extractorSplit: Extractor = {
  name: "@teacss/core/extractor-split",
  order: 0,
  extract({ code }) {
    return splitCode(code);
  },
};

export { extractorSplit as extractorDefault };
