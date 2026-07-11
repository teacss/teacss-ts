import type { ReactNode } from "react";
import { demoSampleGrid } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, rowsByValue, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const maskingTable = tables.masking as GeneratedVocabTable;

export type MaskExampleGroup = CoreExampleGroup<ReactNode>;
export type TypedMaskProperty = "mask-linear" | "mask-radial" | "mask-conic";
type TypedMaskStopIndex = "1" | "5" | "9";

const boxNames: Record<string, string> = {
  border: "border box",
  "border-box": "border box",
  content: "content box",
  "content-box": "content box",
  fill: "SVG fill box",
  "fill-box": "SVG fill box",
  padding: "padding box",
  "padding-box": "padding box",
  stroke: "SVG stroke box",
  "stroke-box": "SVG stroke box",
  view: "SVG view box",
  "view-box": "SVG view box",
};

const positionNames: Record<string, string> = {
  bottom: "bottom edge",
  "bottom-left": "bottom-left corner",
  "bottom-right": "bottom-right corner",
  center: "center",
  left: "left edge",
  right: "right edge",
  top: "top edge",
  "top-left": "top-left corner",
  "top-right": "top-right corner",
};

const edgeNames: Record<string, string> = {
  b: "bottom edge",
  l: "left edge",
  r: "right edge",
  t: "top edge",
  x: "left and right edges",
  y: "top and bottom edges",
};

const typedMaskStopIndexes = ["1", "5", "9"] as const;
const typedMaskStopRoles: Record<TypedMaskProperty, Record<TypedMaskStopIndex, string>> = {
  "mask-linear": { "1": "first", "5": "optional middle", "9": "last" },
  "mask-radial": { "1": "center", "5": "optional ring", "9": "outer" },
  "mask-conic": { "1": "sweep start", "5": "optional middle", "9": "sweep end" },
};

function readableColor(value: string) {
  if (value === "current") return "currentColor";
  return value;
}

function visibilityStop(value: string) {
  if (value === "transparent") return "has zero alpha and hides pixels at this stop under the default alpha interpretation.";
  if (value === "black" || value === "white") return "is opaque and keeps pixels fully visible at this stop under the default alpha interpretation.";
  if (value === "current") return "uses currentColor; under the default alpha interpretation, its alpha controls visibility.";
  return `uses ${value} as the stop value; under the default alpha interpretation, its alpha controls visibility.`;
}

function gradientStopGuidance(kind: string, value: string, className: string) {
  const match = /^mask-(?:linear|radial|conic)-([159])-(color|position|angle):/.exec(className);
  if (!match) return `Sets the ${kind} mask stop to ${value}.`;
  const property = `mask-${kind}` as TypedMaskProperty;
  const stop = typedMaskStopRoles[property][match[1] as TypedMaskStopIndex];
  const optional = match[1] === "5" ? " Authoring either field includes this optional stop in the gradient." : "";
  if (match[2] === "color") return `Sets the ${kind} mask's ${stop} stop color to ${readableColor(value)}; ${visibilityStop(value)}${optional}`;
  return `Sets the ${kind} mask's ${stop} stop ${match[2]} to ${value}.${optional}`;
}

function positionGuidance(property: string, value: string) {
  return `Places ${property} at the ${positionNames[value] ?? value}.`;
}

function completeMaskSlotGuidance(kind: string) {
  return `Passes a complete argument list to ${kind}-gradient(...) and activates that typed slot. The bracket form owns the whole ${kind} slot, so do not mix it with same-slot structured setup or stop tokens.`;
}

function maskGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "mask-clip") {
    if (value === "no-clip" || value === "none") return "Leaves the mask painting area unclipped.";
    return `Clips mask painting to the ${boxNames[value] ?? value}.`;
  }

  if (property === "mask-origin") return `Positions the mask image from the ${boxNames[value] ?? value}.`;

  if (property === "mask-repeat") {
    if (value === "repeat" || value === "both") return "Tiles the mask image in both axes.";
    if (value === "repeat-x" || value === "x") return "Tiles the mask image horizontally only.";
    if (value === "repeat-y" || value === "y") return "Tiles the mask image vertically only.";
    if (value === "no-repeat" || value === "none") return "Draws one mask image without tiling.";
    if (value === "space") return "Tiles the mask with even space between whole copies.";
    return "Tiles the mask and scales copies so a whole number fits.";
  }

  if (property === "mask-type") return value === "alpha" ? "Interprets an SVG mask from its alpha channel." : "Interprets an SVG mask from source luminance.";

  if (property === "mask-mode") {
    if (value === "match" || value === "match-source") return "Uses the mask source's default interpretation.";
    return `Interprets the mask layer from its ${value} channel.`;
  }

  if (property === "mask-composite") {
    if (value === "add") return "Adds mask layers together, keeping the union of visible regions.";
    if (value === "subtract") return "Subtracts the current layer from the layers below.";
    if (value === "intersect") return "Keeps only the overlapping visible parts of mask layers.";
    return "Excludes overlapping mask regions so overlap becomes hidden.";
  }

  if (property === "mask-size") {
    if (value === "auto") return "Uses the mask image's natural size.";
    if (value === "cover") return "Scales the mask to cover the whole box.";
    if (value === "contain") return "Scales the mask so the whole image fits inside the box.";
    return "Scales the mask image to 100% of the box.";
  }

  if (property === "mask-position") return positionGuidance("the mask image", value);

  if (property === "mask-image") return "Removes the mask image so the element is not cut by this property.";

  if (property === "clip-path") {
    if (value === "none") return "Removes clipping so the whole box is visible.";
    if (value.includes("circle")) return "Clips the box to a circle.";
    if (value.includes("inset")) return "Clips the box inward from its edges.";
    return "Clips the box to a polygon shape.";
  }

  if (property === "mask-linear") {
    if (className === "mask-linear") return "Enables the default linear slot. Any indexed linear stop field also activates this same layer.";
    if (className.startsWith("mask-linear-to:")) return "Sets the linear direction or angle and activates the slot with the default 1 → 9 stops.";
    if (className.startsWith("mask-linear:[")) return completeMaskSlotGuidance("linear");
    return gradientStopGuidance("linear", value, className);
  }

  if (property === "mask-radial") {
    if (className === "mask-radial") return "Enables the default radial slot. Any indexed radial stop field also activates this same layer.";
    if (className.startsWith("mask-radial-shape:")) return "Sets the complete radial shape/size fragment and activates the slot with the default 1 → 9 stops.";
    if (className.startsWith("mask-radial-at:")) return `${positionGuidance("the radial mask center", value)} Placement configures the layer but does not activate it by itself.`;
    if (className.startsWith("mask-radial:[")) return completeMaskSlotGuidance("radial");
    return gradientStopGuidance("radial", value, className);
  }

  if (property === "mask-conic") {
    if (className === "mask-conic") return "Enables the default conic slot. Any indexed conic stop field also activates this same layer.";
    if (className.startsWith("mask-conic-from:")) return "Sets the conic start angle and activates the slot with the default 1 → 9 stops. This setup field is separate from indexed color-stop angles.";
    if (className.startsWith("mask-conic-at:")) return `${positionGuidance("the conic mask pivot", value)} Pivot placement does not activate the layer by itself.`;
    if (className.startsWith("mask-conic:[")) return completeMaskSlotGuidance("conic");
    return gradientStopGuidance("conic", value, className);
  }

  if (property === "mask-edges") {
    const match = /^mask-([tblrxy])-([19])-(color|position):/.exec(className);
    if (match) {
      const stop = match[2] === "1" ? "first/from" : "last/to";
      const activation = match[1] === "x" || match[1] === "y" ? " The same field is mirrored across both edges of the axis." : " This field activates the named edge fade.";
      if (match[3] === "color") return `Sets the ${stop} stop for the ${edgeNames[match[1]]} fade to ${readableColor(value)}; ${visibilityStop(value)}${activation}`;
      return `Sets the ${stop} stop position for the ${edgeNames[match[1]]} fade to ${value}.${activation}`;
    }
  }

  return `Sets ${property} to ${value}.`;
}

export function maskReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  const colonIndex = className.indexOf(":");
  return {
    className,
    css,
    guidance,
    value: colonIndex === -1 ? className : className.slice(colonIndex + 1),
  };
}

export function maskGlobalKeywordRows(property: string) {
  return globalKeywordValues.map((value) => maskReferenceRow(`${property}:${value}`, `${property}:${value};`, cascadeGuidance(property, value)));
}

export function rowsForMasking(property: string) {
  return rowsForGeneratedGuidance(maskingTable, property, (value, className) => maskGuidance(property, value, className));
}

export function MaskCoreExamples({ groups, sourceHint }: { groups: readonly MaskExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-mask-example-list" renderSamples={(group) => <div style={demoSampleGrid}>{group.samples}</div>} rowAttribute="data-mask-example-row" sourceHint={sourceHint} />;
}

function rowsForTokenPrefix(rows: readonly GeneratedGuidanceRow[], prefix: string) {
  return rows.filter((row) => !isGlobalKeywordValue(row.value) && (row.className === prefix || row.className.startsWith(`${prefix}:`)));
}

function appendResidualGroups(groups: RuleReferenceGroup[], rows: readonly GeneratedGuidanceRow[], assignedRows: readonly GeneratedGuidanceRow[]) {
  const assignedClassNames = new Set(assignedRows.map((row) => row.className));
  const residualRows = rows.filter((row) => !assignedClassNames.has(row.className) && !isGlobalKeywordValue(row.value));
  if (residualRows.length) {
    groups.push({
      title: "Other supported forms",
      dataValue: "other-supported-forms",
      rows: referenceRows(residualRows),
    });
  }

  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  if (globalRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalRows),
    });
  }
}

export function MaskGradientTokenReference({ property, supportedFormRows = [] }: { property: TypedMaskProperty; supportedFormRows?: readonly GeneratedGuidanceRow[] }) {
  const rows = withAdditionalRows(rowsForMasking(property), supportedFormRows);
  const setupPrefix = property === "mask-linear" ? "mask-linear-to" : property === "mask-radial" ? "mask-radial-shape" : "mask-conic-from";
  const setupRows = rowsForTokenPrefix(rows, setupPrefix);
  const placementPrefix = property === "mask-radial" ? "mask-radial-at" : property === "mask-conic" ? "mask-conic-at" : undefined;
  const placementRows = placementPrefix ? rowsForTokenPrefix(rows, placementPrefix) : [];
  const activatorRows = rows.filter((row) => row.className === property);
  const completeSlotRows = rows.filter((row) => row.className.startsWith(`${property}:[`));
  const colorRows = typedMaskStopIndexes.map((index) => ({ index, rows: rowsForTokenPrefix(rows, `${property}-${index}-color`) }));
  const locationField = property === "mask-conic" ? "angle" : "position";
  const locationRows = typedMaskStopIndexes.map((index) => ({ index, rows: rowsForTokenPrefix(rows, `${property}-${index}-${locationField}`) }));
  const stopRoles = typedMaskStopRoles[property];
  const setupSections = [
    { title: `Activator · ${property}`, dataValue: "activator", rows: referenceRows(activatorRows) },
    {
      title: `${property === "mask-linear" ? "Direction or angle" : property === "mask-radial" ? "Shape and size" : "Start angle"} · ${setupPrefix}`,
      dataValue: property === "mask-linear" ? "direction-angle" : property === "mask-radial" ? "shape-size" : "start-angle",
      rows: referenceRows(setupRows),
    },
    ...(placementPrefix
      ? [
          {
            title: `${property === "mask-radial" ? "Center" : "Pivot"} · ${placementPrefix}`,
            dataValue: property === "mask-radial" ? "center-placement" : "pivot-placement",
            rows: referenceRows(placementRows),
          },
        ]
      : []),
    {
      title: `Complete slot arguments · ${property}:[…]`,
      dataValue: "complete-slot-arguments",
      rows: referenceRows(completeSlotRows),
    },
  ];
  const groups: RuleReferenceGroup[] = [
    {
      title: "Layer setup",
      dataValue: "layer-setup",
      rows: [],
      sections: setupSections,
    },
    {
      title: "Stop colors · default alpha interpretation",
      dataValue: "stop-colors",
      rows: [],
      sections: colorRows.map(({ index, rows: stopRows }) => ({ title: `${index} ${stopRoles[index]} · ${property}-${index}-color`, dataValue: `stop-${index}-color`, rows: referenceRows(stopRows) })),
    },
    {
      title: `${locationField === "angle" ? "Stop angles · where the sweep changes" : "Stop positions · where the fade changes"}`,
      dataValue: locationField === "angle" ? "stop-angles" : "stop-positions",
      rows: [],
      sections: locationRows.map(({ index, rows: stopRows }) => ({ title: `${index} ${stopRoles[index]} · ${property}-${index}-${locationField}`, dataValue: `stop-${index}-${locationField}`, rows: referenceRows(stopRows) })),
    },
  ];

  appendResidualGroups(groups, rows, [...activatorRows, ...setupRows, ...placementRows, ...completeSlotRows, ...colorRows.flatMap(({ rows: stopRows }) => stopRows), ...locationRows.flatMap(({ rows: stopRows }) => stopRows)]);
  return <TokenReferenceGroups anchorPrefix={`masking-${property}`} groups={groups} />;
}

export function MaskEdgesTokenReference({ supportedFormRows = [] }: { supportedFormRows?: readonly GeneratedGuidanceRow[] }) {
  const rows = withAdditionalRows(rowsForMasking("mask-edges"), supportedFormRows);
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
  return <TokenReferenceGroups anchorPrefix="masking-mask-edges" groups={groups} />;
}

export function MaskTokenReference({
  anchorPrefix,
  cssColorKeywordValues = [],
  cssKeywordValues = [],
  globalKeywordRows: additionalGlobalKeywordRows = [],
  property,
  supportedFormRows = [],
  supportedFormValues,
}: {
  anchorPrefix?: string;
  cssColorKeywordValues?: readonly string[];
  cssKeywordValues?: readonly string[];
  globalKeywordRows?: readonly GeneratedGuidanceRow[];
  property: string;
  supportedFormRows?: readonly GeneratedGuidanceRow[];
  supportedFormValues?: readonly string[];
}) {
  const rows = rowsForMasking(property);
  const cssColorKeywordRows = rowsByValue(rows, cssColorKeywordValues);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues).filter((row) => !cssColorKeywordRows.includes(row));
  const assignedRows = new Set([...cssColorKeywordRows, ...cssKeywordRows].map((row) => row.className));
  const generatedSupportedRows = rows.filter((row) => !assignedRows.has(row.className) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(
    generatedSupportedRows.filter((row) => !supportedFormValues || supportedFormValues.includes(row.value)),
    supportedFormRows,
  );
  const globalKeywordRows = withAdditionalRows(
    rows.filter((row) => isGlobalKeywordValue(row.value)),
    additionalGlobalKeywordRows,
  );
  const groups: RuleReferenceGroup[] = [];

  if (cssColorKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(cssColorKeywordRows),
    });
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix ?? `masking-${property}`} groups={groups} />;
}
