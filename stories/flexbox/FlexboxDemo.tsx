import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

export function FlexboxDemo() {
  return (
    <DemoCanvas title="Flexbox & Grid" intro="flex direction, alignment, gap, order, and grid-template utilities.">
      <DemoSection label="flex gap:3" note="A flex row with gap between items.">
        <div className="flex gap:3" style={frame}>
          <span style={box}>1</span>
          <span style={box}>2</span>
          <span style={box}>3</span>
        </div>
      </DemoSection>

      <DemoSection label="flex flex-column" note="Stacks items on the block axis.">
        <div className="flex flex-column gap:2" style={frame}>
          <span style={box}>top</span>
          <span style={box}>bottom</span>
        </div>
      </DemoSection>

      <DemoSection label="flex justify-content:between" note="Distributes free space between items.">
        <div className="flex justify-content:between" style={frame}>
          <span style={box}>start</span>
          <span style={box}>end</span>
        </div>
      </DemoSection>

      <DemoSection label="flex align-items:center" note="Centers items on the cross axis.">
        <div className="flex align-items:center gap:2" style={{ ...frame, height: 64 }}>
          <span style={{ ...box, alignSelf: "stretch" }}>tall</span>
          <span style={box}>centered</span>
        </div>
      </DemoSection>

      <DemoSection label="grid grid-columns:3 gap:2" note="A three-column grid.">
        <div className="grid grid-columns:3 gap:2" style={frame}>
          <span style={box}>a</span>
          <span style={box}>b</span>
          <span style={box}>c</span>
        </div>
      </DemoSection>

      <DemoSection label="order:-1" note="Reorders a flex item ahead of its siblings.">
        <div className="flex gap:2" style={frame}>
          <span style={box}>first in DOM</span>
          <span className="order:-1" style={box}>order:-1</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
