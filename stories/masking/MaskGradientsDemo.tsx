import type { CSSProperties } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { MaskCoreExamples, MaskEdgesTokenReference, type MaskExampleGroup, MaskGradientTokenReference, maskReferenceRow } from "./maskingGuidance";

const filled = { width: 280, height: 88, background: "linear-gradient(135deg,#0f766e,#ec4899)" } as const;
const linearSourceHint =
  "mask-linear mask-linear-to:right mask-linear-to:45deg mask-linear:[70deg,transparent_10%,black,transparent_80%] mask-linear-1-color:black mask-linear-1-color:transparent mask-linear-1-color:$fade|black mask-linear-1-color:[rgba(0,0,0,.85)] mask-linear-5-color:black mask-linear-5-color:transparent mask-linear-5-position:50% mask-linear-9-color:black mask-linear-9-color:transparent mask-linear-9-position:70% mask-radial-shape:circle mask-radial-at:center mask-conic-from:45deg mask-conic-at:center";
const radialSourceHint =
  "mask-radial mask-radial-shape:circle mask-radial-shape:[ellipse_140px_60px] mask-radial-at:top-left mask-radial-at:bottom-right mask-radial:[circle_at_35%_50%,black_0%,transparent_75%] mask-radial-1-color:black mask-radial-1-color:transparent mask-radial-5-color:black mask-radial-5-color:$mid|black mask-radial-5-position:45% mask-radial-9-color:transparent mask-conic-from:45deg";
const conicSourceHint =
  "mask-conic mask-conic-from:45deg mask-conic-from:[0.25turn] mask-conic-at:top-left mask-conic-at:bottom-right mask-conic:[from_45deg_at_center,black_0deg,transparent_300deg] mask-conic-1-color:black mask-conic-1-color:transparent mask-conic-1-angle:0deg mask-conic-5-color:$sweep|black mask-conic-5-angle:60% mask-conic-9-color:transparent mask-conic-9-angle:75% mask-conic-9-angle:360deg mask-linear-to:right";
const edgeSourceHint =
  "mask-t-1-color:black mask-t-9-color:transparent mask-r-1-color:black mask-r-9-color:transparent mask-b-1-color:black mask-b-1-position:20% mask-b-9-color:transparent mask-b-9-position:80% mask-l-1-color:black mask-l-1-position:4 mask-l-9-color:transparent mask-l-9-position:80% mask-x-1-color:black mask-x-1-position:20% mask-x-9-color:transparent mask-x-9-position:80% mask-y-1-color:black mask-y-1-position:15% mask-y-9-color:transparent mask-y-9-position:85%";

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
    "mask-linear-to:right",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-5-stops, var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-position:to right;",
    "Sets the linear direction to the right and activates the slot with the default 1 → 9 fade.",
  ),
  maskReferenceRow(
    "mask-linear:[70deg,transparent_10%,black,transparent_80%]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:linear-gradient(70deg,transparent 10%,black,transparent 80%);",
    "Owns the complete linear slot with the bracket contents passed directly to linear-gradient(...).",
  ),
  maskReferenceRow(
    "mask-linear-1-color:$fade|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-5-stops, var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-1-color:var(--fade, black);",
    "Reads the first linear stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-linear-1-color:[rgba(0,0,0,.85)]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-5-stops, var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-1-color:rgba(0,0,0,.85);",
    "Uses bracket syntax for an arbitrary first stop color. The alpha channel controls visibility.",
  ),
  maskReferenceRow(
    "mask-linear-5-position:50%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-5-stops:var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-5-color) var(--T-mask-linear-5-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position);--T-mask-linear-stops:var(--T-mask-linear-5-stops);--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-5-position:50%;",
    "Pins the middle linear stop at 50%.",
  ),
  maskReferenceRow(
    "mask-linear-9-position:70%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear-stops:var(--T-mask-linear-5-stops, var(--T-mask-linear-position), var(--T-mask-linear-1-color) var(--T-mask-linear-1-position), var(--T-mask-linear-9-color) var(--T-mask-linear-9-position));--T-mask-linear:linear-gradient(var(--T-mask-linear-stops));--T-mask-linear-9-position:70%;",
    "Ends the linear fade at 70% instead of the far edge.",
  ),
] as const;

const radialSupportedRows = [
  maskReferenceRow(
    "mask-radial-shape:circle",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-stops:var(--T-mask-radial-5-stops, var(--T-mask-radial-shape) at var(--T-mask-radial-position), var(--T-mask-radial-1-color) var(--T-mask-radial-1-position), var(--T-mask-radial-9-color) var(--T-mask-radial-9-position));--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-shape:circle;",
    "Sets the radial shape and activates the slot with the default 1 → 9 fade.",
  ),
  maskReferenceRow(
    "mask-radial:[circle_at_35%_50%,black_0%,transparent_75%]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial:radial-gradient(circle at 35% 50%,black 0%,transparent 75%);",
    "Owns the complete radial slot with shape, center, and stops inside one bracket argument list.",
  ),
  maskReferenceRow(
    "mask-radial-5-color:$mid|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-5-stops:var(--T-mask-radial-shape) at var(--T-mask-radial-position), var(--T-mask-radial-1-color) var(--T-mask-radial-1-position), var(--T-mask-radial-5-color) var(--T-mask-radial-5-position), var(--T-mask-radial-9-color) var(--T-mask-radial-9-position);--T-mask-radial-stops:var(--T-mask-radial-5-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-5-color:var(--mid, black);",
    "Reads the middle radial stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-radial-5-position:45%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-radial-5-stops:var(--T-mask-radial-shape) at var(--T-mask-radial-position), var(--T-mask-radial-1-color) var(--T-mask-radial-1-position), var(--T-mask-radial-5-color) var(--T-mask-radial-5-position), var(--T-mask-radial-9-color) var(--T-mask-radial-9-position);--T-mask-radial-stops:var(--T-mask-radial-5-stops);--T-mask-radial:radial-gradient(var(--T-mask-radial-stops));--T-mask-radial-5-position:45%;",
    "Pins the radial middle stop at 45%.",
  ),
] as const;

const conicSupportedRows = [
  maskReferenceRow(
    "mask-conic-from:45deg",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-stops:var(--T-mask-conic-5-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-position:45deg;",
    "Sets the conic start angle and activates the slot with the default 1 → 9 sweep.",
  ),
  maskReferenceRow(
    "mask-conic:[from_45deg_at_center,black_0deg,transparent_300deg]",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic:conic-gradient(from 45deg at center,black 0deg,transparent 300deg);",
    "Owns the complete conic slot with the start angle, pivot, and stops inside one bracket argument list.",
  ),
  maskReferenceRow(
    "mask-conic-5-color:$sweep|black",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-5-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-5-color) var(--T-mask-conic-5-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position);--T-mask-conic-stops:var(--T-mask-conic-5-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-5-color:var(--sweep, black);",
    "Reads the middle conic stop from a value-side CSS variable and falls back to black.",
  ),
  maskReferenceRow(
    "mask-conic-5-angle:60%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-5-stops:from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-5-color) var(--T-mask-conic-5-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position);--T-mask-conic-stops:var(--T-mask-conic-5-stops);--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-5-position:60%;",
    "Pins the conic middle stop at 60%.",
  ),
  maskReferenceRow(
    "mask-conic-9-angle:75%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-conic-stops:var(--T-mask-conic-5-stops, from var(--T-mask-conic-position) at var(--T-mask-conic-at), var(--T-mask-conic-1-color) var(--T-mask-conic-1-position), var(--T-mask-conic-9-color) var(--T-mask-conic-9-position));--T-mask-conic:conic-gradient(var(--T-mask-conic-stops));--T-mask-conic-9-position:75%;",
    "Ends the conic fade at 75% of the sweep.",
  ),
] as const;

const edgeSupportedRows = [
  maskReferenceRow(
    "mask-b-1-position:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-1-position:20%;",
    "Starts the bottom-edge fade at 20%.",
  ),
  maskReferenceRow(
    "mask-b-9-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-9-position:80%;",
    "Finishes the bottom-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-l-1-position:4",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-1-position:calc(var(--spacing) * 4);",
    "Uses the spacing scale for the left-edge fade start.",
  ),
  maskReferenceRow(
    "mask-l-9-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-9-position:80%;",
    "Finishes the left-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-x-1-position:20%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-1-position:20%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));--T-mask-right-1-position:20%;",
    "Starts both horizontal edge fades at 20%.",
  ),
  maskReferenceRow(
    "mask-x-9-position:80%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-left:linear-gradient(to left, var(--T-mask-left-1-color) var(--T-mask-left-1-position), var(--T-mask-left-9-color) var(--T-mask-left-9-position));--T-mask-left-9-position:80%;--T-mask-right:linear-gradient(to right, var(--T-mask-right-1-color) var(--T-mask-right-1-position), var(--T-mask-right-9-color) var(--T-mask-right-9-position));--T-mask-right-9-position:80%;",
    "Finishes both horizontal edge fades at 80%.",
  ),
  maskReferenceRow(
    "mask-y-1-position:15%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));--T-mask-top-1-position:15%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-1-position:15%;",
    "Starts both vertical edge fades at 15%.",
  ),
  maskReferenceRow(
    "mask-y-9-position:85%",
    "mask-image:var(--T-mask-linear), var(--T-mask-radial), var(--T-mask-conic);mask-composite:intersect;--T-mask-linear:var(--T-mask-left), var(--T-mask-right), var(--T-mask-bottom), var(--T-mask-top);--T-mask-top:linear-gradient(to top, var(--T-mask-top-1-color) var(--T-mask-top-1-position), var(--T-mask-top-9-color) var(--T-mask-top-9-position));--T-mask-top-9-position:85%;--T-mask-bottom:linear-gradient(to bottom, var(--T-mask-bottom-1-color) var(--T-mask-bottom-1-position), var(--T-mask-bottom-9-color) var(--T-mask-bottom-9-position));--T-mask-bottom-9-position:85%;",
    "Finishes both vertical edge fades at 85%.",
  ),
] as const;

const linearGroups: readonly MaskExampleGroup[] = [
  {
    title: "Direction or angle · mask-linear-to",
    note: "mask-linear-to:* owns the linear setup component and activates the slot with the default black 0% → transparent 100% stops. Use a named direction or an angle; this is not the final color-stop alias used by the old contract.",
    samples: [<MaskSample key="linear-to-right" className="mask-linear-to:right" />, <MaskSample key="linear-to-angle" className="mask-linear-to:45deg" />],
  },
  {
    title: "Endpoint fade · 1 → 9",
    note: "Stop fields activate the linear layer. Stop 1 is the first endpoint (black at 0% by default); stop 9 is the last (transparent at 100%). A normal two-stop fade does not use stop 5.",
    samples: [<MaskSample key="linear-endpoints" className="mask-linear-1-color:black mask-linear-9-color:transparent" />],
  },
  {
    title: "Optional middle stop · 5",
    note: "Authoring either stop-5 field inserts the optional middle stop, which defaults to transparent at 50%. Use it for a visible band or a controlled transition between the endpoints.",
    samples: [
      <MaskSample key="linear-middle-visible" className="mask-linear-1-color:transparent mask-linear-5-color:black mask-linear-5-position:50% mask-linear-9-color:transparent" />,
      <MaskSample key="linear-middle-hidden" className="mask-linear-1-color:black mask-linear-5-color:transparent mask-linear-9-color:black" />,
    ],
  },
  {
    title: "Complete slot arguments · mask-linear:[…]",
    note: "The non-empty bracket form passes one complete argument list to linear-gradient(...), without the function name. It owns the whole linear slot, so choose it instead of mixing same-slot setup or indexed stop tokens.",
    samples: [<MaskSample key="linear-complete-args" className="mask-linear:[70deg,transparent_10%,black,transparent_80%]" />],
  },
  {
    title: "Color and position are separate",
    note: "A *-color token controls alpha visibility; a *-position token controls where that same stop lands. Variables, arbitrary colors, percentages, and lengths remain independently composable.",
    samples: [<MaskSample key="linear-var" className="mask-linear-1-color:$fade|black mask-linear-9-color:transparent" />, <MaskSample key="linear-arbitrary" className="mask-linear-1-color:[rgba(0,0,0,.85)] mask-linear-9-color:transparent mask-linear-9-position:70%" />],
  },
  {
    title: "Three typed slots · fixed-order intersection",
    note: "Linear, radial, and conic keep independent slots in a fixed order and intersect. Each setup token activates its own default 1 → 9 fade; radial and conic placement configure only their matching slot.",
    samples: [<MaskSample key="three-typed-slots" className="mask-linear-to:right mask-radial-shape:circle mask-radial-at:center mask-conic-from:45deg mask-conic-at:center" />],
  },
];

const radialGroups: readonly MaskExampleGroup[] = [
  {
    title: "Shape and size · mask-radial-shape",
    note: "mask-radial-shape:* owns the complete shape/size fragment and activates the slot with the default 1 → 9 fade. Keywords cover common geometry; brackets preserve multi-part CSS fragments.",
    samples: [<MaskSample key="radial-circle" className="mask-radial-shape:circle" />, <MaskSample key="radial-ellipse-size" className="mask-radial-shape:[ellipse_140px_60px]" />],
  },
  {
    title: "Endpoint fade · 1 → 9",
    note: "Stop 1 starts at the radial center; stop 9 reaches outward. The default geometry is ellipse farthest-corner at center, and stop fields activate the layer without requiring the bare token.",
    samples: [<MaskSample key="radial-endpoints" className="mask-radial-1-color:black mask-radial-9-color:transparent" />],
  },
  {
    title: "Center · mask-radial-at",
    note: "mask-radial-at:* moves only the center and does not activate the slot by itself. Pair it with mask-radial-shape:*, the bare activator, or an indexed stop field.",
    samples: [<MaskSample key="radial-top-left" className="mask-radial-shape:circle mask-radial-at:top-left" />, <MaskSample key="radial-bottom-right" className="mask-radial-shape:circle mask-radial-at:bottom-right" />],
  },
  {
    title: "Middle ring · 5",
    note: "Stop 5 is an optional ring, included as soon as its color or position is authored. It defaults to transparent at 50%; set both fields when the ring must be explicit.",
    samples: [
      <MaskSample key="radial-ring" className="mask-radial-1-color:transparent mask-radial-5-color:black mask-radial-5-position:45% mask-radial-9-color:transparent" />,
      <MaskSample key="radial-var" className="mask-radial-1-color:transparent mask-radial-5-color:$mid|black mask-radial-5-position:45% mask-radial-9-color:transparent" />,
    ],
  },
  {
    title: "Complete slot arguments · mask-radial:[…]",
    note: "The non-empty bracket form passes one complete argument list to radial-gradient(...), without the function name. Put shape, center, and stops inside it; do not mix it with structured tokens for the same radial slot.",
    samples: [<MaskSample key="radial-complete-args" className="mask-radial:[circle_at_35%_50%,black_0%,transparent_75%]" />],
  },
  {
    title: "Typed layer composition",
    note: "Radial and conic masks occupy separate fixed slots and intersect. Geometry stays local to its own slot, so moving the radial center does not move the conic pivot.",
    samples: [<MaskSample key="radial-conic-composition" className="mask-radial-shape:circle mask-radial-at:top-left mask-conic-from:45deg" />],
  },
];

const conicGroups: readonly MaskExampleGroup[] = [
  {
    title: "Start angle · mask-conic-from",
    note: "mask-conic-from:* rotates the conic start and activates the slot with the default 1 → 9 sweep. It accepts an angle; indexed *-angle fields still place individual color stops.",
    samples: [<MaskSample key="conic-from-angle" className="mask-conic-from:45deg" />, <MaskSample key="conic-from-arbitrary" className="mask-conic-from:[0.25turn]" />],
  },
  {
    title: "Endpoint sweep · 1 → 9",
    note: "Stop 1 begins the sweep and stop 9 ends it. The default start is 0deg and the default pivot is center; conic stop locations use the explicit angle field.",
    samples: [<MaskSample key="conic-endpoints" className="mask-conic-1-color:black mask-conic-1-angle:0deg mask-conic-9-color:transparent mask-conic-9-angle:360deg" />],
  },
  {
    title: "Pivot · mask-conic-at",
    note: "mask-conic-at:* moves the pivot; mask-conic-N-angle:* locates a color stop. Pivot placement configures the slot but does not activate it, so these samples pair it with mask-conic-from:*.",
    samples: [<MaskSample key="conic-top-left" className="mask-conic-from:45deg mask-conic-at:top-left" />, <MaskSample key="conic-bottom-right" className="mask-conic-from:45deg mask-conic-at:bottom-right" />],
  },
  {
    title: "Sweep angles · 5 / 9",
    note: "Angle fields accept percentages or CSS angle units. Stop 5 is optional and defaults to 50%; changing stop 9 shortens or extends the visible sweep without moving the pivot.",
    samples: [<MaskSample key="conic-var" className="mask-conic-1-color:transparent mask-conic-5-color:$sweep|black mask-conic-5-angle:60% mask-conic-9-color:transparent" />, <MaskSample key="conic-to" className="mask-conic-1-color:black mask-conic-9-color:transparent mask-conic-9-angle:75%" />],
  },
  {
    title: "Complete slot arguments · mask-conic:[…]",
    note: "The non-empty bracket form passes one complete argument list to conic-gradient(...), without the function name. Put the start angle, pivot, and stops inside it instead of mixing same-slot structured tokens.",
    samples: [<MaskSample key="conic-complete-args" className="mask-conic:[from_45deg_at_center,black_0deg,transparent_300deg]" />],
  },
  {
    title: "Typed layer composition",
    note: "Conic and linear masks keep independent setup and stop fields, then intersect in the fixed typed-layer stack. Conic angles never change the linear direction or fade locations.",
    samples: [<MaskSample key="conic-linear-composition" className="mask-conic-from:45deg mask-linear-to:right" />],
  },
];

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
    note: "x and y combine four physical-edge gradients inside the linear slot. Edge masks may intersect with radial or conic masks, but do not mix them with typed mask-linear because both own the linear slot.",
    samples: [<MaskSample key="edge-four-sides" className="mask-x-1-color:black mask-x-9-color:transparent mask-y-1-color:black mask-y-9-color:transparent" />],
  },
];

export function MaskLinearDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-linear"
      intro="A typed linear mask slot with explicit setup, indexed stops, and a complete-argument escape hatch. mask-linear-to:* sets a direction or angle; mask-linear:[…] owns the whole slot. Under the default alpha interpretation, opaque colors reveal pixels and transparent hides them."
      examplesNote="Choose structured setup plus indexed fields, or one complete bracket argument list. Structured linear masks use stops 1 first, 5 optional middle, and 9 last; setup and stop fields activate the slot."
      reference={<MaskGradientTokenReference property="mask-linear" supportedFormRows={linearSupportedRows} />}
      referenceNote="Grammar: mask-linear-to:<direction|angle>, mask-linear-{1|5|9}-{color|position}:*, or mask-linear:[<complete linear-gradient arguments>]. Plain mask-linear:<value> forms remain invalid."
    >
      <MaskCoreExamples groups={linearGroups} sourceHint={linearSourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskRadialDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-radial"
      intro="A typed radial mask slot with explicit shape/size setup, independent center placement, indexed stops, and a complete-argument escape hatch. The default geometry remains ellipse farthest-corner at center."
      examplesNote="mask-radial-shape:* activates the slot; mask-radial-at:* only configures its center. Structured masks use stop 1 at the center, optional ring 5, and outer stop 9. The bracket form owns all radial-gradient arguments."
      reference={<MaskGradientTokenReference property="mask-radial" supportedFormRows={radialSupportedRows} />}
      referenceNote="Grammar: mask-radial-shape:<shape-size fragment>, mask-radial-at:<position>, mask-radial-{1|5|9}-{color|position}:*, or mask-radial:[<complete radial-gradient arguments>]. Plain mask-radial:<value> remains invalid."
    >
      <MaskCoreExamples groups={radialGroups} sourceHint={radialSourceHint} />
    </DemoCanvasWithReference>
  );
}

export function MaskConicDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-conic"
      intro="A typed conic mask slot with an explicit start angle, independent pivot placement, indexed sweep stops, and a complete-argument escape hatch. mask-conic-from:* and mask-conic-N-angle:* are separate concepts."
      examplesNote="mask-conic-from:* activates and rotates the slot; mask-conic-at:* only configures its pivot. Stops 1, 5, and 9 control alpha colors and their positions around the sweep. The bracket form owns all conic-gradient arguments."
      reference={<MaskGradientTokenReference property="mask-conic" supportedFormRows={conicSupportedRows} />}
      referenceNote="Grammar: mask-conic-from:<angle>, mask-conic-at:<position>, mask-conic-{1|5|9}-{color|angle}:*, or mask-conic:[<complete conic-gradient arguments>]. Plain mask-conic:<value> remains invalid."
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
      examplesNote="Edge masks use two fixed stop slots: 1 is the first/from slot and 9 is the last/to slot. They default to 0% and 100%, but position fields can move either stop. Color controls alpha visibility by default; x and y expand to two gradients each."
      reference={<MaskEdgesTokenReference supportedFormRows={edgeSupportedRows} />}
      referenceNote="Grammar: mask-{t|r|b|l|x|y}-{1|9}-{color|position}:*. There is no bare mask-edges token and no optional middle stop."
    >
      <MaskCoreExamples groups={edgeGroups} sourceHint={edgeSourceHint} />
    </DemoCanvasWithReference>
  );
}
