import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups } from "../_shared/StandardStorySections";
import { referenceRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

type GradientSurface = "bg" | "border";
type GradientPage = {
  property: "background-gradient" | "border-gradient";
  typePrefix: "bg-gradient" | "border-gradient";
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
const pages: Record<GradientPage["property"], GradientPage> = {
  "background-gradient": {
    property: "background-gradient",
    typePrefix: "bg-gradient",
    scope: "bg",
    intro: "Generated background gradients use `bg-gradient:*` for the image type, shared `g-*` components, and `bg-g-*` background overrides.",
    referenceNote: "CSS keywords, TeaCSS component tokens, scoped overrides, indexed stops, and global keywords for generated background gradients.",
    sourceHint: "bg-gradient:linear bg-gradient:radial bg-gradient:conic bg-gradient:repeating-linear bg-gradient:repeating-radial bg-gradient:repeating-conic bg-g-to:left bg-g-0-color:teal-500 bg-g-0-color:cyan-500 bg-g-5:none bg-g-9-color:amber-400 bg-g-9-color:pink-600",
  },
  "border-gradient": {
    property: "border-gradient",
    typePrefix: "border-gradient",
    scope: "border",
    intro: "Generated border gradients use `border-gradient:*` for `border-image-source`, shared `g-*` components, and `border-g-*` border overrides. Add border width/style tokens to make the border visible.",
    referenceNote: "CSS keywords, TeaCSS component tokens, scoped overrides, indexed stops, and global keywords for generated border gradients.",
    sourceHint:
      "border-gradient:linear border-gradient:radial border-gradient:conic border-gradient:repeating-linear border-gradient:repeating-radial border-gradient:repeating-conic border-g-to:left border-g-0-color:teal-500 border-g-0-color:cyan-500 border-g-5:none border-g-9-color:amber-400 border-g-9-color:pink-600",
  },
};

function sampleStyleFor(scope: GradientSurface): CSSProperties {
  if (scope === "bg") return backgroundSampleStyle;
  return borderSampleStyle;
}

function classFor(page: GradientPage, tokens: string) {
  const setup = page.scope === "border" ? "border-width:6 border-style:solid" : "";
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
  return `${page.scope}-${token}`;
}

function baseSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  const repeatingRadial =
    page.scope === "bg" ? `${prefix}:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:transparent g-9-offset:52%` : `${prefix}:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:slate-950 g-9-offset:52%`;
  return [
    { className: `${prefix}:linear g-to:right g-0-color:teal-500 g-9-color:pink-500`, children: "linear" },
    { className: `${prefix}:radial g-shape:circle g-at:center g-0-color:cyan-500 g-9-color:slate-950`, children: "radial" },
    { className: `${prefix}:conic g-from:90deg g-at:center g-0-color:teal-500 g-0-angle:0deg g-9-color:pink-500 g-9-angle:360deg`, children: "conic" },
    { className: `${prefix}:repeating-linear g-angle:45deg g-0-color:teal-500 g-5-color:cyan-400 g-5-offset:35% g-9-color:pink-500 g-9-offset:70%`, children: "repeating linear" },
    { className: repeatingRadial, children: "repeating radial" },
    { className: `${prefix}:repeating-conic g-from:45deg g-space:oklch-longer g-0-color:teal-500 g-0-angle:0deg g-5-color:amber-400 g-5-angle:120deg g-9-color:pink-600 g-9-angle:240deg`, children: "repeating conic" },
  ];
}

function componentSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-angle:45deg g-0-color:teal-500 g-9-color:pink-500`, children: "g-angle" },
    { className: `${prefix}:linear g-to:bottom-right g-space:hsl-shorter g-0-color:amber-400 g-9-color:ruby-600`, children: "g-to + g-space" },
    { className: `${prefix}:radial g-shape:[40px_60%] g-at:[50%_75%] g-0-color:white g-9-color:teal-900`, children: "shape + at" },
    { className: `${prefix}:conic g-from:0.5turn g-at:top-right g-0-color:cyan-500 g-0-angle:0deg g-9-color:pink-600 g-9-angle:360deg`, children: "g-from + g-at" },
    { className: `${prefix}:linear ${scopeToken(page, "g-to:left")} ${scopeToken(page, "g-0-color:teal-500")} ${scopeToken(page, "g-9-color:amber-400")}`, children: "scoped" },
  ];
}

function stopSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-0-color:teal-500 g-5-color:amber-400 g-5-offset:50% g-9-color:pink-600`, children: "indexed stops" },
    { className: `${prefix}:linear g-0-color:teal-500 g-3-color:cyan-400 g-3-offset:30% g-6-color:amber-400 g-6-offset:60% g-9-color:pink-600`, children: "many stops" },
    { className: `${prefix}:linear g-0-color:teal-500 g-5-offset:50% g-9-color:pink-600`, children: "field defaults" },
    { className: `${prefix}:linear g-0-color:teal-500 g-5-color:amber-400 g-5-offset:50% ${scopeToken(page, "g-5:none")} g-9-color:pink-600`, children: "disabled stop" },
    { className: `${prefix}:linear g-0:none g-3-color:cyan-400 g-3-offset:30% g-6-color:amber-400 g-6-offset:60% g-9:none`, children: "disabled endpoints" },
    { className: `${prefix}:conic g-0-color:teal-500 g-0-angle:0deg g-4-color:amber-400 g-4-angle:160deg g-9-color:pink-600 g-9-angle:360deg`, children: "angle stops" },
    { className: `${prefix}:linear ${scopeToken(page, "g-0-color:cyan-500")} ${scopeToken(page, "g-9-color:pink-600")}`, children: "scoped stops" },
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
      note: "`g-*` components are shared; `bg-g-*` and `border-g-*` override the matching component for one surface.",
      samples: componentSamples(page),
    },
    {
      title: "g-0 ... g-9 stop controls",
      note: "Indexed stops are ordered by number. Color and position are authored independently; endpoint positions default to 0% and 100%, and g-N:none explicitly disables any index.",
      samples: stopSamples(page),
    },
  ];
}

function gradientGuidance(value: string, className: string) {
  const sharedClassName = className.replace(/^(?:bg|border)-(?=g-)/, "");
  if (className.includes("-gradient:")) return `Selects the generated gradient type ${value}.`;
  if (sharedClassName.startsWith("g-to")) return `Sets the linear direction to ${value}.`;
  if (sharedClassName.startsWith("g-angle")) return `Sets the linear angle to ${value}.`;
  if (sharedClassName.startsWith("g-from")) return `Sets the conic start angle to ${value}.`;
  if (sharedClassName.startsWith("g-at")) return `Sets the radial or conic center position to ${value}.`;
  if (sharedClassName.startsWith("g-shape")) return `Sets radial shape or geometry to ${value}.`;
  if (sharedClassName.startsWith("g-space")) return `Sets gradient interpolation to ${value}.`;
  if (/^g-\d-color/.test(sharedClassName)) return `Sets this stop color to ${value}.`;
  if (/^g-\d-at/.test(sharedClassName)) return `Sets this stop position to ${value}.`;
  if (/^g-\d:none$/.test(sharedClassName)) return "Disables this indexed stop.";
  return `Sets ${className} to ${value}.`;
}

function rowsFor(page: GradientPage) {
  return rowsForGeneratedGuidance(gradientsTable, page.property, gradientGuidance);
}

function rowStarts(row: GeneratedGuidanceRow, prefixes: readonly string[]) {
  return prefixes.some((prefix) => row.className === prefix || row.className.startsWith(`${prefix}:`));
}

function rowUsesScope(row: GeneratedGuidanceRow, scope: GradientSurface) {
  return row.className.startsWith(`${scope}-g-`);
}

function rowUsesAnyScope(row: GeneratedGuidanceRow) {
  return /^(?:bg|border)-g-/.test(row.className);
}

function tokenReference(page: GradientPage) {
  const rows = rowsFor(page);
  const sharedRows = page.scope === "border" ? rowsFor(pages["background-gradient"]) : rows;
  const typeRows = rows.filter((row) => row.className.startsWith(`${page.typePrefix}:`));
  const sharedComponentRows = sharedRows.filter((row) => rowStarts(row, ["g-to", "g-angle", "g-from", "g-at", "g-shape", "g-space"]) && !rowUsesAnyScope(row));
  const sharedStopRows = sharedRows.filter((row) => /^g-\d(?:-(?:color|offset|angle))?:/.test(row.className));
  const scopedComponentRows = rows.filter((row) => rowStarts(row, [`${page.scope}-g-to`, `${page.scope}-g-angle`, `${page.scope}-g-from`, `${page.scope}-g-at`, `${page.scope}-g-shape`, `${page.scope}-g-space`]) && rowUsesScope(row, page.scope));
  const scopedStopRows = rows.filter((row) => /^(?:bg|border)-g-\d(?:-(?:color|offset|angle))?:/.test(row.className) && rowUsesScope(row, page.scope));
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
      title: "g-0 ... g-9 stop controls",
      dataValue: "gradient-stops",
      rows: [],
      sections: [
        { title: "stop color · g-N-color", dataValue: "stop-color", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-color:/.test(row.className))) },
        { title: "linear / radial stop offset · g-N-offset", dataValue: "stop-offset", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-offset:/.test(row.className))) },
        { title: "conic stop angle · g-N-angle", dataValue: "stop-angle", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-angle:/.test(row.className))) },
        { title: "stop disable · g-N:none", dataValue: "stop-disable", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d:none$/.test(row.className))) },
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
