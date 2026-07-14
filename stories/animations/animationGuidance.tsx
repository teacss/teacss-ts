import { type ReactNode, useState } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { motionTimingThemeValues } from "../_shared/motionTiming";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, rowsByValue, withAdditionalRows } from "../_shared/tokenReferenceRows";
import animationsGeneratedTable from "../_vocab/tables.generated/animations.json";

export type AnimationDemoRow = GeneratedGuidanceRow & {
  preview?: boolean;
  replayable?: boolean;
  sampleClassName?: string;
  sampleLabel?: ReactNode;
};

export type AuthoredAnimationRow = Omit<AnimationDemoRow, "css" | "value">;
export type AnimationExampleGroup = CoreExampleGroup<ReactNode>;

const animationsTable = animationsGeneratedTable as GeneratedVocabTable;
const replayControlsClassName = "d:flex flex-wrap:wrap flex-basis:full align-items:center gap:[8px_12px] min-w:0 p:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_13%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const replayButtonClassName =
  "d:inline-flex align-items:center justify-content:center min-h:[36px] p-y:[7px] p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:teal-700@hover radius:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,#0f766e_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const replayNoteClassName = "m:0 flex:1 min-w:[min(100%,22rem)] font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
function animationFallbackGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "animation-duration" && value === "auto") {
    return "On a time-based timeline, auto behaves as 0s; on a scroll- or view-progress timeline, it fills the available attachment range.";
  }
  if (property === "animation-timing-function" && motionTimingThemeValues.includes(value as (typeof motionTimingThemeValues)[number])) {
    return `Uses the ${value === "accelerate" ? "accelerating" : value === "decelerate" ? "decelerating" : value === "smooth" ? "emphasized smooth" : "fast entrance"} theme curve through --timing-${value}.`;
  }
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
    };
  });
}

export function AnimationReplayGroup({ children, replayableCount }: { children: (replayRun: number, paused: boolean) => ReactNode; replayableCount: number }) {
  const [replayRun, setReplayRun] = useState(0);
  const [paused, setPaused] = useState(false);

  return (
    <>
      <fieldset className={replayControlsClassName} data-animation-replay-controls="">
        <legend className="sr:only">Animation playback controls</legend>
        <button className={replayButtonClassName} type="button" data-animation-motion-control="" aria-pressed={paused} onClick={() => setPaused((current) => !current)}>
          Pause animations
        </button>
        {replayableCount > 0 ? (
          <button
            className={replayButtonClassName}
            type="button"
            aria-label="Replay finite animations"
            onClick={() => {
              setPaused(false);
              setReplayRun((run) => run + 1);
            }}
          >
            Replay finite animations
          </button>
        ) : null}
        <p className={replayNoteClassName}>
          Pause every moving preview at once. Finite animations play once and can replay from a shared start; replay also resumes a paused comparison. With <code>prefers-reduced-motion: reduce</code>, every preview stays paused while its TeaCSS classes remain inspectable.
        </p>
        <span className="sr:only" aria-live="polite" aria-atomic="true">
          {replayRun > 0 ? `Finite animations replayed. Run ${replayRun}.` : ""}
        </span>
      </fieldset>
      {children(replayRun, paused)}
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
