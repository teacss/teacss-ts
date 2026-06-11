import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;
const inner = { background: "#7c3aed", color: "#fff", padding: "4px 8px", borderRadius: 4 } as const;

export function SpacingsDemo() {
  return (
    <DemoCanvas title="Spacings" intro="padding, margin, and space-between utilities.">
      <DemoSection label="p:4" note="Padding on all sides.">
        <div className="p:4" style={frame}>
          <span style={inner}>padded</span>
        </div>
      </DemoSection>

      <DemoSection label="px:6" note="Horizontal padding (inline axis).">
        <div className="px:6" style={frame}>
          <span style={inner}>px</span>
        </div>
      </DemoSection>

      <DemoSection label="m:2" note="Margin on all sides (shown via the outlined frame's offset).">
        <div style={frame}>
          <div className="m:2" style={inner}>margin</div>
        </div>
      </DemoSection>

      <DemoSection label="m:-4" note="Negative margin — written on the value side.">
        <div style={{ ...frame, paddingTop: 24 }}>
          <div className="m:-4" style={inner}>pulled up</div>
        </div>
      </DemoSection>

      <DemoSection label="space-y:4" note="Vertical gap inserted between children.">
        <div className="space-y:4" style={frame}>
          <div style={inner}>one</div>
          <div style={inner}>two</div>
          <div style={inner}>three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
