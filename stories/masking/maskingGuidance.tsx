import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { ReactNode } from "react";
import { demoSampleGrid } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import tables from "../_vocab/tables.generated.json";

const maskingTable = tables.masking as GeneratedVocabTable;

export type MaskExampleGroup = CoreExampleGroup<ReactNode>;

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

function readableColor(value: string) {
  if (value === "current") return "currentColor";
  return value;
}

function visibilityStop(value: string) {
  if (value === "transparent") return "hides pixels at this stop.";
  if (value === "black") return "keeps pixels fully visible at this stop.";
  if (value === "white") return "also keeps pixels fully visible in alpha-based masks.";
  if (value === "current") return "uses currentColor; its alpha controls visibility.";
  return `uses ${value} as the stop value.`;
}

function angleGuidance(kind: string, value: string) {
  if (value.startsWith("[")) return `Uses exact CSS for the ${kind} gradient angle.`;
  return `Rotates the ${kind} gradient start by ${value} degrees.`;
}

function gradientStopGuidance(kind: string, value: string, className: string) {
  const stop = className.includes("-from:") ? "first" : className.includes("-via:") ? "middle" : "last";
  return `Sets the ${kind} mask's ${stop} color stop to ${readableColor(value)}; ${visibilityStop(value)}`;
}

function positionGuidance(property: string, value: string) {
  return `Places ${property} at the ${positionNames[value] ?? value}.`;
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

  if (property === "mask-border-source") {
    if (value === "none") return "Removes the mask border source image.";
    if (value.includes("url(")) return "Uses an image URL as the source sliced into the mask border.";
    return "Uses a gradient image as the source sliced into the mask border.";
  }

  if (property === "mask-border-slice") {
    if (value.includes("fill")) return "Slices the source and keeps the center region with fill.";
    return `Slices the mask border source at ${value}.`;
  }

  if (property === "mask-border-width") {
    if (value === "auto") return "Lets the mask border width follow the sliced source.";
    if (value.includes("_")) return "Uses separate horizontal and vertical mask border widths.";
    return `Sets the mask border width to ${value}.`;
  }

  if (property === "mask-border-outset") {
    if (value.includes("_")) return "Outsets the mask border by separate values per axis.";
    return `Outsets the mask border by ${value}.`;
  }

  if (property === "mask-border-repeat") {
    if (value === "stretch") return "Stretches edge slices to fill the mask border.";
    if (value === "repeat") return "Repeats edge slices without scaling them.";
    if (value === "round") return "Repeats edge slices and scales them so whole copies fit.";
    return "Repeats edge slices with space distributed between whole copies.";
  }

  if (property === "mask-border-mode") return value === "alpha" ? "Uses the source alpha channel for the mask border." : "Uses source brightness for the mask border.";

  if (property === "clip-path") {
    if (value === "none") return "Removes clipping so the whole box is visible.";
    if (value.includes("circle")) return "Clips the box to a circle.";
    if (value.includes("inset")) return "Clips the box inward from its edges.";
    return "Clips the box to a polygon shape.";
  }

  if (property === "mask-linear") {
    if (className === "mask-linear") return "Enables the linear mask layer with the default gradient assembly.";
    if (className.startsWith("mask-linear-from:") || className.startsWith("mask-linear-via:") || className.startsWith("mask-linear-to:")) return gradientStopGuidance("linear", value, className);
    return angleGuidance("linear", value);
  }

  if (property === "mask-radial") {
    if (className === "mask-radial") return "Enables the radial mask layer with the default gradient assembly.";
    if (className.startsWith("mask-radial-at:")) return positionGuidance("the radial mask center", value);
    if (className.startsWith("mask-radial-from:") || className.startsWith("mask-radial-via:") || className.startsWith("mask-radial-to:")) return gradientStopGuidance("radial", value, className);
    if (value === "circle" || value === "ellipse") return `Sets the radial mask shape to ${value}.`;
    return `Sets the radial mask size keyword to ${value}.`;
  }

  if (property === "mask-conic") {
    if (className === "mask-conic") return "Enables the conic mask layer with the default gradient assembly.";
    if (className.startsWith("mask-conic-at:")) return positionGuidance("the conic mask pivot", value);
    if (className.startsWith("mask-conic-from:") || className.startsWith("mask-conic-via:") || className.startsWith("mask-conic-to:")) return gradientStopGuidance("conic", value, className);
    return angleGuidance("conic", value);
  }

  if (property === "mask-edges") {
    const match = /^mask-([tblrxy])-(from|to):/.exec(className);
    if (match) return `Sets the ${match[2]} stop for the ${edgeNames[match[1]]} fade to ${readableColor(value)}; ${visibilityStop(value)}`;
  }

  return `Sets ${property} to ${value}.`;
}

function isGlobalKeywordValue(value: string) {
  return (globalKeywords as readonly string[]).includes(value);
}

function rowsByValue(rows: readonly GeneratedGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function withAdditionalRows(rows: readonly GeneratedGuidanceRow[], additionalRows: readonly GeneratedGuidanceRow[]) {
  const seen = new Set(rows.map((row) => row.className));
  return [
    ...rows,
    ...additionalRows.filter((row) => {
      if (seen.has(row.className)) return false;
      seen.add(row.className);
      return true;
    }),
  ];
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
  return (globalKeywords as readonly string[]).map((value) => maskReferenceRow(`${property}:${value}`, `${property}:${value};`, cascadeGuidance(property, value)));
}

export function rowsForMasking(property: string) {
  return rowsForGeneratedGuidance(maskingTable, property, (value, className) => maskGuidance(property, value, className));
}

export function MaskCoreExamples({ groups, sourceHint }: { groups: readonly MaskExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-mask-example-list" renderSamples={(group) => <div style={demoSampleGrid}>{group.samples}</div>} rowAttribute="data-mask-example-row" sourceHint={sourceHint} />;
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
