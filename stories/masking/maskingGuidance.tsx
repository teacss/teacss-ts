import type { ReactNode } from "react";
import { demoSampleGridClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows, rowsByValue } from "../_shared/tokenReferenceRows";
import maskingGeneratedTable from "../_vocab/tables.generated/masking.json";

const maskingTable = maskingGeneratedTable as GeneratedVocabTable;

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

function positionGuidance(property: string, value: string) {
  return `Places ${property} at the ${positionNames[value] ?? value}.`;
}

function maskGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$")) return `Reads ${property} from the ${value.slice(1)} CSS variable.`;

  const normalizedValue = value.startsWith("[") ? value.slice(1, -1).replaceAll("_", " ") : value;

  if (property === "mask-clip") {
    if (normalizedValue === "no-clip" || normalizedValue === "none") return "Leaves the mask painting area unclipped.";
    return `Clips mask painting to the ${boxNames[normalizedValue] ?? normalizedValue}.`;
  }

  if (property === "mask-origin") return `Positions the mask image from the ${boxNames[normalizedValue] ?? normalizedValue}.`;

  if (property === "mask-repeat") {
    if (normalizedValue.includes(" ")) return `Uses the two-axis mask-repeat pattern ${normalizedValue}.`;
    if (normalizedValue === "repeat" || normalizedValue === "both") return "Tiles the mask image in both axes.";
    if (normalizedValue === "repeat-x" || normalizedValue === "x") return "Tiles the mask image horizontally only.";
    if (normalizedValue === "repeat-y" || normalizedValue === "y") return "Tiles the mask image vertically only.";
    if (normalizedValue === "no-repeat" || normalizedValue === "none") return "Draws one mask image without tiling.";
    if (normalizedValue === "space") return "Tiles the mask with even space between whole copies.";
    return "Tiles the mask and scales copies so a whole number fits.";
  }

  if (property === "mask-type") return normalizedValue === "alpha" ? "Interprets an SVG mask from its alpha channel." : "Interprets an SVG mask from source luminance.";

  if (property === "mask-mode") {
    if (normalizedValue === "match" || normalizedValue === "match-source") return "Uses the mask source's default interpretation.";
    return `Interprets the mask layer from its ${normalizedValue} channel.`;
  }

  if (property === "mask-composite") {
    if (normalizedValue.includes(",")) return `Applies the layer-by-layer mask-composite list: ${normalizedValue}.`;
    if (normalizedValue === "add") return "Combines the current source layer with the destination layers below, keeping their union.";
    if (normalizedValue === "subtract") return "Keeps the current source layer outside the destination layers below (source-out).";
    if (normalizedValue === "intersect") return "Keeps only the overlap between the current source layer and destination layers below (source-in).";
    return "Keeps the non-overlapping parts of the current source and destination layers (exclusive-or).";
  }

  if (property === "mask-size") {
    if (normalizedValue === "auto") return "Uses the mask image's natural size.";
    if (normalizedValue === "cover") return "Scales the mask to cover the whole box.";
    if (normalizedValue === "contain") return "Scales the mask so the whole image fits inside the box.";
    if (normalizedValue === "full") return "Emits the single CSS size 100%, making the mask image width fill its positioning area while height remains auto.";
    return `Sizes the mask image to ${normalizedValue}.`;
  }

  if (property === "mask-position") return positionGuidance("the mask image", normalizedValue);

  if (property === "mask-image") return normalizedValue === "none" ? "Removes the mask image so the element is not cut by this property." : `Uses ${normalizedValue} as the mask image.`;

  if (property === "clip-path") {
    if (value === "none") return "Removes clipping so the whole box is visible.";
    if (value.includes("circle")) return "Clips the box to a circle.";
    if (value.includes("inset")) return "Clips the box inward from its edges.";
    return "Clips the box to a polygon shape.";
  }

  return `Sets ${property} to ${value}.`;
}

export function rowsForMasking(property: string) {
  return rowsForGeneratedGuidance(maskingTable, property, (value) => maskGuidance(property, value));
}

export function MaskCoreExamples({ groups, sourceHint }: { groups: readonly MaskExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-mask-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-mask-example-row" sourceHint={sourceHint} />;
}

export function MaskTokenReference({ anchorPrefix, cssColorKeywordValues = [], cssKeywordValues = [], property }: { anchorPrefix?: string; cssColorKeywordValues?: readonly string[]; cssKeywordValues?: readonly string[]; property: string }) {
  const rows = rowsForMasking(property);
  const cssColorKeywordRows = rowsByValue(rows, cssColorKeywordValues);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues).filter((row) => !cssColorKeywordRows.includes(row));
  const assignedRows = new Set([...cssColorKeywordRows, ...cssKeywordRows].map((row) => row.className));
  const generatedSupportedRows = rows.filter((row) => !assignedRows.has(row.className) && !isGlobalKeywordValue(row.value));
  const supportedRows = generatedSupportedRows;
  const globalKeywordRows = rows.filter((row) => isGlobalKeywordValue(row.value));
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
