import { createElement, Fragment, type ReactNode } from "react";
import type { VocabRow } from "../../../../stories/standard/_vocab/types";
import type { RuleGuidanceRow } from "./RuleTokenGallery";
import { tokenValueFromClassName } from "./tokenReferenceRows";

export type GeneratedVocabTable = Record<string, VocabRow[]>;

export type GeneratedGuidanceRow = RuleGuidanceRow & {
  role?: "alias";
  value: string;
};

export const tokenValue = tokenValueFromClassName;

export function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property} value.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
}

export function supportedValueGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$")) return `Reads ${property} from a CSS variable.`;
  if (value.startsWith("[")) return `Uses an explicit CSS value for ${property}; bracket syntax preserves spaces and combined keywords.`;
  return "";
}

function withSupportGuidance(guidance: ReactNode, row: VocabRow): ReactNode {
  if (row.browserGate == null) return guidance;
  const support = `${row.tier === "experimental" ? "Experimental token." : "Support note:"} ${row.browserGate}`;
  if (guidance == null || typeof guidance === "boolean") return support;
  if (typeof guidance === "string" || typeof guidance === "number" || typeof guidance === "bigint") return `${guidance} ${support}`;
  return createElement(Fragment, null, guidance, " ", support);
}

export function rowsForGeneratedGuidance(table: GeneratedVocabTable, property: string, guidance: (value: string, className: string) => ReactNode): GeneratedGuidanceRow[] {
  return (table[property] ?? []).map((row) => {
    const value = tokenValue(row.class);
    return { className: row.class, css: row.css, guidance: withSupportGuidance(guidance(value, row.class), row), role: row.role, value };
  });
}
