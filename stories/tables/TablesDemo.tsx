import type { CSSProperties } from "react";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { LabeledSample as TableSample } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection, rulePreviewRow } from "../_shared/RuleTokenGallery";

const cell: CSSProperties = { border: "1px solid #5eead4", padding: "6px 10px", background: "#fff" };
const caption: CSSProperties = { padding: 4, color: "#71717a" };
const spacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;

const borderCollapseRows = [
  { className: "border-collapse:collapse", guidance: "Merges adjacent table cell borders into one shared line.", css: "border-collapse:collapse;" },
  { className: "border-collapse:separate", guidance: "Keeps each cell's border separate, allowing border-spacing to create gutters.", css: "border-collapse:separate;" },
  ...cssWideGuidanceRows("border-collapse", "border-collapse"),
  { className: "border-collapse", guidance: "Bare shorthand: collapses adjacent table cell borders.", css: "border-collapse:collapse;" },
  { className: "border-separate", guidance: "Bare shorthand: keeps cell borders separate so spacing can show.", css: "border-collapse:separate;" },
] satisfies RuleGuidanceRow[];

function borderSpacingCss(prefix: "border-spacing" | "border-spacing-x" | "border-spacing-y", value: (typeof spacingValues)[number]) {
  if (prefix === "border-spacing") {
    return `--T-bsp-x:var(--spacing-${value});--T-bsp-y:var(--spacing-${value});border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);`;
  }
  if (prefix === "border-spacing-x") return `--T-bsp-x:var(--spacing-${value});border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);`;
  return `--T-bsp-y:var(--spacing-${value});border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);`;
}

const borderSpacingRows = [
  ...spacingValues.map(
    (value): RuleGuidanceRow => ({
      className: `border-spacing:${value}`,
      guidance: `Sets both horizontal and vertical gaps between separated table borders to spacing scale ${value}.`,
      css: borderSpacingCss("border-spacing", value),
    }),
  ),
  ...spacingValues.map(
    (value): RuleGuidanceRow => ({
      className: `border-spacing-x:${value}`,
      guidance: `Sets only the horizontal gap between separated table columns to spacing scale ${value}.`,
      css: borderSpacingCss("border-spacing-x", value),
    }),
  ),
  ...spacingValues.map(
    (value): RuleGuidanceRow => ({
      className: `border-spacing-y:${value}`,
      guidance: `Sets only the vertical gap between separated table rows to spacing scale ${value}.`,
      css: borderSpacingCss("border-spacing-y", value),
    }),
  ),
] satisfies RuleGuidanceRow[];

const tableLayoutRows = [
  { className: "table-layout:auto", guidance: "Use when columns should expand based on their content.", css: "table-layout:auto;" },
  { className: "table-layout:fixed", guidance: "Use when predictable column widths matter more than fitting every cell's content.", css: "table-layout:fixed;" },
  ...cssWideGuidanceRows("table-layout", "table-layout"),
];

const captionSideRows = [
  { className: "caption-side:top", guidance: "Use for the conventional title above a table.", css: "caption-side:top;" },
  { className: "caption-side:bottom", guidance: "Use when a caption should read as a note or summary after the rows.", css: "caption-side:bottom;" },
  { className: "caption-side:inline-start", guidance: "Use when the caption should follow the inline-start side in the writing mode.", css: "caption-side:inline-start;" },
  { className: "caption-side:inline-end", guidance: "Use when the caption should follow the inline-end side in the writing mode.", css: "caption-side:inline-end;" },
  ...cssWideGuidanceRows("caption-side", "caption-side"),
];

const emptyCellsRows = [
  { className: "cells-empty:show", guidance: "Use when empty cells should still preserve the visible grid.", css: "empty-cells:show;" },
  { className: "cells-empty:hide", guidance: "Use when blank cells should disappear from the table's visual grid.", css: "empty-cells:hide;" },
  ...cssWideGuidanceRows("cells-empty", "empty-cells"),
];

function ProduceRows() {
  return (
    <>
      <tr>
        <td style={cell}>Apple</td>
        <td style={cell}>Fruit</td>
      </tr>
      <tr>
        <td style={cell}>Carrot</td>
        <td style={cell}>Vegetable</td>
      </tr>
    </>
  );
}

function GappyRows() {
  return (
    <>
      <tr>
        <td style={cell}>Apple</td>
        <td style={cell}>Fruit</td>
      </tr>
      <tr>
        <td style={cell}>Mystery</td>
        <td style={cell} />
      </tr>
    </>
  );
}

export function BorderCollapseDemo() {
  return (
    <DemoCanvas title="border-collapse" intro="Controls whether adjacent table cell borders collapse into a shared line or stay separated.">
      <RuleGuidanceSection label="border-collapse:" note="Border collapse utilities choose whether table cell borders merge or stay separate. Bare `border-collapse` and `border-separate` are included below." anchorPrefix="table-border-collapse" rows={borderCollapseRows} guidanceHeader="Description">
        <div style={rulePreviewRow}>
          <TableSample label="collapsed borders">
            <table className="border-collapse">
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
          <TableSample label="separate borders">
            <table className="border-separate border-spacing:2x">
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function BorderSpacingDemo() {
  return (
    <DemoCanvas title="border-spacing" intro="Sets the distance between separated table cell borders, either uniformly or per axis.">
      <RuleGuidanceSection
        label="border-spacing: / border-spacing-x: / border-spacing-y:"
        note="border-spacing only has an effect while the table uses separate borders. Use the all-axis utility for equal gutters, or combine x/y utilities when columns and rows need different rhythm."
        anchorPrefix="table-border-spacing"
        rows={borderSpacingRows}
        guidanceHeader="Description"
      >
        <div style={rulePreviewRow}>
          <TableSample label="uniform 2x">
            <table className="border-separate border-spacing:2x">
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
          <TableSample label="x 4x, y 1x">
            <table className="border-separate border-spacing-x:4x border-spacing-y:1x">
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function TableLayoutDemo() {
  return (
    <DemoCanvas title="table-layout" intro="Controls whether column sizing is content-driven or fixed from the table and first row.">
      <RuleGuidanceSection label="table-layout:" note="Both tables have the same width; fixed layout ignores the long cell when assigning columns." anchorPrefix="table-layout" rows={tableLayoutRows} guidanceHeader="Description">
        <div style={rulePreviewRow}>
          <TableSample label="fixed layout">
            <table className="border-collapse table-layout:fixed" style={{ width: 320 }}>
              <colgroup>
                <col style={{ width: 80 }} />
                <col />
              </colgroup>
              <tbody>
                <tr>
                  <td style={cell}>A</td>
                  <td style={cell}>A very long cell that would otherwise widen this column</td>
                </tr>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
          <TableSample label="auto layout">
            <table className="border-collapse table-layout:auto" style={{ width: 320 }}>
              <tbody>
                <tr>
                  <td style={cell}>A</td>
                  <td style={cell}>A very long cell that widens this column to fit</td>
                </tr>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function CaptionSideDemo() {
  return (
    <DemoCanvas title="caption-side" intro="Places the table caption above or below the table.">
      <RuleGuidanceSection label="caption-side:" note="The caption element is identical; only caption-side changes where it is laid out." anchorPrefix="caption-side" rows={captionSideRows} guidanceHeader="Description">
        <div style={rulePreviewRow}>
          <TableSample label="top caption">
            <table className="border-collapse caption-side:top">
              <caption style={caption}>Produce</caption>
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
          <TableSample label="bottom caption">
            <table className="border-collapse caption-side:bottom">
              <caption style={caption}>Produce</caption>
              <tbody>
                <ProduceRows />
              </tbody>
            </table>
          </TableSample>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function EmptyCellsDemo() {
  return (
    <DemoCanvas title="empty-cells" intro="Controls whether empty table cells still draw their borders and background.">
      <RuleGuidanceSection label="cells-empty:" note="The second row has an intentionally empty cell so the property has something to affect." anchorPrefix="empty-cells" rows={emptyCellsRows} guidanceHeader="Description">
        <div style={rulePreviewRow}>
          <TableSample label="show empty cell">
            <table className="border-separate border-spacing:2x cells-empty:show">
              <tbody>
                <GappyRows />
              </tbody>
            </table>
          </TableSample>
          <TableSample label="hide empty cell">
            <table className="border-separate border-spacing:2x cells-empty:hide">
              <tbody>
                <GappyRows />
              </tbody>
            </table>
          </TableSample>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}
