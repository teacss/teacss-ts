import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 120, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;

// Per-property demos: each renders above its property's reference table.

export function OpacityDemo() {
  return (
    <DemoCanvas title="opacity" intro="Opacity levels, including opacity combined with a palette background.">
      <DemoSection label="opacity:25" note="25% opacity.">
        <div className="opacity:25" style={box}>
          opacity:25
        </div>
      </DemoSection>

      <DemoSection label="opacity:50" note="50% opacity.">
        <div className="opacity:50" style={box}>
          opacity:50
        </div>
      </DemoSection>

      <DemoSection label="opacity:75" note="75% opacity.">
        <div className="opacity:75" style={box}>
          opacity:75
        </div>
      </DemoSection>

      <DemoSection label="opacity:50 bg-color:emerald-06" note="Opacity combined with a palette background.">
        <div className="opacity:50 bg-color:emerald-06" style={{ ...box, background: undefined }}>
          combo
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function MixBlendModeDemo() {
  return (
    <DemoCanvas title="mix-blend-mode" intro="Blends an element with whatever sits behind it.">
      <DemoSection label="mix-blend:multiply" note="Multiplies overlapping layers with the backdrop.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:multiply" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>
            multiply
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mix-blend:screen" note="Screen blend lightens overlapping layers.">
        <div style={{ position: "relative", width: 160, height: 80, background: "#18181b" }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:screen" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>
            screen
          </div>
        </div>
      </DemoSection>

      <DemoSection label="mix-blend:overlay" note="Overlay blend mixes multiply and screen by luminance.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#facc15" }} />
          <div className="mix-blend:overlay" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#7c3aed" }}>
            overlay
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
