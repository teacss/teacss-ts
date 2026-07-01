import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";

const box = { width: 140, height: 56, display: "grid", placeItems: "center", background: "#fff", color: "#18181b" } as const;
// Rings draw outside the box, so give them margin to keep the ring off neighbors.
const ringBox = { ...box, margin: 6 } as const;
// Inset shadows read best on a slightly recessed surface.
const wellBox = { ...box, background: "#f4f4f5" } as const;
const textBox = { minWidth: 116, minHeight: 56, display: "grid", placeItems: "center", fontSize: 28, fontWeight: 800, color: "#7c3aed" } as const;

type ShadowSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function ShadowSamples({ samples, sampleStyle = box }: { samples: readonly ShadowSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children ?? tokenValue(sample.className)}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

const boxShadowSamples = [{ className: "box-shadow:none" }, { className: "box-shadow:1x" }, { className: "box-shadow:2x" }, { className: "box-shadow:3x" }, { className: "box-shadow:4x" }, { className: "box-shadow:5x" }, { className: "box-shadow:6x" }] as const;

const insetShadowSamples = [
  { className: "inset-shadow:none", sampleClassName: "inset-shadow:none" },
  { className: "inset-shadow:1x", sampleClassName: "inset-shadow:1x" },
  { className: "inset-shadow:2x", sampleClassName: "inset-shadow:2x" },
  { className: "inset-shadow:3x", sampleClassName: "inset-shadow:3x" },
] as const;

const textShadowSamples = [
  { className: "text-shadow:none", children: "none" },
  { className: "text-shadow:1x", children: "1x" },
  { className: "text-shadow:2x", children: "2x" },
  { className: "text-shadow:3x", children: "3x" },
  { className: "text-shadow:4x", children: "4x" },
  { className: "text-shadow:5x", children: "5x" },
] as const;

const ringWidthSamples = [
  { className: "ring", sampleClassName: "ring ring-color:violet-500" },
  { className: "ring-width:px", sampleClassName: "ring-width:px ring-color:violet-500" },
  { className: "ring-width:0", sampleClassName: "ring-width:0 ring-color:violet-500" },
  { className: "ring-width:1", sampleClassName: "ring-width:1 ring-color:violet-500" },
  { className: "ring-width:2", sampleClassName: "ring-width:2 ring-color:violet-500" },
  { className: "ring-width:3", sampleClassName: "ring-width:3 ring-color:violet-500" },
  { className: "ring-width:4", sampleClassName: "ring-width:4 ring-color:violet-500" },
  { className: "ring-width:5", sampleClassName: "ring-width:5 ring-color:violet-500" },
  { className: "ring-width:6", sampleClassName: "ring-width:6 ring-color:violet-500" },
  { className: "ring-width:7", sampleClassName: "ring-width:7 ring-color:violet-500" },
  { className: "ring-width:8", sampleClassName: "ring-width:8 ring-color:violet-500" },
  { className: "ring-width:9", sampleClassName: "ring-width:9 ring-color:violet-500" },
] as const;

const insetRingWidthSamples = [
  { className: "inset-ring", sampleClassName: "inset-ring inset-ring-color:pink-500" },
  { className: "inset-ring-width:px", sampleClassName: "inset-ring-width:px inset-ring-color:pink-500" },
  { className: "inset-ring-width:0", sampleClassName: "inset-ring-width:0 inset-ring-color:pink-500" },
  { className: "inset-ring-width:1", sampleClassName: "inset-ring-width:1 inset-ring-color:pink-500" },
  { className: "inset-ring-width:2", sampleClassName: "inset-ring-width:2 inset-ring-color:pink-500" },
  { className: "inset-ring-width:3", sampleClassName: "inset-ring-width:3 inset-ring-color:pink-500" },
  { className: "inset-ring-width:4", sampleClassName: "inset-ring-width:4 inset-ring-color:pink-500" },
  { className: "inset-ring-width:5", sampleClassName: "inset-ring-width:5 inset-ring-color:pink-500" },
  { className: "inset-ring-width:6", sampleClassName: "inset-ring-width:6 inset-ring-color:pink-500" },
  { className: "inset-ring-width:7", sampleClassName: "inset-ring-width:7 inset-ring-color:pink-500" },
  { className: "inset-ring-width:8", sampleClassName: "inset-ring-width:8 inset-ring-color:pink-500" },
  { className: "inset-ring-width:9", sampleClassName: "inset-ring-width:9 inset-ring-color:pink-500" },
] as const;

const ringOffsetSamples = [
  { className: "ring-offset:px", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:px ring-offset-color:amber-400" },
  { className: "ring-offset:0", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:0 ring-offset-color:amber-400" },
  { className: "ring-offset:1", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:1 ring-offset-color:amber-400" },
  { className: "ring-offset:2", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:2 ring-offset-color:amber-400" },
  { className: "ring-offset:3", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400" },
  { className: "ring-offset:4", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:4 ring-offset-color:amber-400" },
  { className: "ring-offset:5", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:5 ring-offset-color:amber-400" },
  { className: "ring-offset:6", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:6 ring-offset-color:amber-400" },
  { className: "ring-offset:7", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:7 ring-offset-color:amber-400" },
  { className: "ring-offset:8", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:8 ring-offset-color:amber-400" },
  { className: "ring-offset:9", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:9 ring-offset-color:amber-400" },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values along the scale.

export function BoxShadowDemo() {
  return (
    <DemoCanvas title="box-shadow" intro="Box shadows draw outside the box. The generated scale runs from none through 1x-6x, and larger steps make the element read as more elevated. Shadow layers compose, so a box-shadow can stack with a ring or inset shadow.">
      <DemoSection label="box-shadow:" note="Every generated elevation token is shown as a real box so the scale can be compared at a glance.">
        <ShadowSamples samples={boxShadowSamples} />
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
    <DemoCanvas title="inset-shadow" intro="Inset shadows are cast inside the box edge. They carve a recessed well and can compose with the outer box-shadow layer on the same element.">
      <DemoSection label="inset-shadow:" note="The full generated inset scale is shown here, including none for clearing the inset layer.">
        <ShadowSamples samples={insetShadowSamples} sampleStyle={wellBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextShadowDemo() {
  return (
    <DemoCanvas title="text-shadow" intro="Text shadow applies to text glyphs, not the element's rectangle. The generated scale runs from none through 1x-5x.">
      <DemoSection label="text-shadow:" note="Each token is shown on the same word weight so the glyph shadow strength is easy to compare.">
        <ShadowSamples samples={textShadowSamples} sampleStyle={textBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingWidthDemo() {
  return (
    <DemoCanvas title="ring-width" intro="A ring is drawn outside the box through the box-shadow stack. Bare ring is the 1px default, while ring-width: sets an explicit width.">
      <DemoSection label="ring / ring-width:" note="The samples pair each width with ring-color so the outside ring remains visible, including the zero-width reset.">
        <ShadowSamples samples={ringWidthSamples} sampleStyle={ringBox} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function InsetRingWidthDemo() {
  return (
    <DemoCanvas title="inset-ring-width" intro="Inset ring is drawn inside the box edge. Bare inset-ring is the 1px default, while inset-ring-width: sets an explicit inner width.">
      <DemoSection label="inset-ring / inset-ring-width:" note="The samples pair each width with inset-ring-color so the inside ring remains visible.">
        <ShadowSamples samples={insetRingWidthSamples} sampleStyle={box} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function RingOffsetDemo() {
  return (
    <DemoCanvas title="ring-offset" intro="Ring offset creates a gap between the box and the ring. The gap is filled by ring-offset-color, while the ring itself keeps its own ring-color.">
      <DemoSection label="ring-offset:" note="Each sample keeps the same ring width and color so only the offset gap changes across the generated scale.">
        <ShadowSamples samples={ringOffsetSamples} sampleStyle={{ ...ringBox, margin: 14 }} />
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
