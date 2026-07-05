import { type CSSProperties, Fragment, type ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, demoFrame as frame, LabeledSample, TokenLabel, demoWrapRow as wrap } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "../_shared/StandardStorySections";

const chip = { padding: "8px 12px", borderRadius: 6, display: "inline-block" } as const;
const unpaddedChip = { borderRadius: 6, display: "inline-block" } as const;
const valueChip: CSSProperties = { ...chip, minWidth: 128, textAlign: "center", color: "#fff" };

const variableRows = [
  { className: "$brand:#0f766e", guidance: "Define a local CSS custom property on the current element.", css: "--brand:#0f766e;" },
  { className: "$gap:1rem", guidance: "Use a semantic spacing variable when children should share one measurement.", css: "--gap:1rem;" },
  { className: "$x:$gap", guidance: "Define one custom property from another custom property.", css: "--x:var(--gap);" },
  { className: "p:$gap", guidance: "Reference a spacing variable as padding.", css: "padding:var(--gap);" },
  { className: "m:$gap", guidance: "Reference a spacing variable as margin.", css: "margin:var(--gap);" },
  { className: "w:$gap", guidance: "Reference a spacing variable as width.", css: "width:var(--gap);" },
] as const satisfies readonly RuleGuidanceRow[];

type VariableClassName = (typeof variableRows)[number]["className"];

function VariableToken({ className }: { className: VariableClassName }) {
  return <TokenLabel>{className}</TokenLabel>;
}

const variableReferenceNote = "Complete list of variable definitions and variable consumers used by this page. Open when you need the generated surface.";

function VariableTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "Variable definitions",
      dataValue: "variable-definitions",
      rows: variableRows.filter((row) => row.className.startsWith("$")),
    },
    {
      title: "Variable consumers",
      dataValue: "variable-consumers",
      rows: variableRows.filter((row) => !row.className.startsWith("$")),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="variable" groupDataAttribute="data-family" />;
}

const variableExampleGroups = [
  {
    title: "Define variables",
    note: "$name:value writes a CSS custom property on the current element, so a parent can define semantic values once for its children.",
    samples: [
      <LabeledSample key="$brand:#0f766e" label={<VariableToken className="$brand:#0f766e" />}>
        <div className="$brand:#0f766e" style={{ ...frame, ...wrap }}>
          <span className="bg-color:$brand text-color:white" style={chip}>
            brand fill
          </span>
          <span className="text-color:$brand" style={{ ...chip, background: "#fff", border: "1px solid #e4e4e7" }}>
            brand text
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="$gap:1rem" label={<VariableToken className="$gap:1rem" />}>
        <div className="$gap:1rem" style={{ ...frame, ...wrap }}>
          <span className="p:$gap bg-color:teal-700 text-color:white" style={unpaddedChip}>
            shared spacing
          </span>
        </div>
      </LabeledSample>,
    ],
  },
  {
    title: "Consume color variables",
    note: "A value-side $name reads var(--name), so different color properties can consume one parent-defined brand color.",
    samples: [
      <LabeledSample key="consume-color" label={<VariableToken className="$brand:#0f766e" />}>
        <div className="$brand:#0f766e" style={{ ...frame, ...wrap }}>
          <span className="bg-color:$brand text-color:white" style={chip}>
            bg-color:$brand
          </span>
          <span className="text-color:$brand" style={{ ...chip, background: "#fff", border: "1px solid #e4e4e7" }}>
            text-color:$brand
          </span>
          <span className="border-color:$brand" style={{ ...chip, color: "#18181b", background: "#fff", borderWidth: 2, borderStyle: "solid" }}>
            border-color:$brand
          </span>
        </div>
      </LabeledSample>,
    ],
  },
  {
    title: "Consume spacing variables",
    note: "Children consume the same spacing variable through padding, margin, and width without repeating the raw length.",
    samples: [
      <LabeledSample key="p:$gap" label={<VariableToken className="p:$gap" />}>
        <div className="$gap:1rem" style={frame}>
          <span className="p:$gap bg-color:teal-700 text-color:white" style={unpaddedChip}>
            p:$gap
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="m:$gap" label={<VariableToken className="m:$gap" />}>
        <div className="$gap:1rem" style={frame}>
          <span className="m:$gap bg-color:teal-700 text-color:white" style={chip}>
            m:$gap
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="w:$gap" label={<VariableToken className="w:$gap" />}>
        <div className="$gap:8rem" style={frame}>
          <span className="w:$gap bg-color:teal-700 text-color:white" style={valueChip}>
            w:$gap
          </span>
        </div>
      </LabeledSample>,
    ],
  },
  {
    title: "Derived variables",
    note: "A custom property can reference another custom property, keeping component aliases close to the place that uses them.",
    samples: [
      <LabeledSample key="$x:$gap" label={<VariableToken className="$x:$gap" />}>
        <div className="$gap:8rem $x:$gap" style={{ ...frame, ...wrap }}>
          <span className="w:$x bg-color:teal-700 text-color:white" style={valueChip}>
            w:$x
          </span>
        </div>
      </LabeledSample>,
    ],
  },
] as const satisfies readonly CoreExampleGroup<ReactNode>[];

function VariableExamplesSection() {
  return (
    <CoreExampleGroups
      groups={variableExampleGroups}
      listAttribute="data-variable-example-list"
      renderSamples={(group) => (
        <div style={demoSampleGrid}>
          {group.samples.map((sample, index) => (
            <Fragment key={index}>{sample}</Fragment>
          ))}
        </div>
      )}
      rowAttribute="data-variable-example-row"
    />
  );
}

export function VariableDemo() {
  return (
    <DemoCanvasWithReference
      title="variable"
      intro="$name:value defines a CSS custom property on the element; a value-side $name references it. Define on a parent, then consume on the children."
      examplesNote="Each example focuses on one authoring form: defining variables, consuming shared color and spacing values, and deriving one variable from another."
      reference={<VariableTokenReference />}
      referenceNote={variableReferenceNote}
    >
      <VariableExamplesSection />
    </DemoCanvasWithReference>
  );
}
