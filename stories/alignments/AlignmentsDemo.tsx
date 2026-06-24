import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Box-alignment demos (justify-* / align-* / place-*): each renders above its property's reference table.

export function JustifyContentDemo() {
  return (
    <DemoCanvas title="justify-content" intro="Distributes free space along the main axis.">
      <DemoSection label="flex justify-content:between" note="Distributes free space between items.">
        <div className="flex justify-content:between" style={frame}>
          <span style={box}>start</span>
          <span style={box}>end</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifyItemsDemo() {
  return (
    <DemoCanvas title="justify-items" intro="Aligns grid items within their cell on the inline axis.">
      <DemoSection label="grid justify-items:end" note="Every item sits at the inline end of its cell.">
        <div className="grid grid-columns:2 gap:2 justify-items:end" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function JustifySelfDemo() {
  return (
    <DemoCanvas title="justify-self" intro="Aligns a single grid item within its cell on the inline axis.">
      <DemoSection label="justify-self:end" note="One item overrides the row and sits at the inline end.">
        <div className="grid grid-columns:2 gap:2" style={frame}>
          <span className="justify-self:end" style={box}>
            self:end
          </span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignContentDemo() {
  return (
    <DemoCanvas title="align-content" intro="Distributes free space between rows on the block axis.">
      <DemoSection label="grid align-content:between" note="Pushes the two rows to opposite ends of the block axis.">
        <div className="grid grid-columns:2 gap:2 align-content:between" style={{ ...frame, height: 160 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignItemsDemo() {
  return (
    <DemoCanvas title="align-items" intro="Aligns items along the cross axis.">
      <DemoSection label="flex align-items:center" note="Centers items on the cross axis.">
        <div className="flex align-items:center gap:2" style={{ ...frame, height: 64 }}>
          <span style={{ ...box, alignSelf: "stretch" }}>tall</span>
          <span style={box}>centered</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AlignSelfDemo() {
  return (
    <DemoCanvas title="align-self" intro="Aligns a single item on the cross axis, overriding align-items.">
      <DemoSection label="align-self:end" note="One item drops to the cross-axis end of the row.">
        <div className="flex gap:2" style={{ ...frame, height: 96 }}>
          <span style={box}>top</span>
          <span className="align-self:end" style={box}>
            self:end
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceContentDemo() {
  return (
    <DemoCanvas title="place-content" intro="Aligns content tracks on both axes at once.">
      <DemoSection label="grid place-content:center" note="Centers the whole grid of items on both axes.">
        <div className="grid grid-columns:2 gap:2 place-content:center" style={{ ...frame, height: 160 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceItemsDemo() {
  return (
    <DemoCanvas title="place-items" intro="Aligns items within their cell on both axes at once.">
      <DemoSection label="grid place-items:center" note="Centers every grid item within its cell on both axes.">
        <div className="grid grid-columns:2 gap:2 place-items:center" style={{ ...frame, height: 96 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
          <span style={box}>d</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PlaceSelfDemo() {
  return (
    <DemoCanvas title="place-self" intro="Aligns a single item within its cell on both axes at once.">
      <DemoSection label="place-self:center" note="One item centers itself on both axes of its cell.">
        <div className="grid grid-columns:2 gap:2" style={{ ...frame, height: 96 }}>
          <span className="place-self:center" style={box}>
            self
          </span>
          <span style={box}>b</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
