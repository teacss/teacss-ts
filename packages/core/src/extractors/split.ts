import { expandGroups } from "../group";
import type { Extractor } from "../types";

// 遇到空白、引号、反引号、分号、大括号这些字符时，把源码切开
export const defaultSplitRE = /[\\:]?[\s'"`;{}]+/g;

// 处理带 :(...) 的语法时，需要不同于普通空白分割的规则
export const splitWithVariantGroupRE = /([\\:]?[\s"'`;<>]|:\(|\)"|\)\s)/g;

export function splitCode(code: string): string[] {
  // Expand `{decl;decl}@cond` grouping (#24) before splitting; the default split
  // eats `{};` and would otherwise shred the group + detach its trailing @cond.
  return expandGroups(code).split(defaultSplitRE);
}

export const extractorSplit: Extractor = {
  name: "@teacss/core/extractor-split",
  order: 0,
  extract({ code }) {
    return splitCode(code);
  },
};

export { extractorSplit as extractorDefault };
