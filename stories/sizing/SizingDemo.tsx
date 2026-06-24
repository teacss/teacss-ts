import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", borderRadius: 4, minHeight: 32 } as const;
const track = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table.

export function WidthDemo() {
  return (
    <DemoCanvas title="width" intro="Fixed, fractional, full, and viewport widths from the sizing scale.">
      <DemoSection label="w:40" note="Fixed width from the sizing scale.">
        <div className="w:40" style={box}>
          w:40
        </div>
      </DemoSection>

      <DemoSection label="w:full" note="Stretches to 100% of the parent's width.">
        <div style={track}>
          <div className="w:full" style={box}>
            w:full
          </div>
        </div>
      </DemoSection>

      <DemoSection label="w:1/2" note="Fractional width — half of the containing block.">
        <div style={track}>
          <div className="w:1/2" style={box}>
            w:1/2
          </div>
        </div>
      </DemoSection>

      <DemoSection label="w:screen" note="Spans the full viewport width (100vw).">
        <div style={{ ...track, overflow: "hidden" }}>
          <div className="w:screen" style={box}>
            w:screen
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinWidthDemo() {
  return (
    <DemoCanvas title="min-width" intro="Floors the width even when content is small.">
      <DemoSection label="min-w:40" note="Floors width even when content is small.">
        <div className="min-w:40" style={{ ...box, display: "inline-grid" }}>
          x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxWidthDemo() {
  return (
    <DemoCanvas title="max-width" intro="Caps the width; the box never grows past the max.">
      <DemoSection label="max-w:64" note="Caps width; the box never grows past the max.">
        <div className="max-w:64" style={{ ...box, width: "100%" }}>
          max-w:64
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HeightDemo() {
  return (
    <DemoCanvas title="height" intro="Fixed height from the sizing scale.">
      <DemoSection label="h:24" note="Fixed height.">
        <div className="h:24" style={{ ...box, width: 120 }}>
          h:24
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxHeightDemo() {
  return (
    <DemoCanvas title="max-height" intro="Caps the height; taller content overflows past the limit.">
      <DemoSection label="max-h:24" note="Caps height; taller content overflows past the limit.">
        <div className="max-h:24 overflow:hidden" style={{ ...box, width: 160 }}>
          line one line two line three line four
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinHeightDemo() {
  return (
    <DemoCanvas title="min-height" intro="Floors the block-axis size even when content is short.">
      <DemoSection label="min-h:4x" note="Floors height even when content is short.">
        <div style={track}>
          <div className="min-h:4x" style={{ ...box, width: 120 }}>
            min-h:4x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinSquareDemo() {
  return (
    <DemoCanvas title="min-square" intro="Floors width and height together to one value.">
      <DemoSection label="min-square:4x" note="Floors both width and height to one value.">
        <div style={track}>
          <div className="min-square:4x" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxSquareDemo() {
  return (
    <DemoCanvas title="max-square" intro="Caps width and height together; the box never grows past the max.">
      <DemoSection label="max-square:5x" note="Caps both width and height to one value.">
        <div style={track}>
          <div className="max-square:5x" style={{ ...box, width: 200, minHeight: 200 }}>
            max-square:5x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InlineSizeDemo() {
  return (
    <DemoCanvas title="inline-size" intro="Sets the size along the inline (text) axis — width in horizontal writing.">
      <DemoSection label="inline-size:2c" note="Sets the inline-axis size (width in horizontal writing).">
        <div style={track}>
          <div className="inline-size:2c" style={box}>
            inline-size:2c
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BlockSizeDemo() {
  return (
    <DemoCanvas title="block-size" intro="Sets the size along the block axis — height in horizontal writing.">
      <DemoSection label="block-size:4x" note="Sets the block-axis size (height in horizontal writing).">
        <div style={track}>
          <div className="block-size:4x" style={{ ...box, width: 120 }}>
            block-size:4x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinInlineSizeDemo() {
  return (
    <DemoCanvas title="min-inline-size" intro="Floors the inline-axis size even when content is small.">
      <DemoSection label="min-inline-size:2c" note="Floors inline-axis size even when content is small.">
        <div style={track}>
          <div className="min-inline-size:2c" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxInlineSizeDemo() {
  return (
    <DemoCanvas title="max-inline-size" intro="Caps the inline-axis size; the box never grows past the max.">
      <DemoSection label="max-inline-size:3c" note="Caps inline-axis size; the box never grows past the max.">
        <div style={track}>
          <div className="max-inline-size:3c" style={{ ...box, width: "100%" }}>
            max-inline-size:3c
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinBlockSizeDemo() {
  return (
    <DemoCanvas title="min-block-size" intro="Floors the block-axis size even when content is short.">
      <DemoSection label="min-block-size:4x" note="Floors block-axis size even when content is short.">
        <div style={track}>
          <div className="min-block-size:4x" style={{ ...box, width: 120 }}>
            min-block-size:4x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxBlockSizeDemo() {
  return (
    <DemoCanvas title="max-block-size" intro="Caps the block-axis size; taller content overflows past the limit.">
      <DemoSection label="max-block-size:4x" note="Caps block-axis size; taller content overflows past the limit.">
        <div className="max-block-size:4x overflow:hidden" style={{ ...box, width: 160 }}>
          line one line two line three line four line five
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SquareDemo() {
  return (
    <DemoCanvas title="square" intro="Sets width and height together, plus locking the box ratio.">
      <DemoSection label="square:24" note="Sets width and height together to one value.">
        <div className="square:24" style={box}>
          square
        </div>
      </DemoSection>

      <DemoSection label="aspect-ratio:16/9" note="Locks the width-to-height ratio.">
        <div className="aspect-ratio:16/9" style={{ ...box, width: 220 }}>
          16 / 9
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
