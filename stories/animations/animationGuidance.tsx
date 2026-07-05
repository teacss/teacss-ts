import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import tables from "../_vocab/tables.generated.json";

export type AnimationDemoRow = GeneratedGuidanceRow & {
  preview?: boolean;
  sampleClassName?: string;
  sampleLabel?: ReactNode;
  sampleStyle?: CSSProperties;
};

export type AuthoredAnimationRow = Omit<AnimationDemoRow, "css" | "value">;
export type AnimationExampleGroup = CoreExampleGroup<ReactNode>;

const animationsTable = tables.animations as GeneratedVocabTable;

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly GeneratedGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

function withAdditionalRows(rows: readonly GeneratedGuidanceRow[], additionalRows: readonly GeneratedGuidanceRow[]) {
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

function isGlobalKeywordValue(value: string) {
  return (globalKeywords as readonly string[]).includes(value);
}

function animationFallbackGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  return `Sets ${property} to ${value}.`;
}

export function animationReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  const colonIndex = className.indexOf(":");
  return {
    className,
    css,
    guidance,
    value: colonIndex === -1 ? className : className.slice(colonIndex + 1),
  };
}

export function animationGlobalKeywordRows(prefix: string, cssProperty: string) {
  return (globalKeywords as readonly string[]).map((value) => animationReferenceRow(`${prefix}:${value}`, `${cssProperty}:${value};`, cascadeGuidance(cssProperty, value)));
}

export function animationRows(property: string, rows: readonly AuthoredAnimationRow[]): AnimationDemoRow[] {
  const authoredRows = new Map(rows.map((row) => [row.className, row]));
  return rowsForGeneratedGuidance(animationsTable, property, (value, className) => authoredRows.get(className)?.guidance ?? animationFallbackGuidance(property, value)).map((row) => {
    const authored = authoredRows.get(row.className);
    return {
      ...row,
      preview: Boolean(authored),
      guidance: authored?.guidance ?? row.guidance,
      sampleClassName: authored?.sampleClassName,
      sampleLabel: authored?.sampleLabel,
      sampleStyle: authored?.sampleStyle,
    };
  });
}

export function AnimationCoreExamples({ groups, sourceHint }: { groups: readonly AnimationExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-animation-example-list" renderSamples={(group) => <div style={demoSampleGrid}>{group.samples}</div>} rowAttribute="data-animation-example-row" sourceHint={sourceHint} />;
}

export function AnimationTokenReference({
  anchorPrefix,
  cssKeywordValues = [],
  globalKeywordRows: additionalGlobalKeywordRows = [],
  property,
  rows,
  supportedFormRows = [],
  supportedFormValues,
  themeTokenValues = [],
}: {
  anchorPrefix?: string;
  cssKeywordValues?: readonly string[];
  globalKeywordRows?: readonly GeneratedGuidanceRow[];
  property: string;
  rows: readonly GeneratedGuidanceRow[];
  supportedFormRows?: readonly GeneratedGuidanceRow[];
  supportedFormValues?: readonly string[];
  themeTokenValues?: readonly string[];
}) {
  const themeTokenRows = rowsByValue(rows, themeTokenValues);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const assignedRows = new Set([...themeTokenRows, ...cssKeywordRows].map((row) => row.className));
  const generatedSupportedRows = rows.filter((row) => !assignedRows.has(row.className) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(
    generatedSupportedRows.filter((row) => !supportedFormValues || supportedFormValues.includes(row.value)),
    supportedFormRows,
  );
  const globalKeywordRows = withAdditionalRows(
    rows.filter((row) => isGlobalKeywordValue(row.value)),
    additionalGlobalKeywordRows,
  );
  const groups: RuleReferenceGroup[] = [];

  if (themeTokenRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: referenceRows(themeTokenRows),
    });
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix ?? property} groups={groups} />;
}

export function AnimationStoryCanvas({
  cssKeywordValues,
  examplesNote,
  globalKeywordRows,
  groups,
  intro,
  property,
  referenceNote,
  rows,
  sourceHint,
  supportedFormRows,
  supportedFormValues,
  themeTokenValues,
}: {
  cssKeywordValues?: readonly string[];
  examplesNote: ReactNode;
  globalKeywordRows?: readonly GeneratedGuidanceRow[];
  groups: readonly AnimationExampleGroup[];
  intro: ReactNode;
  property: string;
  referenceNote: ReactNode;
  rows: readonly GeneratedGuidanceRow[];
  sourceHint?: string;
  supportedFormRows?: readonly GeneratedGuidanceRow[];
  supportedFormValues?: readonly string[];
  themeTokenValues?: readonly string[];
}) {
  return (
    <DemoCanvasWithReference
      title={property}
      intro={intro}
      examplesNote={examplesNote}
      reference={<AnimationTokenReference property={property} rows={rows} cssKeywordValues={cssKeywordValues} globalKeywordRows={globalKeywordRows} supportedFormRows={supportedFormRows} supportedFormValues={supportedFormValues} themeTokenValues={themeTokenValues} />}
      referenceNote={referenceNote}
    >
      <AnimationCoreExamples groups={groups} sourceHint={sourceHint} />
    </DemoCanvasWithReference>
  );
}
