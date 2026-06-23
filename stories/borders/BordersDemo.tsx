import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", background: "#faf5ff", display: "inline-block" } as const;

// Per-property demos: each renders above its property's reference table.

export function BorderWidthDemo() {
  return (
    <DemoCanvas title="border-width" intro="Uniform and per-edge border width (paired with a color so it is visible).">
      <DemoSection label="border-width:2 border-color:violet-06" note="Uniform border width and color.">
        <div className="border-width:2 border-color:violet-06" style={box}>bordered</div>
      </DemoSection>

      <DemoSection label="border-t-width:3 border-t-color:blue-06" note="Targets a single edge.">
        <div className="border-t-width:3 border-t-color:blue-06" style={box}>top only</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderStyleDemo() {
  return (
    <DemoCanvas title="border-style" intro="Switches the border line style.">
      <DemoSection label="border-style:dashed" note="Switches the border line style.">
        <div className="border-width:2 border-color:violet-06 border-style:dashed" style={box}>dashed</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderRadiusDemo() {
  return (
    <DemoCanvas title="border-radius" intro="Corner rounding from the scale, per-corner, and full pill/circle.">
      <DemoSection label="rounded:4" note="Border radius from the scale.">
        <div className="rounded:4 border-width:2 border-color:violet-06" style={box}>rounded</div>
      </DemoSection>

      <DemoSection label="rounded-t:4" note="Rounds only the top corners.">
        <div className="rounded-t:4 border-width:2 border-color:violet-06" style={box}>top rounded</div>
      </DemoSection>

      <DemoSection label="rounded:full" note="Pill / circle radius.">
        <div className="rounded:full border-width:2 border-color:violet-06" style={box}>pill</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineWidthDemo() {
  return (
    <DemoCanvas title="outline-width" intro="Outline thickness — sits outside the box, off the layout.">
      <DemoSection label="outline-width:2 outline-color:pink-06" note="Outline sits outside the box, off the layout.">
        <div className="outline-width:2 outline-color:pink-06" style={{ ...box, margin: 4 }}>outlined</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OutlineOffsetDemo() {
  return (
    <DemoCanvas title="outline-offset" intro="Distances the outline from the border edge.">
      <DemoSection label="outline-offset:2" note="Pushes the outline away from the border edge.">
        <div className="outline-width:2 outline-color:pink-06 outline-offset:2" style={{ ...box, margin: 6 }}>offset outline</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DivideWidthDemo() {
  return (
    <DemoCanvas title="divide-width" intro="Borders inserted between stacked children.">
      <DemoSection label="divide-y-width:2 divide-color:violet-06" note="Borders inserted between stacked children.">
        <div className="divide-y-width:2 divide-color:violet-06" style={{ background: "#faf5ff" }}>
          <div style={{ padding: 8 }}>row one</div>
          <div style={{ padding: 8 }}>row two</div>
          <div style={{ padding: 8 }}>row three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function BorderRepeatDemo() {
  return (
    <DemoCanvas title="border-repeat" intro="Controls how a border-image tiles along the edges.">
      <DemoSection label="border-repeat:round" note="Controls how a border-image tiles along the edges.">
        <div className="border-repeat:round" style={{ ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "repeating-linear-gradient(45deg,#7c3aed 0 8px,#ec4899 8px 16px)", borderImageSlice: 8 }}>border-image</div>
      </DemoSection>
    </DemoCanvas>
  );
}
