import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

export function LayoutsDemo() {
  return (
    <DemoCanvas title="Layouts" intro="display, position, overflow, float, and object-fit utilities.">
      <DemoSection label="display:flex" note="Sets display: flex.">
        <div className="display:flex" style={{ ...frame, gap: 8 }}>
          <span style={box}>a</span>
          <span style={box}>b</span>
        </div>
      </DemoSection>

      <DemoSection label="relative + absolute z:10" note="A positioned child layered with z-index.">
        <div className="relative" style={{ ...frame, height: 64 }}>
          <span className="absolute z:10" style={{ ...box, top: 8, right: 8, position: "absolute" }}>pinned</span>
        </div>
      </DemoSection>

      <DemoSection label="overflow:hidden" note="Clips content past the box.">
        <div className="overflow:hidden" style={{ ...frame, width: 120, height: 40, whiteSpace: "nowrap" }}>
          this text is clipped at the edge of the box
        </div>
      </DemoSection>

      <DemoSection label="float:left" note="Floats the element; text wraps around it.">
        <div style={frame}>
          <span className="float:left" style={{ ...box, marginRight: 8 }}>float</span>
          Surrounding text flows around the floated element on the right side.
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
