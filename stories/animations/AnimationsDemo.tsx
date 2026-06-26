import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { width: 48, height: 48, borderRadius: 8, background: "#7c3aed" } as const;
const stage = { display: "grid", placeItems: "center", height: 80, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;

// Per-property demos: each renders above its property's reference table.

export function AnimationDemo() {
  return (
    <DemoCanvas title="animation" intro="Named theme animations (animation:<name>) emit their @keyframes on demand and bring sensible defaults for duration, timing, and iteration count.">
      <DemoSection label="animation:spin" note="Continuous 360° rotation.">
        <div style={stage}>
          <div className="animation:spin" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation:pulse" note="Fades opacity in and out.">
        <div style={stage}>
          <div className="animation:pulse" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation:bounce" note="Bounces up and down.">
        <div style={stage}>
          <div className="animation:bounce" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation:ping" note="Scales out and fades — a radar ping.">
        <div style={stage}>
          <div className="animation:ping" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation:flash" note="Flashes in and out (named keyframe).">
        <div style={stage}>
          <div className="animation:flash" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation:heart-beat" note="A double heartbeat pulse.">
        <div style={stage}>
          <div className="animation:heart-beat" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationNameDemo() {
  return (
    <DemoCanvas title="animation-name" intro="animation-name is the longhand that names which @keyframes to play. Pair it with keyframes:<name> and your own timing longhands when you want full control, instead of the all-in-one animation:<name>.">
      <DemoSection label="keyframes:spin animation-name:spin animation-duration:1.5s animation-timing:linear animation-iteration:infinite" note="Names an on-demand keyframes:spin block; the timing longhands supply duration, easing, and count.">
        <div style={stage}>
          <div className="keyframes:spin animation-name:spin animation-duration:1.5s animation-timing:linear animation-iteration:infinite" style={box} />
        </div>
      </DemoSection>

      <DemoSection label="animation-name:none" note="none detaches the animation — the box sits still.">
        <div style={stage}>
          <div className="animation-name:none" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDurationDemo() {
  return (
    <DemoCanvas title="animation-duration" intro="animation-duration overrides a named animation's default speed.">
      <DemoSection label="animation:spin animation-duration:3s" note="Override the default speed — slow 3s spin.">
        <div style={stage}>
          <div className="animation:spin animation-duration:3s" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDelayDemo() {
  return (
    <DemoCanvas title="animation-delay" intro="animation-delay waits before the first cycle starts.">
      <DemoSection label="animation:bounce animation-delay:500" note="Waits 500ms before the first bounce.">
        <div style={stage}>
          <div className="animation:bounce animation-delay:500" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationDirectionDemo() {
  return (
    <DemoCanvas title="animation-direction" intro="animation-direction controls which way each cycle plays.">
      <DemoSection label="animation:spin animation-direction:alternate animation-duration:2s" note="alternate reverses direction each cycle.">
        <div style={stage}>
          <div className="animation:spin animation-direction:alternate animation-duration:2s" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationIterationCountDemo() {
  return (
    <DemoCanvas title="animation-iteration-count" intro="animation-iteration-count sets how many times the animation repeats.">
      <DemoSection label="animation:ping animation-iteration:infinite" note="Loops forever (explicit infinite count).">
        <div style={stage}>
          <div className="animation:ping animation-iteration:infinite" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationPlayStateDemo() {
  return (
    <DemoCanvas title="animation-play-state" intro="animation-play-state runs or pauses the animation.">
      <DemoSection label="animation:spin animation-play:paused" note="Paused — the animation is loaded but not running.">
        <div style={stage}>
          <div className="animation:spin animation-play:paused" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationFillModeDemo() {
  return (
    <DemoCanvas title="animation-fill-mode" intro="animation-fill-mode decides what state persists before and after the run.">
      <DemoSection label="animation:fade-in animation-fill:forwards animation-duration:2s" note="fill:forwards keeps the final keyframe state after one play.">
        <div style={stage}>
          <div className="animation:fade-in animation-fill:forwards animation-duration:2s" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationTimingFunctionDemo() {
  return (
    <DemoCanvas title="animation-timing-function" intro="animation-timing-function shapes the easing curve between keyframes.">
      <DemoSection label="animation:bounce animation-timing:linear animation-duration:2s" note="Forces a constant linear pace instead of the named animation's default easing.">
        <div style={stage}>
          <div className="animation:bounce animation-timing:linear animation-duration:2s" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationCompositionDemo() {
  return (
    <DemoCanvas title="animation-composition" intro="animation-composition controls how an animated value combines with the element's underlying value.">
      <DemoSection label="animation:spin animation-composition:add" note="add composites the animation onto the base value instead of replacing it. No standalone visual change here.">
        <div style={stage}>
          <div className="animation:spin animation-composition:add" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationTimelineDemo() {
  return (
    <DemoCanvas title="animation-timeline" intro="animation-timeline drives an animation off scroll or view progress instead of time.">
      <DemoSection label="animation:fade-in animation-timeline:[scroll()]" note="Ties the animation to the nearest scroller's progress rather than a clock. No time-based playback here.">
        <div style={stage}>
          <div className="animation:fade-in animation-timeline:[scroll()]" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeDemo() {
  return (
    <DemoCanvas title="animation-range" intro="animation-range sets the start and end of a scroll/view-driven animation in one shorthand.">
      <DemoSection label="animation:fade-in animation-range:[entry]" note="Maps the animation to the element's entry phase of a view-timeline. No effect without a scroll/view timeline.">
        <div style={stage}>
          <div className="animation:fade-in animation-range:[entry]" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeStartDemo() {
  return (
    <DemoCanvas title="animation-range-start" intro="animation-range-start sets only the start of a scroll/view-driven animation's range.">
      <DemoSection label="animation:fade-in animation-range-start:[entry]" note="Sets where the animation begins along its timeline. No effect without a scroll/view timeline.">
        <div style={stage}>
          <div className="animation:fade-in animation-range-start:[entry]" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeEndDemo() {
  return (
    <DemoCanvas title="animation-range-end" intro="animation-range-end sets only the end of a scroll/view-driven animation's range.">
      <DemoSection label="animation:fade-in animation-range-end:[exit]" note="Sets where the animation finishes along its timeline. No effect without a scroll/view timeline.">
        <div style={stage}>
          <div className="animation:fade-in animation-range-end:[exit]" style={box} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
