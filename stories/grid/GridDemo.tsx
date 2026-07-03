import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrame as frame } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, RuleReferenceSection, rulePreviewRow } from "../_shared/RuleTokenGallery";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const box = { background: "#0f766e", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const implicitTrackFrame = { ...frame, overflow: "auto" } as const;
const longBox = { ...box, maxWidth: 150, whiteSpace: "normal" } as const;
const gridTable = tables.grids as GeneratedVocabTable;
const gridColumnScaleClasses = ["grid-columns:1", "grid-columns:2", "grid-columns:3", "grid-columns:4", "grid-columns:5", "grid-columns:6", "grid-columns:7", "grid-columns:8", "grid-columns:9"] as const;
const gridRowScaleClasses = ["grid-rows:1", "grid-rows:2", "grid-rows:3", "grid-rows:4", "grid-rows:5", "grid-rows:6", "grid-rows:7", "grid-rows:8", "grid-rows:9"] as const;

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
    if (value === "[a]") return "Places the item into a named grid-template-areas region called a.";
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

  if (property === "grid-template-areas") {
    if (value === "none") return "Clears any named template so child grid-area names no longer map to regions.";
    return "Reads a quoted area template from the --layout CSS variable.";
  }

  return `Sets ${property} to ${value}.`;
}

function GridGuidance({ property, note }: { property: string; note: string }) {
  return <GeneratedRuleGuidanceSection table={gridTable} property={property} label={`${property}:`} note={note} guidance={(value) => gridGuidance(property, value)} anchorPrefix={`grid-${property}`} />;
}

function GridDraftSupportNote({ property, value }: { property: string; value: string }) {
  return <BrowserGatedCssNote property={property} value={value} effect="a guaranteed Grid 3 live layout effect" />;
}

function gridReferenceGroups(property: string): RuleReferenceGroup[] {
  return [
    {
      title: property,
      dataValue: property,
      rows: rowsForGeneratedGuidance(gridTable, property, (value) => gridGuidance(property, value)),
    },
  ];
}

// CSS Grid demos: each property starts with its generated token guidance, then
// shows concrete layout examples below.

// A run of lettered boxes — the items being placed on the grid.
function Boxes({ n = 6 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={box}>
          {String.fromCharCode(97 + i)}
        </span>
      ))}
    </>
  );
}

function GridColumnScalePreview() {
  return (
    <div style={rulePreviewRow}>
      {gridColumnScaleClasses.map((className, index) => (
        <div key={className} style={{ ...frame, width: 160, padding: 8 }}>
          <p style={{ margin: "0 0 6px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12 }}>{className}</p>
          <div className={`grid ${className} gap:1x`}>
            {Array.from({ length: index + 1 }, (_, i) => (
              <span key={i} style={{ ...box, minWidth: 0, padding: "4px 0" }}>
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
    <div style={rulePreviewRow}>
      {gridRowScaleClasses.map((className, index) => (
        <div key={className} style={{ ...frame, width: 132, padding: 8 }}>
          <p style={{ margin: "0 0 6px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12 }}>{className}</p>
          <div className={`grid ${className} grid-auto-flow:column gap:1x`} style={{ height: 120 }}>
            {Array.from({ length: index + 1 }, (_, i) => (
              <span key={i} style={{ ...box, minWidth: 0, padding: "0 6px", display: "grid", placeItems: "center" }}>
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
    <div className={`grid grid-auto-flow:column ${className} gap:2x`} style={{ ...implicitTrackFrame, width: 360, ...style }}>
      {children}
    </div>
  );
}

function RowTrackPreview({ className, children, height, style }: { className: string; children: ReactNode; height?: number; style?: CSSProperties }) {
  return (
    <div className={`grid grid-columns:2 ${className} gap:2x`} style={{ ...implicitTrackFrame, minHeight: height, ...style }}>
      {children}
    </div>
  );
}

export function GridColumnsDemo() {
  return (
    <DemoCanvas title="grid-columns" intro="Defines the explicit column tracks in a grid: equal repeat counts for common layouts, or a CSS variable for a custom track list.">
      <DemoSection label="grid-columns:1 through grid-columns:9" note="The numeric scale creates equal-width explicit columns. More columns make each track narrower inside the same container.">
        <GridColumnScalePreview />
      </DemoSection>
      <DemoSection label="grid-columns:2" note="Two equal columns; items flow across then onto the next row.">
        <div className="grid grid-columns:2 gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:3" note="Three equal columns.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:4" note="Four equal columns — same property, denser layout.">
        <div className="grid grid-columns:4 gap:2x" style={frame}>
          <Boxes n={8} />
        </div>
      </DemoSection>
      <DemoSection label="grid-columns:$tracks" note="A CSS variable can hold a full track list, so the grid can mix fixed columns with flexible space.">
        <div className="grid grid-columns:$tracks gap:2x" style={{ ...frame, "--tracks": "72px 1fr 48px", width: 320 } as CSSProperties}>
          <Boxes n={3} />
        </div>
      </DemoSection>
      <RuleReferenceSection title="All tokens" note="Complete generated reference. Grid column tokens are grouped as a compact token list; hover or focus any token to inspect the emitted CSS." groups={gridReferenceGroups("grid-columns")} anchorPrefix="grid-columns-all-tokens" />
    </DemoCanvas>
  );
}

export function GridRowsDemo() {
  return (
    <DemoCanvas title="grid-rows" intro="Defines the explicit row tracks in a grid: equal repeat counts for simple stacks, or a CSS variable for a custom track list.">
      <GridGuidance property="grid-rows" note="Use grid-rows on the grid container when you know the explicit row structure before items are placed." />
      <DemoSection label="grid-rows:1 through grid-rows:9" note="The numeric scale creates equal-height explicit rows. The preview keeps the same height so the tracks get tighter as the count grows.">
        <GridRowScalePreview />
      </DemoSection>
      <DemoSection label="grid-rows:2" note="Two rows; with column flow, items fill each column top-to-bottom first.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="grid-rows:3" note="Three rows — items fill three deep before starting a new column.">
        <div className="grid grid-rows:3 grid-auto-flow:column gap:2x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-rows:$rows" note="A CSS variable can hold a mixed row track list. Here the middle row flexes between fixed header and footer rows.">
        <div className="grid grid-rows:$rows grid-auto-flow:column gap:2x" style={{ ...frame, "--rows": "32px 1fr 48px", height: 150 } as CSSProperties}>
          <Boxes n={5} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoFlowDemo() {
  return (
    <DemoCanvas title="grid-auto-flow" intro="Controls the direction and packing of auto-placed items.">
      <GridGuidance property="grid-auto-flow" note="Use grid-auto-flow on the grid container to decide how auto-placed children fill available cells." />
      <DemoSection label="grid-auto-flow:row" note="Auto-placed items fill across each row, then wrap down (the default).">
        <div className="grid grid-columns:3 grid-auto-flow:row gap:2x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:column" note="Items fill down each column instead of across rows.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2x" style={frame}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:dense" note="Two wide items create a first-row hole; dense lets the later one-cell item backfill it.">
        <div data-dense-fixture="dense" className="grid grid-columns:3 grid-auto-flow:dense gap:2x" style={frame}>
          <span data-grid-item="wide-a" className="grid-column-span:2" style={box}>
            wide a
          </span>
          <span data-grid-item="wide-b" className="grid-column-span:2" style={box}>
            wide b
          </span>
          <span data-grid-item="later-single" style={box}>
            fills first-row hole
          </span>
          <span style={box}>e</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:row-dense" note="Combines row flow with dense packing: row dense still fills rows first, then backfills earlier gaps when later items fit.">
        <div data-dense-fixture="row-dense" className="grid grid-columns:3 grid-auto-flow:row-dense gap:2x" style={frame}>
          <span data-grid-item="row-wide-a" className="grid-column-span:2" style={box}>
            wide a
          </span>
          <span data-grid-item="row-wide-b" className="grid-column-span:2" style={box}>
            wide b
          </span>
          <span data-grid-item="row-later-single" style={box}>
            fills first-row hole
          </span>
          <span style={box}>e</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:column-dense" note="Combines column flow with dense packing: column dense fills down columns first, then backfills earlier vertical gaps.">
        <div className="grid grid-rows:3 grid-auto-flow:column-dense gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-span:2" style={{ ...box, height: "100%" }}>
            tall
          </span>
          <span style={box}>b</span>
          <span className="grid-row-span:2" style={{ ...box, height: "100%" }}>
            tall
          </span>
          <span style={box}>d</span>
          <span style={box}>e</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

function ItemFlowPreview({ className, children, style }: { className: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`grid grid-columns:3 gap:2x ${className}`} style={{ ...frame, ...style }}>
      {children ?? <Boxes n={6} />}
    </div>
  );
}

export function ItemDirectionDemo() {
  return (
    <DemoCanvas title="item-direction" intro="Draft flow-oriented generic item placement control. It asks flex, grid, and grid-lanes style layouts whether items should flow as rows or columns, including reverse directions.">
      <GridGuidance property="item-direction" note="Use item-direction as the flow-oriented draft name when the primary item placement axis should be explicit." />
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
    </DemoCanvas>
  );
}

export function ItemTrackDemo() {
  return (
    <DemoCanvas title="item-track" intro="Draft track-oriented pair for item-direction. It uses the same value grammar, but describes the orientation of the tracks items are placed into.">
      <GridGuidance property="item-track" note="Use item-track when following the track-oriented name from the Grid 3 draft discussion." />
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
    </DemoCanvas>
  );
}

export function ItemWrapDemo() {
  return (
    <DemoCanvas title="item-wrap" intro="Draft flow-oriented control for whether generic layout items wrap, and which cross-axis direction wrapped tracks use.">
      <GridGuidance property="item-wrap" note="Use item-wrap as the generic counterpart to flex-wrap and the new Grid 3 wrapping controls." />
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
    </DemoCanvas>
  );
}

export function ItemCrossDemo() {
  return (
    <DemoCanvas title="item-cross" intro="Draft track-oriented pair for item-wrap. It has the same grammar as item-wrap, but describes placement in the axis opposite the primary track axis.">
      <GridGuidance property="item-cross" note="Use item-cross when following the track-oriented spelling from the draft; it shares the same grammar as item-wrap." />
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
    </DemoCanvas>
  );
}

export function ItemPackDemo() {
  return (
    <DemoCanvas title="item-pack" intro="Configures how generic layout items are packed into tracks: normal placement, dense backfilling, balancing, or the combined dense balance form.">
      <GridGuidance property="item-pack" note="Use item-pack to describe the packing strategy separately from the item direction and wrap controls." />
      <GridDraftSupportNote property="item-pack" value="dense" />
      <DemoSection label="item-pack:dense" note="Dense packing allows later items to fill earlier skipped spaces when they fit.">
        <ItemFlowPreview className="item-pack:dense">
          <span className="grid-column-span:2" style={box}>
            wide
          </span>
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
    </DemoCanvas>
  );
}

export function FlowToleranceDemo() {
  return (
    <DemoCanvas title="flow-tolerance" intro="Sets the placement slack used when Grid 3 layout decides whether candidate tracks are close enough to be treated as tied.">
      <GridGuidance property="flow-tolerance" note="Use flow-tolerance on Grid 3 lanes containers when small differences in track height should not cause visual backtracking." />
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
    </DemoCanvas>
  );
}

export function GridAutoColumnsDemo() {
  return (
    <DemoCanvas title="grid-auto-columns" intro="Sizes column tracks that CSS Grid creates implicitly when auto-placement or an explicit placement needs columns beyond the grid you declared.">
      <GridGuidance property="grid-auto-columns" note="Use grid-auto-columns for columns that Grid creates after the explicit template runs out." />
      <DemoSection label="grid-auto-columns:auto" note="The browser chooses the implicit column width from the item content and the available inline space.">
        <ColumnTrackPreview className="grid-auto-columns:auto">
          <span style={box}>a</span>
          <span style={longBox}>auto column</span>
          <span style={box}>c</span>
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:min" note="Uses min-content: each implicit column can shrink toward the narrowest readable content width.">
        <ColumnTrackPreview className="grid-auto-columns:min">
          <span style={longBox}>min content</span>
          <span style={longBox}>wraps narrow</span>
          <span style={box}>c</span>
        </ColumnTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-columns:max" note="Implicit columns each grow to fit their widest content.">
        <ColumnTrackPreview className="grid-auto-columns:max">
          <span style={box}>a</span>
          <span style={box}>wider item</span>
          <span style={box}>c</span>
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
        <div className="grid grid-columns:2 grid-auto-columns:[minmax(80px,_1fr)] gap:2x" style={{ ...implicitTrackFrame, width: 360 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span className="grid-column:4" style={box}>
            item is placed in column 4
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoRowsDemo() {
  return (
    <DemoCanvas title="grid-auto-rows" intro="Sizes row tracks that CSS Grid creates implicitly when auto-placement or an explicit placement needs rows beyond the grid you declared.">
      <GridGuidance property="grid-auto-rows" note="Use grid-auto-rows for rows that Grid creates after the explicit template runs out." />
      <DemoSection label="grid-auto-rows:auto" note="The browser chooses the implicit row height from the row's content and the available block space.">
        <RowTrackPreview className="grid-auto-rows:auto">
          <Boxes n={4} />
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:min" note="Uses min-content: implicit rows shrink toward the smallest height that can contain their content.">
        <RowTrackPreview className="grid-auto-rows:min">
          <span style={box}>a</span>
          <span style={longBox}>two line row</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </RowTrackPreview>
      </DemoSection>
      <DemoSection label="grid-auto-rows:max" note="Implicit rows grow to fit their tallest content.">
        <RowTrackPreview className="grid-auto-rows:max">
          <span style={box}>a</span>
          <span style={{ ...box, paddingBlock: 18 }}>tall</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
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
        <div className="grid grid-columns:2 grid-rows:2 grid-auto-rows:[minmax(48px,_1fr)] gap:2x" style={implicitTrackFrame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span className="grid-row:4" style={box}>
            item is placed in row 4
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAreaDemo() {
  const namedAreaStyle = {
    ...frame,
    "--layout": '"header header" "aside content"',
    gridTemplateColumns: "72px 1fr",
  } as CSSProperties;

  return (
    <DemoCanvas title="grid-area" intro="Places an item by row and column lines at once, or places it into a named grid-template-areas region.">
      <GridGuidance property="grid-area" note="Use grid-area on a grid item when a child needs a named area or all four line positions at once." />
      <DemoSection label="grid-area:[1/1/2/3]" note="The item spans both columns of the top row (rows 1→2, columns 1→3).">
        <div className="grid grid-columns:2 gap:2x" style={frame}>
          <span className="grid-area:[1/1/2/3]" style={box}>
            area
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-area:[content]  inside grid-template-areas:$layout" note="Named areas are easier to read than line numbers for app shells: the parent names regions, and the child selects one.">
        <div className="grid grid-template-areas:$layout gap:2x" style={namedAreaStyle}>
          <span className="grid-area:[header]" style={box}>
            header
          </span>
          <span className="grid-area:[aside]" style={box}>
            aside
          </span>
          <span className="grid-area:[content]" style={box}>
            content
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-area:auto" note="Resets the item back to auto-placed flow, so Grid decides the next open cell.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span style={box}>a</span>
          <span className="grid-area:auto" style={box}>
            auto-placed
          </span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnDemo() {
  return (
    <DemoCanvas title="grid-column" intro="Sets which column lines an item starts and ends on.">
      <GridGuidance property="grid-column" note="Use grid-column on an item when both column start and end need to travel together." />
      <DemoSection label="grid-column:[1/3]" note="The item stretches from column line 1 to line 3, covering two tracks.">
        <div className="grid grid-columns:2 gap:2x" style={frame}>
          <span className="grid-column:[1/3]" style={box}>
            1 / 3
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column:[span_2/auto]" note="The item spans two tracks starting from its auto-placed position.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span style={box}>a</span>
          <span className="grid-column:[span_2/auto]" style={box}>
            span 2
          </span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowDemo() {
  return (
    <DemoCanvas title="grid-row" intro="Sets which row lines an item starts and ends on.">
      <GridGuidance property="grid-row" note="Use grid-row on an item when both row start and end need to travel together." />
      <DemoSection label="grid-row:[1/3]" note="The item stretches down from row line 1 to line 3, covering two tracks.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2x" style={frame}>
          <span className="grid-row:[1/3]" style={{ ...box, height: "100%" }}>
            1 / 3
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row:[span_2/auto]" note="The item spans two rows starting from its auto-placed position.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2x" style={frame}>
          <span className="grid-row:[span_2/auto]" style={{ ...box, height: "100%" }}>
            span 2
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnSpanDemo() {
  return (
    <DemoCanvas title="grid-column-span" intro="Spans an item across a number of column tracks.">
      <GridGuidance property="grid-column-span" note="Use grid-column-span when the item should keep its auto start line but cover more column tracks." />
      <DemoSection label="grid-column-span:2" note="The first item spans two columns.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-span:2" style={box}>
            span 2
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-span:3" note="The first item spans all three columns, forming a full-width band.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-span:3" style={box}>
            span 3
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-span:full" note="Uses the common full-width shortcut: the item starts at the first column line and ends at the last.">
        <div className="grid grid-columns:4 gap:2x" style={frame}>
          <span className="grid-column-span:full" style={box}>
            full-width
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
          <span style={box}>e</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowSpanDemo() {
  return (
    <DemoCanvas title="grid-row-span" intro="Spans an item across a number of row tracks.">
      <GridGuidance property="grid-row-span" note="Use grid-row-span when the item should keep its auto start line but cover more row tracks." />
      <DemoSection label="grid-row-span:2" note="The first item spans two rows.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2x" style={frame}>
          <span className="grid-row-span:2" style={{ ...box, height: "100%" }}>
            span 2
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-span:3" note="The first item spans all three rows down the column.">
        <div className="grid grid-columns:2 grid-rows:3 gap:2x" style={frame}>
          <span className="grid-row-span:3" style={{ ...box, height: "100%" }}>
            span 3
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-span:full" note="Uses the common full-height shortcut: the item starts at the first row line and ends at the last.">
        <div className="grid grid-columns:2 grid-rows:3 gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-span:full" style={{ ...box, height: "100%" }}>
            full-height
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnStartDemo() {
  return (
    <DemoCanvas title="grid-column-start" intro="The column grid line where an item starts — one half of the grid-column shorthand. (Lines in a 3-column grid run 1…4.)">
      <GridGuidance property="grid-column-start" note="Use grid-column-start when only the starting column line should be controlled." />
      <DemoSection label="grid-column-start:1  (… end:4)" note="Starting at line 1, the item begins in the first track and spans the full width.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-start:1 grid-column-end:4" style={box}>
            start 1
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-start:2  (… end:4)" note="Bumping the start to line 2 begins the item one track in, so the first track stays empty.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-start:2 grid-column-end:4" style={box}>
            start 2
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridColumnEndDemo() {
  return (
    <DemoCanvas title="grid-column-end" intro="The column grid line where an item ends — one half of the grid-column shorthand.">
      <GridGuidance property="grid-column-end" note="Use grid-column-end when only the ending column line should be controlled." />
      <DemoSection label="grid-column-start:1  grid-column-end:2" note="Ending at line 2 stops the item after the first track.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-start:1 grid-column-end:2" style={box}>
            end 2
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-column-start:1  grid-column-end:-1" note="Line -1 is the last line, so the item stretches across every track.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="grid-column-start:1 grid-column-end:-1" style={box}>
            end -1 (full)
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowStartDemo() {
  return (
    <DemoCanvas title="grid-row-start" intro="The row grid line where an item starts — one half of the grid-row shorthand.">
      <GridGuidance property="grid-row-start" note="Use grid-row-start when only the starting row line should be controlled." />
      <DemoSection label="grid-row-start:1  (… end:4)" note="Starting at line 1, the item begins in the top row and fills the full height.">
        <div className="grid grid-rows:3 gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-start:1 grid-row-end:4" style={{ ...box, display: "grid", placeItems: "center" }}>
            start 1
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-start:2  (… end:4)" note="Starting at line 2 begins the item one row down, leaving the top row empty.">
        <div className="grid grid-rows:3 gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-start:2 grid-row-end:4" style={{ ...box, display: "grid", placeItems: "center" }}>
            start 2
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowEndDemo() {
  return (
    <DemoCanvas title="grid-row-end" intro="The row grid line where an item ends — one half of the grid-row shorthand.">
      <GridGuidance property="grid-row-end" note="Use grid-row-end when only the ending row line should be controlled." />
      <DemoSection label="grid-row-start:1  grid-row-end:2" note="Ending at line 2 stops the item after the top row.">
        <div className="grid grid-rows:3 gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-start:1 grid-row-end:2" style={{ ...box, display: "grid", placeItems: "center" }}>
            end 2
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-row-start:1  grid-row-end:-1" note="Line -1 is the last line, so the item stretches across every row.">
        <div className="grid grid-rows:3 gap:2x" style={{ ...frame, height: 150 }}>
          <span className="grid-row-start:1 grid-row-end:-1" style={{ ...box, display: "grid", placeItems: "center" }}>
            end -1 (full)
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridTemplateAreasDemo() {
  // Named-area templates are quoted row strings, so a CSS variable keeps the
  // template readable while TeaCSS still owns the utility class.
  const layoutStyle = {
    ...frame,
    "--layout": '"head head" "nav main"',
    gridTemplateColumns: "72px 1fr",
  } as CSSProperties;

  return (
    <DemoCanvas title="grid-template-areas" intro="Names grid cells so items can be placed by `grid-area`. Put the quoted row template in a CSS variable, then place children with TeaCSS grid-area tokens.">
      <GridGuidance property="grid-template-areas" note="Use grid-template-areas on the grid container when layout regions are easier to understand by name than by line number." />
      <DemoSection label='grid-template-areas:$layout  (--layout: "head head" "nav main")' note="The parent defines named regions, then each child chooses one region with grid-area:[name].">
        <div className="grid grid-template-areas:$layout gap:2x" style={layoutStyle}>
          <span className="grid-area:[head]" style={box}>
            head
          </span>
          <span className="grid-area:[nav]" style={box}>
            nav
          </span>
          <span className="grid-area:[main]" style={box}>
            main
          </span>
        </div>
      </DemoSection>
      <DemoSection label="grid-template-areas:none" note="Clears any inherited named template.">
        <div className="grid-template-areas:none" style={{ ...frame, display: "inline-block" }}>
          no named areas
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
