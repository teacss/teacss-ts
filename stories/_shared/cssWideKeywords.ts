import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { RuleGuidanceRow } from "./RuleTokenGallery";

export const cssWideKeywords = globalKeywords;

export type CssWideKeyword = (typeof cssWideKeywords)[number];

export function cssWideKeywordGuidance(property: string, keyword: CssWideKeyword) {
  if (keyword === "inherit") return `Use when ${property} should explicitly follow the parent value.`;
  if (keyword === "initial") return `Use to reset ${property} to the CSS initial value.`;
  if (keyword === "revert") return `Use to roll ${property} back to the browser or user stylesheet value.`;
  if (keyword === "revert-layer") return `Use to roll ${property} back across cascade layers.`;
  return `Use to clear ${property} back to inherited or initial behavior, depending on the property.`;
}

export function cssWideGuidanceRows(prefix: string, property: string): RuleGuidanceRow[] {
  return cssWideKeywords.map((keyword) => ({
    className: `${prefix}:${keyword}`,
    guidance: cssWideKeywordGuidance(property, keyword),
    css: `${property}:${keyword};`,
  }));
}
