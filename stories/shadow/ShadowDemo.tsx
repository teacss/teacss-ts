import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 140, height: 56, borderRadius: 8, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;

export function ShadowDemo() {
  return (
    <DemoCanvas title="Shadow & Ring" intro="box-shadow, ring, inset-shadow, and text-shadow utilities.">
      <DemoSection label="box-shadow:lg" note="Drop shadow from the scale.">
        <div className="box-shadow:lg" style={box}>box-shadow:lg</div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:violet-06" note="A ring outside the box.">
        <div className="ring-width:2 ring-color:violet-06" style={{ ...box, margin: 4 }}>ring</div>
      </DemoSection>

      <DemoSection label="inset-shadow:sm" note="Shadow cast inward.">
        <div className="inset-shadow:sm" style={{ ...box, background: "#f4f4f5" }}>inset</div>
      </DemoSection>

      <DemoSection label="text-shadow:lg" note="Shadow on text glyphs.">
        <div className="text-shadow:lg" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>glow</div>
      </DemoSection>
    </DemoCanvas>
  );
}
