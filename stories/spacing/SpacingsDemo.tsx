import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;
const inner = { background: "#7c3aed", color: "#fff", padding: "4px 8px", borderRadius: 4 } as const;

// Per-property demos: each renders above its property's reference table.

export function PaddingDemo() {
  return (
    <DemoCanvas title="padding" intro="All-sides, axis (x/y), single-edge, and logical-direction padding on the spacing scale.">
      <DemoSection label="p:4" note="Padding on all sides.">
        <div className="p:4" style={frame}>
          <span style={inner}>padded</span>
        </div>
      </DemoSection>

      <DemoSection label="px:6" note="Horizontal padding (inline axis only).">
        <div className="px:6" style={frame}>
          <span style={inner}>px</span>
        </div>
      </DemoSection>

      <DemoSection label="py:6" note="Vertical padding (block axis only).">
        <div className="py:6" style={frame}>
          <span style={inner}>py</span>
        </div>
      </DemoSection>

      <DemoSection label="pt:8" note="Single-edge padding — only the top.">
        <div className="pt:8" style={frame}>
          <span style={inner}>pt</span>
        </div>
      </DemoSection>

      <DemoSection label="ps:8" note="Logical-direction padding — inline-start (left in LTR, right in RTL).">
        <div className="ps:8" style={frame}>
          <span style={inner}>ps</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MarginDemo() {
  return (
    <DemoCanvas title="margin" intro="All-sides, axis, and negative margin (the minus is written on the value side).">
      <DemoSection label="m:4" note="Margin on all sides (shown via the outlined frame's offset).">
        <div style={frame}>
          <div className="m:4" style={inner}>
            margin
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mx:8" note="Horizontal margin pushes the box in from both inline edges.">
        <div style={frame}>
          <div className="mx:8" style={inner}>
            mx
          </div>
        </div>
      </DemoSection>

      <DemoSection label="m:-4" note="Negative margin — the minus is written on the value side.">
        <div style={{ ...frame, paddingTop: 24 }}>
          <div className="m:-4" style={inner}>
            pulled up
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function SpaceDemo() {
  return (
    <DemoCanvas title="space" intro="Gap inserted between stacked or inline children via the space-between utilities.">
      <DemoSection label="space-y:4" note="Vertical gap inserted between stacked children.">
        <div className="space-y:4" style={frame}>
          <div style={inner}>one</div>
          <div style={inner}>two</div>
          <div style={inner}>three</div>
        </div>
      </DemoSection>

      <DemoSection label="space-x:4" note="Horizontal gap inserted between inline children.">
        <div className="space-x:4" style={{ ...frame, display: "flex" }}>
          <div style={inner}>one</div>
          <div style={inner}>two</div>
          <div style={inner}>three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
