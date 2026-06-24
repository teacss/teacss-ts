import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", borderRadius: 4, minHeight: 32, padding: "0 8px" } as const;
const track = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating a few representative values side by side.

export function WidthDemo() {
  return (
    <DemoCanvas title="width" intro="Fixed scale steps, fractions, full, content-based, and viewport widths.">
      <DemoSection label="w:24 / w:40 / w:64" note="Fixed widths from the spacing scale — wider boxes step out further.">
        <div style={{ display: "grid", gap: 6 }}>
          <div className="w:24" style={box}>
            w:24
          </div>
          <div className="w:40" style={box}>
            w:40
          </div>
          <div className="w:64" style={box}>
            w:64
          </div>
        </div>
      </DemoSection>

      <DemoSection label="w:1/3 / w:1/2 / w:full" note="Fractional and full widths relative to the containing block.">
        <div style={{ ...track, display: "grid", gap: 6, padding: 4 }}>
          <div className="w:1/3" style={box}>
            w:1/3
          </div>
          <div className="w:1/2" style={box}>
            w:1/2
          </div>
          <div className="w:full" style={box}>
            w:full
          </div>
        </div>
      </DemoSection>

      <DemoSection label="w:fit / w:min / w:max" note="Sizes to the content: fit-content, min-content (narrowest), max-content (widest).">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="w:fit" style={box}>
            w:fit
          </div>
          <div className="w:min" style={box}>
            w:min content
          </div>
          <div className="w:max" style={box}>
            w:max content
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
      <DemoSection label="min-w:24 vs min-w:48" note="Both wrap a single character — the floor decides the rendered width.">
        <div style={{ display: "flex", gap: 6 }}>
          <div className="min-w:24" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
          <div className="min-w:48" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxWidthDemo() {
  return (
    <DemoCanvas title="max-width" intro="Caps the width; the box never grows past the max.">
      <DemoSection label="max-w:32 vs max-w:64" note="Each box wants 100% but is capped at a different ceiling.">
        <div style={{ display: "grid", gap: 6 }}>
          <div className="max-w:32" style={{ ...box, width: "100%" }}>
            max-w:32
          </div>
          <div className="max-w:64" style={{ ...box, width: "100%" }}>
            max-w:64
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HeightDemo() {
  return (
    <DemoCanvas title="height" intro="Fixed scale steps plus full and content-based heights.">
      <DemoSection label="h:16 / h:24 / h:40" note="Fixed heights from the spacing scale, shown as side-by-side bars.">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="h:16" style={{ ...box, width: 72 }}>
            h:16
          </div>
          <div className="h:24" style={{ ...box, width: 72 }}>
            h:24
          </div>
          <div className="h:40" style={{ ...box, width: 72 }}>
            h:40
          </div>
        </div>
      </DemoSection>

      <DemoSection label="h:full" note="Stretches to 100% of the parent's height.">
        <div style={{ ...track, height: 96, padding: 4 }}>
          <div className="h:full" style={{ ...box, width: 120 }}>
            h:full
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxHeightDemo() {
  return (
    <DemoCanvas title="max-height" intro="Caps the height; taller content overflows past the limit.">
      <DemoSection label="max-h:16 vs max-h:32" note="Same text, two ceilings — the tighter cap clips sooner.">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="max-h:16 overflow:hidden" style={{ ...box, width: 130 }}>
            line one line two line three line four
          </div>
          <div className="max-h:32 overflow:hidden" style={{ ...box, width: 130 }}>
            line one line two line three line four
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinHeightDemo() {
  return (
    <DemoCanvas title="min-height" intro="Floors the block-axis size even when content is short.">
      <DemoSection label="min-h:4x vs min-h:8x" note="Single short line, two different floors set the rendered height.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4 }}>
          <div className="min-h:4x" style={{ ...box, width: 96 }}>
            min-h:4x
          </div>
          <div className="min-h:8x" style={{ ...box, width: 96 }}>
            min-h:8x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinSquareDemo() {
  return (
    <DemoCanvas title="min-square" intro="Floors width and height together to one value.">
      <DemoSection label="min-square:4x vs min-square:8x" note="Both wrap one character; the floor sizes both axes equally.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4, alignItems: "flex-start" }}>
          <div className="min-square:4x" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
          <div className="min-square:8x" style={{ ...box, display: "inline-grid" }}>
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
      <DemoSection label="max-square:5x vs max-square:9x" note="Each box wants 200px on both axes but is capped at its limit.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4, alignItems: "flex-start" }}>
          <div className="max-square:5x" style={{ ...box, width: 200, minHeight: 200 }}>
            5x
          </div>
          <div className="max-square:9x" style={{ ...box, width: 200, minHeight: 200 }}>
            9x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InlineSizeDemo() {
  return (
    <DemoCanvas title="inline-size" intro="Sets the size along the inline (text) axis — width in horizontal writing.">
      <DemoSection label="inline-size:2c vs inline-size:4c" note="Container-scale inline sizes — width in horizontal writing modes.">
        <div style={{ ...track, display: "grid", gap: 6, padding: 4 }}>
          <div className="inline-size:2c" style={box}>
            2c
          </div>
          <div className="inline-size:4c" style={box}>
            4c
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BlockSizeDemo() {
  return (
    <DemoCanvas title="block-size" intro="Sets the size along the block axis — height in horizontal writing.">
      <DemoSection label="block-size:4x vs block-size:8x" note="Block-axis size — height in horizontal writing modes.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4, alignItems: "flex-start" }}>
          <div className="block-size:4x" style={{ ...box, width: 96 }}>
            4x
          </div>
          <div className="block-size:8x" style={{ ...box, width: 96 }}>
            8x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinInlineSizeDemo() {
  return (
    <DemoCanvas title="min-inline-size" intro="Floors the inline-axis size even when content is small.">
      <DemoSection label="min-inline-size:2c vs 4c" note="Both wrap one character; the floor sets the inline-axis size.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4 }}>
          <div className="min-inline-size:2c" style={{ ...box, display: "inline-grid" }}>
            x
          </div>
          <div className="min-inline-size:4c" style={{ ...box, display: "inline-grid" }}>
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
      <DemoSection label="max-inline-size:3c vs 5c" note="Each box wants 100% but is capped at its inline-axis ceiling.">
        <div style={{ ...track, display: "grid", gap: 6, padding: 4 }}>
          <div className="max-inline-size:3c" style={{ ...box, width: "100%" }}>
            3c
          </div>
          <div className="max-inline-size:5c" style={{ ...box, width: "100%" }}>
            5c
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MinBlockSizeDemo() {
  return (
    <DemoCanvas title="min-block-size" intro="Floors the block-axis size even when content is short.">
      <DemoSection label="min-block-size:4x vs 8x" note="Short content, two floors decide the block-axis size.">
        <div style={{ ...track, display: "flex", gap: 6, padding: 4, alignItems: "flex-start" }}>
          <div className="min-block-size:4x" style={{ ...box, width: 96 }}>
            4x
          </div>
          <div className="min-block-size:8x" style={{ ...box, width: 96 }}>
            8x
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MaxBlockSizeDemo() {
  return (
    <DemoCanvas title="max-block-size" intro="Caps the block-axis size; taller content overflows past the limit.">
      <DemoSection label="max-block-size:4x vs 8x" note="Same text, two ceilings — the tighter cap clips sooner.">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="max-block-size:4x overflow:hidden" style={{ ...box, width: 130 }}>
            line one line two line three line four line five
          </div>
          <div className="max-block-size:8x overflow:hidden" style={{ ...box, width: 130 }}>
            line one line two line three line four line five
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SquareDemo() {
  return (
    <DemoCanvas title="square" intro="Sets width and height together; pairs naturally with a locked aspect ratio.">
      <DemoSection label="square:16 / square:24 / square:32" note="Sets width and height to one scale value — equal boxes that step up in size.">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="square:16" style={box}>
            16
          </div>
          <div className="square:24" style={box}>
            24
          </div>
          <div className="square:32" style={box}>
            32
          </div>
        </div>
      </DemoSection>

      <DemoSection label="aspect-ratio:square vs 16/9" note="Locks the width-to-height ratio at a fixed width.">
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
          <div className="aspect-ratio:square" style={{ ...box, width: 100 }}>
            1 / 1
          </div>
          <div className="aspect-ratio:16/9" style={{ ...box, width: 160 }}>
            16 / 9
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
