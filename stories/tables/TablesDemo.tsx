import type { CSSProperties, ReactNode } from "react";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { LabeledSample as TableSample } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, type RuleReferenceGroup, rulePreviewRow } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";

const cell: CSSProperties = { border: "1px solid #5eead4", padding: "6px 10px", background: "#fff" };
const caption: CSSProperties = { padding: 4, color: "#71717a" };
const spacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
type TableExampleGroup = CoreExampleGroup<ReactNode>;

function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function referenceRows(rows: readonly RuleGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly RuleGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(tokenValue(row.className)));
}

function rowsByClassName(rows: readonly RuleGuidanceRow[], classNames: readonly string[]) {
  const classNameSet = new Set(classNames);
  return rows.filter((row) => classNameSet.has(row.className));
}

function keywordTokenReference(anchorPrefix: string, rows: readonly RuleGuidanceRow[], cssKeywordValues: readonly string[], supportedFormClassNames: readonly string[] = []) {
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const supportedFormRows = rowsByClassName(rows, supportedFormClassNames);
  const globalKeywordRows = rows.filter((row) => !cssKeywordRows.includes(row) && !supportedFormRows.includes(row));
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    },
  ];

  if (supportedFormRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedFormRows),
    });
  }

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

function TableCoreExamples({ groups, sourceHint }: { groups: readonly TableExampleGroup[]; sourceHint?: string }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-table-example-list" renderSamples={(group) => <div style={rulePreviewRow}>{group.samples}</div>} rowAttribute="data-table-example-row" sourceHint={sourceHint} />;
}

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

const borderSpacingSourceHint = [
  "border-spacing:1x border-spacing:2x border-spacing:3x border-spacing:4x border-spacing:5x border-spacing:6x border-spacing:7x border-spacing:8x border-spacing:9x",
  "border-spacing-x:1x border-spacing-x:2x border-spacing-x:3x border-spacing-x:4x border-spacing-x:5x border-spacing-x:6x border-spacing-x:7x border-spacing-x:8x border-spacing-x:9x",
  "border-spacing-y:1x border-spacing-y:2x border-spacing-y:3x border-spacing-y:4x border-spacing-y:5x border-spacing-y:6x border-spacing-y:7x border-spacing-y:8x border-spacing-y:9x",
].join(" ");

function TableLayoutTokenReference() {
  return keywordTokenReference("table-layout", tableLayoutRows, ["auto", "fixed"]);
}

function BorderCollapseTokenReference() {
  return keywordTokenReference("table-border-collapse", borderCollapseRows, ["collapse", "separate"], ["border-collapse", "border-separate"]);
}

function BorderSpacingTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: "border-spacing",
      dataValue: "border-spacing",
      rows: referenceRows(
        rowsByClassName(
          borderSpacingRows,
          spacingValues.map((value) => `border-spacing:${value}`),
        ),
      ),
      tokenColumns: 3,
    },
    {
      title: "border-spacing-x",
      dataValue: "border-spacing-x",
      rows: referenceRows(
        rowsByClassName(
          borderSpacingRows,
          spacingValues.map((value) => `border-spacing-x:${value}`),
        ),
      ),
      tokenColumns: 3,
    },
    {
      title: "border-spacing-y",
      dataValue: "border-spacing-y",
      rows: referenceRows(
        rowsByClassName(
          borderSpacingRows,
          spacingValues.map((value) => `border-spacing-y:${value}`),
        ),
      ),
      tokenColumns: 3,
    },
  ];

  return <TokenReferenceGroups anchorPrefix="table-border-spacing" groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

function CaptionSideTokenReference() {
  return keywordTokenReference("caption-side", captionSideRows, ["top", "bottom", "inline-start", "inline-end"]);
}

function EmptyCellsTokenReference() {
  return keywordTokenReference("empty-cells", emptyCellsRows, ["show", "hide"]);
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
    <DemoCanvasWithReference
      title="border-collapse"
      intro="Controls whether adjacent table cell borders collapse into a shared line or stay separated."
      examplesNote="Core table border-collapse forms: CSS keywords and TeaCSS bare shorthands."
      reference={<BorderCollapseTokenReference />}
      referenceNote="CSS keywords, TeaCSS-supported bare forms, and global keywords for border-collapse."
    >
      <TableCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Use the explicit property form when you want the class to read like the CSS declaration.",
            samples: [
              <TableSample key="collapse" label="border-collapse:collapse">
                <table className="border-collapse:collapse">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="separate" label="border-collapse:separate">
                <table className="border-collapse:separate border-spacing:2x">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
          {
            title: "TeaCSS bare forms",
            note: "The bare shorthands cover the two common table border modes while keeping the emitted CSS predictable.",
            samples: [
              <TableSample key="bare-collapse" label="border-collapse">
                <table className="border-collapse">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="bare-separate" label="border-separate">
                <table className="border-separate border-spacing:2x">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function BorderSpacingDemo() {
  return (
    <DemoCanvasWithReference
      title="border-spacing"
      intro="Sets the distance between separated table cell borders, either uniformly or per axis."
      examplesNote="Core border-spacing forms: all-axis spacing and per-axis spacing."
      reference={<BorderSpacingTokenReference />}
      referenceNote="Theme spacing tokens for border-spacing, border-spacing-x, and border-spacing-y."
    >
      <TableCoreExamples
        sourceHint={borderSpacingSourceHint}
        groups={[
          {
            title: "All axes",
            note: "border-spacing only has an effect while the table uses separate borders.",
            samples: [
              <TableSample key="uniform-2x" label="border-spacing:2x">
                <table className="border-separate border-spacing:2x">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="uniform-4x" label="border-spacing:4x">
                <table className="border-separate border-spacing:4x">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
          {
            title: "Per-axis spacing",
            note: "Combine x/y utilities when columns and rows need different rhythm.",
            samples: [
              <TableSample key="x4-y1" label="border-spacing-x:4x border-spacing-y:1x">
                <table className="border-separate border-spacing-x:4x border-spacing-y:1x">
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function TableLayoutDemo() {
  return (
    <DemoCanvasWithReference
      title="table-layout"
      intro="Controls whether column sizing is content-driven or fixed from the table and first row."
      examplesNote="Core table-layout forms: fixed and auto column sizing."
      reference={<TableLayoutTokenReference />}
      referenceNote="CSS keywords and global keywords for table-layout."
    >
      <TableCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "Both tables have the same width; fixed layout ignores the long cell when assigning columns.",
            samples: [
              <TableSample key="fixed" label="table-layout:fixed">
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
              </TableSample>,
              <TableSample key="auto" label="table-layout:auto">
                <table className="border-collapse table-layout:auto" style={{ width: 320 }}>
                  <tbody>
                    <tr>
                      <td style={cell}>A</td>
                      <td style={cell}>A very long cell that widens this column to fit</td>
                    </tr>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function CaptionSideDemo() {
  return (
    <DemoCanvasWithReference title="caption-side" intro="Places the table caption above or below the table." examplesNote="Core caption-side forms: block-axis and inline-axis caption placement." reference={<CaptionSideTokenReference />} referenceNote="CSS keywords and global keywords for caption-side.">
      <TableCoreExamples
        groups={[
          {
            title: "Block-axis captions",
            note: "The caption element is identical; only caption-side changes where it is laid out.",
            samples: [
              <TableSample key="top" label="caption-side:top">
                <table className="border-collapse caption-side:top">
                  <caption style={caption}>Produce</caption>
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="bottom" label="caption-side:bottom">
                <table className="border-collapse caption-side:bottom">
                  <caption style={caption}>Produce</caption>
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
          {
            title: "Inline-axis captions",
            note: "Inline-side values follow the current writing mode when a browser supports them.",
            samples: [
              <TableSample key="inline-start" label="caption-side:inline-start">
                <table className="border-collapse caption-side:inline-start">
                  <caption style={caption}>Produce</caption>
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="inline-end" label="caption-side:inline-end">
                <table className="border-collapse caption-side:inline-end">
                  <caption style={caption}>Produce</caption>
                  <tbody>
                    <ProduceRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function EmptyCellsDemo() {
  return (
    <DemoCanvasWithReference title="empty-cells" intro="Controls whether empty table cells still draw their borders and background." examplesNote="Core empty-cells forms: show or hide intentionally empty cells." reference={<EmptyCellsTokenReference />} referenceNote="CSS keywords and global keywords for empty-cells.">
      <TableCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "The second row has an intentionally empty cell so the property has something to affect.",
            samples: [
              <TableSample key="show" label="cells-empty:show">
                <table className="border-separate border-spacing:2x cells-empty:show">
                  <tbody>
                    <GappyRows />
                  </tbody>
                </table>
              </TableSample>,
              <TableSample key="hide" label="cells-empty:hide">
                <table className="border-separate border-spacing:2x cells-empty:hide">
                  <tbody>
                    <GappyRows />
                  </tbody>
                </table>
              </TableSample>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
