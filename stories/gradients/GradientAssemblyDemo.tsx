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
  typePrefix: "bg-g" | "border-g";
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
const sharedSampleStyle: CSSProperties = {
  ...backgroundSampleStyle,
  borderStyle: "solid",
  borderWidth: 6,
};
const pages: Record<GradientPage["property"], GradientPage> = {
  "background-gradient": {
    property: "background-gradient",
    typePrefix: "bg-g",
    scope: "bg",
    intro: "Generated background gradients use `bg-g:*` for the image type and `bg-g-*` for background-only overrides. Shared `g-*` components and stops are documented in common-gradient.",
    referenceNote: "Background gradient types plus bg-g-* component and indexed-stop overrides.",
    sourceHint:
      "bg-g:linear bg-g:radial bg-g:conic bg-g:repeating-linear bg-g:repeating-radial bg-g:repeating-conic bg-g-to:left bg-g-from:45deg bg-g-at:top-right bg-g-shape:circle bg-g-in:oklch-longer bg-g-1-color:teal-500 bg-g-1-color:cyan-500 bg-g-5-position:100% bg-g-5-angle:180deg bg-g-5:none bg-g-9-color:amber-400 bg-g-9-color:pink-600",
  },
  "border-gradient": {
    property: "border-gradient",
    typePrefix: "border-g",
    scope: "border",
    intro: "Generated border gradients use `border-g:*` for `border-image-source` and `border-g-*` for border-only overrides. Shared `g-*` components and stops are documented in common-gradient. Add border width/style tokens to make the border visible.",
    referenceNote: "Border gradient types plus border-g-* component and indexed-stop overrides.",
    sourceHint:
      "border-g:linear border-g:radial border-g:conic border-g:repeating-linear border-g:repeating-radial border-g:repeating-conic border-g-to:left border-g-from:45deg border-g-at:top-right border-g-shape:circle border-g-in:oklch-longer border-g-1-color:teal-500 border-g-1-color:cyan-500 border-g-5-position:100% border-g-5-angle:180deg border-g-5:none border-g-9-color:amber-400 border-g-9-color:pink-600",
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

function SharedGradientSamples({ samples }: { samples: readonly GradientSample[] }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.className} style={sharedSampleStyle}>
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
    page.scope === "bg" ? `${prefix}:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:transparent g-9-position:52%` : `${prefix}:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:slate-950 g-9-position:52%`;
  return [
    { className: `${prefix}:linear g-to:right g-1-color:teal-500 g-9-color:pink-500`, children: "linear" },
    { className: `${prefix}:radial g-shape:circle g-at:center g-1-color:cyan-500 g-9-color:slate-950`, children: "radial" },
    { className: `${prefix}:conic g-from:90deg g-at:center g-1-color:teal-500 g-1-angle:0deg g-9-color:pink-500 g-9-angle:360deg`, children: "conic" },
    { className: `${prefix}:repeating-linear g-to:45deg g-1-color:teal-500 g-5-color:cyan-400 g-5-position:35% g-9-color:pink-500 g-9-position:70%`, children: "repeating linear" },
    { className: repeatingRadial, children: "repeating radial" },
    { className: `${prefix}:repeating-conic g-from:45deg g-in:oklch-longer g-1-color:teal-500 g-1-angle:0deg g-5-color:amber-400 g-5-angle:120deg g-9-color:pink-600 g-9-angle:240deg`, children: "repeating conic" },
  ];
}

function sharedComponentSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-to:right g-1-color:teal-500 g-9-color:pink-500", children: "shared linear" },
    { className: "bg-g:radial border-g:radial g-shape:[40px_60%] g-at:[50%_75%] g-1-color:white g-9-color:teal-900", children: "shared radial" },
    { className: "bg-g:conic border-g:conic g-from:0.5turn g-at:top-right g-1-color:cyan-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "shared conic" },
    { className: "bg-g:linear border-g:conic g-to:45deg g-from:90deg g-at:center g-1-color:teal-500 g-1-position:0% g-1-angle:0deg g-9-color:pink-500 g-9-position:100% g-9-angle:360deg", children: "different surface types" },
    { className: "bg-g:linear border-g:linear g-to:$direction|[to_right] g-1-color:teal-500 g-9-color:pink-500", children: "variable direction" },
    { className: "bg-g:conic border-g:conic g-from:$from|[from_45deg] g-at:center g-1-color:cyan-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "variable conic start" },
    { className: "bg-g:radial border-g:radial g-shape:circle g-at:$at|[at_center] g-1-color:white g-9-color:teal-900", children: "variable center" },
    { className: "bg-g:radial border-g:radial g-shape:$shape|[circle_closest-side] g-at:center g-1-color:cyan-400 g-9-color:slate-950", children: "variable shape / size" },
    { className: "bg-g:linear border-g:linear g-to:45deg g-in:$in|[in_oklch_longer_hue] g-1-color:teal-500 g-9-color:pink-600", children: "variable interpolation" },
  ];
}

function sharedStopSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% g-9-color:pink-600", children: "indexed positions" },
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9-color:pink-600", children: "many stops" },
    { className: "bg-g:linear border-g:conic g-1-color:teal-500 g-1-position:0% g-1-angle:0deg g-5-color:amber-400 g-5-position:50% g-5-angle:180deg g-9-color:pink-600 g-9-position:100% g-9-angle:360deg", children: "position + angle" },
    { className: "bg-g:linear border-g:linear g-1-color:teal-500 g-5:none g-9-color:pink-600", children: "disabled stop" },
    { className: "bg-g:linear border-g:linear g-1:none g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9:none", children: "disabled endpoints" },
  ];
}

function surfaceComponentOverrideSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-to:right ${scopeToken(page, "g-to:left")} g-1-color:teal-500 g-9-color:pink-500`, children: "linear direction" },
    { className: `${prefix}:conic g-from:0deg ${scopeToken(page, "g-from:45deg")} g-at:center g-1-color:teal-500 g-1-angle:0deg g-9-color:pink-600 g-9-angle:360deg`, children: "conic start" },
    { className: `${prefix}:radial g-shape:ellipse ${scopeToken(page, "g-shape:circle")} g-at:center ${scopeToken(page, "g-at:top-right")} g-1-color:white g-9-color:teal-900`, children: "radial geometry" },
    { className: `${prefix}:linear g-in:oklab ${scopeToken(page, "g-in:oklch-longer")} g-to:45deg g-1-color:teal-500 g-9-color:pink-600`, children: "color interpolation" },
  ];
}

function surfaceStopOverrideSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-1-color:teal-500 ${scopeToken(page, "g-1-color:cyan-500")} g-9-color:pink-600`, children: "stop override" },
    { className: `${prefix}:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% ${scopeToken(page, "g-5-position:100%")} g-9-color:pink-600`, children: "position override" },
    { className: `${prefix}:conic g-1-color:teal-500 g-1-angle:0deg g-5-color:amber-400 g-5-angle:0deg ${scopeToken(page, "g-5-angle:180deg")} g-9-color:pink-600 g-9-angle:360deg`, children: "angle override" },
    { className: `${prefix}:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% ${scopeToken(page, "g-5:none")} g-9-color:pink-600`, children: "scoped disable" },
  ];
}

function sharedExampleGroups(): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: "g-* shared components",
      note: "Direction, center, radial shape/size, interpolation, and component variables can feed background and border gradients on the same element.",
      samples: sharedComponentSamples(),
    },
    {
      title: "g-1 ... g-9 shared stops",
      note: "Indexed colors and type-specific positions are shared. Index 1 defaults to 0%, index 5 to 50%, and index 9 to 100%; indexes 2 through 8 keep their tens-percentage defaults. Position and angle fields can coexist when two surfaces use different gradient types.",
      samples: sharedStopSamples(),
    },
  ];
}

function surfaceExampleGroups(page: GradientPage): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: page.property,
      note: "The six type values select linear, radial, conic, and repeating gradient functions.",
      samples: baseSamples(page),
    },
    {
      title: `${page.scope}-g-* component overrides`,
      note: `Linear direction, conic start, radial geometry, and interpolation can override shared g-* components only for this surface.`,
      samples: surfaceComponentOverrideSamples(page),
    },
    {
      title: `${page.scope}-g-N-* indexed stop overrides`,
      note: `Color, linear/radial position, conic angle, and stop disabling can override shared indexed stops only for this surface.`,
      samples: surfaceStopOverrideSamples(page),
    },
  ];
}

function gradientGuidance(value: string, className: string) {
  const sharedClassName = className.replace(/^(?:bg|border)-(?=g-)/, "");
  if (className.startsWith("bg-g:") || className.startsWith("border-g:")) return `Selects the generated gradient type ${value}.`;
  if (sharedClassName.startsWith("g-to")) return value.startsWith("$") ? `Reads a complete linear direction fragment from ${value}, such as to right or 45deg.` : `Sets the linear direction to ${value}.`;
  if (sharedClassName.startsWith("g-from")) return value.startsWith("$") ? `Reads a complete conic start fragment from ${value}, including the from keyword.` : `Sets the conic start angle to ${value}.`;
  if (sharedClassName.startsWith("g-at")) return value.startsWith("$") ? `Reads a complete center-position fragment from ${value}, including the at keyword.` : `Sets the radial or conic center position to ${value}.`;
  if (sharedClassName.startsWith("g-shape")) return value.startsWith("$") ? `Reads a radial shape/size fragment from ${value}; at and in belong to separate components.` : `Sets the radial shape/size fragment to ${value}.`;
  if (sharedClassName.startsWith("g-in")) return value.startsWith("$") ? `Reads a complete interpolation fragment from ${value}, including the in keyword.` : `Sets gradient interpolation to ${value}.`;
  if (/^g-\d-color/.test(sharedClassName)) return `Sets this stop color to ${value}.`;
  if (/^g-\d-(?:position|angle)/.test(sharedClassName)) return `Sets this stop position to ${value}.`;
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

function sharedTokenReference() {
  const rows = rowsFor(pages["background-gradient"]);
  const sharedComponentRows = rows.filter((row) => rowStarts(row, ["g-to", "g-from", "g-at", "g-shape", "g-in"]) && !rowUsesAnyScope(row));
  const sharedStopRows = rows.filter((row) => /^g-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "Shared gradient components",
      dataValue: "shared-gradient-components",
      rows: [],
      sections: [
        { title: "Linear direction · g-to", dataValue: "linear-direction", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-to"]))) },
        { title: "Radial shape / size · g-shape", dataValue: "radial-shape-size", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-shape"]))) },
        { title: "Radial / conic position · g-at", dataValue: "radial-conic-position", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-at"]))) },
        { title: "Conic start angle · g-from", dataValue: "conic-start-angle", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-from"]))) },
        { title: "Color interpolation · g-in", dataValue: "color-interpolation", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-in"]))) },
      ],
    },
    {
      title: "Shared indexed stops · g-1 ... g-9",
      dataValue: "shared-indexed-stops",
      rows: [],
      sections: [
        { title: "Stop color · g-N-color", dataValue: "stop-color", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-color:/.test(row.className))) },
        { title: "Linear / radial position · g-N-position", dataValue: "linear-radial-stop-position", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-position:/.test(row.className))) },
        { title: "Conic angle · g-N-angle", dataValue: "conic-stop-angle", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-angle:/.test(row.className))) },
        { title: "Disable indexed stop · g-N:none", dataValue: "stop-disable", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d:none$/.test(row.className))) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix="common-gradient" groups={groups} />;
}

function surfaceTokenReference(page: GradientPage) {
  const rows = rowsFor(page);
  const typeRows = rows.filter((row) => row.className.startsWith(`${page.typePrefix}:`));
  const scopedComponentRows = rows.filter((row) => rowStarts(row, [`${page.scope}-g-to`, `${page.scope}-g-from`, `${page.scope}-g-at`, `${page.scope}-g-shape`, `${page.scope}-g-in`]) && rowUsesScope(row, page.scope));
  const scopedStopRows = rows.filter((row) => /^(?:bg|border)-g-\d(?:-(?:color|position|angle))?:/.test(row.className) && rowUsesScope(row, page.scope));
  const groups: RuleReferenceGroup[] = [
    {
      title: `${page.scope} gradient types`,
      dataValue: `${page.scope}-gradient-types`,
      rows: [],
      sections: [
        { title: "Linear, radial, and conic", dataValue: "basic-gradient-types", rows: referenceRows(typeRows.filter((row) => !row.value.startsWith("repeating-"))) },
        { title: "Repeating gradients", dataValue: "repeating-gradient-types", rows: referenceRows(typeRows.filter((row) => row.value.startsWith("repeating-"))) },
      ],
    },
    {
      title: `${page.scope}-g-* component overrides`,
      dataValue: `${page.scope}-component-overrides`,
      rows: [],
      sections: [
        { title: `Linear direction · ${page.scope}-g-to`, dataValue: `${page.scope}-linear-direction`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-to`]))) },
        { title: `Radial shape / size · ${page.scope}-g-shape`, dataValue: `${page.scope}-radial-shape-size`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-shape`]))) },
        { title: `Radial / conic position · ${page.scope}-g-at`, dataValue: `${page.scope}-radial-conic-position`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-at`]))) },
        { title: `Conic start angle · ${page.scope}-g-from`, dataValue: `${page.scope}-conic-start-angle`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-from`]))) },
        { title: `Color interpolation · ${page.scope}-g-in`, dataValue: `${page.scope}-color-interpolation`, rows: referenceRows(scopedComponentRows.filter((row) => rowStarts(row, [`${page.scope}-g-in`]))) },
      ],
    },
    {
      title: `${page.scope}-g-N-* indexed stop overrides`,
      dataValue: `${page.scope}-indexed-stop-overrides`,
      rows: [],
      sections: [
        { title: `Stop color · ${page.scope}-g-N-color`, dataValue: `${page.scope}-stop-color`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-color:/.test(row.className))) },
        { title: `Linear / radial position · ${page.scope}-g-N-position`, dataValue: `${page.scope}-linear-radial-stop-position`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-position:/.test(row.className))) },
        { title: `Conic angle · ${page.scope}-g-N-angle`, dataValue: `${page.scope}-conic-stop-angle`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d-angle:/.test(row.className))) },
        { title: `Disable indexed stop · ${page.scope}-g-N:none`, dataValue: `${page.scope}-stop-disable`, rows: referenceRows(scopedStopRows.filter((row) => /-g-\d:none$/.test(row.className))) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix={page.property} groups={groups} />;
}

function GradientDemo({ property }: { property: GradientPage["property"] }) {
  const page = pages[property];
  return (
    <DemoCanvasWithReference
      title={page.property}
      intro={page.intro}
      examplesNote={`Examples are grouped into ${page.typePrefix}:* types, ${page.scope}-g-* component overrides, and ${page.scope}-g-N-* indexed stop overrides. Shared g-* state is documented in common-gradient.`}
      reference={surfaceTokenReference(page)}
      referenceNote={page.referenceNote}
    >
      <CoreExampleGroups groups={surfaceExampleGroups(page)} listAttribute={`data-${page.property}-example-list` as const} renderSamples={(group) => <GradientSamples page={page} samples={group.samples} />} rowAttribute={`data-${page.property}-example-row` as const} sourceHint={page.sourceHint} />
    </DemoCanvasWithReference>
  );
}

export function CommonGradientDemo() {
  return (
    <DemoCanvasWithReference
      title="common-gradient"
      intro={
        <>
          Shared `g-*` components and indexed stops can feed generated background and border gradients on the same element. Surface-prefixed components remain on their surface-specific pages.{" "}
          <a href="https://www.w3.org/TR/css-images-4/#gradients" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Images: gradients
          </a>
        </>
      }
      examplesNote="Common scenarios for reusing direction, shape/size, interpolation, variables, and indexed stops across background-gradient and border-gradient."
      reference={sharedTokenReference()}
      referenceNote="Shared g-* components and g-1 ... g-9 indexed stops. Index 1 is the 0% start, index 5 is the 50% middle, index 9 is the 100% end, and indexes 2 through 8 keep their tens-percentage defaults. Surface-specific overrides are documented separately."
    >
      <CoreExampleGroups groups={sharedExampleGroups()} listAttribute="data-common-gradient-example-list" renderSamples={(group) => <SharedGradientSamples samples={group.samples} />} rowAttribute="data-common-gradient-example-row" />
    </DemoCanvasWithReference>
  );
}

export function BackgroundGradientDemo() {
  return <GradientDemo property="background-gradient" />;
}

export function BorderGradientDemo() {
  return <GradientDemo property="border-gradient" />;
}
