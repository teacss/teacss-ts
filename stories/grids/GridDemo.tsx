import { Children, type CSSProperties, Fragment, isValidElement, type ReactNode } from "react";
import { cssWideGuidanceRows } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleLabelClassName, demoCompactFrameClassName as frameClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, type RuleReferenceSubgroup, rulePreviewRowClassName } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { isGlobalKeywordValue, referenceRows, rowsByValue, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const boxClassName = "display:inline-block bg-color:teal-700 text-color:white p-y:[6px] p-x:[10px] min-w:[18px] text-align:center";
const implicitTrackFrameClassName = `${frameClassName} overflow:auto`;
const longBoxClassName = `${boxClassName} max-w:[150px] white-space:normal`;
const gridTable = tables.grids as GeneratedVocabTable;
const gridColumnScaleClasses = ["grid-columns:1", "grid-columns:2", "grid-columns:3", "grid-columns:4", "grid-columns:5", "grid-columns:6", "grid-columns:7", "grid-columns:8", "grid-columns:9"] as const;
const gridRowScaleClasses = ["grid-rows:1", "grid-rows:2", "grid-rows:3", "grid-rows:4", "grid-rows:5", "grid-rows:6", "grid-rows:7", "grid-rows:8", "grid-rows:9"] as const;
const gridExampleSamplesClassName = "display:grid gap:3x min-w:0";

const gridExamplesCss = `
[data-grid-example-samples] > * {
  min-width: 0;
}
`;

type GridExampleGroup = CoreExampleGroup<ReactNode>;
type GridRow = GeneratedGuidanceRow;
type GridReferenceRow = GeneratedGuidanceRow;
type GridDemoSectionProps = {
  children: ReactNode;
  label: string;
  note?: ReactNode;
};
type GlobalKeywordPrefix = {
  excludeValues?: readonly string[];
  prefix: string;
  property: string;
};

const gridTemplateCssKeywordValues = ["none", "subgrid", "stretch"] as const;
const gridAutoFlowCssKeywordValues = ["row", "column", "dense", "row-dense", "column-dense"] as const;
const gridAutoTrackCssKeywordValues = ["auto", "min", "max", "fr"] as const;
const gridPlacementCssKeywordValues = ["auto"] as const;
const itemDirectionCssKeywordValues = ["auto", "row", "column", "row-reverse", "column-reverse"] as const;
const itemWrapCssKeywordValues = ["auto", "nowrap", "wrap", "normal", "reverse", "wrap-reverse"] as const;
const itemPackCssKeywordValues = ["normal", "dense", "balance", "dense-balance"] as const;
const flowToleranceCssKeywordValues = ["normal", "infinite"] as const;

function gridGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "grid-columns" || property === "grid-rows") {
    const axis = property === "grid-columns" ? "columns" : "rows";
    if (value === "none") return `Clears the explicit ${axis} template so the grid falls back to implicit tracks.`;
    if (value === "subgrid") return `Lets this grid reuse the parent grid's ${axis}, so nested content aligns with the outer layout.`;
    if (value === "stretch") return `Lets the ${axis} stretch to fill the available space when the browser supports the value.`;
    return `Creates ${value} equal ${axis}; TeaCSS emits repeat(${value}, minmax(0, 1fr)).`;
  }

  if (property === "grid-auto-flow") {
    if (value === "row") return "Places auto-flow items across rows first, then creates new rows as needed.";
    if (value === "column") return "Places auto-flow items down columns first, then creates new columns as needed.";
    if (value === "dense") return "Allows later items to backfill earlier holes; visual order may differ from source order.";
    if (value === "row-dense") return "Uses row flow plus dense backfilling for masonry-like gaps.";
    return "Uses column flow plus dense backfilling for vertical packing gaps.";
  }

  if (property === "item-direction" || property === "item-track") {
    const label = property === "item-direction" ? "flow direction" : "track direction";
    if (value === "auto") return `Lets the layout mode choose the ${label} automatically.`;
    if (value === "row-reverse" || value === "column-reverse") return `Uses ${value} ${label}, placing items in reverse order along that axis.`;
    return `Uses ${value} as the ${label} for generic item placement.`;
  }

  if (property === "item-wrap" || property === "item-cross") {
    if (value === "auto") return "Lets the layout mode choose its default cross-axis wrapping behavior.";
    if (value === "nowrap") return "Keeps placing items in the primary axis instead of wrapping to another track.";
    if (value === "wrap") return "Allows items to wrap when the primary axis runs out of explicit space.";
    if (value === "reverse") return "Places wrapped tracks in the reverse cross-axis direction.";
    if (value === "wrap-reverse") return "Uses the familiar flex-style wrapped reverse cross-axis behavior.";
    return "Uses a combined wrapping and cross-axis direction value.";
  }

  if (property === "item-pack") {
    if (value === "normal") return "Uses the layout mode's default item packing strategy.";
    if (value === "dense") return "Allows later items to backfill earlier spaces that were skipped.";
    if (value === "balance") return "Balances content across tracks where the layout mode supports it.";
    return "Combines dense backfilling with balanced track packing.";
  }

  if (property === "flow-tolerance") {
    if (value === "normal") return "Uses the browser's normal placement slack threshold.";
    if (value === "infinite") return "Treats all candidate positions as close enough for placement tie-breaking.";
    return `Uses ${value} as the placement slack threshold.`;
  }

  if (property === "grid-auto-columns" || property === "grid-auto-rows") {
    const track = property === "grid-auto-columns" ? "implicit columns" : "implicit rows";
    if (value === "auto") return `Lets the browser size ${track} from content and available space.`;
    if (value === "min") return `Sizes ${track} to min-content, so long content can wrap or shrink.`;
    if (value === "max") return `Sizes ${track} to max-content, preserving the widest content.`;
    return `Sizes ${track} as flexible minmax(0, 1fr) tracks.`;
  }

  if (property === "grid-area") {
    if (value === "auto") return "Returns the item to normal auto-placement.";
    if (value === "[a]") return "Places the item into a named grid area called a.";
    return "Places the item using row-start / column-start / row-end / column-end line numbers.";
  }

  if (property === "grid-column" || property === "grid-row") {
    const axis = property === "grid-column" ? "column" : "row";
    if (value === "auto") return `Lets Grid choose the ${axis} placement automatically.`;
    if (value === "[span_2/auto]") return `Spans two ${axis} tracks from the auto-placed start line.`;
    return `Places the item from ${axis} line 1 to line 3.`;
  }

  if (property === "grid-column-span" || property === "grid-row-span") {
    const axis = property === "grid-column-span" ? "columns" : "rows";
    if (value === "full") return `Spans from the first ${axis.slice(0, -1)} line to the last line.`;
    return `Spans ${value} ${axis}.`;
  }

  if (property.endsWith("-start") || property.endsWith("-end")) {
    if (value === "auto") return "Lets Grid choose this placement line automatically.";
    if (value === "-1") return "Targets the last grid line on that axis.";
    if (value === "[span_2]") return "Uses span 2 as the line value, so the item covers two tracks from the opposite edge.";
    return `Targets grid line ${value}.`;
  }

  if (property === "grid-areas") {
    if (value === "none") return "Clears any named template so child grid-area names no longer map to regions.";
    return "Reads a quoted area template from the --layout CSS variable.";
  }

  return `Sets ${property} to ${value}.`;
}

function rowsForGrid(property: string) {
  return rowsForGeneratedGuidance(gridTable, property, (value) => gridGuidance(property, value));
}

function referenceRow(className: string, css: string, guidance: ReactNode): GridReferenceRow {
  return { className, css, guidance, value: tokenValueFromClassName(className) };
}

function valueRow(prefix: string, cssProperty: string, value: string, cssValue: string, guidance: ReactNode) {
  return referenceRow(`${prefix}:${value}`, `${cssProperty}:${cssValue};`, guidance);
}

function globalRows(prefix: string, cssProperty: string, excludeValues: readonly string[] = []) {
  const excluded = new Set(excludeValues);
  return cssWideGuidanceRows(prefix, cssProperty)
    .filter((row) => !excluded.has(tokenValueFromClassName(row.className)))
    .map((row) => referenceRow(row.className, row.css ?? `${cssProperty}:${tokenValueFromClassName(row.className)};`, row.guidance));
}

function isGridDemoSection(child: ReactNode): child is React.ReactElement<GridDemoSectionProps> {
  return isValidElement<GridDemoSectionProps>(child) && child.type === DemoSection;
}

function titleCase(value: string) {
  return value
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function firstClassToken(label: string) {
  return label.trim().split(/\s+/)[0] ?? "";
}

function firstTokenValue(label: string) {
  return tokenValueFromClassName(firstClassToken(label));
}

function gridExampleTitle(label: string, property: string): ReactNode {
  const value = firstTokenValue(label);

  if (property === "grid-columns") {
    if (label.includes("through")) return "Column count scale";
    if (value.startsWith("$")) return "Custom column tracks";
    return `${value} column${value === "1" ? "" : "s"}`;
  }

  if (property === "grid-rows") {
    if (label.includes("through")) return "Row count scale";
    if (value.startsWith("$")) return "Custom row tracks";
    return `${value} row${value === "1" ? "" : "s"}`;
  }

  if (property === "grid-auto-flow") {
    if (value === "row") return "Row flow";
    if (value === "column") return "Column flow";
    if (value === "dense") return "Dense packing";
    return `${titleCase(value)} packing`;
  }

  if (property === "grid-auto-columns" || property === "grid-auto-rows") {
    const axis = property === "grid-auto-columns" ? "column" : "row";
    if (value.startsWith("$")) return `Variable implicit ${axis}`;
    if (value.startsWith("[")) return `Arbitrary implicit ${axis}`;
    if (value === "fr") return `Flexible implicit ${axis}`;
    return `${titleCase(value)} implicit ${axis}`;
  }

  if (property === "grid-area") {
    if (label.includes("inside")) return "Named area placement";
    if (value === "auto") return "Auto placement";
    return "Line-area placement";
  }

  if (property === "grid-column" || property === "grid-row") {
    if (value.includes("span")) return "Span from auto placement";
    return "Line range placement";
  }

  if (property === "grid-column-span" || property === "grid-row-span") {
    const axis = property === "grid-column-span" ? "column" : "row";
    if (value === "full") return `Full ${axis} span`;
    return `Span ${value} ${axis}${value === "1" ? "" : "s"}`;
  }

  if (property === "grid-column-start" || property === "grid-column-end" || property === "grid-row-start" || property === "grid-row-end") {
    const axis = property.includes("column") ? "Column" : "Row";
    const edge = property.endsWith("start") ? "start" : "end";
    return `${axis} ${edge} line ${value}`;
  }

  if (property === "grid-areas") {
    if (value === "none") return "Clear named template";
    return "Named area template";
  }

  if (value.startsWith("$")) return "CSS variable value";
  if (value.startsWith("[")) return "Arbitrary value";
  return titleCase(value);
}

function gridExampleGroupsFromChildren(children: ReactNode, fallbackTitle: ReactNode, fallbackNote: ReactNode) {
  const property = typeof fallbackTitle === "string" ? fallbackTitle : "";
  const groups: GridExampleGroup[] = [];
  const leading: ReactNode[] = [];

  for (const child of Children.toArray(children)) {
    if (isGridDemoSection(child)) {
      groups.push({
        title: gridExampleTitle(child.props.label, property),
        note: child.props.note,
        samples: [child.props.children],
      });
      continue;
    }

    leading.push(child);
  }

  return {
    groups: groups.length ? groups : [{ title: fallbackTitle, note: fallbackNote, samples: [children] }],
    leading,
  };
}

function GridCoreExamples({ groups, leading, sourceHint }: { groups: readonly GridExampleGroup[]; leading?: readonly ReactNode[]; sourceHint?: string }) {
  return (
    <>
      {leading?.length ? (
        <div className={gridExampleSamplesClassName} data-grid-example-samples="">
          {leading}
        </div>
      ) : null}
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-grid-example-list"
        renderSamples={(group) => (
          <div className={gridExampleSamplesClassName} data-grid-example-samples="">
            {group.samples.map((sample, index) => (
              <Fragment key={index}>{sample}</Fragment>
            ))}
          </div>
        )}
        rowAttribute="data-grid-example-row"
        sourceHint={sourceHint}
      />
      <style>{gridExamplesCss}</style>
    </>
  );
}

function GridTokenReference({
  anchorPrefix,
  cssKeywordValues = [],
  globalKeywordPrefixes = [],
  rows,
  supportedFormRows = [],
  supportedFormValues,
}: {
  anchorPrefix: string;
  cssKeywordValues?: readonly string[];
  globalKeywordPrefixes?: readonly GlobalKeywordPrefix[];
  rows: readonly GridRow[];
  supportedFormRows?: readonly GridReferenceRow[];
  supportedFormValues?: readonly string[];
}) {
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const assignedRows = new Set(cssKeywordRows.map((row) => row.className));
  const generatedSupportedRows = rows.filter((row) => !assignedRows.has(row.className) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(
    generatedSupportedRows.filter((row) => !supportedFormValues || supportedFormValues.includes(row.value)),
    supportedFormRows,
  );
  const globalKeywordRows = withAdditionalRows(
    rows.filter((row) => isGlobalKeywordValue(row.value)),
    globalKeywordPrefixes.flatMap(({ excludeValues, prefix, property: cssProperty }) => globalRows(prefix, cssProperty, excludeValues)),
  );
  const groups: RuleReferenceGroup[] = [];

  function cssPropertyFromRow(row: GridReferenceRow) {
    const declaration = row.css?.split(";", 1)[0] ?? "";
    const colonIndex = declaration.indexOf(":");
    return colonIndex === -1 ? row.className.split(":", 1)[0] : declaration.slice(0, colonIndex);
  }

  function sectionsForRows(sectionRows: readonly GridReferenceRow[]): RuleReferenceSubgroup[] {
    const sections: RuleReferenceSubgroup[] = [];
    const indexes = new Map<string, number>();

    for (const row of sectionRows) {
      const prefix = row.className.split(":", 1)[0];
      const title = cssPropertyFromRow(row);
      const key = `${prefix}\0${title}`;
      let index = indexes.get(key);
      if (index == null) {
        index = sections.length;
        indexes.set(key, index);
        sections.push({ title, dataValue: prefix, rows: [] });
      }
      sections[index] = {
        ...sections[index],
        rows: [...sections[index].rows, ...referenceRows([row])],
      };
    }

    return sections;
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: [],
      sections: sectionsForRows(cssKeywordRows),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: sectionsForRows(supportedRows),
    });
  }

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: sectionsForRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groupDataAttribute="data-family" groups={groups} />;
}

function GridCanvas({
  children,
  cssKeywordValues,
  examplesNote = "Core grid examples: representative authored examples for the main TeaCSS forms on this page.",
  globalKeywordPrefixes,
  intro,
  note,
  property,
  referenceNote,
  sourceHint,
  supportedFormRows,
  supportedFormValues,
  title = property,
}: {
  children: ReactNode;
  cssKeywordValues?: readonly string[];
  examplesNote?: ReactNode;
  globalKeywordPrefixes?: readonly GlobalKeywordPrefix[];
  intro: ReactNode;
  note: ReactNode;
  property: string;
  referenceNote?: ReactNode;
  sourceHint?: string;
  supportedFormRows?: readonly GridReferenceRow[];
  supportedFormValues?: readonly string[];
  title?: ReactNode;
}) {
  const rows = rowsForGrid(property);
  const examples = gridExampleGroupsFromChildren(children, property, note);

  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={examplesNote}
      reference={<GridTokenReference anchorPrefix={`grids-${property}`} cssKeywordValues={cssKeywordValues} globalKeywordPrefixes={globalKeywordPrefixes} rows={rows} supportedFormRows={supportedFormRows} supportedFormValues={supportedFormValues} />}
      referenceNote={referenceNote ?? `CSS grid keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
    >
      <GridCoreExamples groups={examples.groups} leading={examples.leading} sourceHint={sourceHint} />
    </DemoCanvasWithReference>
  );
}

function GridDraftSupportNote({ property, value }: { property: string; value: string }) {
  return <BrowserGatedCssNote property={property} value={value} effect="a guaranteed Grid 3 live layout effect" />;
}

// CSS Grid demos: each property starts with its generated token guidance, then
// shows concrete layout examples below.

// A run of lettered boxes — the items being placed on the grid.
function Boxes({ n = 6 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={boxClassName}>
          {String.fromCharCode(97 + i)}
        </span>
      ))}
    </>
  );
}

function GridColumnScalePreview() {
  return (
    <div className={rulePreviewRowClassName}>
      {gridColumnScaleClasses.map((className, index) => (
        <div key={className} className={`${frameClassName} w:[160px] p:[8px]`}>
          <p className={`${demoSampleLabelClassName} m-b:[6px] font-family:mono`}>{className}</p>
          <div className={`grid ${className} gap:1x`}>
            {Array.from({ length: index + 1 }, (_, i) => (
              <span key={i} className={`${boxClassName} min-w:0 p:[4px_0]`}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function GridRowScalePreview() {
  return (
    <div className={rulePreviewRowClassName}>
      {gridRowScaleClasses.map((className, index) => (
        <div key={className} className={`${frameClassName} w:[132px] p:[8px]`}>
          <p className={`${demoSampleLabelClassName} m-b:[6px] font-family:mono`}>{className}</p>
          <div className={`grid ${className} grid-auto-flow:column gap:1x h:[120px]`}>
            {Array.from({ length: index + 1 }, (_, i) => (
              <span key={i} className={`${boxClassName} min-w:0 p:[0_6px] display:grid place-items:center`}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ColumnTrackPreview({ className, children, style }: { className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`grid grid-auto-flow:column ${className} gap:2x ${implicitTrackFrameClassName} w:[360px]`} style={style}>
      {children}
    </div>
  );
}

function RowTrackPreview({ className, children, height, style }: { className: string; children: ReactNode; height?: number; style?: CSSProperties }) {
  return (
    <div className={`grid grid-columns:2 ${className} gap:2x ${implicitTrackFrameClassName}`} style={{ minHeight: height, ...style }}>
      {children}
    </div>
  );
}

export function GridColumnsDemo() {
  const supportedFormRows = [valueRow("grid-columns", "grid-template-columns", "[--var]", "var(--var)", "Uses bracket syntax for a custom-property track list."), valueRow("grid-columns", "grid-template-columns", "$tracks", "var(--tracks)", "Reads the explicit column track list from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-columns"
      title="grid-template-columns"
      intro="Defines the explicit column tracks in a grid: equal repeat counts for common layouts, or a CSS variable for a custom track list."
      note="Use grid-columns on the grid container when you know the explicit column structure before items are placed."
      cssKeywordValues={gridTemplateCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-columns", property: "grid-template-columns" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-columns:1 through grid-columns:9" note="The numeric scale creates equal-width explicit columns. More columns make each track narrower inside the same container.">
        <GridColumnScalePreview />
      </DemoSection>
      <DemoSection label="grid-columns:2" note="Two equal columns; items flow across then onto the next row.">
        <div className={`grid grid-columns:2 gap:2x ${frameClassName}`}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:3" note="Three equal columns.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:4" note="Four equal columns — same property, denser layout.">
        <div className={`grid grid-columns:4 gap:2x ${frameClassName}`}>
          <Boxes n={8} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:$tracks" note="A CSS variable can hold a full track list, so the grid can mix fixed columns with flexible space.">
        <div className={`grid grid-columns:$tracks gap:2x ${frameClassName} w:[320px]`} style={{ "--tracks": "72px 1fr 48px" } as CSSProperties}>
          <Boxes n={3} />
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridRowsDemo() {
  const supportedFormRows = [valueRow("grid-rows", "grid-template-rows", "[--var]", "var(--var)", "Uses bracket syntax for a custom-property row track list."), valueRow("grid-rows", "grid-template-rows", "$rows", "var(--rows)", "Reads the explicit row track list from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-rows"
      title="grid-template-rows"
      intro="Defines the explicit row tracks in a grid: equal repeat counts for simple stacks, or a CSS variable for a custom track list."
      note="Use grid-rows on the grid container when you know the explicit row structure before items are placed."
      cssKeywordValues={gridTemplateCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-rows", property: "grid-template-rows" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-rows:1 through grid-rows:9" note="The numeric scale creates equal-height explicit rows. The preview keeps the same height so the tracks get tighter as the count grows.">
        <GridRowScalePreview />
      </DemoSection>
      <DemoSection label="grid-rows:2" note="Two rows; with column flow, items fill each column top-to-bottom first.">
        <div className={`grid grid-rows:2 grid-auto-flow:column gap:2x ${frameClassName}`}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="grid-rows:3" note="Three rows — items fill three deep before starting a new column.">
        <div className={`grid grid-rows:3 grid-auto-flow:column gap:2x ${frameClassName}`}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-rows:$rows" note="A CSS variable can hold a mixed row track list. Here the middle row flexes between fixed header and footer rows.">
        <div className={`grid grid-rows:$rows grid-auto-flow:column gap:2x ${frameClassName} h:[150px]`} style={{ "--rows": "32px 1fr 48px" } as CSSProperties}>
          <Boxes n={5} />
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridAutoFlowDemo() {
  return (
    <GridCanvas property="grid-auto-flow" intro="Controls the direction and packing of auto-placed items." note="Use grid-auto-flow on the grid container to decide how auto-placed children fill available cells." cssKeywordValues={gridAutoFlowCssKeywordValues}>
      <DemoSection label="grid-auto-flow:row" note="Auto-placed items fill across each row, then wrap down (the default).">
        <div className={`grid grid-columns:3 grid-auto-flow:row gap:2x ${frameClassName}`}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:column" note="Items fill down each column instead of across rows.">
        <div className={`grid grid-rows:2 grid-auto-flow:column gap:2x ${frameClassName}`}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:dense" note="Two wide items create a first-row hole; dense lets the later one-cell item backfill it.">
        <div data-dense-fixture="dense" className={`grid grid-columns:3 grid-auto-flow:dense gap:2x ${frameClassName}`}>
          <span data-grid-item="wide-a" className={`grid-column-span:2 ${boxClassName}`}>
            wide a
          </span>
          <span data-grid-item="wide-b" className={`grid-column-span:2 ${boxClassName}`}>
            wide b
          </span>
          <span data-grid-item="later-single" className={boxClassName}>
            fills first-row hole
          </span>
          <span className={boxClassName}>e</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:row-dense" note="Combines row flow with dense packing: row dense still fills rows first, then backfills earlier gaps when later items fit.">
        <div data-dense-fixture="row-dense" className={`grid grid-columns:3 grid-auto-flow:row-dense gap:2x ${frameClassName}`}>
          <span data-grid-item="row-wide-a" className={`grid-column-span:2 ${boxClassName}`}>
            wide a
          </span>
          <span data-grid-item="row-wide-b" className={`grid-column-span:2 ${boxClassName}`}>
            wide b
          </span>
          <span data-grid-item="row-later-single" className={boxClassName}>
            fills first-row hole
          </span>
          <span className={boxClassName}>e</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:column-dense" note="Combines column flow with dense packing: column dense fills down columns first, then backfills earlier vertical gaps.">
        <div className={`grid grid-rows:3 grid-auto-flow:column-dense gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-span:2 ${boxClassName} h:full`}>tall</span>
          <span className={boxClassName}>b</span>
          <span className={`grid-row-span:2 ${boxClassName} h:full`}>tall</span>
          <span className={boxClassName}>d</span>
          <span className={boxClassName}>e</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

function ItemFlowPreview({ className, children, style }: { className: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`grid grid-columns:3 gap:2x ${className} ${frameClassName}`} style={style}>
      {children ?? <Boxes n={6} />}
    </div>
  );
}

export function ItemDirectionDemo() {
  const supportedFormRows = [valueRow("item-direction", "item-direction", "$axis", "var(--axis)", "Reads item-direction from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="item-direction"
      intro="Draft flow-oriented generic item placement control. It asks flex, grid, and grid-lanes style layouts whether items should flow as rows or columns, including reverse directions."
      note="Use item-direction as the flow-oriented draft name when the primary item placement axis should be explicit."
      cssKeywordValues={itemDirectionCssKeywordValues}
      supportedFormRows={supportedFormRows}
    >
      <GridDraftSupportNote property="item-direction" value="row" />
      <DemoSection label="item-direction:row" note="The flow-oriented row value matches the usual left-to-right row-primary mental model.">
        <ItemFlowPreview className="item-direction:row" />
      </DemoSection>
      <DemoSection label="item-direction:column-reverse" note="Reverse values keep the same axis but place items from the opposite end.">
        <ItemFlowPreview className="item-direction:column-reverse" style={{ gridAutoFlow: "column" }}>
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="item-direction:$axis" note="A CSS variable can carry the draft value while the TeaCSS prefix stays predictable.">
        <ItemFlowPreview className="item-direction:$axis" style={{ "--axis": "row-reverse" } as CSSProperties}>
          <Boxes n={4} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function ItemTrackDemo() {
  const supportedFormRows = [valueRow("item-track", "item-track", "$track", "var(--track)", "Reads item-track from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="item-track"
      intro="Draft track-oriented pair for item-direction. It uses the same value grammar, but describes the orientation of the tracks items are placed into."
      note="Use item-track when following the track-oriented name from the Grid 3 draft discussion."
      cssKeywordValues={itemDirectionCssKeywordValues}
      supportedFormRows={supportedFormRows}
    >
      <GridDraftSupportNote property="item-track" value="column" />
      <DemoSection label="item-track:column" note="The track-oriented column value describes placement into column-oriented tracks.">
        <ItemFlowPreview className="item-track:column" />
      </DemoSection>
      <DemoSection label="item-track:row-reverse" note="Reverse values are available on the track-oriented spelling too.">
        <ItemFlowPreview className="item-track:row-reverse">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="item-track:$track" note="Custom or future draft values can be supplied through a CSS variable.">
        <ItemFlowPreview className="item-track:$track" style={{ "--track": "column-reverse" } as CSSProperties}>
          <Boxes n={4} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function ItemWrapDemo() {
  const supportedFormRows = [valueRow("item-wrap", "item-wrap", "$wrap", "var(--wrap)", "Reads item-wrap from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="item-wrap"
      intro="Draft flow-oriented control for whether generic layout items wrap, and which cross-axis direction wrapped tracks use."
      note="Use item-wrap as the generic counterpart to flex-wrap and the new Grid 3 wrapping controls."
      cssKeywordValues={itemWrapCssKeywordValues}
      supportedFormRows={supportedFormRows}
    >
      <GridDraftSupportNote property="item-wrap" value="wrap" />
      <DemoSection label="item-wrap:wrap" note="Wrap lets items move onto another track when the primary axis runs out of room.">
        <ItemFlowPreview className="item-wrap:wrap" />
      </DemoSection>
      <DemoSection label="item-wrap:nowrap" note="Nowrap keeps adding implicit space in the primary placement axis instead of wrapping.">
        <ItemFlowPreview className="item-wrap:nowrap" style={{ width: 360 }} />
      </DemoSection>
      <DemoSection label="item-wrap:[wrap_reverse]" note="Bracket values teach the grammar's two-keyword combinations without inventing extra dash aliases.">
        <ItemFlowPreview className="item-wrap:[wrap_reverse]">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function ItemCrossDemo() {
  const supportedFormRows = [valueRow("item-cross", "item-cross", "$cross", "var(--cross)", "Reads item-cross from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="item-cross"
      intro="Draft track-oriented pair for item-wrap. It has the same grammar as item-wrap, but describes placement in the axis opposite the primary track axis."
      note="Use item-cross when following the track-oriented spelling from the draft; it shares the same grammar as item-wrap."
      cssKeywordValues={itemWrapCssKeywordValues}
      supportedFormRows={supportedFormRows}
    >
      <GridDraftSupportNote property="item-cross" value="nowrap" />
      <DemoSection label="item-cross:nowrap" note="No wrapping means items keep occupying the primary placement axis.">
        <ItemFlowPreview className="item-cross:nowrap" />
      </DemoSection>
      <DemoSection label="item-cross:normal" note="Normal keeps cross-axis placement in start-to-end order.">
        <ItemFlowPreview className="item-cross:normal">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="item-cross:[nowrap_reverse]" note="Bracketed arbitrary values keep combined grammar explicit and readable.">
        <ItemFlowPreview className="item-cross:[nowrap_reverse]">
          <Boxes n={4} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function ItemPackDemo() {
  const supportedFormRows = [valueRow("item-pack", "item-pack", "$pack", "var(--pack)", "Reads item-pack from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="item-pack"
      intro="Configures how generic layout items are packed into tracks: normal placement, dense backfilling, balancing, or the combined dense balance form."
      note="Use item-pack to describe the packing strategy separately from the item direction and wrap controls."
      cssKeywordValues={itemPackCssKeywordValues}
      supportedFormRows={supportedFormRows}
    >
      <GridDraftSupportNote property="item-pack" value="dense" />
      <DemoSection label="item-pack:dense" note="Dense packing allows later items to fill earlier skipped spaces when they fit.">
        <ItemFlowPreview className="item-pack:dense">
          <span className={`grid-column-span:2 ${boxClassName}`}>wide</span>
          <Boxes n={4} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="item-pack:balance" note="Balance is for layouts that can distribute content more evenly across tracks.">
        <ItemFlowPreview className="item-pack:balance">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="item-pack:dense-balance" note="TeaCSS maps dense-balance to the CSS value dense balance, preserving the draft grammar's space-separated pair.">
        <ItemFlowPreview className="item-pack:dense-balance">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function FlowToleranceDemo() {
  return (
    <GridCanvas
      property="flow-tolerance"
      intro="Sets the placement slack used when Grid 3 layout decides whether candidate tracks are close enough to be treated as tied."
      note="Use flow-tolerance on Grid 3 lanes containers when small differences in track height should not cause visual backtracking."
      cssKeywordValues={flowToleranceCssKeywordValues}
    >
      <GridDraftSupportNote property="flow-tolerance" value="infinite" />
      <DemoSection label="flow-tolerance:normal" note="Normal uses the browser's default placement slack.">
        <ItemFlowPreview className="flow-tolerance:normal">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="flow-tolerance:infinite" note="Infinite makes placement slack so broad that all candidates can tie.">
        <ItemFlowPreview className="flow-tolerance:infinite">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="flow-tolerance:[12%]" note="Arbitrary percentage values set a concrete placement slack threshold relative to the grid-axis content box.">
        <ItemFlowPreview className="flow-tolerance:[12%]">
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
      <DemoSection label="flow-tolerance:$slack" note="A CSS variable can carry a design-specific placement slack value.">
        <ItemFlowPreview className="flow-tolerance:$slack" style={{ "--slack": "1em" } as CSSProperties}>
          <Boxes n={5} />
        </ItemFlowPreview>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridAutoColumnsDemo() {
  const supportedFormRows = [
    valueRow("grid-auto-columns", "grid-auto-columns", "2", "0.5rem", "Uses a numeric spacing multiple for each implicit column."),
    valueRow("grid-auto-columns", "grid-auto-columns", "$track", "var(--track)", "Reads the implicit column size from a value-side CSS variable."),
    valueRow("grid-auto-columns", "grid-auto-columns", "[200px]", "200px", "Uses bracket syntax for an exact implicit column size."),
    valueRow("grid-auto-columns", "grid-auto-columns", "[minmax(80px,_1fr)]", "minmax(80px, 1fr)", "Uses bracket syntax for a full CSS track sizing function."),
  ];

  return (
    <GridCanvas
      property="grid-auto-columns"
      intro="Sizes column tracks that CSS Grid creates implicitly when auto-placement or an explicit placement needs columns beyond the grid you declared."
      note="Use grid-auto-columns for columns that Grid creates after the explicit template runs out."
      cssKeywordValues={gridAutoTrackCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-auto-columns", property: "grid-auto-columns" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-auto-columns:auto" note="The browser chooses the implicit column width from the item content and the available inline space.">
        <ColumnTrackPreview className="grid-auto-columns:auto">
          <span className={boxClassName}>a</span>
          <span className={longBoxClassName}>auto column</span>
          <span className={boxClassName}>c</span>
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:min" note="Uses min-content: each implicit column can shrink toward the narrowest readable content width.">
        <ColumnTrackPreview className="grid-auto-columns:min">
          <span className={longBoxClassName}>min content</span>
          <span className={longBoxClassName}>wraps narrow</span>
          <span className={boxClassName}>c</span>
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:max" note="Implicit columns each grow to fit their widest content.">
        <ColumnTrackPreview className="grid-auto-columns:max">
          <span className={boxClassName}>a</span>
          <span className={boxClassName}>wider item</span>
          <span className={boxClassName}>c</span>
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:fr" note="Each implicit column shares the free space. TeaCSS emits minmax(0, 1fr) so long content can shrink instead of forcing overflow.">
        <ColumnTrackPreview className="grid-auto-columns:fr">
          <Boxes n={3} />
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:$track" note="CSS variable values keep the Story tied to real app usage: the class emits `grid-auto-columns: var(--track)`, while the element defines the runtime track size.">
        <ColumnTrackPreview className="grid-auto-columns:$track" style={{ "--track": "minmax(72px, 1fr)" } as CSSProperties}>
          <Boxes n={3} />
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:[200px]" note="Arbitrary values set a concrete implicit track size when the design needs an exact measurement.">
        <ColumnTrackPreview className="grid-auto-columns:[200px]">
          <Boxes n={3} />
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:[minmax(80px,_1fr)]" note="Here the explicit grid has two columns, but one item is placed in column 4. CSS creates implicit columns to reach it, and this token sizes those new columns.">
        <div className={`grid grid-columns:2 grid-auto-columns:[minmax(80px,_1fr)] gap:2x ${implicitTrackFrameClassName} w:[360px]`}>
          <span className={boxClassName}>a</span>
          <span className={boxClassName}>b</span>
          <span className={`grid-column:4 ${boxClassName}`}>item is placed in column 4</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridAutoRowsDemo() {
  const supportedFormRows = [
    valueRow("grid-auto-rows", "grid-auto-rows", "2", "0.5rem", "Uses a numeric spacing multiple for each implicit row."),
    valueRow("grid-auto-rows", "grid-auto-rows", "$track", "var(--track)", "Reads the implicit row size from a value-side CSS variable."),
    valueRow("grid-auto-rows", "grid-auto-rows", "[56px]", "56px", "Uses bracket syntax for an exact implicit row size."),
    valueRow("grid-auto-rows", "grid-auto-rows", "[minmax(48px,_1fr)]", "minmax(48px, 1fr)", "Uses bracket syntax for a full CSS track sizing function."),
  ];

  return (
    <GridCanvas
      property="grid-auto-rows"
      intro="Sizes row tracks that CSS Grid creates implicitly when auto-placement or an explicit placement needs rows beyond the grid you declared."
      note="Use grid-auto-rows for rows that Grid creates after the explicit template runs out."
      cssKeywordValues={gridAutoTrackCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-auto-rows", property: "grid-auto-rows" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-auto-rows:auto" note="The browser chooses the implicit row height from the row's content and the available block space.">
        <RowTrackPreview className="grid-auto-rows:auto">
          <Boxes n={4} />
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:min" note="Uses min-content: implicit rows shrink toward the smallest height that can contain their content.">
        <RowTrackPreview className="grid-auto-rows:min">
          <span className={boxClassName}>a</span>
          <span className={longBoxClassName}>two line row</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:max" note="Implicit rows grow to fit their tallest content.">
        <RowTrackPreview className="grid-auto-rows:max">
          <span className={boxClassName}>a</span>
          <span className={`${boxClassName} p-y:[18px]`}>tall</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:fr" note="Each implicit row shares the available block space. TeaCSS emits minmax(0, 1fr) so content can shrink inside equal tracks.">
        <RowTrackPreview className="grid-auto-rows:fr" height={168}>
          <Boxes n={4} />
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:$track" note="A CSS variable lets the implicit row size come from theme or component state while the utility stays predictable.">
        <RowTrackPreview className="grid-auto-rows:$track" style={{ "--track": "minmax(48px, 1fr)" } as CSSProperties}>
          <Boxes n={4} />
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:[56px]" note="Arbitrary values give every implicit row a fixed height.">
        <RowTrackPreview className="grid-auto-rows:[56px]">
          <Boxes n={4} />
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:[minmax(48px,_1fr)]" note="Here the explicit grid has two rows, but one item is placed in row 4. CSS creates implicit rows to reach it, then this token sizes those rows.">
        <div className={`grid grid-columns:2 grid-rows:2 grid-auto-rows:[minmax(48px,_1fr)] gap:2x ${implicitTrackFrameClassName}`}>
          <span className={boxClassName}>a</span>
          <span className={boxClassName}>b</span>
          <span className={`grid-row:4 ${boxClassName}`}>item is placed in row 4</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridAreaDemo() {
  const namedAreaStyle = {
    "--layout": '"header header" "aside content"',
  } as CSSProperties;
  const supportedFormRows = [valueRow("grid-area", "grid-area", "$area", "var(--area)", "Reads the grid-area value from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-area"
      intro="Places an item by row and column lines at once, or places it into a named grid area."
      note="Use grid-area on a grid item when a child needs a named area or all four line positions at once."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-area", property: "grid-area" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-area:[1/1/2/3]" note="The item spans both columns of the top row (rows 1→2, columns 1→3).">
        <div className={`grid grid-columns:2 gap:2x ${frameClassName}`}>
          <span className={`grid-area:[1/1/2/3] ${boxClassName}`}>area</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-area:[content]  inside grid-areas:$layout" note="Named areas are easier to read than line numbers for app shells: the parent names regions, and the child selects one.">
        <div className={`grid grid-areas:$layout grid-columns:[72px_1fr] gap:2x ${frameClassName}`} style={namedAreaStyle}>
          <span className={`grid-area:[header] ${boxClassName}`}>header</span>
          <span className={`grid-area:[aside] ${boxClassName}`}>aside</span>
          <span className={`grid-area:[content] ${boxClassName}`}>content</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-area:auto" note="Resets the item back to auto-placed flow, so Grid decides the next open cell.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={boxClassName}>a</span>
          <span className={`grid-area:auto ${boxClassName}`}>auto-placed</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridColumnDemo() {
  const supportedFormRows = [valueRow("grid-column", "grid-column", "2", "2", "Places the item using a single column line value."), valueRow("grid-column", "grid-column", "$line", "var(--line)", "Reads the grid-column line pair from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-column"
      intro="Sets which column lines an item starts and ends on."
      note="Use grid-column on an item when both column start and end need to travel together."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-column", property: "grid-column" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-column:[1/3]" note="The item stretches from column line 1 to line 3, covering two tracks.">
        <div className={`grid grid-columns:2 gap:2x ${frameClassName}`}>
          <span className={`grid-column:[1/3] ${boxClassName}`}>1 / 3</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column:[span_2/auto]" note="The item spans two tracks starting from its auto-placed position.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={boxClassName}>a</span>
          <span className={`grid-column:[span_2/auto] ${boxClassName}`}>span 2</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridRowDemo() {
  const supportedFormRows = [valueRow("grid-row", "grid-row", "2", "2", "Places the item using a single row line value."), valueRow("grid-row", "grid-row", "$line", "var(--line)", "Reads the grid-row line pair from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-row"
      intro="Sets which row lines an item starts and ends on."
      note="Use grid-row on an item when both row start and end need to travel together."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-row", property: "grid-row" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-row:[1/3]" note="The item stretches down from row line 1 to line 3, covering two tracks.">
        <div className={`grid grid-columns:2 grid-rows:2 gap:2x ${frameClassName}`}>
          <span className={`grid-row:[1/3] ${boxClassName} h:full`}>1 / 3</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row:[span_2/auto]" note="The item spans two rows starting from its auto-placed position.">
        <div className={`grid grid-columns:2 grid-rows:2 gap:2x ${frameClassName}`}>
          <span className={`grid-row:[span_2/auto] ${boxClassName} h:full`}>span 2</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridColumnSpanDemo() {
  return (
    <GridCanvas property="grid-column-span" intro="Spans an item across a number of column tracks." note="Use grid-column-span when the item should keep its auto start line but cover more column tracks." referenceNote="TeaCSS-supported numeric spans and the full-column shorthand for grid-column-span.">
      <DemoSection label="grid-column-span:2" note="The first item spans two columns.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-span:2 ${boxClassName}`}>span 2</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-span:3" note="The first item spans all three columns, forming a full-width band.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-span:3 ${boxClassName}`}>span 3</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-span:full" note="Uses the common full-width shortcut: the item starts at the first column line and ends at the last.">
        <div className={`grid grid-columns:4 gap:2x ${frameClassName}`}>
          <span className={`grid-column-span:full ${boxClassName}`}>full-width</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
          <span className={boxClassName}>e</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridRowSpanDemo() {
  return (
    <GridCanvas property="grid-row-span" intro="Spans an item across a number of row tracks." note="Use grid-row-span when the item should keep its auto start line but cover more row tracks." referenceNote="TeaCSS-supported numeric spans and the full-row shorthand for grid-row-span.">
      <DemoSection label="grid-row-span:2" note="The first item spans two rows.">
        <div className={`grid grid-columns:2 grid-rows:2 gap:2x ${frameClassName}`}>
          <span className={`grid-row-span:2 ${boxClassName} h:full`}>span 2</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-span:3" note="The first item spans all three rows down the column.">
        <div className={`grid grid-columns:2 grid-rows:3 gap:2x ${frameClassName}`}>
          <span className={`grid-row-span:3 ${boxClassName} h:full`}>span 3</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-span:full" note="Uses the common full-height shortcut: the item starts at the first row line and ends at the last.">
        <div className={`grid grid-columns:2 grid-rows:3 gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-span:full ${boxClassName} h:full`}>full-height</span>
          <span className={boxClassName}>b</span>
          <span className={boxClassName}>c</span>
          <span className={boxClassName}>d</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridColumnStartDemo() {
  const supportedFormRows = [valueRow("grid-column-start", "grid-column-start", "$line", "var(--line)", "Reads the column start line from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-column-start"
      intro="The column grid line where an item starts — one half of the grid-column shorthand. (Lines in a 3-column grid run 1…4.)"
      note="Use grid-column-start when only the starting column line should be controlled."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-column-start", property: "grid-column-start" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-column-start:1  (… end:4)" note="Starting at line 1, the item begins in the first track and spans the full width.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-start:1 grid-column-end:4 ${boxClassName}`}>start 1</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-start:2  (… end:4)" note="Bumping the start to line 2 begins the item one track in, so the first track stays empty.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-start:2 grid-column-end:4 ${boxClassName}`}>start 2</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridColumnEndDemo() {
  const supportedFormRows = [valueRow("grid-column-end", "grid-column-end", "$line", "var(--line)", "Reads the column end line from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-column-end"
      intro="The column grid line where an item ends — one half of the grid-column shorthand."
      note="Use grid-column-end when only the ending column line should be controlled."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-column-end", property: "grid-column-end" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-column-start:1  grid-column-end:2" note="Ending at line 2 stops the item after the first track.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-start:1 grid-column-end:2 ${boxClassName}`}>end 2</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-start:1  grid-column-end:-1" note="Line -1 is the last line, so the item stretches across every track.">
        <div className={`grid grid-columns:3 gap:2x ${frameClassName}`}>
          <span className={`grid-column-start:1 grid-column-end:-1 ${boxClassName}`}>end -1 (full)</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridRowStartDemo() {
  const supportedFormRows = [valueRow("grid-row-start", "grid-row-start", "$line", "var(--line)", "Reads the row start line from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-row-start"
      intro="The row grid line where an item starts — one half of the grid-row shorthand."
      note="Use grid-row-start when only the starting row line should be controlled."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-row-start", property: "grid-row-start" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-row-start:1  (… end:4)" note="Starting at line 1, the item begins in the top row and fills the full height.">
        <div className={`grid grid-rows:3 gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-start:1 grid-row-end:4 ${boxClassName} display:grid place-items:center`}>start 1</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-start:2  (… end:4)" note="Starting at line 2 begins the item one row down, leaving the top row empty.">
        <div className={`grid grid-rows:3 gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-start:2 grid-row-end:4 ${boxClassName} display:grid place-items:center`}>start 2</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridRowEndDemo() {
  const supportedFormRows = [valueRow("grid-row-end", "grid-row-end", "$line", "var(--line)", "Reads the row end line from a value-side CSS variable.")];

  return (
    <GridCanvas
      property="grid-row-end"
      intro="The row grid line where an item ends — one half of the grid-row shorthand."
      note="Use grid-row-end when only the ending row line should be controlled."
      cssKeywordValues={gridPlacementCssKeywordValues}
      globalKeywordPrefixes={[{ prefix: "grid-row-end", property: "grid-row-end" }]}
      supportedFormRows={supportedFormRows}
    >
      <DemoSection label="grid-row-start:1  grid-row-end:2" note="Ending at line 2 stops the item after the top row.">
        <div className={`grid grid-rows:3 gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-start:1 grid-row-end:2 ${boxClassName} display:grid place-items:center`}>end 2</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-start:1  grid-row-end:-1" note="Line -1 is the last line, so the item stretches across every row.">
        <div className={`grid grid-rows:3 gap:2x ${frameClassName} h:[150px]`}>
          <span className={`grid-row-start:1 grid-row-end:-1 ${boxClassName} display:grid place-items:center`}>end -1 (full)</span>
        </div>
      </DemoSection>
    </GridCanvas>
  );
}

export function GridAreasDemo() {
  // Named-area templates are quoted row strings, so a CSS variable keeps the
  // template readable while TeaCSS still owns the utility class.
  const layoutStyle = {
    "--layout": '"head head" "nav main"',
  } as CSSProperties;

  return (
    <GridCanvas
      property="grid-areas"
      title="grid-template-areas"
      intro="Names grid cells so items can be placed by `grid-area`. Put the quoted row template in a CSS variable, then place children with TeaCSS grid-area tokens."
      note="Use grid-areas on the grid container when layout regions are easier to understand by name than by line number; it emits CSS grid-template-areas."
      cssKeywordValues={["none"]}
      globalKeywordPrefixes={[{ prefix: "grid-areas", property: "grid-template-areas" }]}
    >
      <DemoSection label='grid-areas:$layout  (--layout: "head head" "nav main")' note="The parent defines named regions, then each child chooses one region with grid-area:[name].">
        <div className={`grid grid-areas:$layout grid-columns:[72px_1fr] gap:2x ${frameClassName}`} style={layoutStyle}>
          <span className={`grid-area:[head] ${boxClassName}`}>head</span>
          <span className={`grid-area:[nav] ${boxClassName}`}>nav</span>
          <span className={`grid-area:[main] ${boxClassName}`}>main</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-areas:none" note="Clears any inherited named template.">
        <div className={`grid-areas:none ${frameClassName} display:inline-block`}>no named areas</div>
      </DemoSection>
    </GridCanvas>
  );
}
