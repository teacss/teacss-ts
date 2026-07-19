import { type CSSProperties, Fragment, type ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoLabeledSample, demoSampleGrid, demoSampleLabel, demoFrame as frame, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import basesGeneratedTable from "../_vocab/tables.generated/bases.json";

const basesTable = basesGeneratedTable as GeneratedVocabTable;
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const resetSampleLabel: CSSProperties = { ...demoSampleLabel, overflowWrap: "anywhere", wordBreak: "break-word" };
const resetSample: CSSProperties = { ...demoLabeledSample, flex: "1 1 150px", minWidth: 0 };
const resetPreviewFrame: CSSProperties = { ...frame, minHeight: 86, display: "grid", placeItems: "center", padding: 12, overflow: "hidden" };

type ResetRow = GeneratedGuidanceRow & { css: string };

function resetGuidance(value: string) {
  if (value === "$reset") return "Reads a CSS custom property so the reset behavior can be supplied at runtime.";
  return cascadeGuidance("all", value);
}

function hasCss(row: GeneratedGuidanceRow): row is ResetRow {
  return typeof row.css === "string";
}

const resetRows = rowsForGeneratedGuidance(basesTable, "reset", resetGuidance).filter(hasCss);
const resetRowByClass = new Map(resetRows.map((row) => [row.className, row]));

function cssForExample(css: string) {
  return css.replace(/\}+$/g, "");
}

const resetSubjectCss = [
  `[data-reset-subject] {
  box-sizing: border-box;
  min-width: 64px;
  min-height: 44px;
  display: inline-grid;
  place-items: center;
  padding: 8px 10px;
  border: 1px solid color-mix(in oklab, currentColor 18%, transparent);
  background: Canvas;
  color: CanvasText;
  font: 600 12px/1.2 ${mono};
}`,
  ...resetRows.map((row, index) => `[data-reset-subject="${index}"] { ${cssForExample(row.css)} }`),
].join("\n");

const resetReferenceNote = "Complete list of CSS-wide reset keywords and supported variable forms. Open when you need the generated surface.";

function ResetTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: resetRows.filter((row) => !row.className.includes("$")),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: resetRows.filter((row) => row.className.includes("$")),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="reset" groupDataAttribute="data-family" />;
}

function ResetSample({ className, resetValue }: { className: string; resetValue?: string }) {
  const row = resetRowByClass.get(className);
  if (!row) return null;
  const index = resetRows.indexOf(row);
  const variableStyle = resetValue ? ({ "--reset": resetValue } as CSSProperties) : undefined;

  return (
    <div style={resetSample}>
      <p style={resetSampleLabel}>
        <TokenLabel>{row.className}</TokenLabel>
      </p>
      <div style={resetPreviewFrame}>
        <span data-reset-subject={index} style={variableStyle}>
          Reset target
        </span>
      </div>
    </div>
  );
}

const resetExampleGroups = [
  {
    title: "Inherited reset",
    note: "inherit makes every resettable property inherit from the parent, including normally non-inherited properties.",
    samples: [<ResetSample key="reset:inherit" className="reset:inherit" />],
  },
  {
    title: "Initial and unset",
    note: "initial returns properties to their CSS initial values. unset inherits inherited properties and initializes the rest.",
    samples: [<ResetSample key="reset:initial" className="reset:initial" />, <ResetSample key="reset:unset" className="reset:unset" />],
  },
  {
    title: "Cascade rollback",
    note: "revert and revert-layer roll properties back through the cascade instead of choosing a literal initial value.",
    samples: [<ResetSample key="reset:revert" className="reset:revert" />, <ResetSample key="reset:revert-layer" className="reset:revert-layer" />],
  },
  {
    title: "Variable reset value",
    note: "Use reset:$reset when the reset keyword is supplied by a component or runtime custom property.",
    samples: [<ResetSample key="reset:$reset" className="reset:$reset" resetValue="unset" />],
  },
] as const satisfies readonly CoreExampleGroup<ReactNode>[];

function ResetExamplesSection() {
  return (
    <>
      <CoreExampleGroups
        groups={resetExampleGroups}
        listAttribute="data-reset-example-list"
        renderSamples={(group) => (
          <div style={demoSampleGrid}>
            {group.samples.map((sample, index) => (
              <Fragment key={index}>{sample}</Fragment>
            ))}
          </div>
        )}
        rowAttribute="data-reset-example-row"
      />
      <style>{resetSubjectCss}</style>
    </>
  );
}

export function ResetDemo(): ReactNode {
  return (
    <DemoCanvasWithReference
      title="reset"
      intro="The standard preset applies a low-specificity HTML reset through its preflight. Separately, reset:* maps to the CSS all property for one element. Hover tokens for exact CSS."
      examplesNote="Each example focuses on one reset authoring form: inheritance, initial/unset behavior, cascade rollback, and a variable-driven reset value."
      reference={<ResetTokenReference />}
      referenceNote={resetReferenceNote}
    >
      <ResetExamplesSection />
    </DemoCanvasWithReference>
  );
}
