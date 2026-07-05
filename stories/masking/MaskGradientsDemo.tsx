import type { CSSProperties } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { MaskCoreExamples, type MaskExampleGroup, MaskTokenReference, maskReferenceRow } from "./maskingGuidance";

const filled = { width: 280, height: 88, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const colorStopKeywords = ["black", "transparent", "white", "current"] as const;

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
    "mask-linear-from:$fade|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:var(--fade, black);",
    "Reads the first linear stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-linear-from:[rgba(0,0,0,.85)]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-from-color:rgba(0,0,0,.85);",
    "Uses bracket syntax for an arbitrary first stop color. The alpha channel controls visibility.",
  ),
  maskReferenceRow(
    "mask-linear-via:50%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-via-stops:var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-via-color) var(--T-mask-linear-via-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position);--T-mask-linear-stops:var(--T-mask-linear-via-stops);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-via-position:50%;",
    "Pins the middle linear stop at 50%.",
  ),
  maskReferenceRow(
    "mask-linear-to:70%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-via-stops, var(--T-mask-linear-position), var(--T-mask-linear-from-color) var(--T-mask-linear-from-position), var(--T-mask-linear-to-color) var(--T-mask-linear-to-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-to-position:70%;",
    "Ends the linear fade at 70% instead of the far edge.",
  ),
] as const;

const radialSupportedRows = [
  maskReferenceRow("mask-radial:[120px]", "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(var(--T-mask-radial-stops, var(--T-mask-radial-size)));--T-mask-radial-size:120px;", "Uses bracket syntax for an exact radial mask size."),
  maskReferenceRow(
    "mask-radial-via:$mid|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-via-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-via-color) var(--T-mask-radial-via-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial-stops:var(--T-mask-radial-via-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-via-color:var(--mid, black);",
    "Reads the middle radial stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-radial-via:45%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-via-stops:var(--T-mask-radial-shape) var(--T-mask-radial-size) at var(--T-mask-radial-position), var(--T-mask-radial-from-color) var(--T-mask-radial-from-position), var(--T-mask-radial-via-color) var(--T-mask-radial-via-position), var(--T-mask-radial-to-color) var(--T-mask-radial-to-position);--T-mask-radial-stops:var(--T-mask-radial-via-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-via-position:45%;",
    "Pins the radial middle stop at 45%.",
  ),
] as const;

const conicSupportedRows = [
  maskReferenceRow(
    "mask-conic:[0.25turn]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(var(--T-mask-conic-stops, var(--T-mask-conic-position)));--T-mask-conic-position:0.25turn;",
    "Uses bracket syntax for an exact conic start angle.",
  ),
  maskReferenceRow(
    "mask-conic-via:$sweep|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-via-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-via-color) var(--T-mask-conic-via-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic-stops:var(--T-mask-conic-via-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-via-color:var(--sweep, black);",
    "Reads the middle conic stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-conic-via:60%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-via-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-via-color) var(--T-mask-conic-via-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position);--T-mask-conic-stops:var(--T-mask-conic-via-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-via-position:60%;",
    "Pins the conic middle stop at 60%.",
  ),
  maskReferenceRow(
    "mask-conic-to:75%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-stops:var(--T-mask-conic-via-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-from-color) var(--T-mask-conic-from-position), var(--T-mask-conic-to-color) var(--T-mask-conic-to-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-to-position:75%;",
    "Ends the conic fade at 75% of the sweep.",
  ),
] as const;

const edgeSupportedRows = [
  maskReferenceRow(
    "mask-b-from:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-position:20%;",
    "Starts the bottom-edge fade at 20%.",
  ),
  maskReferenceRow(
    "mask-b-to:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-position:80%;",
    "Finishes the bottom-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-l-from:4",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-from-position:calc(var(--spacing) * 4);",
    "Uses the spacing scale for the left-edge fade start.",
  ),
  maskReferenceRow(
    "mask-l-to:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-to-position:80%;",
    "Finishes the left-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-x-from:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-from-position:20%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));--T-mask-right-from-position:20%;",
    "Starts both horizontal edge fades at 20%.",
  ),
  maskReferenceRow(
    "mask-x-to:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-from-color) var(--T-mask-left-from-position), var(--T-mask-left-to-color) var(--T-mask-left-to-position));--T-mask-left-to-position:80%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-from-color) var(--T-mask-right-from-position), var(--T-mask-right-to-color) var(--T-mask-right-to-position));--T-mask-right-to-position:80%;",
    "Finishes both horizontal edge fades at 80%.",
  ),
  maskReferenceRow(
    "mask-y-from:15%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-from-position:15%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-from-position:15%;",
    "Starts both vertical edge fades at 15%.",
  ),
  maskReferenceRow(
    "mask-y-to:85%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-from-color) var(--T-mask-top-from-position), var(--T-mask-top-to-color) var(--T-mask-top-to-position));--T-mask-top-to-position:85%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-from-color) var(--T-mask-bottom-from-position), var(--T-mask-bottom-to-color) var(--T-mask-bottom-to-position));--T-mask-bottom-to-position:85%;",
    "Finishes both vertical edge fades at 85%.",
  ),
] as const;

const linearGroups: readonly MaskExampleGroup[] = [
  {
    title: "Gradient direction",
    note: "Use unitless angles for degrees, or bracket syntax when the angle needs an explicit CSS unit.",
    samples: [
      <MaskSample key="linear-90" className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" label="mask-linear:90 mask-linear-from:black mask-linear-to:transparent" />,
      <MaskSample key="linear-0" className="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" label="mask-linear:0 mask-linear-from:black mask-linear-to:transparent" />,
      <MaskSample key="linear-45" className="mask-linear:45 mask-linear-from:black mask-linear-to:transparent" label="mask-linear:45 mask-linear-from:black mask-linear-to:transparent" />,
      <MaskSample key="linear-turn" className="mask-linear:[0.5turn] mask-linear-from:black mask-linear-to:transparent" label="mask-linear:[0.5turn] mask-linear-from:black mask-linear-to:transparent" />,
    ],
  },
  {
    title: "Stop colors",
    note: "Black, white, currentColor, arbitrary colors, and CSS variables all become gradient stops. In masks, alpha decides what remains visible.",
    samples: [
      <MaskSample key="linear-var" className="mask-linear:90 mask-linear-from:$fade|black mask-linear-to:transparent" label="mask-linear-from:$fade|black" />,
      <MaskSample key="linear-arbitrary" className="mask-linear:90 mask-linear-from:[rgba(0,0,0,.85)] mask-linear-to:transparent" label="mask-linear-from:[rgba(0,0,0,.85)]" />,
    ],
  },
  {
    title: "Stop positions",
    note: "Color stops and position stops are separate tokens, so you can pin the middle or final fade point independently.",
    samples: [
      <MaskSample key="linear-via-position" className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-via:50% mask-linear-to:transparent" label="mask-linear-via:black mask-linear-via:50%" />,
      <MaskSample key="linear-to-position" className="mask-linear:90 mask-linear-from:black mask-linear-to:transparent mask-linear-to:70%" label="mask-linear-to:transparent mask-linear-to:70%" />,
      <MaskSample key="linear-three-stop" className="mask-linear:90 mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" label="mask-linear-from:transparent mask-linear-via:black mask-linear-to:transparent" />,
    ],
  },
];

const radialGroups: readonly MaskExampleGroup[] = [
  {
    title: "Shape and reach",
    note: "Use the bare token for the default radial mask, shape keywords for circle or ellipse, size keywords for reach, and bracket syntax for exact sizes.",
    samples: [
      <MaskSample key="radial-default" className="mask-radial mask-radial-from:black mask-radial-to:transparent" label="mask-radial mask-radial-from:black mask-radial-to:transparent" />,
      <MaskSample key="radial-circle" className="mask-radial:circle mask-radial-from:black mask-radial-to:transparent" label="mask-radial:circle mask-radial-from:black mask-radial-to:transparent" />,
      <MaskSample key="radial-closest" className="mask-radial:closest-side mask-radial-from:black mask-radial-to:transparent" label="mask-radial:closest-side mask-radial-from:black mask-radial-to:transparent" />,
      <MaskSample key="radial-farthest" className="mask-radial:farthest-corner mask-radial-from:black mask-radial-to:transparent" label="mask-radial:farthest-corner mask-radial-from:black mask-radial-to:transparent" />,
      <MaskSample key="radial-size" className="mask-radial:circle mask-radial:[120px] mask-radial-from:black mask-radial-to:transparent" label="mask-radial:circle mask-radial:[120px] mask-radial-from:black mask-radial-to:transparent" />,
    ],
  },
  {
    title: "Center position",
    note: "Move the radial origin with mask-radial-at when the visible area should grow from a corner or edge.",
    samples: [
      <MaskSample key="radial-top-left" className="mask-radial:circle mask-radial-at:top-left mask-radial-from:black mask-radial-to:transparent" label="mask-radial-at:top-left" />,
      <MaskSample key="radial-bottom-right" className="mask-radial:circle mask-radial-at:bottom-right mask-radial-from:black mask-radial-to:transparent" label="mask-radial-at:bottom-right" />,
    ],
  },
  {
    title: "Ring stops",
    note: "A middle stop can come from a CSS variable or be pinned to a percentage, making rings and spotlights predictable.",
    samples: [
      <MaskSample key="radial-var" className="mask-radial mask-radial-from:transparent mask-radial-via:$mid|black mask-radial-via:45% mask-radial-to:transparent" label="mask-radial-via:$mid|black mask-radial-via:45%" />,
      <MaskSample key="radial-ring" className="mask-radial mask-radial-from:transparent mask-radial-via:black mask-radial-to:transparent" label="mask-radial-from:transparent mask-radial-via:black mask-radial-to:transparent" />,
    ],
  },
];

const conicGroups: readonly MaskExampleGroup[] = [
  {
    title: "Angle and pivot",
    note: "Use conic angles to rotate the sweep and mask-conic-at to move the pivot point.",
    samples: [
      <MaskSample key="conic-default" className="mask-conic mask-conic-from:black mask-conic-to:transparent" label="mask-conic mask-conic-from:black mask-conic-to:transparent" />,
      <MaskSample key="conic-90" className="mask-conic:90 mask-conic-from:black mask-conic-to:transparent" label="mask-conic:90 mask-conic-from:black mask-conic-to:transparent" />,
      <MaskSample key="conic-turn" className="mask-conic:[0.25turn] mask-conic-from:black mask-conic-to:transparent" label="mask-conic:[0.25turn] mask-conic-from:black mask-conic-to:transparent" />,
      <MaskSample key="conic-top-left" className="mask-conic mask-conic-at:top-left mask-conic-from:black mask-conic-to:transparent" label="mask-conic-at:top-left" />,
      <MaskSample key="conic-bottom-right" className="mask-conic mask-conic-at:bottom-right mask-conic-from:black mask-conic-to:transparent" label="mask-conic-at:bottom-right" />,
    ],
  },
  {
    title: "Stop positions",
    note: "Pin conic middle and final stops when the visible sweep should end before a full turn.",
    samples: [
      <MaskSample key="conic-var" className="mask-conic mask-conic-from:transparent mask-conic-via:$sweep|black mask-conic-via:60% mask-conic-to:transparent" label="mask-conic-via:$sweep|black mask-conic-via:60%" />,
      <MaskSample key="conic-to" className="mask-conic mask-conic-from:black mask-conic-to:transparent mask-conic-to:75%" label="mask-conic-to:transparent mask-conic-to:75%" />,
    ],
  },
];

const edgeGroups: readonly MaskExampleGroup[] = [
  {
    title: "Single-edge fades",
    note: "Use t, b, l, or r when only one edge should fade. Color stops decide visible versus hidden pixels.",
    samples: [
      <MaskSample key="edge-bottom" className="mask-b-from:black mask-b-to:transparent" label="mask-b-from:black mask-b-to:transparent" />,
      <MaskSample key="edge-top" className="mask-t-from:black mask-t-to:transparent" label="mask-t-from:black mask-t-to:transparent" />,
      <MaskSample key="edge-right" className="mask-r-from:black mask-r-to:transparent" label="mask-r-from:black mask-r-to:transparent" />,
      <MaskSample key="edge-left" className="mask-l-from:black mask-l-to:transparent" label="mask-l-from:black mask-l-to:transparent" />,
    ],
  },
  {
    title: "Axis fades",
    note: "Use x or y to apply the same fade to both ends of an axis.",
    samples: [<MaskSample key="edge-x" className="mask-x-from:transparent mask-x-to:black" label="mask-x-from:transparent mask-x-to:black" />, <MaskSample key="edge-y" className="mask-y-from:transparent mask-y-to:black" label="mask-y-from:transparent mask-y-to:black" />],
  },
  {
    title: "Stop positions",
    note: "Percentage stops and spacing stops control how far each edge fade travels.",
    samples: [
      <MaskSample key="edge-bottom-position" className="mask-b-from:black mask-b-from:20% mask-b-to:transparent mask-b-to:80%" label="mask-b-from:20% mask-b-to:80%" />,
      <MaskSample key="edge-left-spacing" className="mask-l-from:black mask-l-from:4 mask-l-to:transparent mask-l-to:80%" label="mask-l-from:4 mask-l-to:80%" />,
      <MaskSample key="edge-x-position" className="mask-x-from:transparent mask-x-from:20% mask-x-to:black mask-x-to:80%" label="mask-x-from:20% mask-x-to:80%" />,
      <MaskSample key="edge-y-position" className="mask-y-from:transparent mask-y-from:15% mask-y-to:black mask-y-to:85%" label="mask-y-from:15% mask-y-to:85%" />,
    ],
  },
];

export function MaskLinearDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-linear"
      intro="Linear gradient mask: fades an element's pixels along a straight line. The stop tokens set alpha: black, white, and current keep pixels; transparent hides them."
      examplesNote="Core linear mask forms: direction, stop colors, value-side variables, arbitrary colors, and stop positions."
      reference={<MaskTokenReference property="mask-linear" cssColorKeywordValues={colorStopKeywords} supportedFormRows={linearSupportedRows} />}
      referenceNote="CSS color keywords and TeaCSS-supported forms for linear mask gradients."
    >
      <MaskCoreExamples groups={linearGroups} />
    </DemoCanvasWithReference>
  );
}

export function MaskRadialDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-radial"
      intro="Radial gradient mask: fades outward from a center point. Shape, size, center, and stop tokens combine into one radial mask layer."
      examplesNote="Core radial mask forms: shape and size, center position, value-side variables, and ring stops."
      reference={
        <MaskTokenReference property="mask-radial" cssColorKeywordValues={colorStopKeywords} cssKeywordValues={["circle", "ellipse", "closest-side", "farthest-corner", "top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]} supportedFormRows={radialSupportedRows} />
      }
      referenceNote="CSS keywords, CSS color keywords, and TeaCSS-supported forms for radial mask gradients."
    >
      <MaskCoreExamples groups={radialGroups} />
    </DemoCanvasWithReference>
  );
}

export function MaskConicDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-conic"
      intro="Conic gradient mask: opacity sweeps around a center point like a clock hand. Angle, pivot, and stop positions choose where visibility changes."
      examplesNote="Core conic mask forms: sweep angle, pivot position, value-side variables, and stop positions."
      reference={<MaskTokenReference property="mask-conic" cssColorKeywordValues={colorStopKeywords} cssKeywordValues={["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]} supportedFormRows={conicSupportedRows} />}
      referenceNote="CSS keywords, CSS color keywords, and TeaCSS-supported forms for conic mask gradients."
    >
      <MaskCoreExamples groups={conicGroups} />
    </DemoCanvasWithReference>
  );
}

export function MaskEdgesDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-edges"
      intro="Directional edge fades: mask-t, mask-b, mask-l, and mask-r fade one side; mask-x and mask-y fade both ends of an axis."
      examplesNote="Core edge mask forms: single-edge fades, axis fades, and position stops."
      reference={<MaskTokenReference property="mask-edges" cssColorKeywordValues={colorStopKeywords} supportedFormRows={edgeSupportedRows} />}
      referenceNote="CSS color keywords and TeaCSS-supported forms for directional edge masks."
    >
      <MaskCoreExamples groups={edgeGroups} />
    </DemoCanvasWithReference>
  );
}
