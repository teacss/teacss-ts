import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 120, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;

export function EffectsDemo() {
  return (
    <DemoCanvas title="Effects" intro="opacity and blend-mode utilities.">
      <DemoSection label="opacity:50" note="50% opacity.">
        <div className="opacity:50" style={box}>opacity:50</div>
      </DemoSection>

      <DemoSection label="mix-blend:multiply" note="Blends overlapping elements with the backdrop.">
        <div style={{ position: "relative", width: 160, height: 80 }}>
          <div style={{ ...box, position: "absolute", left: 0, top: 0, background: "#ec4899" }} />
          <div className="mix-blend:multiply" style={{ ...box, position: "absolute", left: 40, top: 16, background: "#22d3ee" }}>blend</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
