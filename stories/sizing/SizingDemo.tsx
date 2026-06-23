import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", borderRadius: 4, minHeight: 32 } as const;
const track = { outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

// Per-property demos: each renders above its property's reference table.

export function WidthDemo() {
  return (
    <DemoCanvas title="width" intro="Fixed, fractional, full, and viewport widths from the sizing scale.">
      <DemoSection label="w:40" note="Fixed width from the sizing scale.">
        <div className="w:40" style={box}>w:40</div>
      </DemoSection>

      <DemoSection label="w:full" note="Stretches to 100% of the parent's width.">
        <div style={track}>
          <div className="w:full" style={box}>w:full</div>
        </div>
      </DemoSection>

      <DemoSection label="w:1/2" note="Fractional width — half of the containing block.">
        <div style={track}>
          <div className="w:1/2" style={box}>w:1/2</div>
        </div>
      </DemoSection>

      <DemoSection label="w:screen" note="Spans the full viewport width (100vw).">
        <div style={{ ...track, overflow: "hidden" }}>
          <div className="w:screen" style={box}>w:screen</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinWidthDemo() {
  return (
    <DemoCanvas title="min-width" intro="Floors the width even when content is small.">
      <DemoSection label="min-w:40" note="Floors width even when content is small.">
        <div className="min-w:40" style={{ ...box, display: "inline-grid" }}>x</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxWidthDemo() {
  return (
    <DemoCanvas title="max-width" intro="Caps the width; the box never grows past the max.">
      <DemoSection label="max-w:64" note="Caps width; the box never grows past the max.">
        <div className="max-w:64" style={{ ...box, width: "100%" }}>max-w:64</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HeightDemo() {
  return (
    <DemoCanvas title="height" intro="Fixed height from the sizing scale.">
      <DemoSection label="h:24" note="Fixed height.">
        <div className="h:24" style={{ ...box, width: 120 }}>h:24</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxHeightDemo() {
  return (
    <DemoCanvas title="max-height" intro="Caps the height; taller content overflows past the limit.">
      <DemoSection label="max-h:24" note="Caps height; taller content overflows past the limit.">
        <div className="max-h:24 overflow:hidden" style={{ ...box, width: 160 }}>line one line two line three line four</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SquareDemo() {
  return (
    <DemoCanvas title="square" intro="Sets width and height together, plus locking the box ratio.">
      <DemoSection label="square:24" note="Sets width and height together to one value.">
        <div className="square:24" style={box}>square</div>
      </DemoSection>

      <DemoSection label="aspect-ratio:16/9" note="Locks the width-to-height ratio.">
        <div className="aspect-ratio:16/9" style={{ ...box, width: 220 }}>16 / 9</div>
      </DemoSection>
    </DemoCanvas>
  );
}
