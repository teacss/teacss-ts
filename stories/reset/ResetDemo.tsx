import { type CSSProperties, Fragment, type ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoLabeledSample, demoSampleGrid, demoSampleLabel, demoFrame as frame, TokenLabel } from "../_shared/DemoPrimitives";
import { type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "../_shared/StandardStorySections";
import basesGeneratedTable from "../_vocab/tables.generated/bases.json";

const basesTable = basesGeneratedTable as GeneratedVocabTable;
const resetSampleLabel: CSSProperties = { ...demoSampleLabel, overflowWrap: "anywhere", wordBreak: "break-word" };
const resetSample: CSSProperties = { ...demoLabeledSample, flex: "1 1 180px", minWidth: 0 };
const resetPreviewFrame: CSSProperties = { ...frame, minHeight: 104, display: "grid", placeItems: "center", padding: 16, overflow: "hidden" };
const resetList: CSSProperties = { display: "grid", gap: 4, minWidth: 180 };
const resetControlStack: CSSProperties = { display: "grid", gap: 10, width: "min(100%, 320px)" };

function resetGuidance(value: string) {
  if (/^h[1-6]$/.test(value)) return "Resets the current " + value + " heading typography; the reset preflight already clears its margin.";
  if (value === "a") return "Removes the default link color and decoration from the current anchor.";
  if (value === "button") return "Neutralizes the current button or button-like input without setting outline.";
  if (value === "input-text") return "Neutralizes a text-like input. Use this profile only on text-like input types; generic reset:input is not provided.";
  if (value === "select") return "Neutralizes the current select without resetting its outline or adding state selectors.";
  if (value === "textarea") return "Neutralizes the current textarea without setting resize or overflow.";
  if (value === "li") return "Applies the explicit list-item reset profile to the current li element.";
  return `Applies the explicit ${value} list-container reset profile to the current element.`;
}

const resetRows = rowsForGeneratedGuidance(basesTable, "reset", resetGuidance);

const hostileResetCss = `
:where([data-reset-profile="h2"]) {
  font: bold 2rem serif;
}
:where([data-reset-profile="a"]) {
  color: #2563eb;
  text-decoration: underline;
}
:where([data-reset-profile="button"], [data-reset-profile="input-text"], [data-reset-profile="select"], [data-reset-profile="textarea"]) {
  appearance: auto;
  border-radius: 8px;
  background: #e5e7eb;
  font: menu;
}
:where([data-reset-profile="ol"], [data-reset-profile="ul"], [data-reset-profile="menu"]) {
  list-style: disc outside;
}
:where([data-reset-profile="li"]) {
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

function HeadingProfileSample() {
  return (
    <div style={resetSample}>
      <p style={resetSampleLabel}>
        <TokenLabel>reset:h2</TokenLabel>
      </p>
      <div style={resetPreviewFrame}>
        <h2 className="reset:h2" data-reset-profile="h2" role="presentation">
          Heading primitive
        </h2>
      </div>
    </div>
  );
}

function ControlProfileSample() {
  return (
    <div style={resetSample}>
      <p style={resetSampleLabel}>
        <TokenLabel>reset:a</TokenLabel> · <TokenLabel>reset:button</TokenLabel> · <TokenLabel>reset:input-text</TokenLabel>
      </p>
      <div id="reset-interactive-sample" style={resetPreviewFrame}>
        <div style={resetControlStack}>
          <a className="reset:a" data-reset-profile="a" href="#reset-interactive-sample">
            Anchor primitive
          </a>
          <button className="reset:button" data-reset-profile="button" type="button">
            Button primitive
          </button>
          <input className="reset:input-text" data-reset-profile="input-text" aria-label="Text input primitive" placeholder="Text input primitive" type="text" />
          <select className="reset:select" data-reset-profile="select" aria-label="Select primitive" defaultValue="one">
            <option value="one">Select primitive</option>
            <option value="two">Second option</option>
          </select>
          <textarea className="reset:textarea" data-reset-profile="textarea" aria-label="Textarea primitive" defaultValue="Textarea primitive" />
        </div>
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
    title: "Text and controls",
    note: "The element-specific deltas remove selected browser defaults from the current element on top of the reset preflight. reset:input-text is only for text-like inputs; button-like input types use reset:button.",
    samples: [<HeadingProfileSample key="reset:h2" />, <ControlProfileSample key="reset:controls" />],
  },
  {
    title: "List elements",
    note: "Each delta affects only the current element. Apply reset:li to each list item and the matching container profile to its list.",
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
      <style>{hostileResetCss}</style>
    </>
  );
}

export function ResetDemo(): ReactNode {
  return (
    <DemoCanvasWithReference
      title="reset"
      intro="The standard preset's reset preflight automatically establishes shared box sizing, zero margin, zero padding, a zero-width solid border, and the document-root and shadow-host baseline. reset:<profile> utilities layer on top of the standard reset preflight as element-specific deltas that remove selected browser defaults from the current element without exposing a generic all reset."
      examplesNote="These Radix Themes-inspired profiles use explicit TeaCSS declarations and do not reset outlines or add focus selectors. With preflights disabled, only the element-specific declarations are emitted, so provide an equivalent baseline when a complete reset is required. reset:input-text applies only to text-like inputs."
      reference={<ResetTokenReference />}
      referenceNote="All supported element-local deltas. The reset family merges only with another reset profile and stays independent from ordinary property utilities."
    >
      <ResetExamplesSection />
    </DemoCanvasWithReference>
  );
}
