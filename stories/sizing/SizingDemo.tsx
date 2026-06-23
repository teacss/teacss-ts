import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", borderRadius: 4, minHeight: 32 } as const;
const track = { outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

export function SizingDemo() {
  return (
    <DemoCanvas title="Sizing" intro="width, height, min/max, size, and aspect-ratio utilities.">
      <DemoSection label="w:40" note="Fixed width from the sizing scale.">
        <div className="w:40" style={box}>w:40</div>
      </DemoSection>

      <DemoSection label="h:24" note="Fixed height.">
        <div className="h:24" style={{ ...box, width: 120 }}>h:24</div>
      </DemoSection>

      <DemoSection label="max-w:64" note="Caps width; the box never grows past the max.">
        <div className="max-w:64" style={{ ...box, width: "100%" }}>max-w:64</div>
      </DemoSection>

      <DemoSection label="min-w:40" note="Floors width even when content is small.">
        <div className="min-w:40" style={{ ...box, display: "inline-grid" }}>x</div>
      </DemoSection>

      <DemoSection label="square:24" note="Sets width and height together.">
        <div className="square:24" style={box}>size</div>
      </DemoSection>

      <DemoSection label="aspect-ratio:16/9" note="Locks the width-to-height ratio.">
        <div className="aspect-ratio:16/9" style={{ ...box, width: 220 }}>16 / 9</div>
        <div style={track} />
      </DemoSection>
    </DemoCanvas>
  );
}
