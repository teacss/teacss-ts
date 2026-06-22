import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", background: "#faf5ff", display: "inline-block" } as const;

export function BordersDemo() {
  return (
    <DemoCanvas title="Borders" intro="border width/color, radius, outline, and divide utilities.">
      <DemoSection label="border-width:2 border-color:violet-06" note="Border width and color.">
        <div className="border-width:2 border-color:violet-06" style={box}>bordered</div>
      </DemoSection>

      <DemoSection label="rounded:4" note="Border radius.">
        <div className="rounded:4 border-width:2 border-color:violet-06" style={box}>rounded</div>
      </DemoSection>

      <DemoSection label="outline-width:2 outline-color:pink-06" note="Outline sits outside the box, off the layout.">
        <div className="outline-width:2 outline-color:pink-06" style={{ ...box, margin: 4 }}>outlined</div>
      </DemoSection>

      <DemoSection label="divide-y-width:2" note="Borders inserted between stacked children.">
        <div className="divide-y-width:2 divide-color:violet-06" style={{ background: "#faf5ff" }}>
          <div style={{ padding: 8 }}>row one</div>
          <div style={{ padding: 8 }}>row two</div>
          <div style={{ padding: 8 }}>row three</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
