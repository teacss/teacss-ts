import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "../_shared/StandardStorySections";
import { referenceRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

type GradientSurface = "bg" | "border" | "mask-border";
type GradientPage = {
  property: "background-gradient" | "border-gradient" | "mask-border-gradient";
  typePrefix: "bg-gradient" | "border-gradient" | "mask-border-gradient";
  scope: GradientSurface;
  intro: ReactNode;
  referenceNote: ReactNode;
  sourceHint: string;
};

type GradientSample = {
  className: string;
  children: ReactNode;
};

const gradientsTable = tables.gradients as GeneratedVocabTable;
const sampleBaseStyle: CSSProperties = {
  alignItems: "center",
  boxSizing: "border-box",
  color: "#fff",
  display: "grid",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  fontSize: 12,
  height: 72,
  justifyItems: "center",
  lineHeight: 1.25,
  minWidth: 190,
  padding: "10px 14px",
  textAlign: "center",
};
const backgroundSampleStyle: CSSProperties = { ...sampleBaseStyle };
const borderSampleStyle: CSSProperties = {
  ...sampleBaseStyle,
  background: "color-mix(in oklab, currentColor 4%, transparent)",
  borderStyle: "solid",
  borderWidth: 6,
  color: "color-mix(in oklab, currentColor 70%, transparent)",
};
const maskBorderSampleStyle: CSSProperties = {
  ...sampleBaseStyle,
  background: "#0f766e",
  borderStyle: "solid",
  borderWidth: 14,
  color: "#fff",
};

const pages: Record<GradientPage["property"], GradientPage> = {
  "background-gradient": {
    property: "background-gradient",
    typePrefix: "bg-gradient",
    scope: "bg",
    intro: "Generated background gradients use `bg-gradient:*` for the image type and shared `g-*` component tokens for direction, geometry, color space, and indexed stops.",
    referenceNote: "CSS keywords, TeaCSS component tokens, scoped overrides, indexed stops, and global keywords for generated background gradients.",
    sourceHint: "bg-gradient:linear bg-gradient:radial bg-gradient:conic bg-gradient:repeating-linear bg-gradient:repeating-radial bg-gradient:repeating-conic g-to/bg:left g-0/bg:teal-500_0% g-9/bg:amber-400_100% g-0-color/bg:cyan-500 g-9/bg:pink-600_100%",
  },
  "border-gradient": {
    property: "border-gradient",
    typePrefix: "border-gradient",
    scope: "border",
    intro: "Generated border gradients use `border-gradient:*` for `border-image-source` and add a primitive `border-image-slice:1`. Add border width/style tokens to make the border visible.",
    referenceNote: "CSS keywords, TeaCSS component tokens, scoped overrides, indexed stops, and global keywords for generated border gradients.",
    sourceHint: "border-gradient:linear border-gradient:radial border-gradient:conic border-gradient:repeating-linear border-gradient:repeating-radial border-gradient:repeating-conic g-to/border:left g-0/border:teal-500_0% g-9/border:amber-400_100% g-0-color/border:cyan-500 g-9/border:pink-600_100%",
  },
  "mask-border-gradient": {
    property: "mask-border-gradient",
    typePrefix: "mask-border-gradient",
    scope: "mask-border",
    intro: "Generated mask-border gradients use `mask-border-gradient:*` for `mask-border-source` and add a primitive `mask-border-slice:1`.",
    referenceNote: "CSS keywords, TeaCSS component tokens, scoped overrides, indexed stops, and global keywords for generated mask-border gradients.",
    sourceHint:
      "mask-border-gradient:linear mask-border-gradient:radial mask-border-gradient:conic mask-border-gradient:repeating-linear mask-border-gradient:repeating-radial mask-border-gradient:repeating-conic g-to/mask-border:left g-0/mask-border:teal-500_0% g-9/mask-border:amber-400_100% g-0-color/mask-border:cyan-500 g-9/mask-border:pink-600_100%",
  },
};

function sampleStyleFor(scope: GradientSurface): CSSProperties {
  if (scope === "bg") return backgroundSampleStyle;
  if (scope === "border") return borderSampleStyle;
  return maskBorderSampleStyle;
}

function classFor(page: GradientPage, tokens: string) {
  const setup = page.scope === "border" ? "border-width:6 border-style:solid" : page.scope === "mask-border" ? "border-width:14 border-style:solid bg-color:teal-600" : "";
  return `${setup} ${tokens}`.trim();
}

function GradientSamples({ page, samples }: { page: GradientPage; samples: readonly GradientSample[] }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={classFor(page, sample.className)} style={sampleStyleFor(page.scope)}>
            {sample.children}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function scopeToken(page: GradientPage, token: string) {
  const colon = token.indexOf(":");
  if (colon === -1) return token;
  return `${token.slice(0, colon)}/${page.scope}${token.slice(colon)}`;
}

function baseSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-to:right g-0:teal-500_0% g-9:pink-500_100%`, children: "linear" },
    { className: `${prefix}:radial g-shape:circle g-at:center g-0:cyan-500_0% g-9:slate-950_100%`, children: "radial" },
    { className: `${prefix}:conic g-from:90deg g-at:center g-0:teal-500_0deg g-9:pink-500_360deg`, children: "conic" },
    { className: `${prefix}:repeating-linear g-angle:45deg g-0:teal-500_0% g-5:cyan-400_35% g-9:pink-500_70%`, children: "repeating linear" },
    { className: `${prefix}:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-0:white_0% g-9:transparent_52%`, children: "repeating radial" },
    { className: `${prefix}:repeating-conic g-from:45deg g-space:oklch-longer g-0:teal-500_0deg g-5:amber-400_120deg g-9:pink-600_240deg`, children: "repeating conic" },
  ];
}

function componentSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-angle:45deg g-0:teal-500_0% g-9:pink-500_100%`, children: "g-angle" },
    { className: `${prefix}:linear g-to:bottom-right g-space:hsl-shorter g-0:amber-400_0% g-9:ruby-600_100%`, children: "g-to + g-space" },
    { className: `${prefix}:radial g-shape:[40px_60%] g-at:[50%_75%] g-0:white_0% g-9:teal-900_100%`, children: "shape + at" },
    { className: `${prefix}:conic g-from:0.5turn g-at:top-right g-0:cyan-500_0deg g-9:pink-600_360deg`, children: "g-from + g-at" },
    { className: `${prefix}:linear ${scopeToken(page, "g-to:left")} ${scopeToken(page, "g-0:teal-500_0%")} ${scopeToken(page, "g-9:amber-400_100%")}`, children: "scoped" },
  ];
}

function stopSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-0-color:teal-500 g-0-at:0% g-5:amber-400_50% g-9:pink-600_100%`, children: "indexed stops" },
    { className: `${prefix}:linear g-0:teal-500_0% g-3:cyan-400_30% g-6:amber-400_60% g-9:pink-600_100%`, children: "many stops" },
    { className: `${prefix}:linear g-0:teal-500_0% g-5:amber-400_50% g-9:pink-600_100% g-5:none`, children: "middle off" },
    { className: `${prefix}:conic g-0:teal-500_0deg g-4:amber-400_160deg g-9:pink-600_360deg`, children: "angle stops" },
    { className: `${prefix}:linear ${scopeToken(page, "g-0-color:cyan-500")} ${scopeToken(page, "g-9:pink-600_100%")}`, children: "scoped stops" },
  ];
}

function exampleGroups(page: GradientPage): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: page.property,
      note: "The six type values select linear, radial, conic, and repeating gradient functions.",
      samples: baseSamples(page),
    },
    {
      title: "g-* components",
      note: "`g-to`, `g-angle`, `g-from`, `g-at`, `g-shape`, and `g-space` are shared components with optional surface scopes.",
      samples: componentSamples(page),
    },
    {
      title: "g-0 ... g-9",
      note: "Indexed stops are ordered by number. Middle stops can be activated by color/position tokens or disabled with `none`.",
      samples: stopSamples(page),
    },
  ];
}

function gradientGuidance(value: string, className: string) {
  if (className.includes("-gradient:")) return `Selects the generated gradient type ${value}.`;
  if (className.startsWith("g-to")) return `Sets the linear direction to ${value}.`;
  if (className.startsWith("g-angle")) return `Sets the linear angle to ${value}.`;
  if (className.startsWith("g-from")) return `Sets the conic start angle to ${value}.`;
  if (className.startsWith("g-at")) return `Sets the radial or conic center position to ${value}.`;
  if (className.startsWith("g-shape")) return `Sets radial shape or geometry to ${value}.`;
  if (className.startsWith("g-space")) return `Sets gradient interpolation to ${value}.`;
  if (/^g-[1-8](?:\/|:none)/.test(className) && value === "none") return "Disables this middle stop for the selected scope.";
  if (/^g-\d-color/.test(className)) return `Sets this stop color to ${value}.`;
  if (/^g-\d-at/.test(className)) return `Sets this stop position to ${value}.`;
  if (/^g-\d/.test(className)) return `Sets this stop color and explicit position with ${value}.`;
  return `Sets ${className} to ${value}.`;
}

function rowsFor(page: GradientPage) {
  return rowsForGeneratedGuidance(gradientsTable, page.property, gradientGuidance);
}

function rowStarts(row: GeneratedGuidanceRow, prefixes: readonly string[]) {
  return prefixes.some((prefix) => row.className === prefix || row.className.startsWith(`${prefix}:`) || row.className.startsWith(`${prefix}/`));
}

function rowUsesScope(row: GeneratedGuidanceRow, scope: GradientSurface) {
  const colon = row.className.indexOf(":");
  const tokenName = colon === -1 ? row.className : row.className.slice(0, colon);
  return tokenName.endsWith(`/${scope}`);
}

function tokenReference(page: GradientPage) {
  const rows = rowsFor(page);
  const typeRows = rows.filter((row) => row.className.startsWith(`${page.typePrefix}:`));
  const componentRows = rows.filter((row) => rowStarts(row, ["g-to", "g-angle", "g-from", "g-at", "g-shape", "g-space"]));
  const stopRows = rows.filter((row) => /^g-\d/.test(row.className));
  const sharedComponentRows = componentRows.filter((row) => !rowUsesScope(row, page.scope));
  const sharedStopRows = stopRows.filter((row) => !rowUsesScope(row, page.scope));
  const scopedComponentRows = componentRows.filter((row) => rowUsesScope(row, page.scope));
  const scopedStopRows = stopRows.filter((row) => rowUsesScope(row, page.scope));
  const groups: RuleReferenceGroup[] = [
    {
      title: page.property,
      dataValue: page.property,
      rows: [],
      sections: [
        { title: "gradient types", dataValue: "gradient-types", rows: referenceRows(typeRows.filter((row) => !row.value.startsWith("repeating-"))) },
        { title: "repeating gradient types", dataValue: "repeating-gradient-types", rows: referenceRows(typeRows.filter((row) => row.value.startsWith("repeating-"))) },
      ],
    },
    {
      title: "g-* shared components",
      dataValue: "gradient-components",
      rows: [],
      sections: [
        { title: "linear direction · g-to / g-angle", dataValue: "linear-direction", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-to", "g-angle"]))) },
        { title: "conic start angle · g-from", dataValue: "conic-start-angle", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-from"]))) },
        { title: "radial / conic position · g-at", dataValue: "radial-conic-position", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-at"]))) },
        { title: "radial geometry · g-shape", dataValue: "radial-geometry", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-shape"]))) },
        { title: "color interpolation · g-space", dataValue: "color-interpolation", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-space"]))) },
      ],
    },
    {
      title: "g-0 ... g-9 indexed stops",
      dataValue: "gradient-stops",
      rows: [],
      sections: [
        { title: "color + position · g-N", dataValue: "combined-stop", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d:/.test(row.className) && row.value !== "none")) },
        { title: "color only · g-N-color", dataValue: "stop-color", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-color:/.test(row.className))) },
        { title: "position only · g-N-at", dataValue: "stop-position", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-at:/.test(row.className))) },
        { title: "disable middle stop · g-N:none", dataValue: "disabled-middle-stop", rows: referenceRows(sharedStopRows.filter((row) => /^g-[1-8]:none$/.test(row.className))) },
      ],
    },
    {
      title: `${page.scope} scoped overrides`,
      dataValue: `${page.scope}-scoped-overrides`,
      rows: [],
      sections: [
        { title: `${page.scope} gradient components`, dataValue: `${page.scope}-gradient-components`, rows: referenceRows(scopedComponentRows) },
        { title: `${page.scope} indexed stops`, dataValue: `${page.scope}-indexed-stops`, rows: referenceRows(scopedStopRows) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix={page.property} groups={groups} />;
}

function GradientDemo({ property }: { property: GradientPage["property"] }) {
  const page = pages[property];
  return (
    <DemoCanvasWithReference title={page.property} intro={page.intro} examplesNote="Representative examples for gradient type tokens, shared components, indexed stops, scoped overrides, and repeating forms." reference={tokenReference(page)} referenceNote={page.referenceNote}>
      <CoreExampleGroups groups={exampleGroups(page)} listAttribute={`data-${page.property}-example-list` as const} renderSamples={(group) => <GradientSamples page={page} samples={group.samples} />} rowAttribute={`data-${page.property}-example-row` as const} sourceHint={page.sourceHint} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundGradientDemo() {
  return <GradientDemo property="background-gradient" />;
}

export function BorderGradientDemo() {
  return <GradientDemo property="border-gradient" />;
}

export function MaskBorderGradientDemo() {
  return <GradientDemo property="mask-border-gradient" />;
}
