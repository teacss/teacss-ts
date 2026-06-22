import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 140, height: 56, borderRadius: 8, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;

export function ShadowDemo() {
  return (
    <DemoCanvas title="Shadow & Ring" intro="box-shadow, ring, inset-shadow, and text-shadow utilities.">
      <DemoSection label="box-shadow:4x" note="Drop shadow from the scale.">
        <div className="box-shadow:4x" style={box}>box-shadow:4x</div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:violet-06" note="A ring outside the box.">
        <div className="ring-width:2 ring-color:violet-06" style={{ ...box, margin: 4 }}>ring</div>
      </DemoSection>

      <DemoSection label="inset-shadow:2x" note="Shadow cast inward.">
        <div className="inset-shadow:2x" style={{ ...box, background: "#f4f4f5" }}>inset</div>
      </DemoSection>

      <DemoSection label="text-shadow:4x" note="Shadow on text glyphs.">
        <div className="text-shadow:4x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>glow</div>
      </DemoSection>
    </DemoCanvas>
  );
}
