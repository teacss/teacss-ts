import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, demoCompactFrameClassName as frameClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { groupPaletteRows } from "../_shared/PaletteReference";
import type { RuleReferenceGroup, RuleReferenceSubgroup } from "../_shared/RuleTokenGallery";
import { standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows, rowsByValue } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const guttersTable = tables.gutters as GeneratedVocabTable;

const cellClassName = "d:grid place-items:center box-sizing:border-box min-w:[42px] min-h:[32px] bg-color:[color-mix(in_oklab,Canvas_82%,currentColor_18%)] border:[1px_solid_color-mix(in_oklab,currentColor_13%,transparent)] font-size:[11px] font-family:mono";
const boardClassName = `${frameClassName} d:grid grid-columns:[repeat(3,42px)] grid-rows:[repeat(3,32px)] gap:3x w:max`;
const boardGuideStyle: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, transparent 0 42px, var(--preview-column-rule) 42px 54px, transparent 54px 96px, var(--preview-column-rule-alt) 96px 108px, transparent 108px), linear-gradient(to bottom, transparent 0 32px, var(--preview-row-rule) 32px 44px, transparent 44px 76px, var(--preview-row-rule-alt) 76px 88px, transparent 88px)",
};
const boardPaddingPx = 8;
const boardContentWidthPx = 150;
const boardContentHeightPx = 120;
const boardRuleThicknessPx = 12;
const defaultRuleLineWidthPx = 2;
const defaultRuleLineOffsetPx = boardRuleThicknessPx / 2 - defaultRuleLineWidthPx / 2;
const boardColumnRuleX = [42, 96] as const;
const boardRowRuleY = [32, 76] as const;
const breakOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const breakLineStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "999px",
};
const breakJunctionStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "999px",
  backgroundColor: "var(--preview-junction-rule)",
};
const colorOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const colorLineStyle: CSSProperties = {
  position: "absolute",
};
const insetOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const insetLineStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "999px",
};
const insetJunctionStyle: CSSProperties = {
  position: "absolute",
  borderStyle: "solid",
  borderWidth: "2px",
  borderRadius: "3px",
  backgroundColor: "color-mix(in oklab, Canvas 72%, transparent)",
};
const overlapOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const overlapLineStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "2px",
};
const styleOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const styleLineStyle: CSSProperties = {
  position: "absolute",
};
const styleLineWidthPx = defaultRuleLineWidthPx;
const styleLineOffsetPx = defaultRuleLineOffsetPx;
const widthOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const widthLineStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "999px",
};
const visibilityOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: `${boardPaddingPx}px`,
  pointerEvents: "none",
};
const visibilitySegmentStyle: CSSProperties = {
  position: "absolute",
  borderRadius: "2px",
};
const visibilityColumnSegments = [
  { key: "start", top: 0, height: 32 },
  { key: "center", top: 44, height: 32 },
  { key: "end", top: 88, height: 32 },
] as const;
const visibilityRowSegments = [
  { key: "start", left: 0, width: 42 },
  { key: "center", left: 54, width: 42 },
  { key: "end", left: 108, width: 42 },
] as const;

type BoardCell = {
  key: string;
  label: ReactNode;
  style?: CSSProperties;
};

const defaultBoardCells: BoardCell[] = Array.from({ length: 9 }, (_, index) => ({ key: `cell-${index}`, label: index + 1 }));
const breakBoardCells = [
  { key: "span-inline-start", label: "1-2", style: { gridColumn: "1 / span 2", gridRow: "1" } },
  { key: "inline-end", label: "3", style: { gridColumn: "3", gridRow: "1" } },
  { key: "span-block-start", label: "4/7", style: { gridColumn: "1", gridRow: "2 / span 2" } },
  { key: "center", label: "5", style: { gridColumn: "2", gridRow: "2" } },
  { key: "block-middle-end", label: "6", style: { gridColumn: "3", gridRow: "2" } },
  { key: "span-inline-end", label: "8-9", style: { gridColumn: "2 / span 2", gridRow: "3" } },
] satisfies BoardCell[];

const breakTokens = {
  rule: ["rule-break:normal", "rule-break:none", "rule-break:intersection"] as const,
  column: ["rule-column-break:normal", "rule-column-break:none", "rule-column-break:intersection"] as const,
  row: ["rule-row-break:normal", "rule-row-break:none", "rule-row-break:intersection"] as const,
};

const insetTokens = {
  rule: ["rule-inset:2", "rule-inset:1x", "rule-inset:[2px_4px/6px_8px]", "rule-inset:$inset"] as const,
  column: ["rule-column-inset:[2px_4px/6px_8px]", "rule-column-inset:$inset"] as const,
  row: ["rule-row-inset:[2px_4px/6px_8px]", "rule-row-inset:$inset"] as const,
};

const visibilityItemsTokens = {
  rule: ["rule-vis:normal", "rule-vis:all", "rule-vis:around", "rule-vis:between", "rule-vis:$visibility"] as const,
  column: ["rule-column-vis:normal", "rule-column-vis:all", "rule-column-vis:around", "rule-column-vis:between", "rule-column-vis:$visibility"] as const,
  row: ["rule-row-vis:normal", "rule-row-vis:all", "rule-row-vis:around", "rule-row-vis:between", "rule-row-vis:$visibility"] as const,
};

const styleTokens = {
  rule: ["rule-style:solid", "rule-style:dashed", "rule-style:dotted", "rule-style:[solid,_dashed]", "rule-style:$ruleStyle"] as const,
  column: ["rule-column-style:dashed", "rule-column-style:[solid,_dashed]", "rule-column-style:$ruleStyle"] as const,
  row: ["rule-row-style:dotted", "rule-row-style:[repeat(auto,_solid,_dashed)]", "rule-row-style:$ruleStyle"] as const,
};

const widthTokens = {
  rule: ["rule-width:thin", "rule-width:medium", "rule-width:thick", "rule-width:2", "rule-width:[1px,_2px]", "rule-width:$ruleWidth"] as const,
  column: ["rule-column-width:2", "rule-column-width:[1px,_2px]", "rule-column-width:$ruleWidth"] as const,
  row: ["rule-row-width:thick", "rule-row-width:[repeat(2,_1px,_3px)]", "rule-row-width:$ruleWidth"] as const,
};

const overlapTokens = ["rule-overlap:row-over-column", "rule-overlap:column-over-row"] as const;
const gutterReferenceScope = "data-gutter-color-token-reference";
const gutterColorReferenceCss = tokenReferenceNaturalColumnsCss(gutterReferenceScope, 6);
const activeRuleGuide = "rgba(15, 118, 110, 0.62)";
const inactiveRuleGuide = "transparent";
const styleRuleGuide = "rgba(15, 118, 110, 0.72)";
const widthRuleGuide = "rgba(15, 118, 110, 0.72)";
const visibilityRuleGuide = "rgba(15, 118, 110, 0.72)";
const normalVisibilityGuide = "rgba(15, 118, 110, 0.42)";
const defaultGapRuleGuide = "var(--color-border, #D9D9D9)";
const defaultGapRuleLineWidthPx = 1;
const redRuleGuide = "rgba(220, 38, 38, 0.72)";
const blueRuleGuide = "rgba(37, 99, 235, 0.72)";
const variableRuleGuide = "rgba(8, 145, 178, 0.72)";
const currentRuleGuide = "color-mix(in oklab, currentColor 72%, transparent)";
const normalBreakGuide = "rgba(15, 118, 110, 0.42)";
const continuousBreakGuide = "rgba(15, 118, 110, 0.82)";

type RuleAxis = "rule" | "column" | "row";

type RuleLineStyle = "dashed" | "dotted" | "double" | "solid";

type RulePreview = {
  axis: RuleAxis;
  color?: string;
  lineStyle?: RuleLineStyle;
  width?: number;
};

type BreakMode = "intersection" | "none" | "normal";

type BreakPreview = {
  axis: RuleAxis;
  color?: string;
  junctionColor?: string;
  mode: BreakMode;
  width?: number;
};

type ColorPreview = {
  axis: RuleAxis;
  primaryColor: string;
  secondaryColor?: string;
  width?: number;
};

type InsetPreview = {
  axis: RuleAxis;
  capInset: number;
  color?: string;
  junctionInset?: number;
};

type OverlapAxis = "column" | "row";

type OverlapPreview = {
  columnColor: string;
  rowColor: string;
  topAxis: OverlapAxis;
};

type StylePreview = {
  axis: RuleAxis;
  color?: string;
  primaryStyle: RuleLineStyle;
  secondaryStyle?: RuleLineStyle;
};

type WidthPreview = {
  axis: RuleAxis;
  color?: string;
  primaryWidth: number;
  secondaryWidth?: number;
};

type VisibilityItemsMode = "all" | "around" | "between" | "normal";

type VisibilityItemsPreview = {
  axis: RuleAxis;
  color?: string;
  mode: VisibilityItemsMode;
};

type GapExampleLayout = "break" | "color" | "inset" | "overlap" | "rule" | "style" | "visibility" | "width";

type GapExampleSample = {
  token: string;
  breakPreview?: BreakPreview;
  colorPreview?: ColorPreview;
  columnColor?: string;
  columnColorAlt?: string;
  insetPreview?: InsetPreview;
  junctionColor?: string;
  layout?: GapExampleLayout;
  overlapPreview?: OverlapPreview;
  rowColor?: string;
  rowColorAlt?: string;
  mode?: string;
  rulePreview?: RulePreview;
  stylePreview?: StylePreview;
  visibilityPreview?: VisibilityItemsPreview;
  widthPreview?: WidthPreview;
};

type GapExampleGroup = CoreExampleGroup<GapExampleSample>;

function cssPropertyFromRow(row: GeneratedGuidanceRow) {
  return row.css?.match(/^([^:;]+):/)?.[1];
}

const gutterReferenceRow = standardGeneratedReferenceRow;

function colorReferenceRow(property: string, value: string, cssValue: string, guidance: ReactNode) {
  return gutterReferenceRow(`${property}:${value}`, `${property}:${cssValue};`, guidance);
}

function propertyFromToken(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(0, colonIndex);
}

function gutterGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property.endsWith("-rule-break")) {
    if (value === "normal") return "Lets the browser choose where gap decoration segments break.";
    if (value === "none") return "Keeps the decoration continuous behind spanning items.";
    if (value === "intersection") return "Breaks decoration segments at row and column intersections.";
  }

  if (property === "rule" || property === "rule-column" || property === "rule-row") {
    if (value === property) return "Bare shorthand: turns on the default gap decoration rule for that direction.";
    if (value.startsWith("[")) return "Uses bracket syntax for a gap-rule shorthand list.";
    if (value.startsWith("$")) return "Reads the gap-rule shorthand list from a value-side CSS variable.";
  }

  if (property.includes("rule-inset")) {
    if (value === "overlap-join") return "Extends the inset through joined decoration overlaps.";
    if (value === "0" || value === "1" || value === "2") return `Uses ${value} from the spacing scale for the gap decoration inset.`;
    if (value === "1x") return "Uses the 1x spacing theme token for the gap decoration inset.";
    if (value.startsWith("[")) return "Uses bracket syntax for a cap and optional junction inset list.";
    if (value.startsWith("$")) return "Reads the inset value from a value-side CSS variable.";
  }

  if (property.endsWith("-vis")) {
    if (value === "normal") return "Uses the default item visibility behavior for gap decorations.";
    if (value === "all") return "Keeps gap decorations visible for every item boundary.";
    if (value === "around") return "Shows gap decorations around visible item groups.";
    if (value === "between") return "Shows gap decorations only between visible item groups.";
    if (value.startsWith("$")) return "Reads the visibility item mode from a value-side CSS variable.";
  }

  if (property === "rule-overlap") {
    if (value === "row-over-column") return "Paints row-direction gap decorations above column-direction decorations.";
    if (value === "column-over-row") return "Paints column-direction gap decorations above row-direction decorations.";
  }

  if (property.endsWith("-rule-color")) {
    if (value === "transparent") return "Makes the gap decoration color transparent.";
    if (value === "current") return "Uses currentColor so the decoration follows text color.";
    if (value === "black" || value === "white") return `Uses literal ${value} for the gap decoration color.`;
    if (value.startsWith("[")) return "Uses bracket syntax for a color list or repeat() color pattern.";
    if (value.startsWith("$")) return "Reads the color list from a value-side CSS variable.";
    if ((cssNamedColors as ReadonlySet<string>).has(value)) return `Passes the CSS ${value} color keyword through.`;
    return `Uses the ${value} palette color for the gap decoration.`;
  }

  if (property.endsWith("-rule-style")) {
    if (value.startsWith("[")) return "Uses bracket syntax for a comma-separated style list or repeat() style pattern.";
    if (value.startsWith("$")) return "Reads the style list from a value-side CSS variable.";
    return `Sets the gap decoration style to ${value}.`;
  }

  if (property.endsWith("-rule-width")) {
    if (value === "thin" || value === "medium" || value === "thick") return `Uses the CSS ${value} line width keyword.`;
    if (value === "1" || value === "2") return `Sets a ${value}px gap decoration width.`;
    if (value.startsWith("[")) return "Uses bracket syntax for a comma-separated width list or repeat() width pattern.";
    if (value.startsWith("$")) return "Reads the width list from a value-side CSS variable.";
  }

  return `Sets ${property} to ${value}.`;
}

function rowsForGutter(property: string) {
  return rowsForGeneratedGuidance(guttersTable, property, (value, className) => gutterGuidance(propertyFromToken(className), value));
}

function cssPropertyReferenceSections(rows: readonly GeneratedGuidanceRow[]): RuleReferenceSubgroup[] {
  const grouped = new Map<string, GeneratedGuidanceRow[]>();

  for (const row of rows) {
    const property = cssPropertyFromRow(row);
    if (!property) continue;
    const propertyRows = grouped.get(property);
    if (propertyRows) propertyRows.push(row);
    else grouped.set(property, [row]);
  }

  return Array.from(grouped, ([property, propertyRows]) => ({
    title: property,
    dataValue: property,
    rows: referenceRows(propertyRows),
  }));
}

function gutterReferenceGroup(title: string, dataValue: string, rows: readonly GeneratedGuidanceRow[], tokenColumns?: number): RuleReferenceGroup | null {
  if (!rows.length) return null;
  const sections = cssPropertyReferenceSections(rows);
  if (sections.length <= 1) return { title, dataValue, rows: referenceRows(rows), tokenColumns };
  return { title, dataValue, rows: [], sections, tokenColumns };
}

function colorPaletteGroups(property: string) {
  return groupPaletteRows(rowsForGutter(property));
}

function GutterColorTokenReference({ property }: { property: string }) {
  const paletteGroups = colorPaletteGroups(property);
  const cssKeywordRows = [
    ...paletteGroups.special.filter((row) => !row.value.startsWith("[") && !row.value.startsWith("$") && !row.value.includes("/") && !isGlobalKeywordValue(row.value)),
    ...Array.from(cssNamedColors)
      .filter((value) => !paletteGroups.special.some((row) => row.value === value))
      .map((value) => colorReferenceRow(property, value, value, `Passes the CSS ${value} color keyword through as a gap decoration color.`)),
  ];
  const supportedFormRows = paletteGroups.special.filter((row) => row.value.startsWith("[") || row.value.startsWith("$") || row.value.includes("/"));
  const globalKeywordRows = paletteGroups.special.filter((row) => isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [
    ...paletteGroups.palettes.map((group) => {
      const sections = cssPropertyReferenceSections(group.rows);
      return sections.length <= 1
        ? {
            title: group.family,
            dataValue: group.family,
            hideTitle: true,
            rows: referenceRows(group.rows),
            tokenColumns: 6,
          }
        : {
            title: group.family,
            dataValue: group.family,
            hideTitle: true,
            rows: [],
            sections,
            tokenColumns: 6,
          };
    }),
    gutterReferenceGroup(tokenReferenceTitles.cssColorKeywords, "css-color-keywords", cssKeywordRows),
    gutterReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", supportedFormRows),
    gutterReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", globalKeywordRows),
  ].filter((group): group is RuleReferenceGroup => group != null);

  return <TokenReferenceGroups anchorPrefix={property} css={gutterColorReferenceCss} groupDataAttribute="data-family" groups={groups} scopeAttribute={gutterReferenceScope} title={tokenReferenceTitles.themeTokens} />;
}

function GutterTokenReference({ cssKeywordValues, property, themeTokenValues = [] }: { cssKeywordValues: readonly string[]; property: string; themeTokenValues?: readonly string[] }) {
  const rows = rowsForGutter(property);
  const usedValues = new Set([...cssKeywordValues, ...themeTokenValues]);
  const globalKeywordRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const supportedFormRows = rows.filter((row) => !usedValues.has(row.value) && !isGlobalKeywordValue(row.value));
  const groups = [
    themeTokenValues.length ? gutterReferenceGroup(tokenReferenceTitles.themeTokens, "theme-tokens", rowsByValue(rows, themeTokenValues)) : null,
    cssKeywordValues.length ? gutterReferenceGroup(tokenReferenceTitles.cssKeywords, "css-keywords", rowsByValue(rows, cssKeywordValues)) : null,
    gutterReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", supportedFormRows),
    gutterReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", globalKeywordRows),
  ].filter((group): group is RuleReferenceGroup => group != null);

  return <TokenReferenceGroups anchorPrefix={property} groups={groups} />;
}

function GutterCoreExamples({ groups }: { groups: readonly GapExampleGroup[] }) {
  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-gutter-example-list"
      renderSamples={(group) => (
        <div className={demoSampleGridClassName}>
          {group.samples.map((sample) => (
            <LabeledSample key={sample.token} label={sample.token}>
              <GapBoard
                token={sample.token}
                breakPreview={sample.breakPreview}
                colorPreview={sample.colorPreview}
                columnColor={sample.columnColor}
                columnColorAlt={sample.columnColorAlt}
                rowColor={sample.rowColor}
                rowColorAlt={sample.rowColorAlt}
                insetPreview={sample.insetPreview}
                junctionColor={sample.junctionColor}
                layout={sample.layout}
                mode={sample.mode}
                overlapPreview={sample.overlapPreview}
                rulePreview={sample.rulePreview}
                stylePreview={sample.stylePreview}
                visibilityPreview={sample.visibilityPreview}
                widthPreview={sample.widthPreview}
              />
            </LabeledSample>
          ))}
        </div>
      )}
      rowAttribute="data-gutter-example-row"
    />
  );
}

export function GapsSourceScanAnchors() {
  return (
    <span hidden>
      <span className="rule-break:normal rule-break:none rule-break:intersection rule-column-break:normal rule-column-break:none rule-column-break:intersection rule-row-break:normal rule-row-break:none rule-row-break:intersection" />
      <span className="rule rule:$rule rule:[2px_solid_red] rule-column:[2px_solid_red] rule-column:[thin_dashed_currentColor] rule-row:[thin_dashed_currentColor] rule-row:[repeat(2,_1px_solid_red,_3px_dotted_blue)]" />
      <span className="rule-inset:2 rule-inset:1x rule-inset:[2px_4px/6px_8px] rule-column-inset:2 rule-column-inset:[2px_4px/6px_8px] rule-row-inset:2 rule-row-inset:[2px_4px/6px_8px]" />
      <span className="rule-inset-cap:2 rule-inset-cap:[2px_4px] rule-inset-cap:[10%] rule-inset-cap:$inset rule-column-inset-cap:2 rule-row-inset-cap:$inset rule-column-inset-cap-start:2 rule-column-inset-cap-start:[10%] rule-column-inset-cap-start:$inset rule-row-inset-cap-start:[10%] rule-column-inset-cap-end:2 rule-column-inset-cap-end:[10%] rule-column-inset-cap-end:$inset rule-row-inset-cap-end:[-5px] rule-inset-junction:2 rule-inset-junction:[10%] rule-inset-junction:$inset rule-column-inset-junction:[2px_4px] rule-row-inset-junction:$inset rule-column-inset-junction-start:2 rule-row-inset-junction-start:2 rule-row-inset-junction-start:[10%] rule-row-inset-junction-start:$inset rule-column-inset-junction-end:2 rule-column-inset-junction-end:[-5px] rule-row-inset-junction-end:2 rule-row-inset-junction-end:[10%] rule-row-inset-junction-end:$inset rule-inset-start:2 rule-inset-start:[10%] rule-inset-start:$inset rule-column-inset-start:[10%] rule-row-inset-start:$inset rule-inset-end:2 rule-inset-end:[10%] rule-inset-end:$inset rule-column-inset-end:[10%] rule-row-inset-end:$inset" />
      <span className="rule-vis:normal rule-vis:all rule-vis:around rule-vis:between rule-vis:$visibility rule-column-vis:normal rule-column-vis:all rule-column-vis:around rule-column-vis:between rule-column-vis:$visibility rule-row-vis:normal rule-row-vis:all rule-row-vis:around rule-row-vis:between rule-row-vis:$visibility" />
      <span className="rule-overlap:row-over-column rule-overlap:column-over-row" />
      <span className="rule-color:red-800 rule-color:$ruleColor rule-color:[red,_blue] rule-column-color:red-800 rule-column-color:[red,_blue] rule-row-color:blue-800 rule-row-color:[repeat(2,_red,_blue)]" />
      <span className="rule-style:solid rule-style:dashed rule-style:dotted rule-style:[solid,_dashed] rule-column-style:dashed rule-column-style:[solid,_dashed] rule-row-style:dotted rule-row-style:[repeat(auto,_solid,_dashed)]" />
      <span className="rule-width:thin rule-width:medium rule-width:thick rule-width:2 rule-width:[1px,_2px] rule-width:$ruleWidth rule-column-width:2 rule-column-width:[1px,_2px] rule-column-width:$ruleWidth rule-row-width:thick rule-row-width:[repeat(2,_1px,_3px)] rule-row-width:$ruleWidth" />
    </span>
  );
}

function ruleGuide(axis: RuleAxis, width = defaultGapRuleLineWidthPx, lineStyle: RuleLineStyle = "solid", color = defaultGapRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "rule",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
    rulePreview: { axis, color, lineStyle, width },
  };
}

function RuleShorthandOverlay({ preview }: { preview: RulePreview }) {
  const lineStyle = preview.lineStyle ?? "solid";
  const lineWidth = preview.width ?? defaultGapRuleLineWidthPx;
  const lineOffset = boardRuleThicknessPx / 2 - lineWidth / 2;
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";

  return (
    <span aria-hidden data-rule-axis={preview.axis} style={styleOverlayStyle}>
      {showColumn
        ? boardColumnRuleX.map((left) => (
            <span key={`column-${left}`} data-rule-line="column" data-rule-style={lineStyle} data-rule-width={lineWidth} style={{ ...styleLineStyle, left: left + lineOffset, top: 0, height: boardContentHeightPx, borderLeftColor: "var(--preview-rule)", borderLeftStyle: lineStyle, borderLeftWidth: lineWidth }} />
          ))
        : null}
      {showRow
        ? boardRowRuleY.map((top) => (
            <span key={`row-${top}`} data-rule-line="row" data-rule-style={lineStyle} data-rule-width={lineWidth} style={{ ...styleLineStyle, left: 0, top: top + lineOffset, width: boardContentWidthPx, borderTopColor: "var(--preview-rule)", borderTopStyle: lineStyle, borderTopWidth: lineWidth }} />
          ))
        : null}
    </span>
  );
}

function breakGuide(axis: RuleAxis, mode: BreakMode, color = mode === "normal" ? normalBreakGuide : activeRuleGuide, junctionColor = mode === "intersection" ? redRuleGuide : inactiveRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    breakPreview: { axis, color, junctionColor, mode, width: defaultRuleLineWidthPx },
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    junctionColor,
    layout: "break",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
  };
}

function RuleBreakOverlay({ preview }: { preview: BreakPreview }) {
  const lineWidth = preview.width ?? defaultRuleLineWidthPx;
  const lineOffset = boardRuleThicknessPx / 2 - lineWidth / 2;
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";
  const continuous = preview.mode === "none";
  const junctionSize = 6;
  const junctionOffset = boardRuleThicknessPx / 2 - junctionSize / 2;

  return (
    <span aria-hidden data-break-axis={preview.axis} data-break-mode={preview.mode} data-break-width={lineWidth} style={breakOverlayStyle}>
      {showColumn
        ? boardColumnRuleX.flatMap((left) => {
            if (continuous) {
              return <span key={`column-${left}`} data-break-line="column" style={{ ...breakLineStyle, left: left + lineOffset, top: 0, width: lineWidth, height: boardContentHeightPx, backgroundColor: "var(--preview-break-rule)" }} />;
            }
            return visibilityColumnSegments.map((segment) => (
              <span key={`column-${left}-${segment.key}`} data-break-line="column" data-break-segment={segment.key} style={{ ...breakLineStyle, left: left + lineOffset, top: segment.top, width: lineWidth, height: segment.height, backgroundColor: "var(--preview-break-rule)" }} />
            ));
          })
        : null}
      {showRow
        ? boardRowRuleY.flatMap((top) => {
            if (continuous) {
              return <span key={`row-${top}`} data-break-line="row" style={{ ...breakLineStyle, left: 0, top: top + lineOffset, width: boardContentWidthPx, height: lineWidth, backgroundColor: "var(--preview-break-rule)" }} />;
            }
            return visibilityRowSegments.map((segment) => <span key={`row-${top}-${segment.key}`} data-break-line="row" data-break-segment={segment.key} style={{ ...breakLineStyle, left: segment.left, top: top + lineOffset, width: segment.width, height: lineWidth, backgroundColor: "var(--preview-break-rule)" }} />);
          })
        : null}
      {preview.mode === "intersection" && showColumn && showRow
        ? boardColumnRuleX.flatMap((left) => boardRowRuleY.map((top) => <span key={`junction-${left}-${top}`} data-break-junction="" style={{ ...breakJunctionStyle, left: left + junctionOffset, top: top + junctionOffset, width: junctionSize, height: junctionSize }} />))
        : null}
    </span>
  );
}

function colorGuide(axis: RuleAxis, primaryColor: string, secondaryColor = primaryColor): Omit<GapExampleSample, "mode" | "token"> {
  return {
    colorPreview: { axis, primaryColor, secondaryColor, width: defaultRuleLineWidthPx },
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "color",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
  };
}

function colorVarForLine(index: number) {
  return index === 0 ? "var(--preview-color-primary)" : "var(--preview-color-secondary)";
}

function RuleColorOverlay({ preview }: { preview: ColorPreview }) {
  const lineWidth = preview.width ?? defaultRuleLineWidthPx;
  const lineOffset = boardRuleThicknessPx / 2 - lineWidth / 2;
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";

  return (
    <span aria-hidden data-color-axis={preview.axis} data-color-width={lineWidth} style={colorOverlayStyle}>
      {showColumn ? boardColumnRuleX.map((left, index) => <span key={`column-${left}`} data-color-line="column" style={{ ...colorLineStyle, left: left + lineOffset, top: 0, height: boardContentHeightPx, borderLeftColor: colorVarForLine(index), borderLeftStyle: "solid", borderLeftWidth: lineWidth }} />) : null}
      {showRow ? boardRowRuleY.map((top, index) => <span key={`row-${top}`} data-color-line="row" style={{ ...colorLineStyle, left: 0, top: top + lineOffset, width: boardContentWidthPx, borderTopColor: colorVarForLine(index), borderTopStyle: "solid", borderTopWidth: lineWidth }} />) : null}
    </span>
  );
}

function insetGuide(axis: RuleAxis, capInset: number, junctionInset = 0, color = activeRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    insetPreview: { axis, capInset, color, junctionInset },
    layout: "inset",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
  };
}

function InsetRuleOverlay({ preview }: { preview: InsetPreview }) {
  const color = preview.color ?? activeRuleGuide;
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";
  const lineWidth = defaultRuleLineWidthPx;
  const lineOffset = defaultRuleLineOffsetPx;
  const junctionInset = preview.junctionInset ?? 0;
  const columnHeight = Math.max(0, boardContentHeightPx - preview.capInset * 2);
  const rowWidth = Math.max(0, boardContentWidthPx - preview.capInset * 2);
  const junctionOffset = boardRuleThicknessPx / 2 - junctionInset / 2;

  return (
    <span aria-hidden data-inset-overlay="" data-inset-width={lineWidth} style={insetOverlayStyle}>
      {showColumn ? boardColumnRuleX.map((left) => <span key={`column-${left}`} data-inset-line="column" style={{ ...insetLineStyle, left: left + lineOffset, top: preview.capInset, width: lineWidth, height: columnHeight, backgroundColor: color }} />) : null}
      {showRow ? boardRowRuleY.map((top) => <span key={`row-${top}`} data-inset-line="row" style={{ ...insetLineStyle, left: preview.capInset, top: top + lineOffset, width: rowWidth, height: lineWidth, backgroundColor: color }} />) : null}
      {junctionInset > 0 && showColumn && showRow
        ? boardColumnRuleX.flatMap((left) => boardRowRuleY.map((top) => <span key={`junction-${left}-${top}`} data-inset-junction="" style={{ ...insetJunctionStyle, left: left + junctionOffset, top: top + junctionOffset, width: junctionInset, height: junctionInset, borderColor: color }} />))
        : null}
    </span>
  );
}

function overlapGuide(topAxis: OverlapAxis): Omit<GapExampleSample, "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "overlap",
    mode: topAxis === "row" ? "row-over-column" : "column-over-row",
    overlapPreview: { columnColor: blueRuleGuide, rowColor: redRuleGuide, topAxis },
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
  };
}

function OverlapRuleOverlay({ preview }: { preview: OverlapPreview }) {
  const columnZIndex = preview.topAxis === "column" ? 2 : 1;
  const rowZIndex = preview.topAxis === "row" ? 2 : 1;
  const lineWidth = defaultRuleLineWidthPx;
  const lineOffset = defaultRuleLineOffsetPx;

  return (
    <span aria-hidden data-overlap-top-axis={preview.topAxis} data-overlap-width={lineWidth} style={overlapOverlayStyle}>
      {boardColumnRuleX.map((left) => (
        <span key={`column-${left}`} data-overlap-line="column" style={{ ...overlapLineStyle, left: left + lineOffset, top: 0, zIndex: columnZIndex, width: lineWidth, height: boardContentHeightPx, backgroundColor: "var(--preview-overlap-column-rule)" }} />
      ))}
      {boardRowRuleY.map((top) => (
        <span key={`row-${top}`} data-overlap-line="row" style={{ ...overlapLineStyle, left: 0, top: top + lineOffset, zIndex: rowZIndex, width: boardContentWidthPx, height: lineWidth, backgroundColor: "var(--preview-overlap-row-rule)" }} />
      ))}
    </span>
  );
}

function styleGuide(axis: RuleAxis, primaryStyle: RuleLineStyle, secondaryStyle = primaryStyle, color = styleRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "style",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
    stylePreview: { axis, color, primaryStyle, secondaryStyle },
  };
}

function styleForLine(preview: StylePreview, index: number) {
  return index === 0 ? preview.primaryStyle : (preview.secondaryStyle ?? preview.primaryStyle);
}

function RuleStyleOverlay({ preview }: { preview: StylePreview }) {
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";

  return (
    <span aria-hidden data-style-axis={preview.axis} data-style-width={styleLineWidthPx} style={styleOverlayStyle}>
      {showColumn
        ? boardColumnRuleX.map((left, index) => {
            const lineStyle = styleForLine(preview, index);
            return <span key={`column-${left}`} data-style-kind={lineStyle} data-style-line="column" style={{ ...styleLineStyle, left: left + styleLineOffsetPx, top: 0, height: boardContentHeightPx, borderLeftColor: "var(--preview-style-rule)", borderLeftStyle: lineStyle, borderLeftWidth: styleLineWidthPx }} />;
          })
        : null}
      {showRow
        ? boardRowRuleY.map((top, index) => {
            const lineStyle = styleForLine(preview, index);
            return <span key={`row-${top}`} data-style-kind={lineStyle} data-style-line="row" style={{ ...styleLineStyle, left: 0, top: top + styleLineOffsetPx, width: boardContentWidthPx, borderTopColor: "var(--preview-style-rule)", borderTopStyle: lineStyle, borderTopWidth: styleLineWidthPx }} />;
          })
        : null}
    </span>
  );
}

function widthGuide(axis: RuleAxis, primaryWidth: number, secondaryWidth = primaryWidth, color = widthRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "width",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
    widthPreview: { axis, color, primaryWidth, secondaryWidth },
  };
}

function widthForLine(preview: WidthPreview, index: number) {
  return index === 0 ? preview.primaryWidth : (preview.secondaryWidth ?? preview.primaryWidth);
}

function RuleWidthOverlay({ preview }: { preview: WidthPreview }) {
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";

  return (
    <span aria-hidden data-width-axis={preview.axis} style={widthOverlayStyle}>
      {showColumn
        ? boardColumnRuleX.map((left, index) => {
            const lineWidth = widthForLine(preview, index);
            return <span key={`column-${left}`} data-width-line="column" data-width-value={lineWidth} style={{ ...widthLineStyle, left: left + boardRuleThicknessPx / 2 - lineWidth / 2, top: 0, width: lineWidth, height: boardContentHeightPx, backgroundColor: "var(--preview-width-rule)" }} />;
          })
        : null}
      {showRow
        ? boardRowRuleY.map((top, index) => {
            const lineWidth = widthForLine(preview, index);
            return <span key={`row-${top}`} data-width-line="row" data-width-value={lineWidth} style={{ ...widthLineStyle, left: 0, top: top + boardRuleThicknessPx / 2 - lineWidth / 2, width: boardContentWidthPx, height: lineWidth, backgroundColor: "var(--preview-width-rule)" }} />;
          })
        : null}
    </span>
  );
}

function visibilityGuide(axis: RuleAxis, mode: VisibilityItemsMode, color = mode === "normal" ? normalVisibilityGuide : visibilityRuleGuide): Omit<GapExampleSample, "mode" | "token"> {
  return {
    columnColor: inactiveRuleGuide,
    columnColorAlt: inactiveRuleGuide,
    layout: "visibility",
    rowColor: inactiveRuleGuide,
    rowColorAlt: inactiveRuleGuide,
    visibilityPreview: { axis, color, mode },
  };
}

function visibilitySegmentIsActive(mode: VisibilityItemsMode, segment: "center" | "end" | "start") {
  if (mode === "between") return segment === "center";
  if (mode === "around") return segment !== "center";
  return true;
}

function RuleVisibilityItemsOverlay({ preview }: { preview: VisibilityItemsPreview }) {
  const showColumn = preview.axis !== "row";
  const showRow = preview.axis !== "column";
  const lineWidth = defaultRuleLineWidthPx;
  const lineOffset = defaultRuleLineOffsetPx;

  return (
    <span aria-hidden data-visibility-axis={preview.axis} data-visibility-mode={preview.mode} data-visibility-width={lineWidth} style={visibilityOverlayStyle}>
      {showColumn
        ? boardColumnRuleX.flatMap((left) =>
            visibilityColumnSegments
              .filter((segment) => visibilitySegmentIsActive(preview.mode, segment.key))
              .map((segment) => (
                <span key={`column-${left}-${segment.key}`} data-visibility-line="column" data-visibility-segment={segment.key} style={{ ...visibilitySegmentStyle, left: left + lineOffset, top: segment.top, width: lineWidth, height: segment.height, backgroundColor: "var(--preview-visibility-rule)" }} />
              )),
          )
        : null}
      {showRow
        ? boardRowRuleY.flatMap((top) =>
            visibilityRowSegments
              .filter((segment) => visibilitySegmentIsActive(preview.mode, segment.key))
              .map((segment) => <span key={`row-${top}-${segment.key}`} data-visibility-line="row" data-visibility-segment={segment.key} style={{ ...visibilitySegmentStyle, left: segment.left, top: top + lineOffset, width: segment.width, height: lineWidth, backgroundColor: "var(--preview-visibility-rule)" }} />),
          )
        : null}
    </span>
  );
}

function GapBoard({
  token,
  breakPreview,
  colorPreview,
  columnColor = "#0f766e66",
  columnColorAlt,
  rowColor = "#0f766e66",
  rowColorAlt,
  insetPreview,
  junctionColor = "transparent",
  layout,
  mode,
  overlapPreview,
  rulePreview,
  stylePreview,
  visibilityPreview,
  widthPreview,
  children,
}: {
  token: string;
  breakPreview?: BreakPreview;
  colorPreview?: ColorPreview;
  columnColor?: string;
  columnColorAlt?: string;
  rowColor?: string;
  rowColorAlt?: string;
  insetPreview?: InsetPreview;
  junctionColor?: string;
  layout?: GapExampleLayout;
  mode?: string;
  overlapPreview?: OverlapPreview;
  rulePreview?: RulePreview;
  stylePreview?: StylePreview;
  visibilityPreview?: VisibilityItemsPreview;
  widthPreview?: WidthPreview;
  children?: ReactNode;
}) {
  const style = {
    ...boardGuideStyle,
    position: "relative",
    "--preview-column-rule": columnColor,
    "--preview-column-rule-alt": columnColorAlt ?? columnColor,
    "--preview-row-rule": rowColor,
    "--preview-row-rule-alt": rowColorAlt ?? rowColor,
    "--preview-junction-rule": junctionColor,
    ...(breakPreview
      ? {
          "--preview-break-rule": breakPreview.color ?? activeRuleGuide,
          "--preview-junction-rule": breakPreview.junctionColor ?? junctionColor,
        }
      : {}),
    ...(colorPreview
      ? {
          "--preview-color-primary": colorPreview.primaryColor,
          "--preview-color-secondary": colorPreview.secondaryColor ?? colorPreview.primaryColor,
        }
      : {}),
    ...(insetPreview
      ? {
          "--preview-cap-inset": `${insetPreview.capInset}px`,
          "--preview-junction-inset": `${insetPreview.junctionInset ?? 0}px`,
        }
      : {}),
    ...(overlapPreview
      ? {
          "--preview-overlap-column-rule": overlapPreview.columnColor,
          "--preview-overlap-row-rule": overlapPreview.rowColor,
        }
      : {}),
    ...(rulePreview
      ? {
          "--preview-rule": rulePreview.color ?? activeRuleGuide,
        }
      : {}),
    ...(stylePreview
      ? {
          "--preview-style-primary": stylePreview.primaryStyle,
          "--preview-style-rule": stylePreview.color ?? styleRuleGuide,
          "--preview-style-secondary": stylePreview.secondaryStyle ?? stylePreview.primaryStyle,
        }
      : {}),
    ...(visibilityPreview
      ? {
          "--preview-visibility-rule": visibilityPreview.color ?? visibilityRuleGuide,
        }
      : {}),
    ...(widthPreview
      ? {
          "--preview-width-rule": widthPreview.color ?? widthRuleGuide,
        }
      : {}),
    "--rule": "2px solid currentColor",
    "--inset": "8px",
    "--visibility": "between",
    "--ruleColor": "red, blue",
    "--ruleStyle": "dashed",
    "--ruleWidth": "3px",
  } as CSSProperties;
  const classes = token;
  const cells = layout === "break" ? breakBoardCells : defaultBoardCells;

  return (
    <div data-example-layout={layout} data-example-mode={mode} className={`${classes} ${boardClassName}`} style={style} role="img" aria-label={token}>
      {cells.map((cell) => (
        <span key={cell.key} className={cellClassName} style={cell.style}>
          {children ?? cell.label}
        </span>
      ))}
      {layout === "break" && breakPreview ? <RuleBreakOverlay preview={breakPreview} /> : null}
      {layout === "color" && colorPreview ? <RuleColorOverlay preview={colorPreview} /> : null}
      {layout === "inset" && insetPreview ? <InsetRuleOverlay preview={insetPreview} /> : null}
      {layout === "overlap" && overlapPreview ? <OverlapRuleOverlay preview={overlapPreview} /> : null}
      {layout === "rule" && rulePreview ? <RuleShorthandOverlay preview={rulePreview} /> : null}
      {layout === "style" && stylePreview ? <RuleStyleOverlay preview={stylePreview} /> : null}
      {layout === "visibility" && visibilityPreview ? <RuleVisibilityItemsOverlay preview={visibilityPreview} /> : null}
      {layout === "width" && widthPreview ? <RuleWidthOverlay preview={widthPreview} /> : null}
    </div>
  );
}

function colorListGuide(axis: RuleAxis) {
  return colorGuide(axis, redRuleGuide, blueRuleGuide);
}

function variableColorGuide(axis: RuleAxis) {
  return colorGuide(axis, variableRuleGuide, blueRuleGuide);
}

function BreakDemo() {
  const groups: GapExampleGroup[] = [
    {
      title: "Default break behavior",
      note: "rule-break:normal leaves break placement to the formatter, so the preview keeps the standard gap decoration weight.",
      samples: [{ token: breakTokens.rule[0], ...breakGuide("rule", "normal", normalBreakGuide), mode: "normal" }],
    },
    {
      title: "Continuous segments",
      note: "rule-break:none keeps decoration segments visually continuous when spanning content crosses gaps.",
      samples: [{ token: breakTokens.rule[1], ...breakGuide("rule", "none", continuousBreakGuide), mode: "none" }],
    },
    {
      title: "Intersection breaks",
      note: "rule-break:intersection emphasizes row and column junctions where the decoration is allowed to split.",
      samples: [{ token: breakTokens.rule[2], ...breakGuide("rule", "intersection", redRuleGuide, redRuleGuide), mode: "intersection" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-break"
      intro="Controls where visible gap decoration segments stop when items span across gaps."
      examplesNote="Core break forms: default behavior, continuous segments, and intersection breaks."
      reference={<GutterTokenReference property="rule-break" cssKeywordValues={["normal", "none", "intersection"]} />}
      referenceNote="CSS keywords and global keywords for rule-break."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function RuleDemoBase() {
  const groups: GapExampleGroup[] = [
    {
      title: "Default rule",
      note: "Bare rule turns on the default gap decoration rule across column and row gaps.",
      samples: [{ token: "rule", ...ruleGuide("rule"), mode: "default-rule" }],
    },
    {
      title: "Complete rule lists",
      note: "Bracket values keep width, style, and color together when a full gap-rule list is clearer than separate longhands.",
      samples: [{ token: "rule:[2px_solid_red]", ...ruleGuide("rule", 2, "solid", redRuleGuide), mode: "rule-list" }],
    },
    {
      title: "Variable-backed lists",
      note: "Value-side variables can hold complete gap-rule lists for both decorated axes.",
      samples: [{ token: "rule:$rule", ...ruleGuide("rule", 2, "solid", currentRuleGuide), mode: "variable-rule" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule"
      intro="Sets the width, style, and color list for gap decorations across both axes or one axis."
      examplesNote="Core shorthand forms: default gap rule, bracketed gap-rule list, and variable-backed list."
      reference={<GutterTokenReference property="rule" cssKeywordValues={[]} />}
      referenceNote="Supported bracket, variable, and global keyword forms for rule."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function InsetDemo() {
  const groups: GapExampleGroup[] = [
    {
      title: "Spacing scale",
      note: "Numeric and theme spacing tokens shorten both cap ends of the gap decoration.",
      samples: [
        { token: insetTokens.rule[0], ...insetGuide("rule", 8), mode: "spacing-inset" },
        { token: insetTokens.rule[1], ...insetGuide("rule", 14), mode: "spacing-inset" },
      ],
    },
    {
      title: "Cap and junction lists",
      note: "Bracket values keep cap and junction inset lists explicit when the draft grammar needs multiple parts.",
      samples: [{ token: insetTokens.rule[2], ...insetGuide("rule", 8, 14), mode: "junction-inset" }],
    },
    {
      title: "Variable-backed insets",
      note: "Value-side variables can hold inset lengths for both decorated axes.",
      samples: [{ token: insetTokens.rule[3], ...insetGuide("rule", 12, 10, variableRuleGuide), mode: "variable-inset" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-inset"
      intro="Sets cap and optional junction insets for gap decorations across both axes or one axis."
      examplesNote="Core inset forms: spacing scale, cap/junction lists, and variable-backed values."
      reference={<GutterTokenReference property="rule-inset" cssKeywordValues={["overlap-join"]} themeTokenValues={["1x"]} />}
      referenceNote="Theme tokens, CSS keywords, supported forms, and global keywords for rule-inset."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

type InsetEndpointKind = "cap" | "cap-end" | "cap-start" | "end" | "junction" | "junction-end" | "junction-start" | "start";

function insetEndpointGuide(axis: RuleAxis, kind: InsetEndpointKind) {
  if (kind.includes("junction")) return insetGuide(axis, 8, 14, redRuleGuide);
  if (kind.endsWith("start")) return insetGuide(axis, 12, 0, blueRuleGuide);
  if (kind.endsWith("end")) return insetGuide(axis, 4, 0, variableRuleGuide);
  return insetGuide(axis, 8, 0, activeRuleGuide);
}

function InsetEndpointDemo({ axis, kind, property, tokenPrefix }: { axis: RuleAxis; kind: InsetEndpointKind; property: string; tokenPrefix: string }) {
  const groups: GapExampleGroup[] = [
    {
      title: "Spacing value",
      note: `Numeric values set the ${kind} inset through the spacing scale.`,
      samples: [{ token: `${tokenPrefix}:2`, ...insetEndpointGuide(axis, kind), mode: "spacing-endpoint" }],
    },
    {
      title: "Exact length",
      note: `Bracket syntax keeps the ${kind} inset length explicit.`,
      samples: [{ token: `${tokenPrefix}:[10%]`, ...insetEndpointGuide(axis, kind), mode: "exact-endpoint" }],
    },
    {
      title: "Variable-backed value",
      note: `A value-side variable can provide the ${kind} inset without changing the property contract.`,
      samples: [{ token: `${tokenPrefix}:$inset`, ...insetEndpointGuide(axis, kind), mode: "variable-endpoint" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title={property}
      intro={`Sets the ${kind} endpoint inset for ${axis === "rule" ? "both" : axis} gap decorations.`}
      examplesNote="Core endpoint forms: spacing values, exact percentages, and variable-backed values."
      reference={<GutterTokenReference property={property} cssKeywordValues={["overlap-join"]} themeTokenValues={["1x"]} />}
      referenceNote={`CSS inset values, overlap-join, variables, and global keywords for ${property}.`}
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

export function RuleInsetCapDemo() {
  return <InsetEndpointDemo axis="rule" kind="cap" property="rule-inset-cap" tokenPrefix="rule-inset-cap" />;
}

export function RuleInsetCapStartDemo() {
  return <InsetEndpointDemo axis="column" kind="cap-start" property="rule-inset-cap-start" tokenPrefix="rule-column-inset-cap-start" />;
}

export function RuleInsetCapEndDemo() {
  return <InsetEndpointDemo axis="column" kind="cap-end" property="rule-inset-cap-end" tokenPrefix="rule-column-inset-cap-end" />;
}

export function RuleInsetJunctionDemo() {
  return <InsetEndpointDemo axis="rule" kind="junction" property="rule-inset-junction" tokenPrefix="rule-inset-junction" />;
}

export function RuleInsetJunctionStartDemo() {
  return <InsetEndpointDemo axis="row" kind="junction-start" property="rule-inset-junction-start" tokenPrefix="rule-row-inset-junction-start" />;
}

export function RuleInsetJunctionEndDemo() {
  return <InsetEndpointDemo axis="row" kind="junction-end" property="rule-inset-junction-end" tokenPrefix="rule-row-inset-junction-end" />;
}

export function RuleInsetStartDemo() {
  return <InsetEndpointDemo axis="rule" kind="start" property="rule-inset-start" tokenPrefix="rule-inset-start" />;
}

export function RuleInsetEndDemo() {
  return <InsetEndpointDemo axis="rule" kind="end" property="rule-inset-end" tokenPrefix="rule-inset-end" />;
}

function VisibilityItemsDemo() {
  const groups: GapExampleGroup[] = [
    {
      title: "Default visibility",
      note: "normal leaves visible item boundary decisions to the formatter; the preview uses a muted rule to mark the default state.",
      samples: [{ token: visibilityItemsTokens.rule[0], ...visibilityGuide("rule", "normal"), mode: "visibility-default" }],
    },
    {
      title: "Boundary visibility",
      note: "all keeps every item boundary decorated, around keeps outer group boundaries, and between keeps only boundaries between groups.",
      samples: [
        { token: visibilityItemsTokens.rule[1], ...visibilityGuide("rule", "all"), mode: "visibility-keyword" },
        { token: visibilityItemsTokens.rule[2], ...visibilityGuide("rule", "around"), mode: "visibility-keyword" },
        { token: visibilityItemsTokens.rule[3], ...visibilityGuide("rule", "between"), mode: "visibility-keyword" },
      ],
    },
    {
      title: "Variable-backed visibility",
      note: "Value-side variables can hold the visibility item mode for both decorated axes.",
      samples: [{ token: visibilityItemsTokens.rule[4], ...visibilityGuide("rule", "between", variableRuleGuide), mode: "variable-visibility" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-visibility-items"
      intro="Controls which visible item boundaries receive gap decorations across both axes or one axis."
      examplesNote="Core visibility item forms: default behavior, boundary visibility keywords, and variable-backed values."
      reference={<GutterTokenReference property="rule-visibility-items" cssKeywordValues={["all", "around", "between", "normal"]} />}
      referenceNote="CSS keywords, variables, and global keywords for rule-visibility-items."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function RuleOverlapDemoBase() {
  const groups: GapExampleGroup[] = [
    {
      title: "Row over column",
      note: "row-over-column paints row-direction decorations above column-direction decorations at intersections.",
      samples: [{ token: overlapTokens[0], ...overlapGuide("row") }],
    },
    {
      title: "Column over row",
      note: "column-over-row paints column-direction decorations above row-direction decorations at intersections.",
      samples: [{ token: overlapTokens[1], ...overlapGuide("column") }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-overlap"
      intro="Controls paint order where row-direction and column-direction gap decorations cross."
      examplesNote="Core overlap keywords: compare row-over-column and column-over-row paint order at the same intersections."
      reference={<GutterTokenReference property="rule-overlap" cssKeywordValues={["row-over-column", "column-over-row"]} />}
      referenceNote="CSS keywords and global keywords for rule-overlap."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function RuleColorDemoBase() {
  const groups: GapExampleGroup[] = [
    {
      title: "Theme palette",
      note: "Palette colors resolve through TeaCSS color variables. The preview paints the targeted gap rules with the chosen color.",
      samples: [
        { token: "rule-color:red-800", ...colorGuide("rule", redRuleGuide), mode: "theme-color" },
        { token: "rule-color:blue-800", ...colorGuide("rule", blueRuleGuide), mode: "theme-color" },
      ],
    },
    {
      title: "Color lists",
      note: "Bracket values keep comma-separated color lists explicit; the preview alternates the two gap lines so the list effect is visible.",
      samples: [{ token: "rule-color:[red,_blue]", ...colorListGuide("rule"), mode: "color-list" }],
    },
    {
      title: "Variable-backed colors",
      note: "Value-side variables can hold a color list for both decorated axes without repeating the declaration shape.",
      samples: [{ token: "rule-color:$ruleColor", ...variableColorGuide("rule"), mode: "variable-color" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-color"
      intro="Sets the color list used by gap decorations across both axes or one axis."
      examplesNote="Core color forms: theme palette colors, bracketed color lists, and variable-backed lists."
      reference={<GutterColorTokenReference property="rule-color" />}
      referenceNote="Theme color tokens, CSS color keywords, supported forms, and global keywords for rule-color."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function RuleStyleDemoBase() {
  const groups: GapExampleGroup[] = [
    {
      title: "CSS style keywords",
      note: "Single CSS style keywords apply to every decorated row and column gap.",
      samples: [
        { token: styleTokens.rule[0], ...styleGuide("rule", "solid"), mode: "style-keyword" },
        { token: styleTokens.rule[1], ...styleGuide("rule", "dashed"), mode: "style-keyword" },
        { token: styleTokens.rule[2], ...styleGuide("rule", "dotted"), mode: "style-keyword" },
      ],
    },
    {
      title: "Style lists",
      note: "Bracket values keep ordered style lists explicit; the preview alternates the two gap lines.",
      samples: [{ token: styleTokens.rule[3], ...styleGuide("rule", "solid", "dashed"), mode: "style-list" }],
    },
    {
      title: "Variable-backed styles",
      note: "Value-side variables can hold the style list for both decorated axes.",
      samples: [{ token: styleTokens.rule[4], ...styleGuide("rule", "dashed"), mode: "variable-style" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-style"
      intro="Sets the border-style-like line style list used by gap decorations across both axes or one axis."
      examplesNote="Core style forms: CSS style keywords, ordered style lists, and variable-backed styles."
      reference={<GutterTokenReference property="rule-style" cssKeywordValues={["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none"]} />}
      referenceNote="CSS keywords, supported forms, and global keywords for rule-style."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

function RuleWidthDemoBase() {
  const groups: GapExampleGroup[] = [
    {
      title: "CSS width keywords",
      note: "Single CSS width keywords apply to every decorated row and column gap.",
      samples: [
        { token: widthTokens.rule[0], ...widthGuide("rule", 1), mode: "width-keyword" },
        { token: widthTokens.rule[1], ...widthGuide("rule", 3), mode: "width-keyword" },
        { token: widthTokens.rule[2], ...widthGuide("rule", 5), mode: "width-keyword" },
      ],
    },
    {
      title: "Pixel numbers",
      note: "Numeric TeaCSS values emit pixel widths for compact rule-width declarations.",
      samples: [{ token: widthTokens.rule[3], ...widthGuide("rule", 2), mode: "numeric-width" }],
    },
    {
      title: "Width lists",
      note: "Bracket values keep ordered width lists explicit; the preview alternates the two gap lines.",
      samples: [{ token: widthTokens.rule[4], ...widthGuide("rule", 1, 2), mode: "width-list" }],
    },
    {
      title: "Variable-backed widths",
      note: "Value-side variables can hold the width list for both decorated axes.",
      samples: [{ token: widthTokens.rule[5], ...widthGuide("rule", 3, 3, variableRuleGuide), mode: "variable-width" }],
    },
  ];

  return (
    <DemoCanvasWithReference
      title="rule-width"
      intro="Sets the line width list used by gap decorations across both axes or one axis."
      examplesNote="Core width forms: CSS width keywords, pixel numbers, ordered width lists, and variable-backed widths."
      reference={<GutterTokenReference property="rule-width" cssKeywordValues={["thin", "medium", "thick"]} />}
      referenceNote="CSS keywords, supported forms, and global keywords for rule-width."
    >
      <GutterCoreExamples groups={groups} />
    </DemoCanvasWithReference>
  );
}

export function RuleBreakDemo() {
  return <BreakDemo />;
}

export function RuleDemo() {
  return <RuleDemoBase />;
}

export function RuleInsetDemo() {
  return <InsetDemo />;
}

export function RuleVisibilityItemsDemo() {
  return <VisibilityItemsDemo />;
}

export function RuleOverlapDemo() {
  return <RuleOverlapDemoBase />;
}

export function RuleColorDemo() {
  return <RuleColorDemoBase />;
}

export function RuleStyleDemo() {
  return <RuleStyleDemoBase />;
}

export function RuleWidthDemo() {
  return <RuleWidthDemoBase />;
}
