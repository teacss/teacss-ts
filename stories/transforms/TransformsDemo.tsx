import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 80, height: 56, borderRadius: 6, display: "grid", placeItems: "center", color: "#fff", background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 96, outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

export function TransformsDemo() {
  return (
    <DemoCanvas title="Transforms" intro="translate, rotate, scale, skew, and perspective utilities.">
      <DemoSection label="translate:[8px,4px]" note="Moves the element.">
        <div style={stage}><div className="translate:[8px,4px]" style={box}>move</div></div>
      </DemoSection>

      <DemoSection label="rotate:12" note="Rotates the element.">
        <div style={stage}><div className="rotate:12" style={box}>rotate</div></div>
      </DemoSection>

      <DemoSection label="scale:125" note="Scales the element up.">
        <div style={stage}><div className="scale:125" style={box}>scale</div></div>
      </DemoSection>

      <DemoSection label="skew-x:12" note="Skews along the x axis.">
        <div style={stage}><div className="skew-x:12" style={box}>skew</div></div>
      </DemoSection>
    </DemoCanvas>
  );
}
