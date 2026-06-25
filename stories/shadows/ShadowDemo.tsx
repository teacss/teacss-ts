import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 140, height: 56, borderRadius: 8, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;
// Rings draw outside the box, so give them margin to keep the ring off neighbors.
const ringBox = { ...box, margin: 6 } as const;
// Inset shadows read best on a slightly recessed surface.
const wellBox = { ...box, background: "#f4f4f5" } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating representative values along the scale.

export function BoxShadowDemo() {
  return (
    <DemoCanvas title="box-shadow" intro="Drop-shadow scale (none, 1x–6x). Larger steps lift the box further off the page. Shadow layers compose, so a box-shadow can stack with a ring or inset shadow.">
      <DemoSection label="box-shadow:none" note="No shadow — flat on the page.">
        <div className="box-shadow:none" style={box}>
          none
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:2x" note="A subtle resting elevation.">
        <div className="box-shadow:2x" style={box}>
          2x
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:4x" note="A larger, softer lift.">
        <div className="box-shadow:4x" style={box}>
          4x
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:6x" note="The deepest step — a floating panel.">
        <div className="box-shadow:6x" style={box}>
          6x
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:4x shadow-color:violet-700" note="A colored shadow — shadow-color tints the themed layer.">
        <div className="box-shadow:4x shadow-color:violet-700" style={box}>
          tinted
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetShadowDemo() {
  return (
    <DemoCanvas title="inset-shadow" intro="Shadow cast inward (none, 1x–3x), carving a recessed well. Composes with box-shadow on the same element.">
      <DemoSection label="inset-shadow:1x" note="A faint inner edge.">
        <div className="inset-shadow:1x" style={wellBox}>
          1x
        </div>
      </DemoSection>

      <DemoSection label="inset-shadow:2x" note="A clear recessed well.">
        <div className="inset-shadow:2x" style={wellBox}>
          2x
        </div>
      </DemoSection>

      <DemoSection label="inset-shadow:3x" note="The deepest inset on the scale.">
        <div className="inset-shadow:3x" style={wellBox}>
          3x
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextShadowDemo() {
  return (
    <DemoCanvas title="text-shadow" intro="Shadow applied to text glyphs, on the none/1x–5x scale.">
      <DemoSection label="text-shadow:none" note="No shadow on the glyphs.">
        <div className="text-shadow:none" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>
          none
        </div>
      </DemoSection>

      <DemoSection label="text-shadow:2x" note="A soft shadow behind the text.">
        <div className="text-shadow:2x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>
          shadow
        </div>
      </DemoSection>

      <DemoSection label="text-shadow:5x" note="The strongest layered text shadow.">
        <div className="text-shadow:5x" style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed" }}>
          glow
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingWidthDemo() {
  return (
    <DemoCanvas title="ring-width" intro="A ring drawn outside the box via the shadow stack (paired here with ring-color). Width grows with the value.">
      <DemoSection label="ring-width:1 ring-color:violet-500" note="A thin hairline ring.">
        <div className="ring-width:1 ring-color:violet-500" style={ringBox}>
          1
        </div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:violet-500" note="A standard focus-style ring.">
        <div className="ring-width:2 ring-color:violet-500" style={ringBox}>
          2
        </div>
      </DemoSection>

      <DemoSection label="ring-width:4 ring-color:violet-500" note="A bold, heavy ring.">
        <div className="ring-width:4 ring-color:violet-500" style={ringBox}>
          4
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetRingWidthDemo() {
  return (
    <DemoCanvas title="inset-ring-width" intro="A ring drawn inside the edge (paired here with inset-ring-color). Width grows with the value.">
      <DemoSection label="inset-ring-width:1 inset-ring-color:pink-500" note="A thin inner outline.">
        <div className="inset-ring-width:1 inset-ring-color:pink-500" style={box}>
          1
        </div>
      </DemoSection>

      <DemoSection label="inset-ring-width:3 inset-ring-color:pink-500" note="A bolder inset ring drawn inside the edge.">
        <div className="inset-ring-width:3 inset-ring-color:pink-500" style={box}>
          3
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingOffsetDemo() {
  return (
    <DemoCanvas title="ring-offset" intro="Ring offset pushes a gap (in the offset color) between the box and its ring. Larger offsets widen the gap.">
      <DemoSection label="ring-width:2 ring-color:jade-500 ring-offset:2 ring-offset-color:amber-400" note="A small gap between box and ring.">
        <div className="ring-width:2 ring-color:jade-500 ring-offset:2 ring-offset-color:amber-400" style={{ ...ringBox, margin: 10 }}>
          2
        </div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:jade-500 ring-offset:4 ring-offset-color:amber-400" note="A wider offset gap.">
        <div className="ring-width:2 ring-color:jade-500 ring-offset:4 ring-offset-color:amber-400" style={{ ...ringBox, margin: 12 }}>
          4
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingColorDemo() {
  return (
    <DemoCanvas title="ring-color" intro="ring-color tints the ring layer — and shadow layers compose, so a drop shadow and a colored ring can render at once.">
      <DemoSection label="ring-width:2 ring-color:violet-500" note="A violet ring.">
        <div className="ring-width:2 ring-color:violet-500" style={ringBox}>
          violet
        </div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:sky-500" note="A sky-blue ring.">
        <div className="ring-width:2 ring-color:sky-500" style={ringBox}>
          sky
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:4x ring-width:2 ring-color:violet-500" note="Layers compose: a drop shadow and a ring at once.">
        <div className="box-shadow:4x ring-width:2 ring-color:violet-500" style={{ ...ringBox, margin: 10 }}>
          shadow + ring
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ShadowColorDemo() {
  return (
    <DemoCanvas title="shadow-color" intro="shadow-color recolors the themed box-shadow layer.">
      <DemoSection label="box-shadow:4x shadow-color:violet-700" note="A violet-tinted drop shadow.">
        <div className="box-shadow:4x shadow-color:violet-700" style={box}>
          violet
        </div>
      </DemoSection>

      <DemoSection label="box-shadow:4x shadow-color:sky-600" note="A sky-tinted drop shadow.">
        <div className="box-shadow:4x shadow-color:sky-600" style={box}>
          sky
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetShadowColorDemo() {
  return (
    <DemoCanvas title="inset-shadow-color" intro="inset-shadow-color recolors the inward-cast inset shadow layer.">
      <DemoSection label="inset-shadow:3x inset-shadow-color:violet-500" note="A violet inset shadow cast inward.">
        <div className="inset-shadow:3x inset-shadow-color:violet-500" style={wellBox}>
          violet
        </div>
      </DemoSection>

      <DemoSection label="inset-shadow:3x inset-shadow-color:pink-500" note="A pink inset shadow.">
        <div className="inset-shadow:3x inset-shadow-color:pink-500" style={wellBox}>
          pink
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextShadowColorDemo() {
  return (
    <DemoCanvas title="text-shadow-color" intro="text-shadow-color recolors the text-shadow layer on glyphs.">
      <DemoSection label="text-shadow:4x text-shadow-color:pink-500" note="A pink shadow behind the text glyphs.">
        <div className="text-shadow:4x text-shadow-color:pink-500" style={{ fontSize: 32, fontWeight: 800, color: "#18181b" }}>
          pink
        </div>
      </DemoSection>

      <DemoSection label="text-shadow:4x text-shadow-color:violet-500" note="A violet glow behind the glyphs.">
        <div className="text-shadow:4x text-shadow-color:violet-500" style={{ fontSize: 32, fontWeight: 800, color: "#18181b" }}>
          violet
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetRingColorDemo() {
  return (
    <DemoCanvas title="inset-ring-color" intro="inset-ring-color tints the inset-ring layer drawn inside the edge.">
      <DemoSection label="inset-ring-width:3 inset-ring-color:violet-500" note="A violet ring drawn inside the box edge.">
        <div className="inset-ring-width:3 inset-ring-color:violet-500" style={box}>
          violet
        </div>
      </DemoSection>

      <DemoSection label="inset-ring-width:3 inset-ring-color:jade-500" note="A jade inset ring.">
        <div className="inset-ring-width:3 inset-ring-color:jade-500" style={box}>
          jade
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingOffsetColorDemo() {
  return (
    <DemoCanvas title="ring-offset-color" intro="ring-offset-color fills the offset gap between the box and its ring.">
      <DemoSection label="ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400" note="An amber gap between box and ring.">
        <div className="ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400" style={{ ...ringBox, margin: 10 }}>
          amber gap
        </div>
      </DemoSection>

      <DemoSection label="ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:sky-300" note="A sky-filled offset gap.">
        <div className="ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:sky-300" style={{ ...ringBox, margin: 10 }}>
          sky gap
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
