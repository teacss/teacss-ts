import { cssNamedColors, globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, demoCompactFrame as frame, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const guttersTable = tables.gutters as GeneratedVocabTable;

const cellStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  minWidth: 42,
  minHeight: 32,
  background: "color-mix(in oklab, Canvas 82%, currentColor 18%)",
  border: "1px solid color-mix(in oklab, currentColor 13%, transparent)",
  font: "11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const boardStyle: CSSProperties = {
  ...frame,
  display: "grid",
  gridTemplateColumns: "repeat(3, 42px)",
  gridTemplateRows: "repeat(3, 32px)",
  gap: 12,
  width: "max-content",
  backgroundImage:
    "linear-gradient(to right, transparent 0 42px, var(--preview-column-rule) 42px 54px, transparent 54px 96px, var(--preview-column-rule) 96px 108px, transparent 108px), linear-gradient(to bottom, transparent 0 32px, var(--preview-row-rule) 32px 44px, transparent 44px 76px, var(--preview-row-rule) 76px 88px, transparent 88px)",
};

const breakTokens = {
  column: ["column-rule-break:normal", "column-rule-break:none", "column-rule-break:intersection"] as const,
  row: ["row-rule-break:normal", "row-rule-break:none", "row-rule-break:intersection"] as const,
};

const insetTokens = {
  "column-rule-inset-cap-start": ["column-rule-inset-cap-start:2", "column-rule-inset-cap-start:overlap-join"] as const,
  "column-rule-inset-cap-end": ["column-rule-inset-cap-end:1x", "column-rule-inset-cap-end:[10%]"] as const,
  "column-rule-inset-junction-start": ["column-rule-inset-junction-start:[10%]", "column-rule-inset-junction-start:$inset"] as const,
  "column-rule-inset-junction-end": ["column-rule-inset-junction-end:$inset", "column-rule-inset-junction-end:overlap-join"] as const,
  "row-rule-inset-cap-start": ["row-rule-inset-cap-start:2", "row-rule-inset-cap-start:overlap-join"] as const,
  "row-rule-inset-cap-end": ["row-rule-inset-cap-end:1x", "row-rule-inset-cap-end:[10%]"] as const,
  "row-rule-inset-junction-start": ["row-rule-inset-junction-start:[-5px]", "row-rule-inset-junction-start:$inset"] as const,
  "row-rule-inset-junction-end": ["row-rule-inset-junction-end:$inset", "row-rule-inset-junction-end:overlap-join"] as const,
};

const visibilityTokens = {
  column: ["column-rule-visibility-items:all", "column-rule-visibility-items:around", "column-rule-visibility-items:between"] as const,
  row: ["row-rule-visibility-items:all", "row-rule-visibility-items:around", "row-rule-visibility-items:between"] as const,
};

const colorTokens = {
  column: ["column-rule-color:red-800", "column-rule-color:[red,_blue]", "column-rule-color:$ruleColor"] as const,
  row: ["row-rule-color:blue-800", "row-rule-color:[repeat(2,_red,_blue)]", "row-rule-color:$ruleColor"] as const,
};

const styleTokens = {
  column: ["column-rule-style:solid", "column-rule-style:[solid,_dashed]", "column-rule-style:$ruleStyle"] as const,
  row: ["row-rule-style:dotted", "row-rule-style:[repeat(auto,_solid,_dashed)]", "row-rule-style:$ruleStyle"] as const,
};

const widthTokens = {
  column: ["column-rule-width:thin", "column-rule-width:2", "column-rule-width:[1px,_2px]"] as const,
  row: ["row-rule-width:thick", "row-rule-width:2", "row-rule-width:[repeat(2,_1px,_3px)]"] as const,
};

const overlapTokens = ["rule-overlap:row-over-column", "rule-overlap:column-over-row"] as const;
const gutterReferenceScope = "data-gutter-color-token-reference";
const gutterColorReferenceCss = tokenReferenceNaturalColumnsCss(gutterReferenceScope, 6);

type GapExampleSample = {
  token: string;
  columnColor?: string;
  rowColor?: string;
  mode?: string;
};

type GapExampleGroup = CoreExampleGroup<GapExampleSample>;
type PaletteSwatchRow = GeneratedGuidanceRow & {
  family: string;
  step: string;
};

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function rowsByValue(rows: readonly GeneratedGuidanceRow[], values: readonly string[]) {
  const valueSet = new Set(values);
  return rows.filter((row) => valueSet.has(row.value));
}

function isGlobalKeywordValue(value: string) {
  return (globalKeywords as readonly string[]).includes(value);
}

function parsePaletteSwatch(row: GeneratedGuidanceRow): PaletteSwatchRow | null {
  const dash = row.value.lastIndexOf("-");
  if (dash <= 0) return null;
  const family = row.value.slice(0, dash);
  const step = row.value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;
  return { ...row, family, step };
}

function colorCssValue(row: GeneratedGuidanceRow, property: string) {
  return row.css?.match(new RegExp(`${property}:([^;]+);`))?.[1]?.trim();
}

const paletteRamp: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" };
const paletteRampSwatch: CSSProperties = {
  width: 11,
  height: 11,
  borderRadius: 2,
  outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)",
  outlineOffset: -1,
};

function ColorRampPreview({ property, rows }: { property: string; rows: readonly PaletteSwatchRow[] }) {
  return (
    <div style={paletteRamp}>
      {rows.map((row) => (
        <span key={row.className} style={{ ...paletteRampSwatch, backgroundColor: colorCssValue(row, property) }} data-step={row.step} />
      ))}
    </div>
  );
}

function gutterReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  const colonIndex = className.indexOf(":");
  return {
    className,
    css,
    guidance,
    value: colonIndex === -1 ? className : className.slice(colonIndex + 1),
  };
}

function colorReferenceRow(property: string, value: string, cssValue: string, guidance: ReactNode) {
  return gutterReferenceRow(`${property}:${value}`, `${property}:${cssValue};`, guidance);
}

function gutterGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property.endsWith("-rule-break")) {
    if (value === "normal") return "Lets the browser choose where gap decoration segments break.";
    if (value === "none") return "Keeps the decoration continuous behind spanning items.";
    if (value === "intersection") return "Breaks decoration segments at row and column intersections.";
  }

  if (property.endsWith("-rule-visibility-items")) {
    if (value === "all") return "Draws every item-related gap decoration segment.";
    if (value === "around") return "Focuses gap decoration around item edges.";
    if (value === "between") return "Keeps only the segments between neighboring items.";
    if (value === "normal") return "Lets the browser choose the default item visibility behavior.";
  }

  if (property === "rule-overlap") {
    if (value === "row-over-column") return "Paints row-direction gap decorations above column-direction decorations.";
    if (value === "column-over-row") return "Paints column-direction gap decorations above row-direction decorations.";
  }

  if (property.endsWith("-rule-inset-cap-start") || property.endsWith("-rule-inset-cap-end") || property.endsWith("-rule-inset-junction-start") || property.endsWith("-rule-inset-junction-end")) {
    if (value === "0") return "Keeps this endpoint flush with its default cap or junction.";
    if (value === "1x") return "Uses the 1x spacing token for this gap decoration endpoint.";
    if (value === "1" || value === "2") return `Moves this endpoint by ${value} spacing unit${value === "1" ? "" : "s"}.`;
    if (value === "overlap-join") return "Lets neighboring decoration segments overlap and join at this endpoint.";
    if (value.startsWith("[")) return "Uses bracket syntax for an exact gap decoration endpoint length.";
    if (value.startsWith("$")) return "Reads the endpoint length from a value-side CSS variable.";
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
  return rowsForGeneratedGuidance(guttersTable, property, (value) => gutterGuidance(property, value));
}

function colorPaletteGroups(property: string) {
  const groups = new Map<string, PaletteSwatchRow[]>();
  const special: GeneratedGuidanceRow[] = [];

  for (const row of rowsForGutter(property)) {
    const swatchRow = parsePaletteSwatch(row);
    if (!swatchRow) {
      special.push(row);
      continue;
    }

    const rows = groups.get(swatchRow.family);
    if (rows) rows.push(swatchRow);
    else groups.set(swatchRow.family, [swatchRow]);
  }

  return {
    palettes: Array.from(groups, ([family, rows]) => ({ family, rows })),
    special,
  };
}

function GutterColorTokenReference({ property }: { property: string }) {
  const paletteGroups = colorPaletteGroups(property);
  const cssKeywordRows = [
    ...paletteGroups.special.filter((row) => !row.value.startsWith("[") && !row.value.startsWith("$")),
    ...Array.from(cssNamedColors)
      .filter((value) => !paletteGroups.special.some((row) => row.value === value))
      .map((value) => colorReferenceRow(property, value, value, `Passes the CSS ${value} color keyword through as a gap decoration color.`)),
  ];
  const supportedFormRows = paletteGroups.special.filter((row) => row.value.startsWith("[") || row.value.startsWith("$"));
  const groups: RuleReferenceGroup[] = [
    ...paletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      preview: <ColorRampPreview property={property} rows={group.rows} />,
      rows: referenceRows(group.rows),
      tokenColumns: 6,
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(cssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix={property} css={gutterColorReferenceCss} groupDataAttribute="data-family" groups={groups} scopeAttribute={gutterReferenceScope} title={tokenReferenceTitles.themeTokens} />;
}

function GutterTokenReference({ cssKeywordValues, property, themeTokenValues = [] }: { cssKeywordValues: readonly string[]; property: string; themeTokenValues?: readonly string[] }) {
  const rows = rowsForGutter(property);
  const usedValues = new Set([...cssKeywordValues, ...themeTokenValues]);
  const globalKeywordRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const supportedFormRows = rows.filter((row) => !usedValues.has(row.value) && !isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [
    ...(themeTokenValues.length
      ? [
          {
            title: tokenReferenceTitles.themeTokens,
            dataValue: "theme-tokens",
            rows: referenceRows(rowsByValue(rows, themeTokenValues)),
          },
        ]
      : []),
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(rowsByValue(rows, cssKeywordValues)),
    },
    ...(supportedFormRows.length
      ? [
          {
            title: tokenReferenceTitles.supportedForms,
            dataValue: "supported-forms",
            rows: referenceRows(supportedFormRows),
          },
        ]
      : []),
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix={property} groups={groups} />;
}

function GutterCoreExamples({ groups }: { groups: readonly GapExampleGroup[] }) {
  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-gutter-example-list"
      renderSamples={(group) => (
        <div style={demoSampleGrid}>
          {group.samples.map((sample) => (
            <LabeledSample key={sample.token} label={sample.token}>
              <GapBoard token={sample.token} columnColor={sample.columnColor} rowColor={sample.rowColor} mode={sample.mode} />
            </LabeledSample>
          ))}
        </div>
      )}
      rowAttribute="data-gutter-example-row"
    />
  );
}

function exampleGroup(title: ReactNode, note: ReactNode, tokens: readonly string[], options: Omit<GapExampleSample, "token"> = {}): GapExampleGroup {
  return {
    title,
    note,
    samples: tokens.map((token) => ({ ...options, token })),
  };
}

export function GapsSourceScanAnchors() {
  return (
    <span hidden>
      <span className="column-rule-break:normal column-rule-break:none column-rule-break:intersection row-rule-break:normal row-rule-break:none row-rule-break:intersection" />
      <span className="column-rule-inset-cap-start:2 column-rule-inset-cap-start:overlap-join column-rule-inset-cap-end:1x column-rule-inset-cap-end:[10%]" />
      <span className="column-rule-inset-junction-start:[10%] column-rule-inset-junction-end:$inset column-rule-inset-junction-end:overlap-join" />
      <span className="row-rule-inset-cap-start:2 row-rule-inset-cap-start:overlap-join row-rule-inset-cap-end:1x row-rule-inset-cap-end:[10%]" />
      <span className="row-rule-inset-junction-start:[-5px] row-rule-inset-junction-end:$inset row-rule-inset-junction-end:overlap-join" />
      <span className="column-rule-visibility-items:all column-rule-visibility-items:around column-rule-visibility-items:between row-rule-visibility-items:all row-rule-visibility-items:around row-rule-visibility-items:between" />
      <span className="rule-overlap:row-over-column rule-overlap:column-over-row" />
      <span className="column-rule-color:red-800 column-rule-color:[red,_blue] row-rule-color:blue-800 row-rule-color:[repeat(2,_red,_blue)]" />
      <span className="column-rule-style:solid column-rule-style:[solid,_dashed] row-rule-style:dotted row-rule-style:[repeat(auto,_solid,_dashed)]" />
      <span className="column-rule-width:thin column-rule-width:2 column-rule-width:[1px,_2px] row-rule-width:thick row-rule-width:2 row-rule-width:[repeat(2,_1px,_3px)]" />
    </span>
  );
}

function GapBoard({ token, columnColor = "#0f766e66", rowColor = "#0f766e66", mode, children }: { token: string; columnColor?: string; rowColor?: string; mode?: string; children?: ReactNode }) {
  const style = {
    ...boardStyle,
    "--preview-column-rule": columnColor,
    "--preview-row-rule": rowColor,
    "--inset": "8px",
    "--ruleColor": "red, blue",
    "--ruleStyle": "dashed",
    "--ruleWidth": "3px",
  } as CSSProperties;
  const classes = ["display:grid", "gap:3x", token].join(" ");

  return (
    <div data-example-mode={mode} className={classes} style={style} role="img" aria-label={token}>
      {Array.from({ length: 9 }, (_, index) => (
        <span key={index} style={cellStyle}>
          {children ?? index + 1}
        </span>
      ))}
    </div>
  );
}

function GapDecorationComputedNote() {
  return <BrowserGatedNote>Computed-reference preview: the board uses static background guide lines while the real TeaCSS class remains inspectable, so treat this as emitted CSS and computed-value proof rather than browser-painted gap-decoration geometry.</BrowserGatedNote>;
}

function BreakDemo({ title, tokens, axis }: { title: string; tokens: readonly string[]; axis: "column" | "row" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  return (
    <DemoCanvasWithReference
      title={title}
      intro="Controls where visible gap decoration segments stop when items span across gaps."
      examplesNote="Core break keywords: normal browser behavior, continuous decoration, and explicit intersection breaks."
      reference={<GutterTokenReference property={title} cssKeywordValues={["normal", "none", "intersection"]} />}
      referenceNote={`CSS keywords and global keywords for ${title}.`}
    >
      <GutterCoreExamples groups={[exampleGroup("CSS keywords", "Choose whether gap decoration segments break normally, stay continuous, or split at intersections.", tokens, color)]} />
    </DemoCanvasWithReference>
  );
}

function InsetDemo({ title, tokens }: { title: keyof typeof insetTokens; tokens: readonly string[] }) {
  return (
    <DemoCanvasWithReference
      title={title}
      intro="Adjusts one endpoint family for gap decoration segments, so caps and junctions can be shortened, extended, or joined."
      examplesNote="Core inset forms: spacing values and draft keywords for cap or junction endpoints."
      reference={<GutterTokenReference property={title} cssKeywordValues={["overlap-join"]} themeTokenValues={["1x"]} />}
      referenceNote={`Theme spacing tokens, CSS keywords, supported forms, and global keywords for ${title}.`}
    >
      <GutterCoreExamples groups={[exampleGroup("Supported forms", "Length values move that endpoint inward or outward; overlap-join keeps draft CSS grammar visible.", tokens, { mode: "computed-reference" })]} />
      <GapDecorationComputedNote />
    </DemoCanvasWithReference>
  );
}

function VisibilityDemo({ title, tokens, axis }: { title: string; tokens: readonly string[]; axis: "column" | "row" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  return (
    <DemoCanvasWithReference
      title={title}
      intro="Chooses which gap decoration segments are drawn around items versus only between neighboring items."
      examplesNote="Core visibility keywords: draw all item segments, around-item segments, or only between-neighbor segments."
      reference={<GutterTokenReference property={title} cssKeywordValues={["all", "around", "between", "normal"]} />}
      referenceNote={`CSS keywords and global keywords for ${title}.`}
    >
      <GutterCoreExamples groups={[exampleGroup("CSS keywords", "Select which item-related gap decoration segments remain visible.", tokens, { ...color, mode: "computed-reference" })]} />
      <GapDecorationComputedNote />
    </DemoCanvasWithReference>
  );
}

function RuleOverlapDemoBase() {
  return (
    <DemoCanvasWithReference
      title="rule-overlap"
      intro="Controls paint order where row-direction and column-direction gap decorations cross."
      examplesNote="Core overlap keywords: choose which axis paints on top at row/column intersections."
      reference={<GutterTokenReference property="rule-overlap" cssKeywordValues={["row-over-column", "column-over-row"]} />}
      referenceNote="CSS keywords and global keywords for rule-overlap."
    >
      <GutterCoreExamples groups={[exampleGroup("CSS keywords", "Choose whether row-direction or column-direction decorations paint above the other at intersections.", overlapTokens, { columnColor: "#0f766e88", rowColor: "#0f766e88" })]} />
    </DemoCanvasWithReference>
  );
}

function PaintDemo({ title, tokens, axis, kind }: { title: string; tokens: readonly string[]; axis: "column" | "row"; kind: "color" | "style" | "width" }) {
  const color = axis === "column" ? { columnColor: "#0f766e99" } : { rowColor: "#0f766e99" };
  const intro = kind === "color" ? "Sets the color list used by gap decorations in one direction." : kind === "style" ? "Sets the border-style-like line style list used by gap decorations in one direction." : "Sets the line width list used by gap decorations in one direction.";
  const reference =
    kind === "color" ? (
      <GutterColorTokenReference property={title} />
    ) : kind === "style" ? (
      <GutterTokenReference property={title} cssKeywordValues={["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none"]} />
    ) : (
      <GutterTokenReference property={title} cssKeywordValues={["thin", "medium", "thick"]} />
    );
  const examplesNote = kind === "color" ? "Core color forms: theme color, arbitrary color list, and variable-backed list." : kind === "style" ? "Core style forms: CSS style keyword, arbitrary style list, and variable-backed list." : "Core width forms: CSS width keyword, pixel number, and arbitrary width list.";
  const referenceNote = kind === "color" ? `Theme color tokens, CSS color keywords, and supported forms for ${title}.` : kind === "style" ? `CSS keywords, supported forms, and global keywords for ${title}.` : `CSS keywords, supported forms, and global keywords for ${title}.`;
  return (
    <DemoCanvasWithReference title={title} intro={intro} examplesNote={examplesNote} reference={reference} referenceNote={referenceNote}>
      <GutterCoreExamples groups={[exampleGroup(kind === "color" ? "Color values" : kind === "style" ? "Line styles" : "Line widths", "Single values apply to every decoration in that direction; bracketed values and variables keep draft list grammar explicit.", tokens, color)]} />
    </DemoCanvasWithReference>
  );
}

export function ColumnRuleBreakDemo() {
  return <BreakDemo title="column-rule-break" tokens={breakTokens.column} axis="column" />;
}

export function RowRuleBreakDemo() {
  return <BreakDemo title="row-rule-break" tokens={breakTokens.row} axis="row" />;
}

export function ColumnRuleInsetCapStartDemo() {
  return <InsetDemo title="column-rule-inset-cap-start" tokens={insetTokens["column-rule-inset-cap-start"]} />;
}

export function ColumnRuleInsetCapEndDemo() {
  return <InsetDemo title="column-rule-inset-cap-end" tokens={insetTokens["column-rule-inset-cap-end"]} />;
}

export function ColumnRuleInsetJunctionStartDemo() {
  return <InsetDemo title="column-rule-inset-junction-start" tokens={insetTokens["column-rule-inset-junction-start"]} />;
}

export function ColumnRuleInsetJunctionEndDemo() {
  return <InsetDemo title="column-rule-inset-junction-end" tokens={insetTokens["column-rule-inset-junction-end"]} />;
}

export function RowRuleInsetCapStartDemo() {
  return <InsetDemo title="row-rule-inset-cap-start" tokens={insetTokens["row-rule-inset-cap-start"]} />;
}

export function RowRuleInsetCapEndDemo() {
  return <InsetDemo title="row-rule-inset-cap-end" tokens={insetTokens["row-rule-inset-cap-end"]} />;
}

export function RowRuleInsetJunctionStartDemo() {
  return <InsetDemo title="row-rule-inset-junction-start" tokens={insetTokens["row-rule-inset-junction-start"]} />;
}

export function RowRuleInsetJunctionEndDemo() {
  return <InsetDemo title="row-rule-inset-junction-end" tokens={insetTokens["row-rule-inset-junction-end"]} />;
}

export function ColumnRuleVisibilityItemsDemo() {
  return <VisibilityDemo title="column-rule-visibility-items" tokens={visibilityTokens.column} axis="column" />;
}

export function RowRuleVisibilityItemsDemo() {
  return <VisibilityDemo title="row-rule-visibility-items" tokens={visibilityTokens.row} axis="row" />;
}

export function RuleOverlapDemo() {
  return <RuleOverlapDemoBase />;
}

export function ColumnRuleColorDemo() {
  return <PaintDemo title="column-rule-color" tokens={colorTokens.column} axis="column" kind="color" />;
}

export function RowRuleColorDemo() {
  return <PaintDemo title="row-rule-color" tokens={colorTokens.row} axis="row" kind="color" />;
}

export function ColumnRuleStyleDemo() {
  return <PaintDemo title="column-rule-style" tokens={styleTokens.column} axis="column" kind="style" />;
}

export function RowRuleStyleDemo() {
  return <PaintDemo title="row-rule-style" tokens={styleTokens.row} axis="row" kind="style" />;
}

export function ColumnRuleWidthDemo() {
  return <PaintDemo title="column-rule-width" tokens={widthTokens.column} axis="column" kind="width" />;
}

export function RowRuleWidthDemo() {
  return <PaintDemo title="row-rule-width" tokens={widthTokens.row} axis="row" kind="width" />;
}
