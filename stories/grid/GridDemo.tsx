import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// CSS Grid demos: each renders above its property's reference table,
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

export function GridColumnsDemo() {
  return (
    <DemoCanvas title="grid-columns" intro="Defines how many equal column tracks the grid has.">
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
    </DemoCanvas>
  );
}

export function GridRowsDemo() {
  return (
    <DemoCanvas title="grid-rows" intro="Defines how many explicit row tracks the grid has.">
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
    </DemoCanvas>
  );
}

export function GridAutoColumnsDemo() {
  return (
    <DemoCanvas title="grid-auto-columns" intro="Sizes implicitly-created column tracks.">
      <DemoSection label="grid-auto-columns:fr" note="Implicit columns each take one equal fraction of free space.">
        <div className="grid grid-auto-flow:column grid-auto-columns:fr gap:2x" style={frame}>
          <Boxes n={3} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-columns:max" note="Implicit columns each grow to fit their widest content.">
        <div className="grid grid-auto-flow:column grid-auto-columns:max gap:2x" style={frame}>
          <span style={box}>a</span>
          <span style={box}>wider item</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoRowsDemo() {
  return (
    <DemoCanvas title="grid-auto-rows" intro="Sizes implicitly-created row tracks.">
      <DemoSection label="grid-auto-rows:max" note="Implicit rows grow to fit their tallest content.">
        <div className="grid grid-columns:2 grid-auto-rows:max gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="grid-auto-rows:min" note="Implicit rows collapse to their content's minimum height.">
        <div className="grid grid-columns:2 grid-auto-rows:min gap:2x" style={frame}>
          <Boxes n={4} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAreaDemo() {
  return (
    <DemoCanvas title="grid-area" intro="Places an item by its row/column start and end lines at once.">
      <DemoSection label="grid-area:[1/1/2/3]" note="The item spans both columns of the top row (rows 1→2, columns 1→3).">
        <div className="grid grid-columns:2 gap:2x" style={frame}>
          <span className="grid-area:[1/1/2/3]" style={box}>
            area
          </span>
          <span style={box}>b</span>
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
  // Named-area templates are quoted strings, so they come through a CSS var ($area):
  // TeaCSS emits `grid-template-areas: var(--area)`, with --area set on the element's style.
  return (
    <DemoCanvas title="grid-template-areas" intro="Names grid cells so items place by `grid-area`. Quoted row strings can't go in [ ] (no string quotes), so pass the template via a $var — e.g. grid-template-areas:$area with --area set in CSS.">
      <DemoSection label='grid-template-areas:$area  (--area: "head head" "nav main")' note="Items place into the named areas via grid-area.">
        <div className="grid grid-template-areas:$area gap:2x" style={{ ...frame, ["--area" as string]: '"head head" "nav main"', gridTemplateColumns: "60px 1fr" }}>
          <span style={{ ...box, gridArea: "head" }}>head</span>
          <span style={{ ...box, gridArea: "nav" }}>nav</span>
          <span style={{ ...box, gridArea: "main" }}>main</span>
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
