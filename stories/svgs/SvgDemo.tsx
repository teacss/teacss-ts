import type { CSSProperties, ReactNode } from "react";
import { type CssWideKeyword, cssWideKeywordGuidance } from "../_shared/cssWideKeywords";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrame, demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import type { GeneratedVocabTable } from "../_shared/generatedGuidance";
import { type RuleGuidanceRow, RuleGuidanceSection } from "../_shared/RuleTokenGallery";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

type SvgDemoRow = RuleGuidanceRow & {
  sample: ReactNode;
};

const svgTable = tables.svgs as GeneratedVocabTable;
const svgViewport: CSSProperties = { display: "block", width: 92, height: 92, overflow: "visible" };
const sampleSurface: CSSProperties = { ...demoFrame, width: 116, minHeight: 112, padding: 10, display: "grid", placeItems: "center" };
const openLine = "M16 46 L76 46";
const cornerPath = "M16 72 L46 16 L76 72";
const nestedPath = "M46 8 L82 78 L10 78 Z M46 34 L64 66 L28 66 Z";
const fillOpacityClasses = [
  "fill-opacity:0",
  "fill-opacity:5",
  "fill-opacity:10",
  "fill-opacity:20",
  "fill-opacity:25",
  "fill-opacity:30",
  "fill-opacity:40",
  "fill-opacity:50",
  "fill-opacity:60",
  "fill-opacity:70",
  "fill-opacity:75",
  "fill-opacity:80",
  "fill-opacity:90",
  "fill-opacity:95",
  "fill-opacity:100",
] as const;
const strokeOpacityClasses = [
  "stroke-opacity:0",
  "stroke-opacity:5",
  "stroke-opacity:10",
  "stroke-opacity:20",
  "stroke-opacity:25",
  "stroke-opacity:30",
  "stroke-opacity:40",
  "stroke-opacity:50",
  "stroke-opacity:60",
  "stroke-opacity:70",
  "stroke-opacity:75",
  "stroke-opacity:80",
  "stroke-opacity:90",
  "stroke-opacity:95",
  "stroke-opacity:100",
] as const;
const strokeWidthClasses = ["stroke-width:1", "stroke-width:2", "stroke-width:3", "stroke-width:4", "stroke-width:5", "stroke-width:6", "stroke-width:7", "stroke-width:8", "stroke-width:9"] as const;
const strokeDasharrayClasses = ["stroke-dasharray:1", "stroke-dasharray:2", "stroke-dasharray:3", "stroke-dasharray:4", "stroke-dasharray:5", "stroke-dasharray:6", "stroke-dasharray:7", "stroke-dasharray:8", "stroke-dasharray:9"] as const;
const strokeDashoffsetClasses = ["stroke-dashoffset:1", "stroke-dashoffset:2", "stroke-dashoffset:3", "stroke-dashoffset:4", "stroke-dashoffset:5", "stroke-dashoffset:6", "stroke-dashoffset:7", "stroke-dashoffset:8", "stroke-dashoffset:9"] as const;
const strokeLinecapWideClasses = ["stroke-linecap:inherit", "stroke-linecap:initial", "stroke-linecap:revert", "stroke-linecap:revert-layer", "stroke-linecap:unset"] as const;
const strokeLinejoinWideClasses = ["stroke-linejoin:inherit", "stroke-linejoin:initial", "stroke-linejoin:revert", "stroke-linejoin:revert-layer", "stroke-linejoin:unset"] as const;
const tokenValue = (className: string) => className.slice(className.indexOf(":") + 1);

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

function SvgGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly SvgDemoRow[]; children?: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`svg-${title}`}>
        {children}
        <SvgSamples rows={rows} />
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

function SvgColorGuidedDemo({ title, intro, label, note, property, target, rows }: { title: string; intro: ReactNode; label: string; note: ReactNode; property: "fill-color" | "stroke-color"; target: "fill" | "stroke"; rows: readonly SvgDemoRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <GeneratedRuleGuidanceSection table={svgTable} property={property} label={label} note={note} guidance={(value) => svgColorGuidance(target, value)} anchorPrefix={`svg-${property}`}>
        <SvgSamples rows={rows} />
      </GeneratedRuleGuidanceSection>
    </DemoCanvas>
  );
}

function svgWideRows(classNames: readonly string[], property: string, sample: (className: string) => ReactNode): SvgDemoRow[] {
  return classNames.map((className) => {
    const value = tokenValue(className) as CssWideKeyword;
    return {
      className,
      guidance: cssWideKeywordGuidance(property, value),
      css: `${property}:${value};`,
      sample: sample(className),
    };
  });
}

function svgColorGuidance(target: "fill" | "stroke", value: string) {
  const paint = target === "fill" ? "inside paint" : "outline paint";
  if (value === "transparent") return `Makes the ${paint} transparent while the shape or page behind it remains visible.`;
  if (value === "current") return `Uses currentColor so the SVG ${target} follows the surrounding text color.`;
  if (value === "black" || value === "white") return `Uses the literal ${value} color for the SVG ${target}.`;
  return `Uses the ${value} palette color for the SVG ${target}.`;
}

function opacityGuidance(target: "fill" | "stroke", value: string) {
  if (value === "0") return `Makes the ${target} fully transparent.`;
  if (value === "100") return `Makes the ${target} fully opaque.`;
  return `Sets the ${target} opacity to ${value}%.`;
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

function MarkerDefs() {
  return (
    <defs>
      <marker id="arrow-start" viewBox="0 0 10 10" markerWidth="8" markerHeight="8" refX="1" refY="5" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill="#0f766e" />
      </marker>
      <marker id="marker-dot" viewBox="0 0 10 10" markerWidth="7" markerHeight="7" refX="5" refY="5">
        <circle cx="5" cy="5" r="4" fill="#db2777" />
      </marker>
      <marker id="arrow-end" viewBox="0 0 10 10" markerWidth="8" markerHeight="8" refX="9" refY="5" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" fill="#0f766e" />
      </marker>
    </defs>
  );
}

function MarkerPathSample({ className }: { className: string }) {
  return (
    <SvgFrame>
      <svg style={svgViewport} viewBox="0 0 92 92" aria-hidden="true">
        <MarkerDefs />
        <path className={`fill-color:transparent stroke-color:slate-800 stroke-width:5 stroke-linejoin:round ${className}`} d="M12 72 L32 24 L54 58 L78 18" />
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

const fillRuleWideRows: SvgDemoRow[] = [
  { className: "fill-rule:inherit", css: "fill-rule:inherit;", guidance: cssWideKeywordGuidance("fill-rule", "inherit"), sample: <NestedPathSample className="fill-color:pink-500 fill-rule:inherit" /> },
  { className: "fill-rule:initial", css: "fill-rule:initial;", guidance: cssWideKeywordGuidance("fill-rule", "initial"), sample: <NestedPathSample className="fill-color:pink-500 fill-rule:initial" /> },
  { className: "fill-rule:revert", css: "fill-rule:revert;", guidance: cssWideKeywordGuidance("fill-rule", "revert"), sample: <NestedPathSample className="fill-color:pink-500 fill-rule:revert" /> },
  { className: "fill-rule:revert-layer", css: "fill-rule:revert-layer;", guidance: cssWideKeywordGuidance("fill-rule", "revert-layer"), sample: <NestedPathSample className="fill-color:pink-500 fill-rule:revert-layer" /> },
  { className: "fill-rule:unset", css: "fill-rule:unset;", guidance: cssWideKeywordGuidance("fill-rule", "unset"), sample: <NestedPathSample className="fill-color:pink-500 fill-rule:unset" /> },
];

const clipRuleWideRows: SvgDemoRow[] = [
  { className: "clip-rule:inherit", css: "clip-rule:inherit;", guidance: cssWideKeywordGuidance("clip-rule", "inherit"), sample: <NestedPathSample className="clip-rule:inherit" clip /> },
  { className: "clip-rule:initial", css: "clip-rule:initial;", guidance: cssWideKeywordGuidance("clip-rule", "initial"), sample: <NestedPathSample className="clip-rule:initial" clip /> },
  { className: "clip-rule:revert", css: "clip-rule:revert;", guidance: cssWideKeywordGuidance("clip-rule", "revert"), sample: <NestedPathSample className="clip-rule:revert" clip /> },
  { className: "clip-rule:revert-layer", css: "clip-rule:revert-layer;", guidance: cssWideKeywordGuidance("clip-rule", "revert-layer"), sample: <NestedPathSample className="clip-rule:revert-layer" clip /> },
  { className: "clip-rule:unset", css: "clip-rule:unset;", guidance: cssWideKeywordGuidance("clip-rule", "unset"), sample: <NestedPathSample className="clip-rule:unset" clip /> },
];

const paintOrderWideRows: SvgDemoRow[] = [
  { className: "paint-order:inherit", css: "paint-order:inherit;", guidance: cssWideKeywordGuidance("paint-order", "inherit"), sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:inherit" /> },
  { className: "paint-order:initial", css: "paint-order:initial;", guidance: cssWideKeywordGuidance("paint-order", "initial"), sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:initial" /> },
  { className: "paint-order:revert", css: "paint-order:revert;", guidance: cssWideKeywordGuidance("paint-order", "revert"), sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:revert" /> },
  { className: "paint-order:revert-layer", css: "paint-order:revert-layer;", guidance: cssWideKeywordGuidance("paint-order", "revert-layer"), sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:revert-layer" /> },
  { className: "paint-order:unset", css: "paint-order:unset;", guidance: cssWideKeywordGuidance("paint-order", "unset"), sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:unset" /> },
];

const markerStartRows: SvgDemoRow[] = [
  { className: "svg-marker-start:none", css: "marker-start:none;", guidance: "Draws no marker at the path's first vertex.", sample: <MarkerPathSample className="svg-marker-start:none svg-marker-mid:url(#marker-dot) svg-marker-end:url(#arrow-end)" /> },
  { className: "svg-marker-start:url(#arrow-start)", css: "marker-start:url(#arrow-start);", guidance: "References an SVG marker for the first vertex of the path.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:url(#marker-dot) svg-marker-end:url(#arrow-end)" /> },
  { className: "svg-marker-start:[url(#arrow-start)]", css: "marker-start:url(#arrow-start);", guidance: "Uses bracket syntax for an explicit marker reference value.", sample: <MarkerPathSample className="svg-marker-start:[url(#arrow-start)] svg-marker-mid:url(#marker-dot) svg-marker-end:url(#arrow-end)" /> },
];

const markerMidRows: SvgDemoRow[] = [
  { className: "svg-marker-mid:none", css: "marker-mid:none;", guidance: "Draws no markers on the path's middle vertices.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:none svg-marker-end:url(#arrow-end)" /> },
  { className: "svg-marker-mid:url(#marker-dot)", css: "marker-mid:url(#marker-dot);", guidance: "References an SVG marker for every middle vertex.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:url(#marker-dot) svg-marker-end:url(#arrow-end)" /> },
  { className: "svg-marker-mid:[url(#marker-dot)]", css: "marker-mid:url(#marker-dot);", guidance: "Uses bracket syntax for an explicit middle-vertex marker reference.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:[url(#marker-dot)] svg-marker-end:url(#arrow-end)" /> },
];

const markerEndRows: SvgDemoRow[] = [
  { className: "svg-marker-end:none", css: "marker-end:none;", guidance: "Draws no marker at the path's final vertex.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:url(#marker-dot) svg-marker-end:none" /> },
  { className: "svg-marker-end:url(#arrow-end)", css: "marker-end:url(#arrow-end);", guidance: "References an SVG marker for the final vertex of the path.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:url(#marker-dot) svg-marker-end:url(#arrow-end)" /> },
  { className: "svg-marker-end:[url(#arrow-end)]", css: "marker-end:url(#arrow-end);", guidance: "Uses bracket syntax for an explicit final-vertex marker reference.", sample: <MarkerPathSample className="svg-marker-start:url(#arrow-start) svg-marker-mid:url(#marker-dot) svg-marker-end:[url(#arrow-end)]" /> },
];

function markerGuidance(property: string, value: string) {
  if (value === "none") return `Draws no SVG marker for ${property}.`;
  if (value.startsWith("$")) return `Reads the ${property} marker reference from a CSS variable.`;
  if (value.startsWith("[") || value.startsWith("url(")) return `References a marker element with ${value}; the referenced marker is drawn on the matching path vertex.`;
  return cssWideKeywordGuidance(property, value as CssWideKeyword);
}

function MarkerDemo({ property, intro, rows }: { property: "marker-start" | "marker-mid" | "marker-end"; intro: ReactNode; rows: readonly SvgDemoRow[] }) {
  return (
    <DemoCanvas title={property} intro={intro}>
      <GeneratedRuleGuidanceSection
        table={svgTable}
        property={property}
        label={`${property}:`}
        note="SVG markers are reusable arrowheads or symbols defined in a <marker> element, then attached to vertices with a url(#id) reference."
        guidance={(value) => markerGuidance(property, value)}
        anchorPrefix={`svg-${property}`}
      >
        <SvgSamples rows={rows} />
      </GeneratedRuleGuidanceSection>
    </DemoCanvas>
  );
}

export function FillDemo() {
  const rows: SvgDemoRow[] = [
    {
      className: "fill-color:teal-500",
      css: "fill:var(--color-teal-500);",
      guidance: "Fills the inside of a closed shape with a palette color.",
      sample: <CircleSample className="fill-color:teal-500" />,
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
  return <SvgColorGuidedDemo title="fill-color" intro="Fill sets the paint used for the inside of an SVG shape." label="fill-color:" note="Use fill for closed shapes and icons. It does not affect the outline paint; that is stroke-color." property="fill-color" target="fill" rows={rows} />;
}

export function FillOpacityDemo() {
  const rows: SvgDemoRow[] = fillOpacityClasses.map((className) => {
    const value = tokenValue(className);
    return {
      className,
      css: `fill-opacity:${value}%;`,
      guidance: opacityGuidance("fill", value),
      sample: <CircleSample className={`fill-color:blue-500 ${className}`} />,
    };
  });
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
  return <SvgColorGuidedDemo title="stroke-color" intro="Stroke sets the outline paint for SVG paths and shapes." label="stroke-color:" note="Use stroke-color for outline paint. Pair it with stroke-width so the line is visible." property="stroke-color" target="stroke" rows={rows} />;
}

export function StrokeOpacityDemo() {
  const rows: SvgDemoRow[] = strokeOpacityClasses.map((className) => {
    const value = tokenValue(className);
    return {
      className,
      css: `stroke-opacity:${value}%;`,
      guidance: opacityGuidance("stroke", value),
      sample: <StrokeCircleSample className={`stroke-color:teal-500 stroke-width:8 ${className} fill-color:transparent`} />,
    };
  });
  return <SvgGuidedDemo title="stroke-opacity" intro="Stroke opacity changes only the outline paint." label="stroke-opacity:" note="Use stroke-opacity when the line should fade but the fill should keep its own opacity." rows={rows} />;
}

export function StrokeDasharrayDemo() {
  const rows: SvgDemoRow[] = [
    ...strokeDasharrayClasses.map((className): SvgDemoRow => {
      const value = tokenValue(className);
      return {
        className,
        css: `stroke-dasharray:${value};`,
        guidance: `Uses ${value} as the repeating dash and gap length.`,
        sample: <LineSample className={`stroke-color:slate-800 stroke-width:6 stroke-linecap:round ${className}`} />,
      };
    }),
    { className: "stroke-dasharray:[6_4]", css: "stroke-dasharray:6 4;", guidance: "Use an arbitrary list when the dash and gap need different lengths.", sample: <LineSample className="stroke-color:slate-800 stroke-width:6 stroke-linecap:round stroke-dasharray:[6_4]" /> },
  ];
  return <SvgGuidedDemo title="stroke-dasharray" intro="Stroke dasharray turns a continuous SVG stroke into repeating dashes." label="stroke-dasharray:" note="The value is a dash/gap pattern. A single number repeats for both dash and gap; bracket values can spell out a custom list." rows={rows} />;
}

export function StrokeDashoffsetDemo() {
  const rows: SvgDemoRow[] = strokeDashoffsetClasses.map((className) => {
    const value = tokenValue(className);
    return {
      className,
      css: `stroke-dashoffset:${value}px;`,
      guidance: `Shifts the dash pattern by ${value}px along the path.`,
      sample: <LineSample className={`stroke-color:pink-500 stroke-width:6 stroke-linecap:round stroke-dasharray:6 ${className}`} />,
    };
  });
  return <SvgGuidedDemo title="stroke-dashoffset" intro="Stroke dashoffset shifts where a dash pattern begins." label="stroke-dashoffset:" note="Use this with stroke-dasharray. Animating the offset creates marching ants or progress effects." rows={rows} />;
}

export function StrokeLinecapDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-linecap:butt", css: "stroke-linecap:butt;", guidance: "Cuts open stroke endpoints exactly at the path end.", sample: <LineSample className="stroke-color:teal-500 stroke-width:14 stroke-linecap:butt" /> },
    { className: "stroke-linecap:round", css: "stroke-linecap:round;", guidance: "Rounds open stroke endpoints for friendlier icon strokes.", sample: <LineSample className="stroke-color:teal-500 stroke-width:14 stroke-linecap:round" /> },
    { className: "stroke-linecap:square", css: "stroke-linecap:square;", guidance: "Extends endpoints by half the stroke width with a square cap.", sample: <LineSample className="stroke-color:teal-500 stroke-width:14 stroke-linecap:square" /> },
    ...svgWideRows(strokeLinecapWideClasses, "stroke-linecap", (className) => <LineSample className={`stroke-color:teal-500 stroke-width:14 ${className}`} />),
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
    ...svgWideRows(strokeLinejoinWideClasses, "stroke-linejoin", (className) => <CornerSample className={`stroke-color:cyan-700 stroke-width:12 ${className}`} />),
  ];
  return (
    <SvgGuidedDemo title="stroke-linejoin" intro="Stroke linejoin shapes the corner where stroked SVG segments meet." label="stroke-linejoin:" note="Use this when icon corners need to feel sharp, rounded, or deliberately clipped." rows={rows}>
      <BrowserGatedCssNote property="stroke-linejoin" value="arcs" effect="distinct arcs or miter-clip corner geometry in every browser" />
    </SvgGuidedDemo>
  );
}

export function StrokeMiterlimitDemo() {
  const rows: SvgDemoRow[] = [
    { className: "stroke-miterlimit:1", css: "stroke-miterlimit:1;", guidance: "Clips the miter spike quickly, so acute joins become blunt.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:1" /> },
    { className: "stroke-miterlimit:2", css: "stroke-miterlimit:2;", guidance: "Clips long spikes sooner than the browser default while still allowing modest corners.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:2" /> },
    { className: "stroke-miterlimit:4", css: "stroke-miterlimit:4;", guidance: "The browser default for many SVG strokes; moderate spikes remain.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:4" /> },
    { className: "stroke-miterlimit:10", css: "stroke-miterlimit:10;", guidance: "Allows a longer miter spike before clipping.", sample: <CornerSample className="stroke-color:amber-500 stroke-width:12 stroke-linejoin:miter stroke-miterlimit:10" /> },
  ];
  return <SvgGuidedDemo title="stroke-miterlimit" intro="Stroke miterlimit caps how far a sharp miter join can extend." label="stroke-miterlimit:" note="It only affects miter joins. Lower values prevent long spikes on acute angles." rows={rows} />;
}

export function FillRuleDemo() {
  const rows: SvgDemoRow[] = [
    { className: "fill-rule:nonzero", css: "fill-rule:nonzero;", guidance: "Uses winding direction to decide inside vs outside; same-direction nested paths stay filled.", sample: <NestedPathSample className="fill-color:pink-500 fill-rule:nonzero" /> },
    { className: "fill-rule:evenodd", css: "fill-rule:evenodd;", guidance: "Alternates fill on each crossing, so nested paths naturally create holes.", sample: <NestedPathSample className="fill-color:pink-500 fill-rule:evenodd" /> },
    ...fillRuleWideRows,
  ];
  return <SvgGuidedDemo title="fill-rule" intro="Fill rule decides which parts of an overlapping SVG path count as inside the fill." label="fill-rule:" note="Use nonzero when winding direction is intentional; use evenodd when nested shapes should carve holes." rows={rows} />;
}

export function StrokeWidthDemo() {
  const rows: SvgDemoRow[] = strokeWidthClasses.map((className) => {
    const value = tokenValue(className);
    return {
      className,
      css: `stroke-width:${value};`,
      guidance: value === "1" ? "A hairline SVG stroke for fine icon details." : value === "9" ? "A heavy stroke for bold symbols or visible chart traces." : `Sets the SVG stroke thickness to ${value}.`,
      sample: <StrokeCircleSample className={`stroke-color:teal-500 ${className} fill-color:transparent`} />,
    };
  });
  return <SvgGuidedDemo title="stroke-width" intro="Stroke width sets the thickness of SVG outlines." label="stroke-width:" note="SVG stroke-width is unitless by default; the number is interpreted in the SVG coordinate system." rows={rows} />;
}

export function ClipRuleDemo() {
  const rows: SvgDemoRow[] = [
    { className: "clip-rule:nonzero", css: "clip-rule:nonzero;", guidance: "Uses winding direction to decide which clipped regions are kept.", sample: <NestedPathSample className="clip-rule:nonzero" clip /> },
    { className: "clip-rule:evenodd", css: "clip-rule:evenodd;", guidance: "Alternates kept and removed regions, so nested paths carve holes in the clip.", sample: <NestedPathSample className="clip-rule:evenodd" clip /> },
    ...clipRuleWideRows,
  ];
  return <SvgGuidedDemo title="clip-rule" intro="Clip rule uses the same inside/outside algorithms as fill-rule, but for clip paths." label="clip-rule:" note="Use it when an SVG clip path contains nested or self-overlapping shapes." rows={rows} />;
}

export function PaintOrderDemo() {
  const rows: SvgDemoRow[] = [
    { className: "paint-order:normal", css: "paint-order:normal;", guidance: "The normal SVG order paints fill, stroke, markers.", sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:normal" /> },
    { className: "paint-order:fill", css: "paint-order:fill;", guidance: "Paints fill first, then the remaining phases follow their normal relative order.", sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:fill" /> },
    { className: "paint-order:stroke", css: "paint-order:stroke;", guidance: "Paints stroke first so the fill can sit on top of the inner edge.", sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:stroke" /> },
    { className: "paint-order:markers", css: "paint-order:markers;", guidance: "Paints markers before the other phases, useful for arrowheads and path endpoints.", sample: <LineSample className="stroke-color:teal-500 stroke-width:8 stroke-linecap:round paint-order:markers" markerId="paint-order-markers" /> },
    { className: "paint-order:[stroke_fill]", css: "paint-order:stroke fill;", guidance: "An explicit bracketed combination: stroke first, then fill.", sample: <StrokeCircleSample className="fill-color:teal-500 stroke-color:white stroke-width:8 paint-order:[stroke_fill]" /> },
    ...paintOrderWideRows,
  ];
  return <SvgGuidedDemo title="paint-order" intro="Paint order controls the sequence of SVG fill, stroke, and markers." label="paint-order:" note="Use paint-order when a thick stroke hides too much fill or when markers need a different stacking order." rows={rows} />;
}

export function MarkerStartDemo() {
  return <MarkerDemo property="marker-start" intro="Marker start attaches a reusable SVG marker to the first vertex of a shape or path." rows={markerStartRows} />;
}

export function MarkerMidDemo() {
  return <MarkerDemo property="marker-mid" intro="Marker mid attaches reusable SVG markers to every middle vertex of a shape or path." rows={markerMidRows} />;
}

export function MarkerEndDemo() {
  return <MarkerDemo property="marker-end" intro="Marker end attaches a reusable SVG marker to the final vertex of a shape or path." rows={markerEndRows} />;
}
