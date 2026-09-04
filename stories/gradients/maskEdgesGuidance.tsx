import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import type { RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { isGlobalKeywordValue, referenceRows, withAdditionalRows } from "@teacss/storybooks/standard/tokenReferenceRows";
import gradientsGeneratedTable from "../_vocab/tables.generated/gradients.json";

const gradientsTable = gradientsGeneratedTable as GeneratedVocabTable;
const maskEdgeBase = "mask-image:var(--T-mask-l), var(--T-mask-r), var(--T-mask-b), var(--T-mask-t);mask-composite:intersect;--T-mask-t:linear-gradient(to top, var(--T-mask-t-1-color) var(--T-mask-t-1-position), var(--T-mask-t-9-color) var(--T-mask-t-9-position));";

const edgeNames: Record<string, string> = {
  b: "bottom edge",
  l: "left edge",
  r: "right edge",
  t: "top edge",
  x: "left and right edges",
  y: "top and bottom edges",
};

function readableColor(value: string) {
  return value === "current" ? "currentColor" : value;
}

function visibilityStop(value: string) {
  if (value === "transparent") return "has zero alpha and hides pixels at this stop under the default alpha interpretation.";
  if (value === "black" || value === "white") return "is opaque and keeps pixels fully visible at this stop under the default alpha interpretation.";
  if (value === "current") return "uses currentColor; under the default alpha interpretation, its alpha controls visibility.";
  return `uses ${value} as the stop value; under the default alpha interpretation, its alpha controls visibility.`;
}

function maskEdgeGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  const match = /^mask-([tblrxy])-([19])-(color|position):/.exec(className);
  if (match) {
    const stop = match[2] === "1" ? "first/from" : "last/to";
    const activation = match[1] === "x" || match[1] === "y" ? " The same field is mirrored across both edges of the axis." : " This field activates the named edge fade.";
    if (match[3] === "color") return `Sets the ${stop} stop for the ${edgeNames[match[1]]} fade to ${readableColor(value)}; ${visibilityStop(value)}${activation}`;
    return `Sets the ${stop} stop position for the ${edgeNames[match[1]]} fade to ${value}.${activation}`;
  }

  return `Sets ${property} to ${value}.`;
}

function appendResidualGroups(groups: RuleReferenceGroup[], rows: readonly GeneratedGuidanceRow[], assignedRows: readonly GeneratedGuidanceRow[]) {
  const assignedClassNames = new Set(assignedRows.map((row) => row.className));
  const residualRows = rows.filter((row) => !assignedClassNames.has(row.className) && !isGlobalKeywordValue(row.value));
  if (residualRows.length) groups.push({ title: "Other supported forms", dataValue: "other-supported-forms", rows: referenceRows(residualRows) });

  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  if (globalRows.length) groups.push({ title: tokenReferenceTitles.globalKeywords, dataValue: "global-keywords", rows: referenceRows(globalRows) });
}

const supportedValueFormRows: readonly GeneratedGuidanceRow[] = [
  { className: "mask-t-1-color:red-500", css: `${maskEdgeBase}--T-mask-t-1-color:var(--color-red-500);`, guidance: "Uses a theme palette color for a stop.", value: "red-500" },
  { className: "mask-t-1-color:red-500/50", css: `${maskEdgeBase}--T-mask-t-1-color:color-mix(in oklab, var(--color-red-500) 50%, transparent);`, guidance: "Applies an opacity modifier to a theme color.", value: "red-500/50" },
  { className: "mask-t-1-color:$edge", css: `${maskEdgeBase}--T-mask-t-1-color:var(--edge);`, guidance: "Reads a stop color from a CSS variable.", value: "$edge" },
  { className: "mask-t-1-position:4", css: `${maskEdgeBase}--T-mask-t-1-position:calc(var(--spacing) * 4);`, guidance: "Uses the spacing scale for a stop position.", value: "4" },
  { className: "mask-t-1-position:[2rem]", css: `${maskEdgeBase}--T-mask-t-1-position:2rem;`, guidance: "Uses an arbitrary length for a stop position.", value: "[2rem]" },
  { className: "mask-t-1-position:$fade|80%", css: `${maskEdgeBase}--T-mask-t-1-position:var(--fade, 80%);`, guidance: "Reads a position from a CSS variable with an 80% fallback.", value: "$fade|80%" },
];

const anatomyCss = `
[data-mask-edge-anatomy] {
  display: grid;
  gap: 10px;
  margin-bottom: 18px;
  padding: 14px;
  border: 1px solid color-mix(in oklab, currentColor 13%, transparent);
  background: color-mix(in oklab, currentColor 3%, transparent);
}
[data-mask-edge-anatomy] h3,
[data-mask-edge-anatomy] p,
[data-mask-edge-anatomy] dl,
[data-mask-edge-anatomy] dd {
  margin: 0;
}
[data-mask-edge-anatomy] h3 {
  font-size: 12.5px;
}
[data-mask-edge-anatomy] > code {
  width: fit-content;
  padding: 5px 8px;
  border-radius: 5px;
  background: color-mix(in oklab, currentColor 8%, transparent);
  font-size: 12px;
  font-weight: 700;
}
[data-mask-edge-anatomy] dl {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 7px 14px;
  font-size: 12px;
  line-height: 1.5;
}
[data-mask-edge-anatomy] dt {
  font-weight: 700;
}
[data-mask-edge-anatomy] dd {
  color: color-mix(in oklab, currentColor 62%, transparent);
}
@media (max-width: 560px) {
  [data-mask-edge-anatomy] dl { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  [data-mask-edge-anatomy] dd { margin-bottom: 7px; }
}
`;

function MaskEdgeAnatomy() {
  return (
    <section data-mask-edge-anatomy="" aria-label="Mask edge token anatomy">
      <h3>Token anatomy</h3>
      <code>
        mask-{"{direction}"}-{"{1|9}"}-{"{color|position}"}:value
      </code>
      <dl>
        <dt>Direction map</dt>
        <dd>t top · r right · b bottom · l left · x left + right · y top + bottom</dd>
        <dt>Stop map</dt>
        <dd>1 interior/first · 9 named edge/last (with the default black → transparent fade)</dd>
        <dt>Field map</dt>
        <dd>color controls alpha visibility · position moves that stop along the physical-edge gradient</dd>
      </dl>
    </section>
  );
}

export function MaskEdgesTokenReference({ supportedFormRows = [] }: { supportedFormRows?: readonly GeneratedGuidanceRow[] }) {
  const generatedRows = rowsForGeneratedGuidance(gradientsTable, "mask-edges", (value, className) => maskEdgeGuidance("mask-edges", value, className));
  const rows = withAdditionalRows(generatedRows, supportedFormRows);
  const semanticRows = rows.filter((row) => !isGlobalKeywordValue(row.value));
  const singleEdgeColorRows = semanticRows.filter((row) => /^mask-[trbl]-[19]-color:/.test(row.className));
  const singleEdgePositionRows = semanticRows.filter((row) => /^mask-[trbl]-[19]-position:/.test(row.className));
  const axisColorRows = semanticRows.filter((row) => /^mask-[xy]-[19]-color:/.test(row.className));
  const axisPositionRows = semanticRows.filter((row) => /^mask-[xy]-[19]-position:/.test(row.className));
  const groups: RuleReferenceGroup[] = [
    {
      title: "Supported value forms",
      dataValue: "supported-value-forms",
      rows: referenceRows(supportedValueFormRows),
      adaptiveColumns: true,
    },
    {
      title: "Single edges · t / r / b / l",
      dataValue: "single-edge-stops",
      rows: [],
      sections: [
        { title: "Color · 1 first/from / 9 last/to", dataValue: "single-edge-colors", rows: referenceRows(singleEdgeColorRows) },
        { title: "Position · defaults 0% / 100%", dataValue: "single-edge-positions", rows: referenceRows(singleEdgePositionRows) },
      ],
    },
    {
      title: "Axis pairs · x / y",
      dataValue: "axis-edge-stops",
      rows: [],
      sections: [
        { title: "Color · same first/last slots in both gradients", dataValue: "axis-edge-colors", rows: referenceRows(axisColorRows) },
        { title: "Position · same positions in both gradients", dataValue: "axis-edge-positions", rows: referenceRows(axisPositionRows) },
      ],
    },
  ];

  appendResidualGroups(groups, rows, [...singleEdgeColorRows, ...singleEdgePositionRows, ...axisColorRows, ...axisPositionRows]);
  return (
    <>
      <style>{anatomyCss}</style>
      <MaskEdgeAnatomy />
      <TokenReferenceGroups anchorPrefix="gradients-mask-edges" groups={groups} />
    </>
  );
}
