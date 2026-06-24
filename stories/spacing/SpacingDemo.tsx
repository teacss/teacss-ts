import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;
const inner = { background: "#7c3aed", color: "#fff", padding: "4px 8px", borderRadius: 4 } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating a few representative values side by side.

export function PaddingDemo() {
  return (
    <DemoCanvas title="padding" intro="All-sides, axis (x/y), single-edge, and logical-direction padding on the spacing scale.">
      <DemoSection label="p:2 / p:4 / p:8" note="All-sides padding across scale steps — the frame grows with the value.">
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div className="p:2" style={frame}>
            <span style={inner}>p:2</span>
          </div>
          <div className="p:4" style={frame}>
            <span style={inner}>p:4</span>
          </div>
          <div className="p:8" style={frame}>
            <span style={inner}>p:8</span>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="px:6 vs py:6" note="Axis padding — px adds it on the inline axis only, py on the block axis only.">
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div className="px:6" style={frame}>
            <span style={inner}>px:6</span>
          </div>
          <div className="py:6" style={frame}>
            <span style={inner}>py:6</span>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="pt:8 / pb:8 / ps:8" note="Single-edge (top, bottom) and logical-direction (inline-start) padding.">
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div className="pt:8" style={frame}>
            <span style={inner}>pt</span>
          </div>
          <div className="pb:8" style={frame}>
            <span style={inner}>pb</span>
          </div>
          <div className="ps:8" style={frame}>
            <span style={inner}>ps</span>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MarginDemo() {
  return (
    <DemoCanvas title="margin" intro="All-sides, axis, centering with auto, and negative margin (the minus is on the value side).">
      <DemoSection label="m:2 / m:4 / m:8" note="All-sides margin across scale steps — the frame's offset grows with the value.">
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div style={frame}>
            <div className="m:2" style={inner}>
              m:2
            </div>
          </div>
          <div style={frame}>
            <div className="m:4" style={inner}>
              m:4
            </div>
          </div>
          <div style={frame}>
            <div className="m:8" style={inner}>
              m:8
            </div>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mx:auto" note="Auto inline margins center a fixed-width block in its container.">
        <div style={frame}>
          <div className="mx:auto" style={{ ...inner, width: 120, textAlign: "center" }}>
            centered
          </div>
        </div>
      </DemoSection>

      <DemoSection label="m:-4" note="Negative margin — the minus is written on the value side — pulls the box outward.">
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
      <DemoSection label="space-y:2 vs space-y:6" note="Vertical gap inserted between stacked children — wider value, wider gaps.">
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div className="space-y:2" style={frame}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
          <div className="space-y:6" style={frame}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="space-x:2 vs space-x:6" note="Horizontal gap inserted between inline children.">
        <div style={{ display: "grid", gap: 8 }}>
          <div className="space-x:2" style={{ ...frame, display: "flex" }}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
          <div className="space-x:6" style={{ ...frame, display: "flex" }}>
            <div style={inner}>one</div>
            <div style={inner}>two</div>
            <div style={inner}>three</div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
