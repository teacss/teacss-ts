import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrame as frame } from "../_shared/DemoPrimitives";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const implicitTrackFrame = { ...frame, overflow: "auto" } as const;
const longBox = { ...box, maxWidth: 150, whiteSpace: "normal" } as const;

// CSS Grid demos: each renders above its property's reference list,
// illustrating its representative values.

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
    </DemoCanvas>
  );
}

export function GridRowsDemo() {
  return (
    <DemoCanvas title="grid-rows" intro="Defines the explicit row tracks in a grid: equal repeat counts for simple stacks, or a CSS variable for a custom track list.">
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
      <DemoSection label="grid-auto-flow:dense" note="Backfills earlier gaps so a wide item doesn't leave holes behind it.">
        <div className="grid grid-columns:3 grid-auto-flow:dense gap:2x" style={frame}>
          <span className="grid-column-span:2" style={box}>
            wide
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
          <span style={box}>e</span>
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-flow:row-dense" note="Combines row flow with dense packing: row dense still fills rows first, then backfills earlier gaps when later items fit.">
        <div className="grid grid-columns:3 grid-auto-flow:row-dense gap:2x" style={frame}>
          <span className="grid-column-span:2" style={box}>
            wide
          </span>
          <span style={box}>b</span>
          <span className="grid-column-span:2" style={box}>
            wide
          </span>
          <span style={box}>d</span>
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

export function GridAutoColumnsDemo() {
  return (
    <DemoCanvas title="grid-auto-columns" intro="Sizes column tracks that CSS Grid creates implicitly when auto-placement or an explicit placement needs columns beyond the grid you declared.">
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
