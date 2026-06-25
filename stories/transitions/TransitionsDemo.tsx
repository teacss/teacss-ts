import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { padding: "10px 14px", borderRadius: 6, color: "#fff", background: "#7c3aed", cursor: "pointer", display: "inline-block" } as const;

// Per-property demos: each renders above its property's reference table.
//
// Transitions only DO anything during a property change, so they are inherently
// runtime-only: a static screenshot of a transition looks identical to one
// without it. Rather than pad these with look-alike sections, each property gets
// ONE honest demo — the class applied to a real box plus a note saying what it
// controls. Hover each box to actually see the effect animate.

export function TransitionDemo() {
  return (
    <DemoCanvas title="transition" intro="The transition keyword animates property changes with sensible defaults (150ms, ease). Scoped forms like transition:colors limit which properties animate. Hover each box.">
      <DemoSection label="transition transition-duration:300 scale:110@hover" note="The transition keyword animates ALL the listed properties; on hover the box scales up over 300ms instead of snapping.">
        <div className="transition transition-duration:300 scale:110@hover" style={box}>
          hover to grow
        </div>
      </DemoSection>

      <DemoSection label="transition:colors transition-duration:300 bg-color:emerald-06@hover" note="transition:colors scopes the animation to color properties only — the background fades on hover; non-color changes would still snap.">
        <div className="transition:colors transition-duration:300 bg-color:emerald-06@hover" style={box}>
          hover (colors)
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionPropertyDemo() {
  return (
    <DemoCanvas title="transition-property" intro="transition-property lists which CSS properties animate. Runtime-only — visible when that property changes. Hover the box.">
      <DemoSection label="transition-property:transform transition-duration:400 rotate:12@hover" note="Scopes the transition to transform only: the rotation on hover eases over 400ms; any non-transform change would not animate.">
        <div className="transition-property:transform transition-duration:400 rotate:12@hover" style={box}>
          hover (transform)
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionBehaviorDemo() {
  return (
    <DemoCanvas title="transition-behavior" intro="transition-behavior:discrete lets discrete properties (like display or visibility) participate in a transition instead of flipping instantly. Runtime-only.">
      <DemoSection label="transition-behavior:discrete transition-duration:300" note="discrete allows a property such as display to be held through the transition's duration rather than changing at once — visible only when that property toggles via a state change.">
        <div className="transition-behavior:discrete transition-duration:300" style={box}>
          discrete
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionTimingFunctionDemo() {
  return (
    <DemoCanvas title="transition-timing-function" intro="The timing function sets the easing curve of a transition — the pacing between start and end. Runtime-only; hover the box to feel it.">
      <DemoSection label="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" note="ease-in-out starts slow, speeds up, then slows to a stop; on hover the box slides 12px with that curve over 700ms.">
        <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[12px,0]@hover" style={box}>
          hover to slide
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionDurationDemo() {
  return (
    <DemoCanvas title="transition-duration" intro="transition-duration sets how long a property change takes to play out. Runtime-only; hover the box.">
      <DemoSection label="transition transition-duration:300 bg-color:pink-500@hover" note="The property change takes 300ms — on hover the background colour fades over that window rather than switching instantly.">
        <div className="transition transition-duration:300 bg-color:pink-500@hover" style={box}>
          hover me
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionDelayDemo() {
  return (
    <DemoCanvas title="transition-delay" intro="transition-delay waits a set time before the transition starts. Runtime-only; hover the box.">
      <DemoSection label="transition transition-delay:200 transition-duration:300 opacity:50@hover" note="On hover the box waits 200ms, then fades to 50% opacity over 300ms.">
        <div className="transition transition-delay:200 transition-duration:300 opacity:50@hover" style={box}>
          delayed fade
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
