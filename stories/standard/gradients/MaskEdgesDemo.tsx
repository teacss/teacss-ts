import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { type CoreExampleGroup, CoreExampleGroups } from "@teacss/storybooks/standard/StandardStorySections";
import type { CSSProperties, ReactNode } from "react";
import { MaskEdgesTokenReference } from "./maskEdgesGuidance";

const previewStage: CSSProperties = {
  width: 280,
  height: 112,
  overflow: "hidden",
  outline: "1px solid color-mix(in oklab, currentColor 16%, transparent)",
  backgroundColor: "var(--color-neutral-150)",
  backgroundImage: "linear-gradient(45deg,var(--color-neutral-500) 25%,transparent 25%),linear-gradient(-45deg,var(--color-neutral-500) 25%,transparent 25%),linear-gradient(45deg,transparent 75%,var(--color-neutral-500) 75%),linear-gradient(-45deg,transparent 75%,var(--color-neutral-500) 75%)",
  backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
  backgroundSize: "16px 16px",
};
const previewSurface: CSSProperties = {
  position: "relative",
  display: "grid",
  placeItems: "center",
  width: "100%",
  height: "100%",
  color: "var(--color-primary-100)",
  backgroundImage:
    "linear-gradient(90deg,transparent 49.5%,color-mix(in oklab,var(--color-primary-100) 16%,transparent) 50%,transparent 50.5%),linear-gradient(0deg,transparent 49.5%,color-mix(in oklab,var(--color-primary-100) 16%,transparent) 50%,transparent 50.5%),linear-gradient(135deg,var(--color-primary-900),var(--color-neutral-900))",
};
const previewCenter: CSSProperties = { padding: "5px 9px", border: "1px solid color-mix(in oklab,var(--color-primary-100) 50%,transparent)", borderRadius: 999, background: "var(--color-primary-900)", fontSize: 10, fontWeight: 700, letterSpacing: ".12em" };
const edgeMarkerBase: CSSProperties = { position: "absolute", fontSize: 9, fontWeight: 700, letterSpacing: ".12em", opacity: 0.88 };
const edgeSourceHint =
  "mask-t-1-color:black mask-t-9-color:transparent mask-r-1-color:black mask-r-9-color:transparent mask-b-1-color:black mask-b-1-position:20% mask-b-9-color:transparent mask-b-9-position:80% mask-l-1-color:black mask-l-1-position:4 mask-l-9-color:transparent mask-l-9-position:80% mask-x-1-color:black mask-x-1-position:20% mask-x-9-color:transparent mask-x-9-position:80% mask-y-1-color:black mask-y-1-position:15% mask-y-9-color:transparent mask-y-9-position:85%";

type MaskSampleProps = {
  className: string;
  label: string;
  style?: CSSProperties;
};

type MaskExampleGroup = CoreExampleGroup<ReactNode>;

function maskReferenceRow(className: string, css: string, guidance: ReactNode) {
  const colonIndex = className.indexOf(":");
  return { className, css, guidance, value: colonIndex === -1 ? className : className.slice(colonIndex + 1) };
}

function MaskCoreExamples({ groups, sourceHint }: { groups: readonly MaskExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-mask-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-mask-example-row" sourceHint={sourceHint} />;
}

function MaskSample({ className, label, style }: MaskSampleProps) {
  return (
    <LabeledSample label={label}>
      <div style={previewStage}>
        <div className={className} data-mask-preview="surface" style={{ ...previewSurface, ...style }}>
          <span style={{ ...edgeMarkerBase, top: 7, left: "50%", transform: "translateX(-50%)" }}>TOP</span>
          <span style={{ ...edgeMarkerBase, right: 7, top: "50%", transform: "translateY(-50%)" }}>RIGHT</span>
          <span style={{ ...edgeMarkerBase, bottom: 7, left: "50%", transform: "translateX(-50%)" }}>BOTTOM</span>
          <span style={{ ...edgeMarkerBase, left: 7, top: "50%", transform: "translateY(-50%)" }}>LEFT</span>
          <span style={previewCenter}>VISIBLE SURFACE</span>
        </div>
      </div>
    </LabeledSample>
  );
}

const edgeSupportedRows = [
  maskReferenceRow(
    "mask-b-1-position:20%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-1-position:20%;",
    "Starts the bottom-edge fade at 20%.",
  ),
  maskReferenceRow(
    "mask-b-9-position:80%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-9-position:80%;",
    "Finishes the bottom-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-l-1-position:4",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));--T-mask-l-1-position:calc(var(--spacing) * 4);",
    "Uses the spacing scale for the left-edge fade start.",
  ),
  maskReferenceRow(
    "mask-l-9-position:80%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));--T-mask-l-9-position:80%;",
    "Finishes the left-edge fade at 80%.",
  ),
  maskReferenceRow(
    "mask-x-1-position:20%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));--T-mask-l-1-position:20%;--T-mask-r:linear-gradient(to right, var(--T-mask-r-1-color) var(--T-mask-r-1-position), var(--T-mask-r-9-color) var(--T-mask-r-9-position));--T-mask-r-1-position:20%;",
    "Starts both horizontal edge fades at 20%.",
  ),
  maskReferenceRow(
    "mask-x-9-position:80%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-l:linear-gradient(to left, var(--T-mask-l-1-color) var(--T-mask-l-1-position), var(--T-mask-l-9-color) var(--T-mask-l-9-position));--T-mask-l-9-position:80%;--T-mask-r:linear-gradient(to right, var(--T-mask-r-1-color) var(--T-mask-r-1-position), var(--T-mask-r-9-color) var(--T-mask-r-9-position));--T-mask-r-9-position:80%;",
    "Finishes both horizontal edge fades at 80%.",
  ),
  maskReferenceRow(
    "mask-y-1-position:15%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-1-position:15%;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-1-position:15%;",
    "Starts both vertical edge fades at 15%.",
  ),
  maskReferenceRow(
    "mask-y-9-position:85%",
    "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));--T-mask-t-9-position:85%;--T-mask-b:linear-gradient(to bottom, var(--T-mask-b-1-color) var(--T-mask-b-1-position), var(--T-mask-b-9-color) var(--T-mask-b-9-position));--T-mask-b-9-position:85%;",
    "Finishes both vertical edge fades at 85%.",
  ),
] as const;

const edgeGroups: readonly MaskExampleGroup[] = [
  {
    title: "Read the effect · unmasked vs one edge",
    note: "The checkerboard sits behind the element and appears only where the mask makes it transparent. Compare the unmasked surface with each physical edge: t hides top, r hides right, b hides bottom, and l hides left.",
    samples: [
      <MaskSample key="edge-none" className="" label="Unmasked reference" />,
      <MaskSample key="edge-bottom" className="mask-b-1-color:black mask-b-1-position:55% mask-b-9-color:transparent mask-b-9-position:100%" label="Bottom edge fades · mask-b" />,
      <MaskSample key="edge-top" className="mask-t-1-color:black mask-t-1-position:55% mask-t-9-color:transparent mask-t-9-position:100%" label="Top edge fades · mask-t" />,
      <MaskSample key="edge-right" className="mask-r-1-color:black mask-r-1-position:55% mask-r-9-color:transparent mask-r-9-position:100%" label="Right edge fades · mask-r" />,
      <MaskSample key="edge-left" className="mask-l-1-color:black mask-l-1-position:55% mask-l-9-color:transparent mask-l-9-position:100%" label="Left edge fades · mask-l" />,
    ],
  },
  {
    title: "Mirror one field · x / y",
    note: "x mirrors the same stop field to left and right; y mirrors it to top and bottom. Use them when opposite edges need an identical fade without repeating two physical-edge tokens.",
    samples: [
      <MaskSample key="edge-x" className="mask-x-1-color:black mask-x-1-position:65% mask-x-9-color:transparent mask-x-9-position:100%" label="Left + right fade together · mask-x" />,
      <MaskSample key="edge-y" className="mask-y-1-color:black mask-y-1-position:65% mask-y-9-color:transparent mask-y-9-position:100%" label="Top + bottom fade together · mask-y" />,
    ],
  },
  {
    title: "Move the fade band · 1 / 9",
    note: "Stop 1 is the first/from endpoint and stop 9 is the last/to endpoint. Their position fields control where fading starts and finishes; the named edge remains the transparent side with the default black → transparent colors.",
    samples: [
      <MaskSample key="edge-bottom-full-range" className="mask-b-1-color:black mask-b-9-color:transparent" label="Full-box fade · 0% → 100%" />,
      <MaskSample key="edge-bottom-short-range" className="mask-b-1-color:black mask-b-1-position:55% mask-b-9-color:transparent mask-b-9-position:85%" label="Edge-only fade · 55% → 85%" />,
      <MaskSample key="edge-left-spacing" className="mask-l-1-color:black mask-l-1-position:4 mask-l-9-color:transparent mask-l-9-position:80%" label="Spacing start · 4 → 80%" />,
    ],
  },
  {
    title: "Intersect all four edges · x + y",
    note: "x and y combine four physical-edge gradients in fixed left → right → bottom → top order and intersect them.",
    samples: [<MaskSample key="edge-four-sides" className="mask-x-1-color:black mask-x-1-position:65% mask-x-9-color:transparent mask-x-9-position:100% mask-y-1-color:black mask-y-1-position:65% mask-y-9-color:transparent mask-y-9-position:100%" label="Four-edge vignette · mask-x + mask-y" />],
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
