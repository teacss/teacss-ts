import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", borderRadius: 6, color: "#fff", background: "#7c3aed", cursor: "pointer", display: "inline-block" } as const;

export function TransitionsDemo() {
  return (
    <DemoCanvas title="Transitions" intro="transition shorthand, duration, delay, and timing. Hover the boxes to see them animate.">
      <DemoSection label="transition transition-duration:300 bg-color:pink-06@hover" note="Hover: smooth 300ms color transition.">
        <div className="transition transition-duration:300 bg-color:pink-06@hover" style={box}>hover me</div>
      </DemoSection>

      <DemoSection label="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" note="Slower easing curve.">
        <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" style={box}>hover to slide</div>
      </DemoSection>

      <DemoSection label="transition transition-delay:200 transition-duration:300 opacity:50@hover" note="Waits 200ms before transitioning.">
        <div className="transition transition-delay:200 transition-duration:300 opacity:50@hover" style={box}>delayed fade</div>
      </DemoSection>
    </DemoCanvas>
  );
}
