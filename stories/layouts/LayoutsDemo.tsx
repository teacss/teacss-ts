import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;
const photo = "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=240&q=60";

// Per-property demos: each renders above its property's reference table.

export function DisplayDemo() {
  return (
    <DemoCanvas title="display" intro="Switches the box's outer/inner display mode — flex, grid, and inline-block.">
      <DemoSection label="display:flex" note="Sets display: flex.">
        <div className="display:flex" style={{ ...frame, gap: 8 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>

      <DemoSection label="display:grid" note="Sets display: grid.">
        <div className="display:grid" style={{ ...frame, gap: 8, gridTemplateColumns: "repeat(3, 1fr)" }}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
        </div>
      </DemoSection>

      <DemoSection label="display:inline-block" note="Flows inline but accepts width/height like a block.">
        <div style={frame}>
          text <span className="display:inline-block" style={{ ...box, width: 80 }}>inline-block</span> text
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PositionDemo() {
  return (
    <DemoCanvas title="position" intro="A positioned child pinned to a corner of its relative ancestor and layered with z-index.">
      <DemoSection label="relative + absolute top:2 right:2 z:10" note="A positioned child pinned to a corner and layered with z-index.">
        <div className="relative" style={{ ...frame, height: 64 }}>
          <span className="absolute top:2 right:2 z:10" style={box}>pinned</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OverflowDemo() {
  return (
    <DemoCanvas title="overflow" intro="Controls how content past the box edge is clipped or scrolled.">
      <DemoSection label="overflow:hidden" note="Clips content past the box edge.">
        <div className="overflow:hidden" style={{ ...frame, width: 120, height: 40, whiteSpace: "nowrap" }}>
          this text is clipped at the edge of the box
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FloatDemo() {
  return (
    <DemoCanvas title="float" intro="Floats the element so surrounding text wraps around it.">
      <DemoSection label="float:left" note="Floats the element; surrounding text wraps around it.">
        <div style={frame}>
          <span className="float:left" style={{ ...box, marginRight: 8 }}>float</span>
          Surrounding text flows around the floated element on the right side, wrapping below once it clears.
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ObjectFitDemo() {
  return (
    <DemoCanvas title="object-fit" intro="Sizes replaced content (images) within its box.">
      <DemoSection label="object-fit:cover" note="Scales an image to fill its box, cropping the overflow.">
        <img className="object-fit:cover" src={photo} alt="cat" style={{ width: 120, height: 80, borderRadius: 4, display: "block" }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function IsolationDemo() {
  return (
    <DemoCanvas title="isolation" intro="Creates a new stacking context so blend modes and z-index stay scoped.">
      <DemoSection label="isolation:isolate" note="Creates a new stacking context so blend/z-index stay scoped.">
        <div className="isolation:isolate relative" style={{ ...frame, height: 48 }}>
          <span className="absolute top:2 left:2" style={box}>isolated</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ColumnsDemo() {
  return (
    <DemoCanvas title="columns" intro="Flows content into a multi-column layout.">
      <DemoSection label="columns:3" note="Flows content into three CSS columns.">
        <div className="columns:3" style={{ ...frame, columnGap: 12 }}>
          one two three four five six seven eight nine ten eleven twelve thirteen fourteen
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VisibilityDemo() {
  return (
    <DemoCanvas title="visibility" intro="Hides the element while keeping its layout space reserved.">
      <DemoSection label="vis:hidden" note="Hides the element but keeps its layout space reserved.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span style={box}>visible</span>
          <span className="vis:hidden" style={box}>hidden</span>
          <span style={box}>visible</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AspectRatioDemo() {
  return (
    <DemoCanvas title="aspect-ratio" intro="Forces a fixed width-to-height ratio regardless of content.">
      <DemoSection label="aspect-ratio:square" note="Forces a 1:1 box regardless of content.">
        <div className="aspect-ratio:square" style={{ ...box, width: 80, display: "grid", placeItems: "center" }}>1:1</div>
      </DemoSection>
    </DemoCanvas>
  );
}
