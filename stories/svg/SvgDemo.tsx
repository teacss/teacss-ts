import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrame, demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection } from "../_shared/RuleTokenGallery";

type SvgDemoRow = RuleGuidanceRow & {
  sample: ReactNode;
};

const svgViewport: CSSProperties = { display: "block", width: 92, height: 92, overflow: "visible" };
const sampleSurface: CSSProperties = { ...demoFrame, width: 116, minHeight: 112, padding: 10, display: "grid", placeItems: "center" };
const openLine = "M16 46 L76 46";
const cornerPath = "M16 72 L46 16 L76 72";
const nestedPath = "M46 8 L82 78 L10 78 Z M46 34 L64 66 L28 66 Z";

function SvgFrame({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...sampleSurface, ...style }}>{children}</div>;
}

function SvgSamples({ rows }: { rows: readonly SvgDemoRow[] }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          {row.sample}
        </LabeledSample>
      ))}
    </div>
  );
}

function SvgGuidedDemo({ title, intro, label, note, rows }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly SvgDemoRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`svg-${title}`}>
        <SvgSamples rows={rows} />
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

function CircleSample({ className, color, stroke = "#312e81", strokeWidth = 0 }: { className: string; color?: string; stroke?: string; strokeWidth?: number }) {
  return (
    <SvgFrame style={color ? { color } : undefined}>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        <circle className={className} cx="46" cy="46" r="30" stroke={strokeWidth ? stroke : undefined} strokeWidth={strokeWidth || undefined} />
      </svg>
    </SvgFrame>
  );
}

function StrokeCircleSample({ className }: { className: string }) {
  return (
    <SvgFrame>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        <circle className={className} cx="46" cy="46" r="29" fill="transparent" />
      </svg>
    </SvgFrame>
  );
}

function LineSample({ className, markerId }: { className: string; markerId?: string }) {
  return (
    <SvgFrame>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        {markerId ? (
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill="#f59e0b" />
            </marker>
          </defs>
        ) : null}
        <path className={className} d={openLine} fill="transparent" markerEnd={markerId ? `url(#${markerId})` : undefined} />
      </svg>
    </SvgFrame>
  );
}

function CornerSample({ className }: { className: string }) {
  return (
    <SvgFrame>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        <path className={className} d={cornerPath} fill="transparent" />
      </svg>
    </SvgFrame>
  );
}

function NestedPathSample({ className, clip = false }: { className: string; clip?: boolean }) {
  if (clip) {
    const id = `svg-clip-${className.replace(/[^a-z0-9-]/gi, "-")}`;
    return (
      <SvgFrame>
        <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
          <defs>
            <clipPath id={id}>
              <path className={className} d={nestedPath} />
            </clipPath>
          </defs>
          <rect x="8" y="8" width="76" height="76" fill="#06b6d4" clipPath={`url(#${id})`} />
        </svg>
      </SvgFrame>
    );
  }

  return (
    <SvgFrame>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        <path className={className} d={nestedPath} />
      </svg>
    </SvgFrame>
  );
}

export function FillDemo() {
  const rows: SvgDemoRow[] = [
    {
      className: "fill-color:violet-500",
      css: "fill:var(--color-violet-500);",
      guidance: "Fills the inside of a closed shape with a palette color.",
      sample: <CircleSample className="fill-color:violet-500" />,
    },
    {
      className: "fill-color:transparent",
      css: "fill:transparent;",
      guidance: "Makes the inside transparent while the stroke or page behind it remains visible.",
      sample: <CircleSample className="fill-color:transparent" strokeWidth={5} />,
    },
    {
      className: "fill-color:current",
      css: "fill:currentColor;",
      guidance: "Uses currentColor so icons inherit the surrounding text color.",
      sample: <CircleSample className="fill-color:current" color="#0f766e" />,
    },
  ];
  return <SvgGuidedDemo title="fill-color" intro="Fill sets the paint used for the inside of an SVG shape." label="fill-color:" note="Use fill for closed shapes and icons. It does not affect the outline paint; that is stroke-color." rows={rows} />;
}

export function FillOpacityDemo() {
  const rows: SvgDemoRow[] = [
    { className: "fill-opacity:25", css: "fill-opacity:25%;", guidance: "Keeps only a faint fill so the backdrop or grid remains visible.", sample: <CircleSample className="fill-color:blue-500 fill-opacity:25" /> },
    { className: "fill-opacity:50", css: "fill-opacity:50%;", guidance: "A balanced translucent fill for overlays or selected regions.", sample: <CircleSample className="fill-color:blue-500 fill-opacity:50" /> },
    { className: "fill-opacity:100", css: "fill-opacity:100%;", guidance: "A fully opaque fill; the shape reads as solid.", sample: <CircleSample className="fill-color:blue-500 fill-opacity:100" /> },
  ];
  return <SvgGuidedDemo title="fill-opacity" intro="Fill opacity changes only the fill paint, not the stroke." label="fill-opacity:" note="Use fill-opacity when the shape interior should fade while its outline stays crisp." rows={rows} />;
}

export function StrokeDemo() {
  const rows: SvgDemoRow[] = [
    {
      className: "stroke-color:pink-500",
      css: "stroke:var(--color-pink-500);",
      guidance: "Sets the outline paint independently from the fill.",
      sample: <StrokeCircleSample className="stroke-color:pink-500 stroke-width:5 fill-color:transparent" />,
    },
    {
      className: "stroke-color:current",
      css: "stroke:currentColor;",
      guidance: "Uses currentColor so inline SVG outlines follow text color.",
      sample: (
        <SvgFrame style={{ color: "#be123c" }}>
          <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
            <circle className="stroke-color:current stroke-width:5 fill-color:transparent" cx="46" cy="46" r="29" />
          </svg>
        </SvgFrame>
      ),
    },
  ];
  return <SvgGuidedDemo title="stroke-color" intro="Stroke sets the outline paint for SVG paths and shapes." label="stroke-color:" note="Use stroke-color for outline paint. Pair it with stroke-width so the line is visible." rows={rows} />;
}

export function StrokeOpacityDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-opacity:25", css: "stroke-opacity:25%;", guidance: "A faint outline that reads as secondary or disabled.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:8 stroke-opacity:25 fill-color:transparent" /> },
    { className: "stroke-opacity:75", css: "stroke-opacity:75%;", guidance: "A mostly visible outline that still lets the backdrop soften it.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:8 stroke-opacity:75 fill-color:transparent" /> },
    { className: "stroke-opacity:100", css: "stroke-opacity:100%;", guidance: "A fully opaque stroke for crisp icons and chart lines.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:8 stroke-opacity:100 fill-color:transparent" /> },
  ];
  return <SvgGuidedDemo title="stroke-opacity" intro="Stroke opacity changes only the outline paint." label="stroke-opacity:" note="Use stroke-opacity when the line should fade but the fill should keep its own opacity." rows={rows} />;
}

export function StrokeDasharrayDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-dasharray:2", css: "stroke-dasharray:2;", guidance: "A tight dash/gap pattern that still reads nearly continuous.", sample: <LineSample className="stroke-color:slate-800 stroke-width:6 stroke-linecap:round stroke-dasharray:2" /> },
    { className: "stroke-dasharray:6", css: "stroke-dasharray:6;", guidance: "A larger repeating dash/gap pattern for routes, guides, or temporary outlines.", sample: <LineSample className="stroke-color:slate-800 stroke-width:6 stroke-linecap:round stroke-dasharray:6" /> },
    { className: "stroke-dasharray:[6_4]", css: "stroke-dasharray:6 4;", guidance: "Use an arbitrary list when the dash and gap need different lengths.", sample: <LineSample className="stroke-color:slate-800 stroke-width:6 stroke-linecap:round stroke-dasharray:[6_4]" /> },
  ];
  return <SvgGuidedDemo title="stroke-dasharray" intro="Stroke dasharray turns a continuous SVG stroke into repeating dashes." label="stroke-dasharray:" note="The value is a dash/gap pattern. A single number repeats for both dash and gap; bracket values can spell out a custom list." rows={rows} />;
}

export function StrokeDashoffsetDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-dashoffset:2", css: "stroke-dashoffset:2px;", guidance: "Shifts the dash pattern slightly forward along the path.", sample: <LineSample className="stroke-color:pink-500 stroke-width:6 stroke-linecap:round stroke-dasharray:6 stroke-dashoffset:2" /> },
    { className: "stroke-dashoffset:6", css: "stroke-dashoffset:6px;", guidance: "Moves the dash phase farther, useful for loading or progress animations.", sample: <LineSample className="stroke-color:pink-500 stroke-width:6 stroke-linecap:round stroke-dasharray:6 stroke-dashoffset:6" /> },
  ];
  return <SvgGuidedDemo title="stroke-dashoffset" intro="Stroke dashoffset shifts where a dash pattern begins." label="stroke-dashoffset:" note="Use this with stroke-dasharray. Animating the offset creates marching ants or progress effects." rows={rows} />;
}

export function StrokeLinecapDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-linecap:butt", css: "stroke-linecap:butt;", guidance: "Cuts open stroke endpoints exactly at the path end.", sample: <LineSample className="stroke-color:violet-500 stroke-width:14 stroke-linecap:butt" /> },
    { className: "stroke-linecap:round", css: "stroke-linecap:round;", guidance: "Rounds open stroke endpoints for friendlier icon strokes.", sample: <LineSample className="stroke-color:violet-500 stroke-width:14 stroke-linecap:round" /> },
    { className: "stroke-linecap:square", css: "stroke-linecap:square;", guidance: "Extends endpoints by half the stroke width with a square cap.", sample: <LineSample className="stroke-color:violet-500 stroke-width:14 stroke-linecap:square" /> },
  ];
  return <SvgGuidedDemo title="stroke-linecap" intro="Stroke linecap shapes the ends of open SVG paths." label="stroke-linecap:" note="The value only matters on open stroke endpoints; closed shapes have no loose end to cap." rows={rows} />;
}

export function StrokeLinejoinDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-linejoin:miter", css: "stroke-linejoin:miter;", guidance: "Keeps a sharp corner shape until the miter limit cuts it off.", sample: <CornerSample className="stroke-color:cyan-700 stroke-width:12 stroke-linejoin:miter" /> },
    { className: "stroke-linejoin:round", css: "stroke-linejoin:round;", guidance: "Rounds the corner shape for smooth icon outlines.", sample: <CornerSample className="stroke-color:cyan-700 stroke-width:12 stroke-linejoin:round" /> },
    { className: "stroke-linejoin:bevel", css: "stroke-linejoin:bevel;", guidance: "Flattens the corner with a straight bevel.", sample: <CornerSample className="stroke-color:cyan-700 stroke-width:12 stroke-linejoin:bevel" /> },
    { className: "stroke-linejoin:arcs", css: "stroke-linejoin:arcs;", guidance: "Uses curved arcs where supported, matching the segments' outer edges.", sample: <CornerSample className="stroke-color:cyan-700 stroke-width:12 stroke-linejoin:arcs" /> },
    { className: "stroke-linejoin:miter-clip", css: "stroke-linejoin:miter-clip;", guidance: "Keeps a miter-like corner but clips overly long spikes.", sample: <CornerSample className="stroke-color:cyan-700 stroke-width:12 stroke-linejoin:miter-clip" /> },
  ];
  return <SvgGuidedDemo title="stroke-linejoin" intro="Stroke linejoin shapes the corner where stroked SVG segments meet." label="stroke-linejoin:" note="Use this when icon corners need to feel sharp, rounded, or deliberately clipped." rows={rows} />;
}

export function StrokeMiterlimitDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-miterlimit:1", css: "stroke-miterlimit:1;", guidance: "Clips the miter spike quickly, so acute joins become blunt.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:1" /> },
    { className: "stroke-miterlimit:4", css: "stroke-miterlimit:4;", guidance: "The browser default for many SVG strokes; moderate spikes remain.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:4" /> },
    { className: "stroke-miterlimit:10", css: "stroke-miterlimit:10;", guidance: "Allows a longer miter spike before clipping.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:10" /> },
  ];
  return <SvgGuidedDemo title="stroke-miterlimit" intro="Stroke miterlimit caps how far a sharp miter join can extend." label="stroke-miterlimit:" note="It only affects miter joins. Lower values prevent long spikes on acute angles." rows={rows} />;
}

export function FillRuleDemo() {
  const rows: SvgDemoRow[] = [
    { className: "fill-rule:nonzero", css: "fill-rule:nonzero;", guidance: "Uses winding direction to decide inside vs outside; same-direction nested paths stay filled.", sample: <NestedPathSample className="fill-color:pink-500 fill-rule:nonzero" /> },
    { className: "fill-rule:evenodd", css: "fill-rule:evenodd;", guidance: "Alternates fill on each crossing, so nested paths naturally create holes.", sample: <NestedPathSample className="fill-color:pink-500 fill-rule:evenodd" /> },
  ];
  return <SvgGuidedDemo title="fill-rule" intro="Fill rule decides which parts of an overlapping SVG path count as inside the fill." label="fill-rule:" note="Use nonzero when winding direction is intentional; use evenodd when nested shapes should carve holes." rows={rows} />;
}

export function StrokeWidthDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-width:1", css: "stroke-width:1;", guidance: "A hairline SVG stroke for fine icon details.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:1 fill-color:transparent" /> },
    { className: "stroke-width:4", css: "stroke-width:4;", guidance: "A readable default outline for small icons and charts.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:4 fill-color:transparent" /> },
    { className: "stroke-width:9", css: "stroke-width:9;", guidance: "A heavy stroke for bold symbols or visible chart traces.", sample: <StrokeCircleSample className="stroke-color:violet-500 stroke-width:9 fill-color:transparent" /> },
  ];
  return <SvgGuidedDemo title="stroke-width" intro="Stroke width sets the thickness of SVG outlines." label="stroke-width:" note="SVG stroke-width is unitless by default; the number is interpreted in the SVG coordinate system." rows={rows} />;
}

export function ClipRuleDemo() {
  const rows: SvgDemoRow[] = [
    { className: "clip-rule:nonzero", css: "clip-rule:nonzero;", guidance: "Uses winding direction to decide which clipped regions are kept.", sample: <NestedPathSample className="clip-rule:nonzero" clip /> },
    { className: "clip-rule:evenodd", css: "clip-rule:evenodd;", guidance: "Alternates kept and removed regions, so nested paths carve holes in the clip.", sample: <NestedPathSample className="clip-rule:evenodd" clip /> },
  ];
  return <SvgGuidedDemo title="clip-rule" intro="Clip rule uses the same inside/outside algorithms as fill-rule, but for clip paths." label="clip-rule:" note="Use it when an SVG clip path contains nested or self-overlapping shapes." rows={rows} />;
}

export function PaintOrderDemo() {
  const rows: SvgDemoRow[] = [
    { className: "paint-order:normal", css: "paint-order:normal;", guidance: "The normal SVG order paints fill, stroke, markers.", sample: <StrokeCircleSample className="fill-color:violet-500 stroke-color:white stroke-width:8 paint-order:normal" /> },
    { className: "paint-order:fill", css: "paint-order:fill;", guidance: "Paints fill first, then the remaining phases follow their normal relative order.", sample: <StrokeCircleSample className="fill-color:violet-500 stroke-color:white stroke-width:8 paint-order:fill" /> },
    { className: "paint-order:stroke", css: "paint-order:stroke;", guidance: "Paints stroke first so the fill can sit on top of the inner edge.", sample: <StrokeCircleSample className="fill-color:violet-500 stroke-color:white stroke-width:8 paint-order:stroke" /> },
    { className: "paint-order:markers", css: "paint-order:markers;", guidance: "Paints markers before the other phases, useful for arrowheads and path endpoints.", sample: <LineSample className="stroke-color:violet-500 stroke-width:8 stroke-linecap:round paint-order:markers" markerId="paint-order-markers" /> },
    { className: "paint-order:[stroke_fill]", css: "paint-order:stroke fill;", guidance: "An explicit bracketed combination: stroke first, then fill.", sample: <StrokeCircleSample className="fill-color:violet-500 stroke-color:white stroke-width:8 paint-order:[stroke_fill]" /> },
  ];
  return <SvgGuidedDemo title="paint-order" intro="Paint order controls the sequence of SVG fill, stroke, and markers." label="paint-order:" note="Use paint-order when a thick stroke hides too much fill or when markers need a different stacking order." rows={rows} />;
}
