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
// A real arbitrary value/selector is always single-line and bounded; the
// `[^\]\n]{1,128}` region therefore won't swallow a multi-line `[`…`]` span of
// prose (e.g. a doc/markdown file the scanner happens to read).
const bracketRE = /\[[^\]\n]{1,128}\]/g;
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
