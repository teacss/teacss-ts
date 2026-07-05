import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { RuleGuidanceRow, RuleTokenGroup } from "./RuleTokenGallery";

type ReferenceLikeRow = {
  className: string;
  css?: string;
  guidance: RuleGuidanceRow["guidance"];
};

export const globalKeywordValues = globalKeywords as readonly string[];

export function referenceRows<T extends ReferenceLikeRow>(rows: readonly T[]): RuleGuidanceRow[] {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

export function rowsByValue<T extends { value: string }>(rows: readonly T[], values: readonly string[]): T[] {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

export function rowsByClassName<T extends { className: string }>(rows: readonly T[], classNames: readonly string[]): T[] {
  const classNameSet = new Set(classNames);
  return rows.filter((row) => classNameSet.has(row.className));
}

export function tokenValueFromClassName(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

export function rowsByTokenValue<T extends { className: string }>(rows: readonly T[], values: readonly string[]): T[] {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(tokenValueFromClassName(row.className)));
}

export function tokenGroupsByTokenValue(groups: readonly RuleTokenGroup[], values: readonly string[]): RuleTokenGroup[] {
  const valueSet = new Set(values);
  return groups.map((group) => ({
    ...group,
    rows: group.rows.filter((row) => valueSet.has(tokenValueFromClassName(row.className))),
  }));
}

export function withAdditionalRows<T extends { className: string }>(rows: readonly T[], additionalRows: readonly T[] = []): T[] {
  const seen = new Set(rows.map((row) => row.className));
  return [
    ...rows,
    ...additionalRows.filter((row) => {
      if (seen.has(row.className)) return false;
      seen.add(row.className);
      return true;
    }),
  ];
}

export function isGlobalKeywordValue(value: string) {
  return globalKeywordValues.includes(value);
}

export function globalKeywordRows<T extends { value: string }>(rows: readonly T[]): T[] {
  return rows.filter((row) => isGlobalKeywordValue(row.value));
}
