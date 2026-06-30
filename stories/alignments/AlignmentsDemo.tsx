import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Box-alignment demos (justify-* / align-* / place-*): each renders above its
// property's reference table, illustrating its representative values.

// A run of numbered boxes — the items being aligned.
function Boxes({ n = 3 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={box}>
          {i + 1}
        </span>
      ))}
    </>
  );
}

export function JustifyContentDemo() {
  return (
    <DemoCanvas title="justify-content" intro="Distributes free space along the main (inline) axis of a flex/grid container.">
      <DemoSection label="justify-content:start" note="Packs items at the main-axis start (the default).">
        <div className="flex justify-content:start" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-content:center" note="Packs items in the center.">
        <div className="flex justify-content:center" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-content:end" note="Packs items at the main-axis end.">
        <div className="flex justify-content:end" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-content:between" note="Equal space between items; first and last touch the edges.">
        <div className="flex justify-content:between" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-content:around" note="Equal space around each item (half-size gaps at the edges).">
        <div className="flex justify-content:around" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-content:evenly" note="Equal space between items and at both edges.">
        <div className="flex justify-content:evenly" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignItemsDemo() {
  return (
    <DemoCanvas title="align-items" intro="Aligns items along the cross (block) axis of a flex/grid container.">
      <DemoSection label="align-items:start" note="Aligns items to the cross-axis start.">
        <div className="flex align-items:start gap:2x" style={{ ...frame, height: 64 }}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="align-items:center" note="Centers items on the cross axis.">
        <div className="flex align-items:center gap:2x" style={{ ...frame, height: 64 }}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="align-items:end" note="Aligns items to the cross-axis end.">
        <div className="flex align-items:end gap:2x" style={{ ...frame, height: 64 }}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="align-items:stretch" note="Stretches items to fill the cross axis (the default).">
        <div className="flex align-items:stretch gap:2x" style={{ ...frame, height: 64 }}>
          <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>1</span>
          <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>2</span>
          <span style={{ ...box, padding: "0 10px", display: "grid", placeItems: "center" }}>3</span>
        </div>
      </DemoSection>
      <DemoSection label="align-items:baseline" note="Aligns items so their text baselines sit on one line, regardless of box height.">
        <div className="flex align-items:baseline gap:2x" style={{ ...frame, height: 64 }}>
          <span style={{ ...box, fontSize: 22 }}>1</span>
          <span style={box}>2</span>
          <span style={{ ...box, fontSize: 13, paddingTop: 14 }}>3</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignContentDemo() {
  return (
    <DemoCanvas title="align-content" intro="Distributes free space between rows on the cross (block) axis when content wraps onto multiple lines.">
      <DemoSection label="align-content:start" note="Packs the wrapped rows at the block-axis start.">
        <div className="flex flex-wrap gap:2x align-content:start" style={{ ...frame, height: 150, width: 150 }}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="align-content:center" note="Packs the rows in the center of the block axis.">
        <div className="flex flex-wrap gap:2x align-content:center" style={{ ...frame, height: 150, width: 150 }}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="align-content:between" note="Pushes the rows to opposite ends with equal space between.">
        <div className="flex flex-wrap gap:2x align-content:between" style={{ ...frame, height: 150, width: 150 }}>
          <Boxes n={6} />
        </div>
      </DemoSection>
      <DemoSection label="align-content:evenly" note="Equal space between every row and at both ends.">
        <div className="flex flex-wrap gap:2x align-content:evenly" style={{ ...frame, height: 150, width: 150 }}>
          <Boxes n={6} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifyItemsDemo() {
  return (
    <DemoCanvas title="justify-items" intro="Sets the default inline-axis alignment of every grid item within its cell.">
      <DemoSection label="justify-items:start" note="Each item sits at the inline start of its cell.">
        <div className="grid grid-columns:3 gap:2x justify-items:start" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-items:center" note="Each item centers within its cell.">
        <div className="grid grid-columns:3 gap:2x justify-items:center" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-items:end" note="Each item sits at the inline end of its cell.">
        <div className="grid grid-columns:3 gap:2x justify-items:end" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="justify-items:stretch" note="Each item stretches to fill its cell's inline size (the default).">
        <div className="grid grid-columns:3 gap:2x justify-items:stretch" style={frame}>
          <Boxes />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifySelfDemo() {
  return (
    <DemoCanvas title="justify-self" intro="Aligns a single grid item on the inline axis, overriding the container's justify-items.">
      <DemoSection label="justify-self:start / center / end" note="Three items in identical cells, each overriding its own inline alignment.">
        <div className="grid grid-columns:3 gap:2x" style={frame}>
          <span className="justify-self:start" style={box}>
            start
          </span>
          <span className="justify-self:center" style={box}>
            center
          </span>
          <span className="justify-self:end" style={box}>
            end
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignSelfDemo() {
  return (
    <DemoCanvas title="align-self" intro="Aligns a single item on the cross axis, overriding the container's align-items.">
      <DemoSection label="align-self:start / center / end" note="Three flex items, each overriding its own cross-axis alignment.">
        <div className="flex gap:2x" style={{ ...frame, height: 96 }}>
          <span className="align-self:start" style={box}>
            start
          </span>
          <span className="align-self:center" style={box}>
            center
          </span>
          <span className="align-self:end" style={box}>
            end
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceContentDemo() {
  return (
    <DemoCanvas title="place-content" intro="Shorthand for align-content + justify-content — aligns content tracks on both axes at once.">
      <DemoSection label="place-content:center" note="Centers the whole grid of items on both axes.">
        <div className="grid grid-columns:2 gap:2x place-content:center" style={{ ...frame, height: 150 }}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="place-content:start" note="Packs the tracks at the start on both axes.">
        <div className="grid grid-columns:2 gap:2x place-content:start" style={{ ...frame, height: 150 }}>
          <Boxes n={4} />
        </div>
      </DemoSection>
      <DemoSection label="place-content:between" note="Distributes the rows with space between, columns at the start.">
        <div className="grid grid-columns:2 gap:2x place-content:between" style={{ ...frame, height: 150 }}>
          <Boxes n={4} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceItemsDemo() {
  return (
    <DemoCanvas title="place-items" intro="Shorthand for align-items + justify-items — aligns every item within its cell on both axes.">
      <DemoSection label="place-items:center" note="Centers every item within its cell on both axes.">
        <div className="grid grid-columns:3 gap:2x place-items:center" style={{ ...frame, height: 96 }}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="place-items:start" note="Pins every item to the start corner of its cell.">
        <div className="grid grid-columns:3 gap:2x place-items:start" style={{ ...frame, height: 96 }}>
          <Boxes />
        </div>
      </DemoSection>
      <DemoSection label="place-items:end" note="Pins every item to the end corner of its cell.">
        <div className="grid grid-columns:3 gap:2x place-items:end" style={{ ...frame, height: 96 }}>
          <Boxes />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceSelfDemo() {
  return (
    <DemoCanvas title="place-self" intro="Aligns a single item within its cell on both axes, overriding the container's place-items.">
      <DemoSection label="place-self:start / center / end" note="Three items in identical cells, each overriding its own placement on both axes.">
        <div className="grid grid-columns:3 gap:2x" style={{ ...frame, height: 80 }}>
          <span className="place-self:start" style={box}>
            start
          </span>
          <span className="place-self:center" style={box}>
            center
          </span>
          <span className="place-self:end" style={box}>
            end
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
