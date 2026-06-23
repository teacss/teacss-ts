import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", borderRadius: 6, color: "#fff", background: "#7c3aed", cursor: "pointer", display: "inline-block" } as const;

export function TransitionsDemo() {
  return (
    <DemoCanvas title="Transitions" intro="transition (and its keyword forms), transition-duration, transition-delay, transition-timing, transition-property, and transition-behavior. Hover each box to see the change animate.">
      <DemoSection label="transition transition-duration:300 bg-color:pink-06@hover" note="Hover: smooth 300ms color transition.">
        <div className="transition transition-duration:300 bg-color:pink-06@hover" style={box}>hover me</div>
      </DemoSection>

      <DemoSection label="transition transition-duration:500 scale:110@hover" note="Hover: scales up over 500ms.">
        <div className="transition transition-duration:500 scale:110@hover" style={box}>hover to grow</div>
      </DemoSection>

      <DemoSection label="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" note="Hover: slides with an ease-in-out curve.">
        <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" style={box}>hover to slide</div>
      </DemoSection>

      <DemoSection label="transition transition-timing:ease-in transition-duration:500 opacity:50@hover" note="Hover: ease-in fade — slow start, fast finish.">
        <div className="transition transition-timing:ease-in transition-duration:500 opacity:50@hover" style={box}>hover (ease-in)</div>
      </DemoSection>

      <DemoSection label="transition transition-delay:200 transition-duration:300 opacity:50@hover" note="Hover: waits 200ms before fading.">
        <div className="transition transition-delay:200 transition-duration:300 opacity:50@hover" style={box}>delayed fade</div>
      </DemoSection>

      <DemoSection label="transition:colors transition-duration:300 bg-color:emerald-06@hover" note="Hover: transition:colors animates only the color properties.">
        <div className="transition:colors transition-duration:300 bg-color:emerald-06@hover" style={box}>hover (colors)</div>
      </DemoSection>

      <DemoSection label="transition-property:transform transition-duration:400 rotate:12@hover" note="Hover: scopes the transition to transform only.">
        <div className="transition-property:transform transition-duration:400 rotate:12@hover" style={box}>hover (transform)</div>
      </DemoSection>

      <DemoSection label="transition transition-duration:300 box-shadow:5x@hover" note="Hover: lifts the box with a growing shadow.">
        <div className="transition transition-duration:300 box-shadow:5x@hover" style={box}>hover to lift</div>
      </DemoSection>

      <DemoSection label="transition transition-duration:500 transition-timing:ease-out translate:[0,-8px]@hover scale:105@hover" note="Hover: combined lift and grow, ease-out.">
        <div className="transition transition-duration:500 transition-timing:ease-out translate:[0,-8px]@hover scale:105@hover" style={box}>hover (combo)</div>
      </DemoSection>

      <DemoSection label="transition-behavior:discrete transition-duration:300" note="transition-behavior:discrete lets discrete properties (like display) animate.">
        <div className="transition-behavior:discrete transition-duration:300" style={box}>discrete</div>
      </DemoSection>
    </DemoCanvas>
  );
}
