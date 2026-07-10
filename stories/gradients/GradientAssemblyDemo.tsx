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
const maskSampleStyle: CSSProperties = {
  ...sampleBaseStyle,
  background: "linear-gradient(135deg, #0d9488, #db2777)",
};
const pages: Record<GradientPage["property"], GradientPage> = {
  "background-gradient": {
    property: "background-gradient",
    typePrefix: "bg-g",
    scope: "bg",
    intro: "Generated background gradients use `bg-g:*` for the image type and `bg-g-*` for background-only overrides. Shared `g-*` components and stops are documented in common-gradient.",
    referenceNote: "Background gradient types plus bg-g-* component and indexed-stop overrides.",
    sourceHint: "bg-g:linear bg-g:radial bg-g:conic bg-g:repeating-linear bg-g:repeating-radial bg-g:repeating-conic bg-g-to:left bg-g-0-color:teal-500 bg-g-0-color:cyan-500 bg-g-5:none bg-g-9-color:amber-400 bg-g-9-color:pink-600",
  },
  "border-gradient": {
    property: "border-gradient",
    typePrefix: "border-g",
    scope: "border",
    intro: "Generated border gradients use `border-g:*` for `border-image-source` and `border-g-*` for border-only overrides. Shared `g-*` components and stops are documented in common-gradient. Add border width/style tokens to make the border visible.",
    referenceNote: "Border gradient types plus border-g-* component and indexed-stop overrides.",
    sourceHint: "border-g:linear border-g:radial border-g:conic border-g:repeating-linear border-g:repeating-radial border-g:repeating-conic border-g-to:left border-g-0-color:teal-500 border-g-0-color:cyan-500 border-g-5:none border-g-9-color:amber-400 border-g-9-color:pink-600",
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

function MaskGradientSamples({ samples }: { samples: readonly GradientSample[] }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.className} style={maskSampleStyle}>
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
    page.scope === "bg" ? `${prefix}:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:transparent g-9-position:52%` : `${prefix}:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:slate-950 g-9-position:52%`;
  return [
    { className: `${prefix}:linear g-to:right g-0-color:teal-500 g-9-color:pink-500`, children: "linear" },
    { className: `${prefix}:radial g-shape:circle g-at:center g-0-color:cyan-500 g-9-color:slate-950`, children: "radial" },
    { className: `${prefix}:conic g-from:90deg g-at:center g-0-color:teal-500 g-0-angle:0deg g-9-color:pink-500 g-9-angle:360deg`, children: "conic" },
    { className: `${prefix}:repeating-linear g-to:45deg g-0-color:teal-500 g-5-color:cyan-400 g-5-position:35% g-9-color:pink-500 g-9-position:70%`, children: "repeating linear" },
    { className: repeatingRadial, children: "repeating radial" },
    { className: `${prefix}:repeating-conic g-from:45deg g-in:oklch-longer g-0-color:teal-500 g-0-angle:0deg g-5-color:amber-400 g-5-angle:120deg g-9-color:pink-600 g-9-angle:240deg`, children: "repeating conic" },
  ];
}

function sharedComponentSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-to:right g-0-color:teal-500 g-9-color:pink-500", children: "shared linear" },
    { className: "bg-g:linear border-g:linear mask-g:linear g-to:right g-0-color:white g-9-color:transparent", children: "shared across three surfaces" },
    { className: "bg-g:radial border-g:radial g-shape:[40px_60%] g-at:[50%_75%] g-0-color:white g-9-color:teal-900", children: "shared radial" },
    { className: "bg-g:conic border-g:conic g-from:0.5turn g-at:top-right g-0-color:cyan-500 g-0-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "shared conic" },
    { className: "bg-g:linear border-g:conic g-to:45deg g-from:90deg g-at:center g-0-color:teal-500 g-0-position:0% g-0-angle:0deg g-9-color:pink-500 g-9-position:100% g-9-angle:360deg", children: "different surface types" },
    { className: "bg-g:linear border-g:linear g-to:$direction|[to_right] g-0-color:teal-500 g-9-color:pink-500", children: "variable direction" },
    { className: "bg-g:conic border-g:conic g-from:$from|[from_45deg] g-at:center g-0-color:cyan-500 g-0-angle:0deg g-9-color:pink-600 g-9-angle:360deg", children: "variable conic start" },
    { className: "bg-g:radial border-g:radial g-shape:circle g-at:$at|[at_center] g-0-color:white g-9-color:teal-900", children: "variable center" },
    { className: "bg-g:radial border-g:radial g-shape:$shape|[circle_closest-side] g-at:center g-0-color:cyan-400 g-9-color:slate-950", children: "variable shape / size" },
    { className: "bg-g:linear border-g:linear g-to:45deg g-in:$in|[in_oklch_longer_hue] g-0-color:teal-500 g-9-color:pink-600", children: "variable interpolation" },
  ];
}

function sharedStopSamples(): GradientSample[] {
  return [
    { className: "bg-g:linear border-g:linear g-0-color:teal-500 g-5-color:amber-400 g-5-position:50% g-9-color:pink-600", children: "indexed positions" },
    { className: "bg-g:linear border-g:linear g-0-color:teal-500 g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9-color:pink-600", children: "many stops" },
    { className: "bg-g:linear border-g:conic g-0-color:teal-500 g-0-position:0% g-0-angle:0deg g-5-color:amber-400 g-5-position:50% g-5-angle:180deg g-9-color:pink-600 g-9-position:100% g-9-angle:360deg", children: "position + angle" },
    { className: "bg-g:linear border-g:linear g-0-color:teal-500 g-5:none g-9-color:pink-600", children: "disabled stop" },
    { className: "bg-g:linear border-g:linear g-0:none g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9:none", children: "disabled endpoints" },
  ];
}

function surfaceOverrideSamples(page: GradientPage): GradientSample[] {
  const prefix = page.typePrefix;
  return [
    { className: `${prefix}:linear g-to:right ${scopeToken(page, "g-to:left")} g-0-color:teal-500 g-9-color:pink-500`, children: "component override" },
    { className: `${prefix}:linear g-0-color:teal-500 ${scopeToken(page, "g-0-color:cyan-500")} g-9-color:pink-600`, children: "stop override" },
    { className: `${prefix}:linear g-0-color:teal-500 g-5-color:amber-400 g-5-position:50% ${scopeToken(page, "g-5:none")} g-9-color:pink-600`, children: "scoped disable" },
    { className: `${prefix}:linear ${scopeToken(page, "g-0-color:cyan-500")} ${scopeToken(page, "g-9-color:pink-600")}`, children: "scoped stops" },
  ];
}

function maskTypeSamples(): GradientSample[] {
  return [
    { className: "mask-g:linear g-to:right g-0-color:black g-9-color:transparent", children: "linear mask" },
    { className: "mask-g:radial g-shape:circle g-at:center g-0-color:black g-9-color:transparent", children: "radial mask" },
    { className: "mask-g:conic g-from:90deg g-at:center g-0-color:black g-0-angle:0deg g-9-color:transparent g-9-angle:360deg", children: "conic mask" },
    { className: "mask-g:linear g-to:45deg g-0-color:transparent g-5-color:black g-5-position:50% g-9-color:transparent", children: "indexed mask stops" },
  ];
}

function maskOverrideSamples(): GradientSample[] {
  return [
    { className: "mask-g:linear g-to:right mask-g-to:left g-0-color:black g-9-color:transparent", children: "component override" },
    { className: "mask-g:radial g-shape:ellipse mask-g-shape:circle g-at:center mask-g-at:top-right g-0-color:black g-9-color:transparent", children: "shape + position override" },
    { className: "mask-g:linear g-0-color:black mask-g-0-color:transparent g-9-color:transparent mask-g-9-color:black", children: "stop override" },
    { className: "mask-g:linear g-0-color:black g-5-color:black g-5-position:50% mask-g-5:none g-9-color:transparent", children: "mask stop disable" },
  ];
}

function sharedExampleGroups(): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: "g-* shared components",
      note: "Direction, center, radial shape/size, interpolation, and component variables can feed background, border, and mask gradients on the same element.",
      samples: sharedComponentSamples(),
    },
    {
      title: "g-0 ... g-9 shared stops",
      note: "Indexed colors and type-specific positions are shared; position and angle fields can coexist when the two surfaces use different gradient types.",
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
      title: `${page.scope}-g-* overrides`,
      note: `The ${page.scope}-g-* layer overrides shared gradient components and indexed stops only for this surface.`,
      samples: surfaceOverrideSamples(page),
    },
  ];
}

function maskExampleGroups(): readonly CoreExampleGroup<GradientSample>[] {
  return [
    {
      title: "mask-gradient",
      note: "The three mask-g:* values select one generated mask-image gradient and read shared g-* components and indexed stops.",
      samples: maskTypeSamples(),
    },
    {
      title: "mask-g-* overrides",
      note: "Mask-prefixed components and stops override the matching shared g-* state only for mask-image.",
      samples: maskOverrideSamples(),
    },
  ];
}

function gradientGuidance(value: string, className: string) {
  const sharedClassName = className.replace(/^(?:bg|border|mask)-(?=g-)/, "");
  if (className.startsWith("bg-g:") || className.startsWith("border-g:") || className.startsWith("mask-g:")) return `Selects the generated gradient type ${value}.`;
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
  return /^(?:bg|border|mask)-g-/.test(row.className);
}

function sharedTokenReference() {
  const rows = rowsFor(pages["background-gradient"]);
  const sharedComponentRows = rows.filter((row) => rowStarts(row, ["g-to", "g-from", "g-at", "g-shape", "g-in"]) && !rowUsesAnyScope(row));
  const sharedStopRows = rows.filter((row) => /^g-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "g-* shared components",
      dataValue: "gradient-components",
      rows: [],
      sections: [
        { title: "linear direction · g-to", dataValue: "linear-direction", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-to"]))) },
        { title: "conic start angle · g-from", dataValue: "conic-start-angle", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-from"]))) },
        { title: "radial / conic position · g-at", dataValue: "radial-conic-position", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-at"]))) },
        { title: "radial shape / size · g-shape", dataValue: "radial-shape-size", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-shape"]))) },
        { title: "color interpolation · g-in", dataValue: "color-interpolation", rows: referenceRows(sharedComponentRows.filter((row) => rowStarts(row, ["g-in"]))) },
      ],
    },
    {
      title: "g-0 ... g-9 shared stops",
      dataValue: "gradient-stops",
      rows: [],
      sections: [
        { title: "stop color · g-N-color", dataValue: "stop-color", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-color:/.test(row.className))) },
        { title: "linear / radial stop position · g-N-position", dataValue: "stop-position", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-position:/.test(row.className))) },
        { title: "conic stop angle · g-N-angle", dataValue: "stop-angle", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d-angle:/.test(row.className))) },
        { title: "stop disable · g-N:none", dataValue: "stop-disable", rows: referenceRows(sharedStopRows.filter((row) => /^g-\d:none$/.test(row.className))) },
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
      title: page.property,
      dataValue: page.property,
      rows: [],
      sections: [
        { title: "gradient types", dataValue: "gradient-types", rows: referenceRows(typeRows.filter((row) => !row.value.startsWith("repeating-"))) },
        { title: "repeating gradient types", dataValue: "repeating-gradient-types", rows: referenceRows(typeRows.filter((row) => row.value.startsWith("repeating-"))) },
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

function maskTokenReference() {
  const rows = rowsForGeneratedGuidance(gradientsTable, "mask-gradient", gradientGuidance);
  const typeRows = rows.filter((row) => row.className.startsWith("mask-g:"));
  const componentRows = rows.filter((row) => rowStarts(row, ["mask-g-to", "mask-g-from", "mask-g-at", "mask-g-shape", "mask-g-in"]));
  const stopRows = rows.filter((row) => /^mask-g-\d(?:-(?:color|position|angle))?:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "mask-gradient",
      dataValue: "mask-gradient",
      rows: [],
      sections: [{ title: "single-layer mask types", dataValue: "mask-gradient-types", rows: referenceRows(typeRows) }],
    },
    {
      title: "mask scoped overrides",
      dataValue: "mask-scoped-overrides",
      rows: [],
      sections: [
        { title: "mask gradient components", dataValue: "mask-gradient-components", rows: referenceRows(componentRows) },
        { title: "mask indexed stops", dataValue: "mask-indexed-stops", rows: referenceRows(stopRows) },
      ],
    },
  ];

  return <TokenReferenceGroups anchorPrefix="mask-gradient" groups={groups} />;
}

function GradientDemo({ property }: { property: GradientPage["property"] }) {
  const page = pages[property];
  return (
    <DemoCanvasWithReference title={page.property} intro={page.intro} examplesNote={`Examples for ${page.typePrefix}:* types and ${page.scope}-g-* overrides. Shared g-* components and stops are documented in common-gradient.`} reference={surfaceTokenReference(page)} referenceNote={page.referenceNote}>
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
          Shared `g-*` components and indexed stops can feed generated background, border, and mask gradients on the same element. Surface-prefixed components remain on their surface-specific pages.{" "}
          <a href="https://www.w3.org/TR/css-images-4/#gradients" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Images: gradients
          </a>
        </>
      }
      examplesNote="Common scenarios for reusing direction, shape/size, interpolation, variables, and indexed stops across background-gradient, border-gradient, and mask-gradient."
      reference={sharedTokenReference()}
      referenceNote="Shared g-* components and g-0 ... g-9 indexed stops. Surface-specific overrides are documented separately."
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

export function MaskGradientDemo() {
  return (
    <DemoCanvasWithReference
      title="mask-gradient"
      intro="Generated single-layer mask gradients use mask-g:* for the type, shared g-* state for reusable components and stops, and mask-g-* for mask-only overrides."
      examplesNote="Examples for one generated mask-image layer. Multi-layer mask-g-linear / mask-g-radial / mask-g-conic syntax is not part of this page."
      reference={maskTokenReference()}
      referenceNote="Single-layer mask gradient types plus mask-g-* component and indexed-stop overrides."
    >
      <CoreExampleGroups
        groups={maskExampleGroups()}
        listAttribute="data-mask-gradient-example-list"
        renderSamples={(group) => <MaskGradientSamples samples={group.samples} />}
        rowAttribute="data-mask-gradient-example-row"
        sourceHint="mask-g:linear mask-g:radial mask-g:conic mask-g-to:left mask-g-shape:circle mask-g-at:top-right mask-g-0-color:transparent mask-g-5:none mask-g-9-color:black"
      />
    </DemoCanvasWithReference>
  );
}
