import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoFrameClassName, demoSampleGridClassName, demoWrapRowClassName, LabeledSample, TokenLabel } from "@teacss/storybooks/standard/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "@teacss/storybooks/standard/StandardStorySections";
import { Fragment, type ReactNode } from "react";

const chipClassName = "d:inline-block p-y:2x p-x:3x rd:[6px]";
const unpaddedChipClassName = "d:inline-block rd:[6px]";
const valueChipClassName = `${chipClassName} min-w:[128px] text-align:center text-color:primary-100`;
const whiteChipClassName = `${chipClassName} bg-color:neutral-100 border-width:1 border-style:solid border-color:neutral-200`;
const brandBorderChipClassName = `${chipClassName} text-color:neutral-900 bg-color:neutral-100 border-width:2 border-style:solid`;
const variableWrapFrameClassName = `${demoFrameClassName} ${demoWrapRowClassName}`;

const variableRows = [
  { className: "$brand:$color-primary-900", guidance: "Define a local CSS custom property on the current element.", css: "--brand:var(--color-primary-900);" },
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
      <LabeledSample key="$brand:$color-primary-900" label={<VariableToken className="$brand:$color-primary-900" />}>
        <div className={`$brand:$color-primary-900 ${variableWrapFrameClassName}`} data-variable-scope="">
          <span className={`bg-color:$brand text-color:primary-100 ${chipClassName}`} data-variable-consumer="">
            brand fill
          </span>
          <span className={`text-color:$brand ${whiteChipClassName}`} data-variable-consumer="">
            brand text
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="$gap:1rem" label={<VariableToken className="$gap:1rem" />}>
        <div className={`$gap:1rem ${variableWrapFrameClassName}`} data-variable-scope="">
          <span className={`p:$gap bg-color:primary-900 text-color:primary-100 ${unpaddedChipClassName}`} data-variable-consumer="">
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
      <LabeledSample key="consume-color" label={<VariableToken className="$brand:$color-primary-900" />}>
        <div className={`$brand:$color-primary-900 ${variableWrapFrameClassName}`} data-variable-scope="">
          <span className={`bg-color:$brand text-color:primary-100 ${chipClassName}`} data-variable-consumer="">
            bg-color:$brand
          </span>
          <span className={`text-color:$brand ${whiteChipClassName}`} data-variable-consumer="">
            text-color:$brand
          </span>
          <span className={`border-color:$brand ${brandBorderChipClassName}`} data-variable-consumer="">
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
        <div className={`$gap:1rem ${demoFrameClassName}`} data-variable-scope="">
          <span className={`p:$gap bg-color:primary-900 text-color:primary-100 ${unpaddedChipClassName}`} data-variable-consumer="">
            p:$gap
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="m:$gap" label={<VariableToken className="m:$gap" />}>
        <div className={`$gap:1rem ${demoFrameClassName}`} data-variable-scope="">
          <span className={`m:$gap bg-color:primary-900 text-color:primary-100 ${chipClassName}`} data-variable-consumer="">
            m:$gap
          </span>
        </div>
      </LabeledSample>,
      <LabeledSample key="w:$gap" label={<VariableToken className="w:$gap" />}>
        <div className={`$gap:8rem ${demoFrameClassName}`} data-variable-scope="">
          <span className={`w:$gap bg-color:primary-900 ${valueChipClassName}`} data-variable-consumer="">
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
        <div className={`$gap:8rem $x:$gap ${variableWrapFrameClassName}`} data-variable-scope="">
          <span className={`w:$x bg-color:primary-900 ${valueChipClassName}`} data-variable-consumer="">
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
        <div className={demoSampleGridClassName}>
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
