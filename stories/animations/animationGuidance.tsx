import { type CSSProperties, type ReactNode, useState } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, rowsByValue, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

export type AnimationDemoRow = GeneratedGuidanceRow & {
  preview?: boolean;
  replayable?: boolean;
  sampleClassName?: string;
  sampleLabel?: ReactNode;
  sampleStyle?: CSSProperties;
};

export type AuthoredAnimationRow = Omit<AnimationDemoRow, "css" | "value">;
export type AnimationExampleGroup = CoreExampleGroup<ReactNode>;

const animationsTable = tables.animations as GeneratedVocabTable;
const replayControlsClassName = "d:flex flex-wrap:wrap flex-basis:full align-items:center gap:[8px_12px] min-w:0 p:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_13%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const replayButtonClassName =
  "d:inline-flex align-items:center justify-content:center min-h:[36px] p-y:[7px] p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:teal-700@hover radius:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,#0f766e_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const replayNoteClassName = "m:0 flex:1 min-w:[min(100%,22rem)] font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";

function animationFallbackGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  return `Sets ${property} to ${value}.`;
}

export const animationReferenceRow = standardGeneratedReferenceRow;

export function animationGlobalKeywordRows(prefix: string, cssProperty: string) {
  return globalKeywordValues.map((value) => animationReferenceRow(`${prefix}:${value}`, `${cssProperty}:${value};`, cascadeGuidance(cssProperty, value)));
}

export function animationRows(property: string, rows: readonly AuthoredAnimationRow[]): AnimationDemoRow[] {
  const authoredRows = new Map(rows.map((row) => [row.className, row]));
  return rowsForGeneratedGuidance(animationsTable, property, (value, className) => authoredRows.get(className)?.guidance ?? animationFallbackGuidance(property, value)).map((row) => {
    const authored = authoredRows.get(row.className);
    return {
      ...row,
      preview: Boolean(authored),
      guidance: authored?.guidance ?? row.guidance,
      replayable: authored?.replayable,
      sampleClassName: authored?.sampleClassName,
      sampleLabel: authored?.sampleLabel,
      sampleStyle: authored?.sampleStyle,
    };
  });
}

export function AnimationReplayGroup({ children, replayableCount }: { children: (replayRun: number) => ReactNode; replayableCount: number }) {
  const [replayRun, setReplayRun] = useState(0);

  if (replayableCount === 0) return children(replayRun);

  return (
    <>
      <fieldset className={replayControlsClassName} data-animation-replay-controls="">
        <legend className="sr:only">Finite animation playback controls</legend>
        <button className={replayButtonClassName} type="button" aria-label="Replay finite animations" onClick={() => setReplayRun((run) => run + 1)}>
          Replay finite animations
        </button>
        <p className={replayNoteClassName}>
          Finite animations play once. Replay them to compare the start, delay, and ending states again. With <code>prefers-reduced-motion: reduce</code>, every preview stays paused while its TeaCSS classes remain inspectable.
        </p>
        <span className="sr:only" aria-live="polite" aria-atomic="true">
          {replayRun > 0 ? `Finite animations replayed. Run ${replayRun}.` : ""}
        </span>
      </fieldset>
      {children(replayRun)}
    </>
  );
}

export function animationSampleReplayKey(className: string, replayable: boolean, replayRun: number): string {
  return replayable ? `${className}-${replayRun}` : className;
}

export function AnimationCoreExamples({ groups, sourceHint }: { groups: readonly AnimationExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-animation-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-animation-example-row" sourceHint={sourceHint} />;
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
