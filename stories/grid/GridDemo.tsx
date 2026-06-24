import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// CSS Grid demos: each renders above its property's reference table.

export function GridColumnsDemo() {
  return (
    <DemoCanvas title="grid-columns" intro="Defines the grid's column tracks.">
      <DemoSection label="grid grid-columns:3 gap:2" note="A three-column grid with equal tracks.">
        <div className="grid grid-columns:3 gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
          <span style={box}>e</span>
          <span style={box}>f</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowsDemo() {
  return (
    <DemoCanvas title="grid-rows" intro="Defines the grid's row tracks.">
      <DemoSection label="grid grid-rows:2" note="A two-row grid; items flow down its columns.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoFlowDemo() {
  return (
    <DemoCanvas title="grid-auto-flow" intro="Controls how auto-placed items fill the grid.">
      <DemoSection label="grid grid-auto-flow:column" note="Auto-placed items fill down columns instead of across rows.">
        <div className="grid grid-rows:2 grid-auto-flow:column gap:2" style={frame}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
          <span style={box}>4</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoColumnsDemo() {
  return (
    <DemoCanvas title="grid-auto-columns" intro="Sizes implicitly-created column tracks.">
      <DemoSection label="grid grid-auto-columns:fr" note="Implicit columns each take one fraction of free space.">
        <div className="grid grid-auto-flow:column grid-auto-columns:fr gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAutoRowsDemo() {
  return (
    <DemoCanvas title="grid-auto-rows" intro="Sizes implicitly-created row tracks.">
      <DemoSection label="grid grid-auto-rows:max" note="Implicit rows grow to fit their tallest content.">
        <div className="grid grid-columns:2 grid-auto-rows:max gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridAreaDemo() {
  return (
    <DemoCanvas title="grid-area" intro="Places an item by its row/column start and end lines.">
      <DemoSection label="grid-area:[1/1/2/3]" note="The first item spans both columns of the top row.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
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
    <DemoCanvas title="grid-column" intro="Sets which column lines an item spans.">
      <DemoSection label="grid-column:[1/3]" note="The first item stretches from column line 1 to 3.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
          <span className="grid-column:[1/3]" style={box}>
            1 / 3
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function GridRowDemo() {
  return (
    <DemoCanvas title="grid-row" intro="Sets which row lines an item spans.">
      <DemoSection label="grid-row:[1/3]" note="The first item stretches down from row line 1 to 3.">
        <div className="grid grid-columns:2 grid-rows:2 gap:2" style={frame}>
          <span className="grid-row:[1/3]" style={{ ...box, height: "100%" }}>
            1 / 3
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
        <div className="grid grid-columns:3 gap:2" style={frame}>
          <span className="grid-column-span:2" style={box}>
            span 2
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
        <div className="grid grid-columns:2 grid-rows:2 gap:2" style={frame}>
          <span className="grid-row-span:2" style={{ ...box, height: "100%" }}>
            span 2
          </span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
