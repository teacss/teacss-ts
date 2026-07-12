import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type CoreExampleGroup, CoreExampleGroups } from "../_shared/StandardStorySections";
import { MaskEdgesTokenReference } from "./maskEdgesGuidance";

const filled = { width: 280, height: 88, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const edgeSourceHint =
  "mask-t-1-color:black mask-t-9-color:transparent mask-r-1-color:black mask-r-9-color:transparent mask-b-1-color:black mask-b-1-position:20% mask-b-9-color:transparent mask-b-9-position:80% mask-l-1-color:black mask-l-1-position:4 mask-l-9-color:transparent mask-l-9-position:80% mask-x-1-color:black mask-x-1-position:20% mask-x-9-color:transparent mask-x-9-position:80% mask-y-1-color:black mask-y-1-position:15% mask-y-9-color:transparent mask-y-9-position:85%";

type MaskSampleProps = {
  className: string;
  label?: string;
  style?: CSSProperties;
};

type MaskExampleGroup = CoreExampleGroup<ReactNode>;

function maskReferenceRow(className: string, css: string, guidance: ReactNode) {
  const colonIndex = className.indexOf(":");
  return { className, css, guidance, value: colonIndex === -1 ? className : className.slice(colonIndex + 1) };
}

function MaskCoreExamples({ groups, sourceHint }: { groups: readonly MaskExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-mask-example-list" renderSamples={(group) => <div style={demoSampleGrid}>{group.samples}</div>} rowAttribute="data-mask-example-row" sourceHint={sourceHint} />;
}

function MaskSample({ className, label = className, style }: MaskSampleProps) {
  return (
    <LabeledSample label={label}>
      <div className={className} style={{ ...filled, ...style }} />
    </LabeledSample>
  );
}

const edgeSupportedRows = [
  maskReferenceRow(
    "mask-b-1-position:20%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-1-position:20%;",
    "Starts the bottom-edge fade at 20%.",
  ),
  maskReferenceRow(
    "mask-b-9-position:80%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-9-position:80%;",
    "Finishes the bottom-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-l-1-position:4",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-1-position:calc(var(--spacing) * 4);",
    "Uses the spacing scale for the left-edge fade start.",
  ),
  maskReferenceRow(
    "mask-l-9-position:80%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-9-position:80%;",
    "Finishes the left-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-x-1-position:20%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-1-position:20%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));--T-mask-right-1-position:20%;",
    "Starts both horizontal edge fades at 20%.",
  ),
  maskReferenceRow(
    "mask-x-9-position:80%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-9-position:80%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));--T-mask-right-9-position:80%;",
    "Finishes both horizontal edge fades at 80%.",
  ),
  maskReferenceRow(
    "mask-y-1-position:15%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));--T-mask-top-1-position:15%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-1-position:15%;",
    "Starts both vertical edge fades at 15%.",
  ),
  maskReferenceRow(
    "mask-y-9-position:85%",
    "mask-image:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);mask-composite:intersect;--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));--T-mask-top-9-position:85%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-9-position:85%;",
    "Finishes both vertical edge fades at 85%.",
  ),
] as const;

const edgeGroups: readonly MaskExampleGroup[] = [
  {
    title: "Single edge · t / r / b / l",
    note: "Each physical-direction letter targets one gradient. Stop 1 is its first/from slot and stop 9 is its last/to slot; they default to black at 0% and transparent at 100%. Position fields can move either stop.",
    samples: [
      <MaskSample key="edge-bottom" className="mask-b-1-color:black mask-b-9-color:transparent" />,
      <MaskSample key="edge-top" className="mask-t-1-color:black mask-t-9-color:transparent" />,
      <MaskSample key="edge-right" className="mask-r-1-color:black mask-r-9-color:transparent" />,
      <MaskSample key="edge-left" className="mask-l-1-color:black mask-l-9-color:transparent" />,
    ],
  },
  {
    title: "Axis pair · x / y",
    note: "x writes the same first/last fields into the left and right gradients; y does the same for top and bottom. With the default 0% → 100% positions, black → transparent fades both named axis ends.",
    samples: [<MaskSample key="edge-x" className="mask-x-1-color:black mask-x-9-color:transparent" />, <MaskSample key="edge-y" className="mask-y-1-color:black mask-y-9-color:transparent" />],
  },
  {
    title: "Fade range · 1 / 9 positions",
    note: "Color and position are separate fields. Percentages, lengths, spacing numbers, variables, and arbitrary values move the start or end of the fade without changing its alpha colors.",
    samples: [
      <MaskSample key="edge-bottom-position" className="mask-b-1-color:black mask-b-1-position:20% mask-b-9-color:transparent mask-b-9-position:80%" />,
      <MaskSample key="edge-left-spacing" className="mask-l-1-color:black mask-l-1-position:4 mask-l-9-color:transparent mask-l-9-position:80%" />,
      <MaskSample key="edge-x-position" className="mask-x-1-color:black mask-x-1-position:20% mask-x-9-color:transparent mask-x-9-position:80%" />,
      <MaskSample key="edge-y-position" className="mask-y-1-color:black mask-y-1-position:15% mask-y-9-color:transparent mask-y-9-position:85%" />,
    ],
  },
  {
    title: "Four-edge frame · x + y",
    note: "x and y combine four physical-edge gradients in fixed left → right → bottom → top order and intersect them.",
    samples: [<MaskSample key="edge-four-sides" className="mask-x-1-color:black mask-x-9-color:transparent mask-y-1-color:black mask-y-9-color:transparent" />],
  },
];

export function MaskEdgesDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-edges"
      intro="mask-edges is the Storybook family name, not a utility token. mask-t/r/b/l target one physical edge; mask-x and mask-y mirror the same fade across an axis. Any explicit edge field activates its fade."
      examplesNote="Edge masks use two fixed stop slots: 1 is the first/from slot and 9 is the last/to slot. They default to 0% and 100%, but position fields can move either stop. Color controls alpha visibility by default; x and y expand to two gradients each."
      reference={<MaskEdgesTokenReference supportedFormRows={edgeSupportedRows} />}
      referenceNote="Grammar: mask-{t|r|b|l|x|y}-{1|9}-{color|position}:*. There is no bare mask-edges token and no optional middle stop."
    >
      <MaskCoreExamples groups={edgeGroups} sourceHint={edgeSourceHint} />
    </DemoCanvasWithReference>
  );
}
