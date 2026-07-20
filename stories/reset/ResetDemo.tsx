import { type CSSProperties, Fragment, type ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoLabeledSample, demoSampleGrid, demoSampleLabel, demoFrame as frame, TokenLabel } from "../_shared/DemoPrimitives";
import { type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "../_shared/StandardStorySections";
import basesGeneratedTable from "../_vocab/tables.generated/bases.json";

const basesTable = basesGeneratedTable as GeneratedVocabTable;
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const resetSampleLabel: CSSProperties = { ...demoSampleLabel, overflowWrap: "anywhere", wordBreak: "break-word" };
const resetSample: CSSProperties = { ...demoLabeledSample, flex: "1 1 180px", minWidth: 0 };
const resetPreviewFrame: CSSProperties = { ...frame, minHeight: 104, display: "grid", placeItems: "center", padding: 16, overflow: "hidden" };
const resetList: CSSProperties = { display: "grid", gap: 4, minWidth: 180 };

function resetGuidance(value: string) {
  if (value === "html") return "Applies the explicit document-root reset profile to the current html element.";
  if (value === "li") return "Applies the explicit list-item reset profile to the current li element.";
  return `Applies the explicit ${value} list-container reset profile to the current element.`;
}

const resetRows = rowsForGeneratedGuidance(basesTable, "reset", resetGuidance);

const hostileListCss = `
:where([data-reset-profile="ol"], [data-reset-profile="ul"], [data-reset-profile="menu"]) {
  box-sizing: content-box;
  margin: 20px;
  padding: 20px;
  border: 4px dashed currentColor;
  list-style: disc outside;
}
:where([data-reset-profile="li"]) {
  box-sizing: content-box;
  margin: 8px;
  padding: 8px;
  border: 3px dotted currentColor;
  display: list-item;
  text-align: center;
}
`;

function ResetTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "Element reset profiles",
      dataValue: "element-profiles",
      rows: resetRows,
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="reset" groupDataAttribute="data-family" />;
}

function HtmlProfileSample() {
  return (
    <div style={resetSample} data-reset-placement="html">
      <p style={resetSampleLabel}>
        <TokenLabel>reset:html</TokenLabel>
      </p>
      <div style={resetPreviewFrame}>
        <code style={{ fontFamily: mono, fontSize: 12 }}>{'<html class="reset:html">'}</code>
      </div>
    </div>
  );
}

function ListProfileSample({ profile }: { profile: "ol" | "ul" | "menu" }) {
  const className = profile === "ol" ? "reset:ol" : profile === "ul" ? "reset:ul" : "reset:menu";
  const items = (
    <>
      <li className="reset:li" data-reset-profile="li">
        First item
      </li>
      <li className="reset:li" data-reset-profile="li">
        Second item
      </li>
    </>
  );

  return (
    <div style={resetSample}>
      <p style={resetSampleLabel}>
        <TokenLabel>{className}</TokenLabel> + <TokenLabel>reset:li</TokenLabel>
      </p>
      <div style={resetPreviewFrame}>
        {profile === "ol" ? (
          <ol className="reset:ol" data-reset-profile="ol" style={resetList}>
            {items}
          </ol>
        ) : profile === "ul" ? (
          <ul className="reset:ul" data-reset-profile="ul" style={resetList}>
            {items}
          </ul>
        ) : (
          <menu className="reset:menu" data-reset-profile="menu" style={resetList}>
            {items}
          </menu>
        )}
      </div>
    </div>
  );
}

const resetExampleGroups = [
  {
    title: "Document root",
    note: "Put reset:html on the html element when its element-specific defaults need to be reset explicitly.",
    samples: [<HtmlProfileSample key="reset:html" />],
  },
  {
    title: "List elements",
    note: "Each profile resets only the current element. Apply reset:li to each list item and the matching container profile to its list.",
    samples: [<ListProfileSample key="reset:ul" profile="ul" />, <ListProfileSample key="reset:ol" profile="ol" />, <ListProfileSample key="reset:menu" profile="menu" />],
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
      <style>{hostileListCss}</style>
    </>
  );
}

export function ResetDemo(): ReactNode {
  return (
    <DemoCanvasWithReference
      title="reset"
      intro="The standard preset's reset preflight only normalizes the universal box model. Use reset:<profile> to apply an opt-in element reset bundle to the current element without targeting descendants."
      examplesNote="The list samples use the real reset profile classes; the document-root sample shows the required html placement. Element profiles are not emitted by the preflight and remain available when preflights are disabled."
      reference={<ResetTokenReference />}
      referenceNote="All supported current-element profiles. The reset family merges only with another reset profile and stays independent from ordinary property utilities."
    >
      <ResetExamplesSection />
    </DemoCanvasWithReference>
  );
}
