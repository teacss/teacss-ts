import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 48, height: 48, borderRadius: 8, background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 80, outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

export function AnimationsDemo() {
  return (
    <DemoCanvas title="Animations" intro="named theme animations (animate:<name>) emit their @keyframes on demand. These loop continuously.">
      <DemoSection label="animate:spin" note="Continuous rotation.">
        <div style={stage}><div className="animate:spin" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:pulse" note="Fades in and out.">
        <div style={stage}><div className="animate:pulse" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:bounce" note="Bounces up and down.">
        <div style={stage}><div className="animate:bounce" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:ping" note="Scales out and fades — a radar ping.">
        <div style={stage}><div className="animate:ping" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}
