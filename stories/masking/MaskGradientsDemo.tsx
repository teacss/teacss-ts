import type { CSSProperties } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { MaskCoreExamples, MaskEdgesTokenReference, type MaskExampleGroup, MaskGradientTokenReference, maskReferenceRow } from "./maskingGuidance";

const filled = { width: 280, height: 88, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const linearSourceHint =
  "mask-linear mask-linear-0-color:black mask-linear-0-color:transparent mask-linear-0-color:$fade|black mask-linear-0-color:[rgba(0,0,0,.85)] mask-linear-1-color:black mask-linear-1-color:transparent mask-linear-1-position:50% mask-linear-2-color:black mask-linear-2-color:transparent mask-linear-2-position:70% mask-radial-0-color:black mask-radial-2-color:transparent";
const radialSourceHint =
  "mask-radial mask-radial-at:top-left mask-radial-at:bottom-right mask-radial-0-color:black mask-radial-0-color:transparent mask-radial-1-color:black mask-radial-1-color:$mid|black mask-radial-1-position:45% mask-radial-2-color:transparent mask-conic-0-color:black mask-conic-2-color:transparent";
const conicSourceHint =
  "mask-conic mask-conic-at:top-left mask-conic-at:bottom-right mask-conic-0-color:black mask-conic-0-color:transparent mask-conic-0-angle:0deg mask-conic-1-color:$sweep|black mask-conic-1-angle:60% mask-conic-2-color:transparent mask-conic-2-angle:75% mask-conic-2-angle:360deg mask-linear-0-color:black mask-linear-2-color:transparent";
const edgeSourceHint =
  "mask-t-0-color:black mask-t-1-color:transparent mask-r-0-color:black mask-r-1-color:transparent mask-b-0-color:black mask-b-0-position:20% mask-b-1-color:transparent mask-b-1-position:80% mask-l-0-color:black mask-l-0-position:4 mask-l-1-color:transparent mask-l-1-position:80% mask-x-0-color:black mask-x-0-position:20% mask-x-1-color:transparent mask-x-1-position:80% mask-y-0-color:black mask-y-0-position:15% mask-y-1-color:transparent mask-y-1-position:85%";

type MaskSampleProps = {
  className: string;
  label?: string;
  style?: CSSProperties;
};

function MaskSample({ className, label = className, style }: MaskSampleProps) {
  return (
    <LabeledSample label={label}>
      <div className={className} style={{ ...filled, ...style }} />
    </LabeledSample>
  );
}

const linearSupportedRows = [
  maskReferenceRow(
    "mask-linear-0-color:$fade|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:var(--fade, black);",
    "Reads the first linear stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-linear-0-color:[rgba(0,0,0,.85)]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:rgba(0,0,0,.85);",
    "Uses bracket syntax for an arbitrary first stop color. The alpha channel controls visibility.",
  ),
  maskReferenceRow(
    "mask-linear-1-position:50%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-via-stops:var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-via-color) var(--T-mask-linear-via-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position);--T-mask-linear-stops:var(--T-mask-linear-via-stops);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-via-position:50%;",
    "Pins the middle linear stop at 50%.",
  ),
  maskReferenceRow(
    "mask-linear-2-position:70%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-to-position:70%;",
    "Ends the linear fade at 70% instead of the far edge.",
  ),
] as const;

const radialSupportedRows = [
  maskReferenceRow(
    "mask-radial-1-color:$mid|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-via-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-via-color) var(--T-mask-radial-via-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial-stops:var(--T-mask-radial-via-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-via-color:var(--mid, black);",
    "Reads the middle radial stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-radial-1-position:45%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-via-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-via-color) var(--T-mask-radial-via-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial-stops:var(--T-mask-radial-via-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-via-position:45%;",
    "Pins the radial middle stop at 45%.",
  ),
] as const;

const conicSupportedRows = [
  maskReferenceRow(
    "mask-conic-1-color:$sweep|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-via-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-via-color) var(--T-mask-conic-via-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic-stops:var(--T-mask-conic-via-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-via-color:var(--sweep, black);",
    "Reads the middle conic stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-conic-1-angle:60%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-via-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-via-color) var(--T-mask-conic-via-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic-stops:var(--T-mask-conic-via-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-via-position:60%;",
    "Pins the conic middle stop at 60%.",
  ),
  maskReferenceRow(
    "mask-conic-2-angle:75%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-stops:var(--T-mask-conic-via-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-to-position:75%;",
    "Ends the conic fade at 75% of the sweep.",
  ),
] as const;

const edgeSupportedRows = [
  maskReferenceRow(
    "mask-b-0-position:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-position:20%;",
    "Starts the bottom-edge fade at 20%.",
  ),
  maskReferenceRow(
    "mask-b-1-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-position:80%;",
    "Finishes the bottom-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-l-0-position:4",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-from-position:calc(var(--spacing) * 4);",
    "Uses the spacing scale for the left-edge fade start.",
  ),
  maskReferenceRow(
    "mask-l-1-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-to-position:80%;",
    "Finishes the left-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-x-0-position:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-from-position:20%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));--T-mask-right-from-position:20%;",
    "Starts both horizontal edge fades at 20%.",
  ),
  maskReferenceRow(
    "mask-x-1-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-to-position:80%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));--T-mask-right-to-position:80%;",
    "Finishes both horizontal edge fades at 80%.",
  ),
  maskReferenceRow(
    "mask-y-0-position:15%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-position:15%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-position:15%;",
    "Starts both vertical edge fades at 15%.",
  ),
  maskReferenceRow(
    "mask-y-1-position:85%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-position:85%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-position:85%;",
    "Finishes both vertical edge fades at 85%.",
  ),
] as const;

const linearGroups: readonly MaskExampleGroup[] = [
  {
    title: "Endpoint fade · 0 → 2",
    note: "Stop fields activate the linear layer. Stop 0 is the first endpoint (black at 0% by default); stop 2 is the last (transparent at 100%). A normal two-stop fade does not use stop 1.",
    samples: [<MaskSample key="linear-endpoints" className="mask-linear-0-color:black mask-linear-2-color:transparent" />],
  },
  {
    title: "Optional middle stop · 1",
    note: "Authoring either stop-1 field inserts the optional middle stop, which defaults to transparent at 50%. Use it for a visible band or a controlled transition between the endpoints.",
    samples: [
      <MaskSample key="linear-middle-visible" className="mask-linear-0-color:transparent mask-linear-1-color:black mask-linear-1-position:50% mask-linear-2-color:transparent" />,
      <MaskSample key="linear-middle-hidden" className="mask-linear-0-color:black mask-linear-1-color:transparent mask-linear-2-color:black" />,
    ],
  },
  {
    title: "Color and position are separate",
    note: "A *-color token controls alpha visibility; a *-position token controls where that same stop lands. Variables, arbitrary colors, percentages, and lengths remain independently composable.",
    samples: [<MaskSample key="linear-var" className="mask-linear-0-color:$fade|black mask-linear-2-color:transparent" />, <MaskSample key="linear-arbitrary" className="mask-linear-0-color:[rgba(0,0,0,.85)] mask-linear-2-color:transparent mask-linear-2-position:70%" />],
  },
  {
    title: "Typed layer composition",
    note: "The linear, radial, and conic slots keep a fixed order and intersect. This recipe clips the linear fade again with a radial fade; inactive typed slots remain neutral.",
    samples: [<MaskSample key="linear-radial-composition" className="mask-linear-0-color:black mask-linear-2-color:transparent mask-radial-0-color:black mask-radial-2-color:transparent" />],
  },
];

const radialGroups: readonly MaskExampleGroup[] = [
  {
    title: "Endpoint fade · 0 → 2",
    note: "Stop 0 starts at the radial center; stop 2 reaches outward. The default geometry is ellipse + farthest-corner + center, and stop fields activate the layer without requiring the bare token.",
    samples: [<MaskSample key="radial-endpoints" className="mask-radial-0-color:black mask-radial-2-color:transparent" />],
  },
  {
    title: "Center · mask-radial-at",
    note: "mask-radial-at:* moves only the center. It configures the radial layer but does not activate it alone, so pair it with the bare token or any indexed stop field.",
    samples: [<MaskSample key="radial-top-left" className="mask-radial-at:top-left mask-radial-0-color:black mask-radial-2-color:transparent" />, <MaskSample key="radial-bottom-right" className="mask-radial-at:bottom-right mask-radial-0-color:black mask-radial-2-color:transparent" />],
  },
  {
    title: "Middle ring · 1",
    note: "Stop 1 is an optional ring, included as soon as its color or position is authored. It defaults to transparent at 50%; set both fields when the ring must be explicit.",
    samples: [
      <MaskSample key="radial-ring" className="mask-radial-0-color:transparent mask-radial-1-color:black mask-radial-1-position:45% mask-radial-2-color:transparent" />,
      <MaskSample key="radial-var" className="mask-radial-0-color:transparent mask-radial-1-color:$mid|black mask-radial-1-position:45% mask-radial-2-color:transparent" />,
    ],
  },
  {
    title: "Typed layer composition",
    note: "Radial and conic masks occupy separate fixed slots and intersect. Geometry stays local to its own slot, so moving the radial center does not move the conic pivot.",
    samples: [<MaskSample key="radial-conic-composition" className="mask-radial-at:top-left mask-radial-0-color:black mask-radial-2-color:transparent mask-conic-0-color:black mask-conic-2-color:transparent" />],
  },
];

const conicGroups: readonly MaskExampleGroup[] = [
  {
    title: "Endpoint sweep · 0 → 2",
    note: "Stop 0 begins the sweep and stop 2 ends it. The default start is 0deg and the default pivot is center; conic stop locations use the explicit angle field.",
    samples: [<MaskSample key="conic-endpoints" className="mask-conic-0-color:black mask-conic-0-angle:0deg mask-conic-2-color:transparent mask-conic-2-angle:360deg" />],
  },
  {
    title: "Pivot · mask-conic-at",
    note: "mask-conic-at:* moves the pivot; mask-conic-N-angle:* locates a color stop. Pivot placement configures the layer but needs a bare activator or stop field to make the layer active.",
    samples: [<MaskSample key="conic-top-left" className="mask-conic-at:top-left mask-conic-0-color:black mask-conic-2-color:transparent" />, <MaskSample key="conic-bottom-right" className="mask-conic-at:bottom-right mask-conic-0-color:black mask-conic-2-color:transparent" />],
  },
  {
    title: "Sweep angles · 1 / 2",
    note: "Angle fields accept percentages or CSS angle units. Stop 1 is optional and defaults to 50%; changing stop 2 shortens or extends the visible sweep without moving the pivot.",
    samples: [<MaskSample key="conic-var" className="mask-conic-0-color:transparent mask-conic-1-color:$sweep|black mask-conic-1-angle:60% mask-conic-2-color:transparent" />, <MaskSample key="conic-to" className="mask-conic-0-color:black mask-conic-2-color:transparent mask-conic-2-angle:75%" />],
  },
  {
    title: "Typed layer composition",
    note: "Conic and linear masks keep independent stop fields, then intersect in the fixed typed-layer stack. Conic angles never change the linear fade locations.",
    samples: [<MaskSample key="conic-linear-composition" className="mask-conic-0-color:black mask-conic-2-color:transparent mask-linear-0-color:black mask-linear-2-color:transparent" />],
  },
];

const edgeGroups: readonly MaskExampleGroup[] = [
  {
    title: "Single edge · t / r / b / l",
    note: "Each physical-direction letter targets one gradient. Stop 0 is its first/from slot and stop 1 is its last/to slot; they default to black at 0% and transparent at 100%. Position fields can move either stop.",
    samples: [
      <MaskSample key="edge-bottom" className="mask-b-0-color:black mask-b-1-color:transparent" />,
      <MaskSample key="edge-top" className="mask-t-0-color:black mask-t-1-color:transparent" />,
      <MaskSample key="edge-right" className="mask-r-0-color:black mask-r-1-color:transparent" />,
      <MaskSample key="edge-left" className="mask-l-0-color:black mask-l-1-color:transparent" />,
    ],
  },
  {
    title: "Axis pair · x / y",
    note: "x writes the same first/last fields into the left and right gradients; y does the same for top and bottom. With the default 0% → 100% positions, black → transparent fades both named axis ends.",
    samples: [<MaskSample key="edge-x" className="mask-x-0-color:black mask-x-1-color:transparent" />, <MaskSample key="edge-y" className="mask-y-0-color:black mask-y-1-color:transparent" />],
  },
  {
    title: "Fade range · 0 / 1 positions",
    note: "Color and position are separate fields. Percentages, lengths, spacing numbers, variables, and arbitrary values move the start or end of the fade without changing its alpha colors.",
    samples: [
      <MaskSample key="edge-bottom-position" className="mask-b-0-color:black mask-b-0-position:20% mask-b-1-color:transparent mask-b-1-position:80%" />,
      <MaskSample key="edge-left-spacing" className="mask-l-0-color:black mask-l-0-position:4 mask-l-1-color:transparent mask-l-1-position:80%" />,
      <MaskSample key="edge-x-position" className="mask-x-0-color:black mask-x-0-position:20% mask-x-1-color:transparent mask-x-1-position:80%" />,
      <MaskSample key="edge-y-position" className="mask-y-0-color:black mask-y-0-position:15% mask-y-1-color:transparent mask-y-1-position:85%" />,
    ],
  },
  {
    title: "Four-edge frame · x + y",
    note: "x and y combine four physical-edge gradients inside the linear slot. Edge masks may intersect with radial or conic masks, but do not mix them with typed mask-linear because both own the linear slot.",
    samples: [<MaskSample key="edge-four-sides" className="mask-x-0-color:black mask-x-1-color:transparent mask-y-0-color:black mask-y-1-color:transparent" />],
  },
];

export function MaskLinearDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-linear"
      intro="A fixed 0deg linear mask slot. mask-linear selects its default setup, while any indexed stop field also activates the layer. Under the default alpha interpretation, opaque colors reveal pixels, transparent hides them, and active typed layers intersect."
      examplesNote="Read each token as family → stop index → field → value. Linear masks use fixed stops 0 first, 1 optional middle, and 2 last; color and position are independent fields."
      reference={<MaskGradientTokenReference property="mask-linear" supportedFormRows={linearSupportedRows} />}
      referenceNote="Grammar: mask-linear-N-color:* and mask-linear-N-position:*. N is 0 first, 1 optional middle, or 2 last. Value-bearing mask-linear:* setup is not provided."
    >
      <MaskCoreExamples groups={linearGroups} sourceHint={linearSourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskRadialDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-radial"
      intro="A radial mask with fixed ellipse + farthest-corner + center defaults. mask-radial-at:* can move the center; indexed color and position fields define the center, optional ring, and outer stops."
      examplesNote="Radial stop 0 starts at the center, stop 1 is an optional ring, and stop 2 reaches outward. Placement configures the center; a bare token or stop field activates the layer. Colors use alpha visibility by default."
      reference={<MaskGradientTokenReference property="mask-radial" supportedFormRows={radialSupportedRows} />}
      referenceNote="Grammar: mask-radial-at:* plus mask-radial-N-color:* / mask-radial-N-position:*. Shape and size setup values are not provided; the center token does not activate alone."
    >
      <MaskCoreExamples groups={radialGroups} sourceHint={radialSourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskConicDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-conic"
      intro="A conic mask with a 0deg start and center pivot by default. mask-conic-at:* moves the pivot; mask-conic-N-angle:* locates a color stop. These are separate concepts."
      examplesNote="Conic masks use stops 0 first, 1 optional middle, and 2 last. Color controls alpha visibility by default; angle controls the stop's location around the sweep."
      reference={<MaskGradientTokenReference property="mask-conic" supportedFormRows={conicSupportedRows} />}
      referenceNote="Grammar: mask-conic-at:* plus mask-conic-N-color:* / mask-conic-N-angle:*. The at token is pivot placement, not a stop angle, and no start-angle setup shorthand is provided."
    >
      <MaskCoreExamples groups={conicGroups} sourceHint={conicSourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskEdgesDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-edges"
      intro="mask-edges is the Storybook family name, not a utility token. mask-t/r/b/l target one physical edge; mask-x and mask-y mirror the same fade across an axis. Any explicit edge field activates its fade."
      examplesNote="Edge masks use two fixed stop slots: 0 is the first/from slot and 1 is the last/to slot. They default to 0% and 100%, but position fields can move either stop. Color controls alpha visibility by default; x and y expand to two gradients each."
      reference={<MaskEdgesTokenReference supportedFormRows={edgeSupportedRows} />}
      referenceNote="Grammar: mask-{t|r|b|l|x|y}-{0|1}-{color|position}:*. There is no bare mask-edges token and no optional middle stop."
    >
      <MaskCoreExamples groups={edgeGroups} sourceHint={edgeSourceHint} />
    </DemoCanvasWithReference>
  );
}
