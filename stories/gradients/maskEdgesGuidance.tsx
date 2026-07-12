import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const gradientsTable = tables.gradients as GeneratedVocabTable;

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
  return <TokenReferenceGroups anchorPrefix="gradients-mask-edges" groups={groups} />;
}
