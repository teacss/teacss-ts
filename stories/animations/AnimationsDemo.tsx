import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleGuidanceRow, RuleGuidanceSection } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

type AnimationDemoRow = RuleGuidanceRow & {
  preview?: boolean;
  sampleClassName?: string;
  sampleLabel?: ReactNode;
  sampleStyle?: CSSProperties;
};

type AuthoredAnimationRow = Omit<AnimationDemoRow, "css">;

const animationsTable = tables.animations as GeneratedVocabTable;

const box: CSSProperties = {
  width: 56,
  height: 56,
  display: "grid",
  placeItems: "center",
  color: "#fff",
  background: "#0f766e",
  borderRadius: 8,
  fontFamily: "ui-monospace, monospace",
  fontSize: 12,
  fontWeight: 700,
};

const stage: CSSProperties = {
  display: "grid",
  placeItems: "center",
  minHeight: 92,
  minWidth: 132,
  outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)",
  background: "color-mix(in oklab, currentColor 3%, transparent)",
  overflow: "hidden",
};

const scrollStage: CSSProperties = {
  ...stage,
  minHeight: 112,
  placeItems: "stretch",
  padding: 10,
};

const scrollRail: CSSProperties = {
  display: "grid",
  alignItems: "center",
  gap: 8,
  background: "linear-gradient(90deg, color-mix(in oklab, #0f766e 24%, transparent), color-mix(in oklab, #22d3ee 18%, transparent))",
  padding: 10,
};

const scrollMarker: CSSProperties = {
  height: 10,
  borderRadius: 999,
  background: "#0f766e",
};

const sampleText = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

function animationFallbackGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  return `Sets ${property} to ${value}.`;
}

function animationRows(property: string, rows: readonly AuthoredAnimationRow[]): AnimationDemoRow[] {
  const authoredRows = new Map(rows.map((row) => [row.className, row]));
  return rowsForGeneratedGuidance(animationsTable, property, (value, className) => authoredRows.get(className)?.guidance ?? animationFallbackGuidance(property, value)).map((row) => {
    const authored = authoredRows.get(row.className);
    return {
      ...row,
      preview: Boolean(authored),
      guidance: authored?.guidance ?? row.guidance,
      sampleClassName: authored?.sampleClassName,
      sampleLabel: authored?.sampleLabel,
      sampleStyle: authored?.sampleStyle,
    };
  });
}

function AnimationSamples({ rows }: { rows: readonly AnimationDemoRow[] }) {
  const previewRows = rows.filter((row) => row.preview);
  return (
    <div style={demoSampleGrid}>
      {previewRows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div style={{ ...stage, ...row.sampleStyle }}>
            <div className={row.sampleClassName ?? row.className} style={box}>
              {row.sampleLabel ?? sampleText(row.className)}
            </div>
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function ScrollDrivenSamples({ rows }: { rows: readonly AnimationDemoRow[] }) {
  const previewRows = rows.filter((row) => row.preview);
  return (
    <div style={demoSampleGrid}>
      {previewRows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div style={scrollStage}>
            <div className={row.sampleClassName ?? row.className} style={scrollRail}>
              <div style={{ ...scrollMarker, width: row.sampleLabel === "normal" || row.sampleLabel === "auto" ? "34%" : "70%" }} />
              <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{row.sampleLabel ?? sampleText(row.className)}</span>
            </div>
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function AnimationGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly AnimationDemoRow[]; children?: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`animations-${title}`}>
        {children ?? <AnimationSamples rows={rows} />}
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function AnimationDemo() {
  const rows = animationRows("animation", [
    { className: "animation:none", guidance: "The baseline reset: no keyframes run and any previous animation shorthand is cleared.", sampleLabel: "none" },
    { className: "animation:spin", guidance: "A named theme animation for continuous rotation; it emits the spin keyframes only when used.", sampleLabel: "spin" },
    { className: "animation:ping", guidance: "Scales outward and fades, useful for attention rings or live indicators.", sampleLabel: "ping" },
    { className: "animation:pulse", guidance: "Fades opacity in and out for subtle loading or attention states.", sampleLabel: "pulse" },
    { className: "animation:bounce", guidance: "Moves up and down repeatedly; useful when the motion itself should call attention.", sampleLabel: "bounce" },
    { className: "animation:flash", guidance: "Flashes opacity on and off once, a stronger attention-seeking motion.", sampleLabel: "flash" },
    { className: "animation:heart-beat", guidance: "Uses a named keyframes preset with a custom duration and easing from the theme.", sampleLabel: "heart" },
  ]);
  return <AnimationGuidedDemo title="animation" intro="The animation shorthand chooses a named theme animation or clears animation entirely." label="animation:" note="Use animation:<name> when the theme already defines the keyframes, duration, timing, and iteration behavior you want." rows={rows} />;
}

export function AnimationNameDemo() {
  const rows = animationRows("animation-name", [
    { className: "animation-name:none", guidance: "Detaches the element from keyframes; paired timing longhands have nothing to play.", sampleLabel: "none" },
    { className: "animation-name:spin", sampleClassName: "keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite", guidance: "Names the spin keyframes explicitly; pair it with keyframes:spin and timing longhands for full control.", sampleLabel: "spin" },
    { className: "animation-name:pulse", sampleClassName: "keyframes:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite", guidance: "Names a reusable keyframes block without using the all-in-one animation shorthand.", sampleLabel: "pulse" },
    { className: "animation-name:fade-in", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:infinite", guidance: "Targets custom-ident keyframes directly; useful when the animation name comes from your own keyframes.", sampleLabel: "fade" },
  ]);
  return <AnimationGuidedDemo title="animation-name" intro="animation-name chooses which @keyframes rule the element should play." label="animation-name:" note="Use animation-name when you want to separate the keyframes identity from duration, timing, iteration, and fill behavior." rows={rows} />;
}

export function AnimationDurationDemo() {
  const rows = animationRows("animation-duration", [
    { className: "animation-duration:200", sampleClassName: "animation:spin animation-duration:200", guidance: "Very quick motion; good for tiny feedback where the user should barely wait.", sampleLabel: "200" },
    { className: "animation-duration:300", sampleClassName: "animation:spin animation-duration:300", guidance: "A quick but still visible UI animation.", sampleLabel: "300" },
    { className: "animation-duration:500", sampleClassName: "animation:spin animation-duration:500", guidance: "A balanced duration for motion the user should notice.", sampleLabel: "500" },
    { className: "animation-duration:700", sampleClassName: "animation:spin animation-duration:700", guidance: "A slower motion that gives the eye more time to follow.", sampleLabel: "700" },
    { className: "animation-duration:1000", sampleClassName: "animation:spin animation-duration:1000", guidance: "One full second; use for deliberate, readable motion.", sampleLabel: "1000" },
  ]);
  return <AnimationGuidedDemo title="animation-duration" intro="animation-duration sets how long one animation cycle takes." label="animation-duration:" note="Bare numbers become milliseconds, so animation-duration:500 emits animation-duration: 500ms." rows={rows} />;
}

export function AnimationDelayDemo() {
  const rows = animationRows("animation-delay", [
    { className: "animation-delay:0", sampleClassName: "animation:flash animation-delay:0 animation-duration:1000", guidance: "The baseline: the first animation cycle starts immediately.", sampleLabel: "0" },
    { className: "animation-delay:200", sampleClassName: "animation:flash animation-delay:200 animation-duration:1000", guidance: "A tiny stagger for sequencing small UI pieces.", sampleLabel: "200" },
    { className: "animation-delay:300", sampleClassName: "animation:flash animation-delay:300 animation-duration:1000", guidance: "A short but noticeable wait before the first cycle starts.", sampleLabel: "300" },
    { className: "animation-delay:500", sampleClassName: "animation:flash animation-delay:500 animation-duration:1000", guidance: "Half a second; useful when staged motion should clearly follow earlier content.", sampleLabel: "500" },
    { className: "animation-delay:700", sampleClassName: "animation:flash animation-delay:700 animation-duration:1000", guidance: "A slower stagger for choreographed sequences.", sampleLabel: "700" },
    { className: "animation-delay:1000", sampleClassName: "animation:flash animation-delay:1000 animation-duration:1000", guidance: "Waits a full second before the first cycle; use sparingly.", sampleLabel: "1000" },
  ]);
  return <AnimationGuidedDemo title="animation-delay" intro="animation-delay waits before the first animation cycle starts." label="animation-delay:" note="Delay affects the start of the first cycle; it does not slow the cycle itself." rows={rows} />;
}

export function AnimationDirectionDemo() {
  const rows = animationRows("animation-direction", [
    { className: "animation-direction:normal", sampleClassName: "animation:spin animation-duration:1000 animation-direction:normal", guidance: "Each cycle plays from the first keyframe to the last.", sampleLabel: "normal" },
    { className: "animation-direction:reverse", sampleClassName: "animation:spin animation-duration:1000 animation-direction:reverse", guidance: "Each cycle plays from the last keyframe back to the first.", sampleLabel: "reverse" },
    { className: "animation-direction:alternate", sampleClassName: "animation:spin animation-duration:1000 animation-direction:alternate", guidance: "Odd cycles play forward, even cycles play backward.", sampleLabel: "alt" },
    { className: "animation-direction:alternate-reverse", sampleClassName: "animation:spin animation-duration:1000 animation-direction:alternate-reverse", guidance: "Odd cycles play backward, even cycles play forward.", sampleLabel: "alt-rev" },
  ]);
  return <AnimationGuidedDemo title="animation-direction" intro="animation-direction controls whether each keyframe cycle plays forward, backward, or alternates." label="animation-direction:" note="Direction changes the order of keyframes; duration and timing still control speed." rows={rows} />;
}

export function AnimationIterationCountDemo() {
  const rows = animationRows("animation-iteration-count", [
    { className: "animation-iteration:infinite", sampleClassName: "animation:ping animation-iteration:infinite", guidance: "Loops forever until another class or state stops it.", sampleLabel: "inf" },
    { className: "animation-iteration:1", sampleClassName: "animation:ping animation-iteration:1", guidance: "Runs once, then stops after the final cycle.", sampleLabel: "1" },
    { className: "animation-iteration:2", sampleClassName: "animation:ping animation-iteration:2", guidance: "Runs twice; useful for a bounded attention cue.", sampleLabel: "2" },
    { className: "animation-iteration:3", sampleClassName: "animation:ping animation-iteration:3", guidance: "Runs three cycles, then stops.", sampleLabel: "3" },
  ]);
  return <AnimationGuidedDemo title="animation-iteration-count" intro="animation-iteration-count sets how many cycles should play." label="animation-iteration:" note="Use a number for finite playback, or infinite for loading and ambient motion." rows={rows} />;
}

export function AnimationPlayStateDemo() {
  const rows = animationRows("animation-play-state", [
    { className: "animation-play:paused", sampleClassName: "animation:spin animation-play:paused", guidance: "Loads the animation but freezes it at its current position.", sampleLabel: "paused" },
    { className: "animation-play:running", sampleClassName: "animation:spin animation-play:running", guidance: "Lets the animation timeline advance normally.", sampleLabel: "run" },
  ]);
  return <AnimationGuidedDemo title="animation-play-state" intro="animation-play-state switches an existing animation between paused and running." label="animation-play:" note="Use play state for interactive pauses instead of removing the animation definition." rows={rows} />;
}

export function AnimationFillModeDemo() {
  const rows = animationRows("animation-fill-mode", [
    { className: "animation-fill:none", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:none", guidance: "The element does not keep keyframe styles before or after playback.", sampleLabel: "none" },
    { className: "animation-fill:forwards", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:forwards", guidance: "After the animation ends, the final keyframe styles remain applied.", sampleLabel: "forward" },
    { className: "animation-fill:backwards", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:backwards", guidance: "Before the animation starts, the first keyframe styles apply during the delay.", sampleLabel: "back" },
    { className: "animation-fill:both", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:both", guidance: "Combines backwards before playback and forwards after playback.", sampleLabel: "both" },
  ]);
  return <AnimationGuidedDemo title="animation-fill-mode" intro="animation-fill-mode decides whether keyframe styles apply before the first frame and after the last frame." label="animation-fill:" note="Fill mode is easiest to understand as before/after behavior around a finite animation." rows={rows} />;
}

export function AnimationTimingFunctionDemo() {
  const rows = animationRows("animation-timing-function", [
    { className: "animation-timing:linear", sampleClassName: "animation:bounce animation-timing:linear animation-duration:1000", guidance: "Moves at constant speed between keyframes.", sampleLabel: "linear" },
    { className: "animation-timing:ease", sampleClassName: "animation:bounce animation-timing:ease animation-duration:1000", guidance: "Uses the browser's default easing curve.", sampleLabel: "ease" },
    { className: "animation-timing:ease-in", sampleClassName: "animation:bounce animation-timing:ease-in animation-duration:1000", guidance: "Starts slowly and accelerates into the motion.", sampleLabel: "in" },
    { className: "animation-timing:ease-out", sampleClassName: "animation:bounce animation-timing:ease-out animation-duration:1000", guidance: "Starts quickly and slows as it finishes.", sampleLabel: "out" },
    { className: "animation-timing:ease-in-out", sampleClassName: "animation:bounce animation-timing:ease-in-out animation-duration:1000", guidance: "Starts and ends gently, with more speed in the middle.", sampleLabel: "in-out" },
    { className: "animation-timing:step-start", sampleClassName: "animation:bounce animation-timing:step-start animation-duration:1000", guidance: "Jumps at the start of each interval instead of interpolating smoothly.", sampleLabel: "start" },
    { className: "animation-timing:step-end", sampleClassName: "animation:bounce animation-timing:step-end animation-duration:1000", guidance: "Jumps at the end of each interval.", sampleLabel: "end" },
  ]);
  return <AnimationGuidedDemo title="animation-timing-function" intro="animation-timing-function controls the easing curve between keyframes." label="animation-timing:" note="Every sample uses the same animation and duration; only the pacing curve changes." rows={rows} />;
}

export function AnimationCompositionDemo() {
  const rows = animationRows("animation-composition", [
    { className: "animation-composition:replace", sampleClassName: "animation:spin animation-composition:replace", guidance: "The animated value replaces the element's underlying value.", sampleLabel: "replace" },
    { className: "animation-composition:add", sampleClassName: "animation:spin animation-composition:add", guidance: "Adds the animated effect onto the underlying value when the property supports addition.", sampleLabel: "add" },
    { className: "animation-composition:accumulate", sampleClassName: "animation:spin animation-composition:accumulate", guidance: "Accumulates repeated animated values instead of replacing them.", sampleLabel: "acc" },
  ]);
  return <AnimationGuidedDemo title="animation-composition" intro="animation-composition controls how animated values combine with the element's underlying value." label="animation-composition:" note="This is an advanced control; the visible result depends on which animated property is being composed." rows={rows} />;
}

export function AnimationTimelineDemo() {
  const rows = animationRows("animation-timeline", [
    { className: "animation-timeline:auto", sampleClassName: "animation:fade-in animation-timeline:auto", guidance: "The baseline: the animation uses the default document time timeline.", sampleLabel: "auto" },
    { className: "animation-timeline:none", sampleClassName: "animation:fade-in animation-timeline:none", guidance: "Detaches the animation from a timeline so it does not progress.", sampleLabel: "none" },
    { className: "animation-timeline:[scroll()]", sampleClassName: "animation:fade-in animation-timeline:[scroll()]", guidance: "Uses scroll-driven progress from the nearest scroller.", sampleLabel: "scroll()" },
    { className: "animation-timeline:[view()]", sampleClassName: "animation:fade-in animation-timeline:[view()]", guidance: "Uses a view timeline: progress is based on how the element enters and leaves the viewport.", sampleLabel: "view()" },
  ]);
  return (
    <AnimationGuidedDemo title="animation-timeline" intro="animation-timeline drives an animation from time, scroll progress, or view timeline progress." label="animation-timeline:" note="scroll() and view() are functions, so TeaCSS writes them in brackets." rows={rows}>
      <ScrollDrivenSamples rows={rows} />
    </AnimationGuidedDemo>
  );
}

export function AnimationRangeDemo() {
  const rows = animationRows("animation-range", [
    { className: "animation-range:normal", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range:normal", guidance: "The baseline: the animation attaches across the normal range of its timeline.", sampleLabel: "normal" },
    { className: "animation-range:[cover]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range:[cover]", guidance: "Maps playback while the target covers the timeline's subject area.", sampleLabel: "cover" },
    { className: "animation-range:[entry]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range:[entry]", guidance: "Maps playback to the entry phase as the element comes into view.", sampleLabel: "entry" },
    { className: "animation-range:[exit]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range:[exit]", guidance: "Maps playback to the exit phase as the element leaves view.", sampleLabel: "exit" },
  ]);
  return (
    <AnimationGuidedDemo title="animation-range" intro="animation-range sets the start and end range of a scroll-driven animation." label="animation-range:" note="Use range names such as cover, entry, and exit to describe which part of the scroll or view timeline drives playback." rows={rows}>
      <ScrollDrivenSamples rows={rows} />
    </AnimationGuidedDemo>
  );
}

export function AnimationRangeStartDemo() {
  const rows = animationRows("animation-range-start", [
    { className: "animation-range-start:normal", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-start:normal", guidance: "The baseline start point from the timeline's normal attachment range.", sampleLabel: "normal" },
    { className: "animation-range-start:[cover]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-start:[cover]", guidance: "Starts the attachment when the cover phase begins.", sampleLabel: "cover" },
    { className: "animation-range-start:[entry]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-start:[entry]", guidance: "Starts playback during the element's entry phase.", sampleLabel: "entry" },
    { className: "animation-range-start:[exit]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-start:[exit]", guidance: "Starts playback as the element begins its exit phase.", sampleLabel: "exit" },
  ]);
  return (
    <AnimationGuidedDemo title="animation-range-start" intro="animation-range-start sets only where a scroll-driven animation begins." label="animation-range-start:" note="Use this when only the start boundary needs to differ from the shorthand range." rows={rows}>
      <ScrollDrivenSamples rows={rows} />
    </AnimationGuidedDemo>
  );
}

export function AnimationRangeEndDemo() {
  const rows = animationRows("animation-range-end", [
    { className: "animation-range-end:normal", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-end:normal", guidance: "The baseline end point from the timeline's normal attachment range.", sampleLabel: "normal" },
    { className: "animation-range-end:[cover]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-end:[cover]", guidance: "Ends the attachment at the cover boundary.", sampleLabel: "cover" },
    { className: "animation-range-end:[entry]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-end:[entry]", guidance: "Ends playback at an entry-phase boundary.", sampleLabel: "entry" },
    { className: "animation-range-end:[exit]", sampleClassName: "animation:fade-in animation-timeline:[view()] animation-range-end:[exit]", guidance: "Ends playback at the exit phase boundary.", sampleLabel: "exit" },
  ]);
  return (
    <AnimationGuidedDemo title="animation-range-end" intro="animation-range-end sets only where a scroll-driven animation finishes." label="animation-range-end:" note="Pair range-start and range-end when the start and end boundaries need separate control." rows={rows}>
      <ScrollDrivenSamples rows={rows} />
    </AnimationGuidedDemo>
  );
}
