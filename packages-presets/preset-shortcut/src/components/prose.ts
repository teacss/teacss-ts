import type { CustomShortcut } from "../types";

// Internal rule leaves preserve Articles' ordered, zero-specificity selectors
// without publishing another utility family or changing Standard.
export const proseShortcuts: CustomShortcut[] = [
  ["prose", "prose-content:base"],
  ["prose-hans", "prose-content:hans"],
  ["prose-hant", "prose-content:hant"],
];
