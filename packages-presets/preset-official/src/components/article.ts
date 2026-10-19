import type { CustomShortcut } from "../types";

// Internal rule leaves preserve Articles' ordered, zero-specificity selectors
// without publishing another utility family or changing Standard.
export const articleShortcuts: CustomShortcut[] = [
  ["article", "article-content:base"],
  ["article-hans", "article-content:hans"],
  ["article-hant", "article-content:hant"],
];
