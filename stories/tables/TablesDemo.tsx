import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, RuleGuidanceList, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const cell: CSSProperties = { border: "1px solid #c4b5fd", padding: "6px 10px", background: "#fff" };
const caption: CSSProperties = { padding: 4, color: "#71717a" };
const tableSample: CSSProperties = { display: "grid", gap: 6 };
const sampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" };

const borderCollapseRows = [
  ["border-collapse:collapse", "border-collapse:collapse;"],
  ["border-collapse:separate", "border-collapse:separate;"],
  ["border-collapse:inherit", "border-collapse:inherit;"],
  ["border-collapse:initial", "border-collapse:initial;"],
  ["border-collapse:revert", "border-collapse:revert;"],
  ["border-collapse:revert-layer", "border-collapse:revert-layer;"],
  ["border-collapse:unset", "border-collapse:unset;"],
  ["border-collapse", "border-collapse:collapse;"],
  ["border-separate", "border-collapse:separate;"],
] as const;

const borderCollapseGroups: RuleTokenGroup[] = [
  {
    title: "border-collapse",
    rows: borderCollapseRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

function TableSample({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div style={tableSample}>
      <p style={sampleLabel}>{label}</p>
      {children}
    </div>
  );
}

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
      <div style={ruleStack}>
        <RuleExample label="border-collapse:" note="Border collapse utilities choose whether table cell borders merge or stay separate. Bare `border-collapse` and `border-separate` are included below.">
          <RuleTokenGroups groups={borderCollapseGroups} anchorPrefix="table-border-collapse" />
        </RuleExample>

        <DemoSection label="border-collapse / border-separate" note="The demo keeps the same cell borders and changes only the table border model.">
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
        </DemoSection>
      </div>
    </DemoCanvas>
  );
}

export function BorderSpacingDemo() {
  return (
    <DemoCanvas title="border-spacing" intro="Sets the distance between separated table cell borders, either uniformly or per axis.">
      <DemoSection label="border-spacing:*" note="border-spacing only has an effect while the table uses separate borders.">
        <div style={ruleStack}>
          <RuleGuidanceList
            anchorPrefix="table-border-spacing"
            rows={[
              {
                className: "border-spacing:2x",
                guidance: "Use for a uniform cell gutter when every row and column should breathe equally.",
                css: "--T-bsp-x:var(--spacing-2x);--T-bsp-y:var(--spacing-2x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);",
              },
              {
                className: "border-spacing-x:4x",
                guidance: "Use when columns need more horizontal separation than rows.",
                css: "--T-bsp-x:var(--spacing-4x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);",
              },
              {
                className: "border-spacing-y:1x",
                guidance: "Use to keep rows tight while another class controls the horizontal gap.",
                css: "--T-bsp-y:var(--spacing-1x);border-spacing:var(--T-bsp-x, 0) var(--T-bsp-y, 0);",
              },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TableLayoutDemo() {
  return (
    <DemoCanvas title="table-layout" intro="Controls whether column sizing is content-driven or fixed from the table and first row.">
      <DemoSection label="table-layout:*" note="Both tables have the same width; fixed layout ignores the long cell when assigning columns.">
        <div style={ruleStack}>
          <RuleGuidanceList
            anchorPrefix="table-layout"
            rows={[
              { className: "table-layout:fixed", guidance: "Use when predictable column widths matter more than fitting every cell's content.", css: "table-layout:fixed;" },
              { className: "table-layout:auto", guidance: "Use when columns should expand based on their content.", css: "table-layout:auto;" },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CaptionSideDemo() {
  return (
    <DemoCanvas title="caption-side" intro="Places the table caption above or below the table.">
      <DemoSection label="caption-side:*" note="The caption element is identical; only caption-side changes where it is laid out.">
        <div style={ruleStack}>
          <RuleGuidanceList
            anchorPrefix="caption-side"
            rows={[
              { className: "caption-side:top", guidance: "Use for the conventional title above a table.", css: "caption-side:top;" },
              { className: "caption-side:bottom", guidance: "Use when a caption should read as a note or summary after the rows.", css: "caption-side:bottom;" },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function EmptyCellsDemo() {
  return (
    <DemoCanvas title="empty-cells" intro="Controls whether empty table cells still draw their borders and background.">
      <DemoSection label="cells-empty:*" note="The second row has an intentionally empty cell so the property has something to affect.">
        <div style={ruleStack}>
          <RuleGuidanceList
            anchorPrefix="empty-cells"
            rows={[
              { className: "cells-empty:show", guidance: "Use when empty cells should still preserve the visible grid.", css: "empty-cells:show;" },
              { className: "cells-empty:hide", guidance: "Use when blank cells should disappear from the table's visual grid.", css: "empty-cells:hide;" },
            ]}
          />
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
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
