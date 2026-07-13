import { expandGroups } from "../group";
import type { Extractor } from "../types";
import { restoreSkipCode, transformSkipCode } from "../utils/source";

// Split source on whitespace, quotes, backticks, semicolons, and braces.
export const defaultSplitRE = /[\\:]?[\s'"`;{}]+/g;

// A different rule than the plain-whitespace split, for handling `:(...)` syntax.
export const splitWithVariantGroupRE = /([\\:]?[\s"'`;<>]|:\(|\)"|\)\s)/g;

// Arbitrary values / selectors live in `[…]` and may hold characters the split RE
// treats as boundaries — the quotes in `content:[""]`, an interior space, a `;`.
// Mask each bracket region with a split-safe key before splitting and restore it
// after, so a whole `key:[…]` token survives intact instead of being shredded at
// the inner quote. (The `@teacss-skip-…` key is base36 — never a split boundary.)
//
// Arbitrary values are single-line but may be long (for example inline data
// URLs). Refuse newlines so a prose `[` cannot swallow a multi-line document,
// without imposing a silent length limit on valid tokens.
const bracketRE = /\[[^\]\n]+\]/g;
const bracketSkipFlag = "@teacss-skip-bracket-";

export function splitCode(code: string): string[] {
  // Expand `{decl;decl}@cond` grouping (#24) before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  code = expandGroups(code);

  if (!code.includes("[")) return code.split(defaultSplitRE);

  const skipMap = new Map<string, string>();
  code = transformSkipCode(code, skipMap, bracketRE, bracketSkipFlag);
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
