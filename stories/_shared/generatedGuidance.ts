import type { ReactNode } from "react";
import type { VocabRow } from "../_vocab/VocabTable";
import type { RuleGuidanceRow } from "./RuleTokenGallery";

export type GeneratedVocabTable = Record<string, VocabRow[]>;

export type GeneratedGuidanceRow = RuleGuidanceRow & {
  value: string;
};

export const tokenValue = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

export function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property} value.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
}

export function rowsForGeneratedGuidance(table: GeneratedVocabTable, property: string, guidance: (value: string, className: string) => ReactNode): GeneratedGuidanceRow[] {
  return (table[property] ?? []).map((row) => {
    const value = tokenValue(row.class);
    return { className: row.class, css: row.css, guidance: guidance(value, row.class), value };
  });
}
