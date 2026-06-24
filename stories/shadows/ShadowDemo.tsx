import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 140, height: 56, borderRadius: 8, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;
const ringBox = { ...box, margin: 6 } as const;

// Per-property demos: each renders above its property's reference table.

export function BoxShadowDemo() {
  return (
    <DemoCanvas title="box-shadow" intro="Drop-shadow scale (none, px, 1x–6x). Shadow layers compose, so a box-shadow can stack with a ring or inset shadow.">
      <DemoSection label="box-shadow:2x" note="Subtle drop shadow from the scale.">
        <div className="box-shadow:2x" style={box}>
          box-shadow:2x
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:4x" note="A larger, softer elevation.">
        <div className="box-shadow:4x" style={box}>
          box-shadow:4x
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:6x" note="The deepest step on the scale.">
        <div className="box-shadow:6x" style={box}>
          box-shadow:6x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetShadowDemo() {
  return (
    <DemoCanvas title="inset-shadow" intro="Shadow cast inward — composes with box-shadow on the same element.">
      <DemoSection label="inset-shadow:2x" note="Shadow cast inward — composes with box-shadow.">
        <div className="inset-shadow:2x" style={{ ...box, background: "#f4f4f5" }}>
          inset:2x
        </div>
      </DemoSection>

      <DemoSection label="inset-shadow:3x" note="A deeper inset well.">
        <div className="inset-shadow:3x" style={{ ...box, background: "#f4f4f5" }}>
          inset:3x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextShadowDemo() {
  return (
    <DemoCanvas title="text-shadow" intro="Shadow applied to text glyphs, on the same none/px/1x–6x scale.">
      <DemoSection label="text-shadow:2x" note="Shadow on text glyphs.">
        <div className="text-shadow:2x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>
          shadow
        </div>
      </DemoSection>

      <DemoSection label="text-shadow:4x" note="A stronger layered text shadow.">
        <div className="text-shadow:4x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>
          glow
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingWidthDemo() {
  return (
    <DemoCanvas title="ring-width" intro="A ring drawn outside the box via the shadow stack (paired here with ring-color).">
      <DemoSection label="ring-width:2 ring-color:violet-06" note="A ring drawn outside the box.">
        <div className="ring-width:2 ring-color:violet-06" style={ringBox}>
          ring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetRingWidthDemo() {
  return (
    <DemoCanvas title="inset-ring-width" intro="A ring drawn inside the edge (paired here with inset-ring-color).">
      <DemoSection label="inset-ring-width:3 inset-ring-color:pink-06" note="An inset ring drawn inside the edge.">
        <div className="inset-ring-width:3 inset-ring-color:pink-06" style={ringBox}>
          inset-ring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingOffsetDemo() {
  return (
    <DemoCanvas title="ring-offset" intro="Ring offset pushes a gap (in the offset color) between the box and its ring.">
      <DemoSection label="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" note="Ring offset pushes a gap (offset color) between box and ring.">
        <div className="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" style={{ ...ringBox, margin: 10 }}>
          offset
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingColorDemo() {
  return (
    <DemoCanvas title="ring-color" intro="ring-color tints the ring layer — and shadow layers compose, so a drop shadow and a colored ring can render at once.">
      <DemoSection label="box-shadow:4x ring-width:2 ring-color:violet-06" note="Layers compose: a drop shadow and a ring at once.">
        <div className="box-shadow:4x ring-width:2 ring-color:violet-06" style={{ ...ringBox, margin: 10 }}>
          shadow + ring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ShadowColorDemo() {
  return (
    <DemoCanvas title="shadow-color" intro="shadow-color recolors the themed box-shadow layer.">
      <DemoSection label="box-shadow:4x shadow-color:violet-08" note="shadow-color recolors the themed shadow layer.">
        <div className="box-shadow:4x shadow-color:violet-08" style={box}>
          tinted
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetShadowColorDemo() {
  return (
    <DemoCanvas title="inset-shadow-color" intro="inset-shadow-color recolors the inward-cast inset shadow layer.">
      <DemoSection label="inset-shadow:3x inset-shadow-color:violet-06" note="A tinted inset shadow cast inward.">
        <div className="inset-shadow:3x inset-shadow-color:violet-06" style={{ ...box, background: "#f4f4f5" }}>
          inset tint
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextShadowColorDemo() {
  return (
    <DemoCanvas title="text-shadow-color" intro="text-shadow-color recolors the text-shadow layer on glyphs.">
      <DemoSection label="text-shadow:4x text-shadow-color:pink-06" note="A tinted shadow behind the text glyphs.">
        <div className="text-shadow:4x text-shadow-color:pink-06" style={{ fontSize: 32, fontWeight: 800, color: "#18181b" }}>
          glow
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetRingColorDemo() {
  return (
    <DemoCanvas title="inset-ring-color" intro="inset-ring-color tints the inset-ring layer drawn inside the edge.">
      <DemoSection label="inset-ring-width:3 inset-ring-color:violet-06" note="A tinted ring drawn inside the box edge.">
        <div className="inset-ring-width:3 inset-ring-color:violet-06" style={ringBox}>
          inset ring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingOffsetColorDemo() {
  return (
    <DemoCanvas title="ring-offset-color" intro="ring-offset-color fills the offset gap between the box and its ring.">
      <DemoSection label="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" note="The offset gap is filled with the offset color.">
        <div className="ring-width:2 ring-color:emerald-06 ring-offset:3 ring-offset-color:amber-05" style={{ ...ringBox, margin: 10 }}>
          offset color
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
