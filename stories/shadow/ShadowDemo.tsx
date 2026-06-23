import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 140, height: 56, borderRadius: 8, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;
const ringBox = { ...box, margin: 6 } as const;

export function ShadowDemo() {
  return (
    <DemoCanvas title="Shadow & Ring" intro="box-shadow / inset-shadow / text-shadow scales (none, px, 1x–6x) plus ring, inset-ring, ring-offset, and shadow-color. Shadow layers compose, so a ring and a drop shadow can stack on the same element.">
      <DemoSection label="box-shadow:2x" note="Subtle drop shadow from the scale.">
        <div className="box-shadow:2x" style={box}>box-shadow:2x</div>
      </DemoSection>

      <DemoSection label="box-shadow:4x" note="A larger, softer elevation.">
        <div className="box-shadow:4x" style={box}>box-shadow:4x</div>
      </DemoSection>

      <DemoSection label="box-shadow:6x" note="The deepest step on the scale.">
        <div className="box-shadow:6x" style={box}>box-shadow:6x</div>
      </DemoSection>

      <DemoSection label="inset-shadow:2x" note="Shadow cast inward — composes with box-shadow.">
        <div className="inset-shadow:2x" style={{ ...box, background: "#f4f4f5" }}>inset:2x</div>
      </DemoSection>

      <DemoSection label="inset-shadow:3x" note="A deeper inset well.">
        <div className="inset-shadow:3x" style={{ ...box, background: "#f4f4f5" }}>inset:3x</div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:violet-06" note="A ring drawn outside the box.">
        <div className="ring-width:2 ring-color:violet-06" style={ringBox}>ring</div>
      </DemoSection>

      <DemoSection label="inset-ring-width:3 inset-ring-color:pink-06" note="An inset ring drawn inside the edge.">
        <div className="inset-ring-width:3 inset-ring-color:pink-06" style={ringBox}>inset-ring</div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" note="Ring offset pushes a gap (offset color) between box and ring.">
        <div className="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" style={{ ...ringBox, margin: 10 }}>offset</div>
      </DemoSection>

      <DemoSection label="box-shadow:4x ring-width:2 ring-color:violet-06" note="Layers compose: a drop shadow and a ring at once.">
        <div className="box-shadow:4x ring-width:2 ring-color:violet-06" style={{ ...ringBox, margin: 10 }}>shadow + ring</div>
      </DemoSection>

      <DemoSection label="text-shadow:2x" note="Shadow on text glyphs.">
        <div className="text-shadow:2x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>shadow</div>
      </DemoSection>

      <DemoSection label="text-shadow:4x" note="A stronger layered text shadow.">
        <div className="text-shadow:4x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>glow</div>
      </DemoSection>

      <DemoSection label="box-shadow:4x shadow-color:violet-08" note="shadow-color recolors the themed shadow layer.">
        <div className="box-shadow:4x shadow-color:violet-08" style={box}>tinted</div>
      </DemoSection>
    </DemoCanvas>
  );
}
