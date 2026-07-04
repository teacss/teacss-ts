import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoLabeledSample, demoSampleGrid, demoSampleLabel, demoFrame as frame, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, RuleReferenceSection } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

const basesTable = tables.bases as GeneratedVocabTable;
const muted = "color-mix(in oklab, currentColor 55%, transparent)";
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const resetStack: CSSProperties = { display: "grid", gap: 18 };
const resetExampleList: CSSProperties = { display: "grid", gap: 0 };
const resetExampleInfo: CSSProperties = { display: "grid", alignContent: "start", gap: 5, minWidth: 0 };
const resetExampleTitle: CSSProperties = { margin: 0, fontSize: 12.5, fontWeight: 650 };
const resetExampleNote: CSSProperties = { margin: 0, color: muted, fontSize: 12.5, lineHeight: 1.5, maxWidth: "58ch" };
const resetSampleLabel: CSSProperties = { ...demoSampleLabel, overflowWrap: "anywhere", wordBreak: "break-word" };
const resetSample: CSSProperties = { ...demoLabeledSample, flex: "1 1 150px", minWidth: 0 };
const resetPreviewFrame: CSSProperties = { ...frame, minHeight: 86, display: "grid", placeItems: "center", padding: 12, overflow: "hidden" };
const resetExamplesCss = `
[data-reset-example-row] {
  display: grid;
  grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr);
  gap: 16px;
  align-items: start;
  padding: 14px 0;
  border-top: 1px dashed ${hairline};
}

[data-reset-example-row]:first-child {
  border-top: 0;
  padding-top: 0;
}

@media (max-width: 760px) {
  [data-reset-example-row] {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;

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
      title: "CSS-wide reset keywords",
      dataValue: "css-wide-reset-keywords",
      rows: resetRows.filter((row) => !row.className.includes("$")),
    },
    {
      title: "Supported forms",
      dataValue: "supported-forms",
      rows: resetRows.filter((row) => row.className.includes("$")),
    },
  ];

  return <RuleReferenceSection groups={groups} anchorPrefix="reset" groupDataAttribute="data-family" />;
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

function ResetExampleRow({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <article data-reset-example-row="">
      <div style={resetExampleInfo}>
        <h4 style={resetExampleTitle}>{title}</h4>
        <p style={resetExampleNote}>{note}</p>
      </div>
      <div style={demoSampleGrid}>{children}</div>
    </article>
  );
}

function ResetExamplesSection() {
  return (
    <section style={resetStack} aria-label="Examples">
      <div style={resetExampleList} data-reset-example-list="">
        <ResetExampleRow title="Inherited reset" note="inherit makes every resettable property inherit from the parent, including normally non-inherited properties.">
          <ResetSample className="all:inherit" />
        </ResetExampleRow>

        <ResetExampleRow title="Initial and unset" note="initial returns properties to their CSS initial values. unset inherits inherited properties and initializes the rest.">
          <ResetSample className="all:initial" />
          <ResetSample className="all:unset" />
        </ResetExampleRow>

        <ResetExampleRow title="Cascade rollback" note="revert and revert-layer roll properties back through the cascade instead of choosing a literal initial value.">
          <ResetSample className="all:revert" />
          <ResetSample className="all:revert-layer" />
        </ResetExampleRow>

        <ResetExampleRow title="Variable reset value" note="Use all:$reset when the reset keyword is supplied by a component or runtime custom property.">
          <ResetSample className="all:$reset" resetValue="unset" />
        </ResetExampleRow>
      </div>
      <style>{`${resetExamplesCss}\n${resetSubjectCss}`}</style>
    </section>
  );
}

export function ResetDemo(): ReactNode {
  return (
    <DemoCanvasWithReference
      title="reset"
      intro="Resets nearly all CSS properties on the element through the CSS all property. TeaCSS exposes it through the all: token prefix. Hover tokens for exact CSS."
      examplesNote="Each example focuses on one reset authoring form: inheritance, initial/unset behavior, cascade rollback, and a variable-driven reset value."
      reference={<ResetTokenReference />}
      referenceNote={resetReferenceNote}
    >
      <ResetExamplesSection />
    </DemoCanvasWithReference>
  );
}
