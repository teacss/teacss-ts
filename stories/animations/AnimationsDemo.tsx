import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 48, height: 48, borderRadius: 8, background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 80, outline: "1px dashed #a1a1aa", background: "#faf5ff" } as const;

// Per-property demos: each renders above its property's reference table.

export function AnimationDemo() {
  return (
    <DemoCanvas title="animation" intro="Named theme animations (animate:<name>) emit their @keyframes on demand and bring sensible defaults for duration, timing, and iteration count.">
      <DemoSection label="animate:spin" note="Continuous 360° rotation.">
        <div style={stage}><div className="animate:spin" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:pulse" note="Fades opacity in and out.">
        <div style={stage}><div className="animate:pulse" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:bounce" note="Bounces up and down.">
        <div style={stage}><div className="animate:bounce" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:ping" note="Scales out and fades — a radar ping.">
        <div style={stage}><div className="animate:ping" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:flash" note="Flashes in and out (named keyframe).">
        <div style={stage}><div className="animate:flash" style={box} /></div>
      </DemoSection>

      <DemoSection label="animate:heart-beat" note="A double heartbeat pulse.">
        <div style={stage}><div className="animate:heart-beat" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDurationDemo() {
  return (
    <DemoCanvas title="animation-duration" intro="animation-duration overrides a named animation's default speed.">
      <DemoSection label="animate:spin animation-duration:3s" note="Override the default speed — slow 3s spin.">
        <div style={stage}><div className="animate:spin animation-duration:3s" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDelayDemo() {
  return (
    <DemoCanvas title="animation-delay" intro="animation-delay waits before the first cycle starts.">
      <DemoSection label="animate:bounce animation-delay:500" note="Waits 500ms before the first bounce.">
        <div style={stage}><div className="animate:bounce animation-delay:500" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDirectionDemo() {
  return (
    <DemoCanvas title="animation-direction" intro="animation-direction controls which way each cycle plays.">
      <DemoSection label="animate:spin animation-direction:alternate animation-duration:2s" note="alternate reverses direction each cycle.">
        <div style={stage}><div className="animate:spin animation-direction:alternate animation-duration:2s" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationIterationCountDemo() {
  return (
    <DemoCanvas title="animation-iteration-count" intro="animation-iteration-count sets how many times the animation repeats.">
      <DemoSection label="animate:ping animation-iteration:infinite" note="Loops forever (explicit infinite count).">
        <div style={stage}><div className="animate:ping animation-iteration:infinite" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationPlayStateDemo() {
  return (
    <DemoCanvas title="animation-play-state" intro="animation-play-state runs or pauses the animation.">
      <DemoSection label="animate:spin animation-play:paused" note="Paused — the animation is loaded but not running.">
        <div style={stage}><div className="animate:spin animation-play:paused" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationFillModeDemo() {
  return (
    <DemoCanvas title="animation-fill-mode" intro="animation-fill-mode decides what state persists before and after the run.">
      <DemoSection label="animate:fade-in animation-fill:forwards animation-duration:2s" note="fill:forwards keeps the final keyframe state after one play.">
        <div style={stage}><div className="animate:fade-in animation-fill:forwards animation-duration:2s" style={box} /></div>
      </DemoSection>
    </DemoCanvas>
  );
}
