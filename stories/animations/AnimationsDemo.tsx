import type { ReactNode } from "react";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { type AnimationDemoRow, type AnimationExampleGroup, AnimationReplayGroup, AnimationStoryCanvas, animationGlobalKeywordRows, animationReferenceRow, animationRows, animationSampleReplayKey } from "./animationGuidance";

export { AnimationRangeDemo, AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo } from "./AnimationAuthoredDemo";

const animationStageClassName = "d:grid place-items:center min-h:[92px] min-w:[132px] outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] overflow:hidden";
const animationBoxClassName = "d:grid place-items:center w:[56px] h:[56px] text-color:white bg-color:teal-700 radius:2x font-family:mono font-size:[12px] font-weight:7x animation-play:paused@motion-reduce";

const sampleText = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

const animationSupportedRows = [
  animationReferenceRow("animation:$value", "animation:var(--value);", "Reads the full animation shorthand from a value-side CSS variable."),
  animationReferenceRow("animation:[spin_1s_linear_infinite]", "animation:spin 1s linear infinite;", "Uses bracket syntax for a complete one-off animation shorthand."),
] as const;

const animationNameSupportedRows = [
  animationReferenceRow("animation-name:$value", "animation-name:var(--value);", "Reads animation-name from a value-side CSS variable."),
  animationReferenceRow("animation-name:[fade-in,spin]", "animation-name:fade-in,spin;", "Uses bracket syntax for a comma-separated animation-name list."),
] as const;

const animationDurationSupportedRows = [
  animationReferenceRow("animation-duration:$value", "animation-duration:var(--value);", "Reads animation-duration from a value-side CSS variable."),
  animationReferenceRow("animation-duration:[2s]", "animation-duration:2s;", "Uses bracket syntax for an exact CSS time value."),
] as const;

const animationDelaySupportedRows = [animationReferenceRow("animation-delay:$value", "animation-delay:var(--value);", "Reads animation-delay from a value-side CSS variable."), animationReferenceRow("animation-delay:[-200ms]", "animation-delay:-200ms;", "Uses bracket syntax for a negative CSS time value.")] as const;

const animationTimingSupportedRows = [
  animationReferenceRow("animation-timing:$value", "animation-timing-function:var(--value);", "Reads animation-timing-function from a value-side CSS variable."),
  animationReferenceRow("animation-timing:[cubic-bezier(.2,0,.1,1)]", "animation-timing-function:cubic-bezier(.2,0,.1,1);", "Uses bracket syntax for a custom cubic-bezier easing function."),
] as const;

const animationIterationSupportedRows = [
  animationReferenceRow("animation-iteration:$value", "animation-iteration-count:var(--value);", "Reads animation-iteration-count from a value-side CSS variable."),
  animationReferenceRow("animation-iteration:[2.5]", "animation-iteration-count:2.5;", "Uses bracket syntax for a fractional iteration count."),
] as const;

const animationCompositionSupportedRows = [animationReferenceRow("animation-composition:$value", "animation-composition:var(--value);", "Reads animation-composition from a value-side CSS variable.")] as const;

function AnimationSamples({ rows }: { rows: readonly AnimationDemoRow[] }) {
  const previewRows = rows.filter((row) => row.preview);
  const replayableCount = previewRows.filter((row) => row.replayable).length;

  return (
    <AnimationReplayGroup replayableCount={replayableCount}>
      {(replayRun) =>
        previewRows.map((row) => (
          <LabeledSample key={row.className} label={row.className}>
            <div className={animationStageClassName} style={row.sampleStyle}>
              <div
                key={animationSampleReplayKey(row.className, Boolean(row.replayable), replayRun)}
                className={`${row.sampleClassName ?? row.className} ${animationBoxClassName}`}
                data-animation-replayable={row.replayable ? "" : undefined}
                data-animation-replay-stable={row.replayable ? undefined : ""}
                data-animation-run={row.replayable ? replayRun : undefined}
              >
                {row.sampleLabel ?? sampleText(row.className)}
              </div>
            </div>
          </LabeledSample>
        ))
      }
    </AnimationReplayGroup>
  );
}

function themeTokenValues(rows: readonly AnimationDemoRow[], exclude: readonly string[] = []) {
  const excluded = new Set(exclude);
  return rows.filter((row) => !excluded.has(row.value)).map((row) => row.value);
}

function AnimationGuidedDemo({
  cssKeywordValues,
  examplesNote,
  globalKeywordRows,
  groupNote,
  groupTitle,
  intro,
  property,
  referenceNote,
  rows,
  supportedFormRows,
  supportedFormValues,
  themeTokenValues,
}: {
  cssKeywordValues?: readonly string[];
  examplesNote: ReactNode;
  globalKeywordRows?: readonly ReturnType<typeof animationReferenceRow>[];
  groupNote: ReactNode;
  groupTitle: ReactNode;
  intro: ReactNode;
  property: string;
  referenceNote: ReactNode;
  rows: readonly AnimationDemoRow[];
  supportedFormRows?: readonly ReturnType<typeof animationReferenceRow>[];
  supportedFormValues?: readonly string[];
  themeTokenValues?: readonly string[];
}) {
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: groupTitle,
      note: groupNote,
      samples: [<AnimationSamples key="samples" rows={rows} />],
    },
  ];

  return (
    <AnimationStoryCanvas
      property={property}
      intro={intro}
      examplesNote={examplesNote}
      referenceNote={referenceNote}
      rows={rows}
      groups={groups}
      cssKeywordValues={cssKeywordValues}
      globalKeywordRows={globalKeywordRows}
      supportedFormRows={supportedFormRows}
      supportedFormValues={supportedFormValues}
      themeTokenValues={themeTokenValues}
    />
  );
}

export function AnimationDemo() {
  const rows = animationRows("animation", [
    { className: "animation:none", guidance: "The baseline reset: no keyframes run and any previous animation shorthand is cleared.", sampleLabel: "none" },
    { className: "animation:spin", guidance: "A named theme animation for continuous rotation; it emits the spin keyframes only when used.", sampleLabel: "spin" },
    { className: "animation:ping", guidance: "Scales outward and fades, useful for attention rings or live indicators.", sampleLabel: "ping" },
    { className: "animation:pulse", guidance: "Fades opacity in and out for subtle loading or attention states.", sampleLabel: "pulse" },
    { className: "animation:bounce", guidance: "Moves up and down repeatedly; useful when the motion itself should call attention.", sampleLabel: "bounce" },
    { className: "animation:flash", guidance: "Flashes opacity on and off once, a stronger attention-seeking motion.", replayable: true, sampleLabel: "flash" },
    { className: "animation:heart-beat", guidance: "Uses a named keyframes preset with a custom duration and easing from the theme.", replayable: true, sampleLabel: "heart" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation"
      intro="The animation shorthand chooses a named theme animation or clears animation entirely."
      examplesNote="Core animation forms: clearing animation, named theme animations, and full shorthand values."
      referenceNote="Theme animation tokens, CSS keywords, and TeaCSS-supported shorthand forms."
      rows={rows}
      cssKeywordValues={["none"]}
      themeTokenValues={themeTokenValues(rows, ["none"])}
      supportedFormRows={animationSupportedRows}
      groupTitle="Theme animation shorthands"
      groupNote="Use animation:<name> when the theme already defines the keyframes, duration, timing, and iteration behavior you want."
    />
  );
}

export function AnimationNameDemo() {
  const rows = animationRows("animation-name", [
    { className: "animation-name:none", guidance: "Detaches the element from keyframes; paired timing longhands have nothing to play.", sampleLabel: "none" },
    { className: "animation-name:spin", sampleClassName: "keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite", guidance: "Names the spin keyframes explicitly; pair it with keyframes:spin and timing longhands for full control.", sampleLabel: "spin" },
    { className: "animation-name:pulse", sampleClassName: "keyframes:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite", guidance: "Names a reusable keyframes block without using the all-in-one animation shorthand.", sampleLabel: "pulse" },
    { className: "animation-name:fade-in", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:infinite", guidance: "Targets custom-ident keyframes directly; useful when the animation name comes from your own keyframes.", sampleLabel: "fade" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-name"
      intro="animation-name chooses which @keyframes rule the element should play."
      examplesNote="Core animation-name forms: none, named keyframes, comma-separated names, and value-side variables."
      referenceNote="Theme keyframe-name tokens, CSS keywords, TeaCSS-supported forms, and global keywords."
      rows={rows}
      cssKeywordValues={["none"]}
      themeTokenValues={themeTokenValues(rows, ["none"])}
      supportedFormRows={animationNameSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-name", "animation-name")}
      groupTitle="Named keyframes"
      groupNote="Use animation-name when you want to separate the keyframes identity from duration, timing, iteration, and fill behavior."
    />
  );
}

export function AnimationDurationDemo() {
  const rows = animationRows("animation-duration", [
    { className: "animation-duration:200", sampleClassName: "animation:spin animation-duration:200", guidance: "Very quick motion; good for tiny feedback where the user should barely wait.", sampleLabel: "200" },
    { className: "animation-duration:300", sampleClassName: "animation:spin animation-duration:300", guidance: "A quick but still visible UI animation.", sampleLabel: "300" },
    { className: "animation-duration:500", sampleClassName: "animation:spin animation-duration:500", guidance: "A balanced duration for motion the user should notice.", sampleLabel: "500" },
    { className: "animation-duration:700", sampleClassName: "animation:spin animation-duration:700", guidance: "A slower motion that gives the eye more time to follow.", sampleLabel: "700" },
    { className: "animation-duration:1000", sampleClassName: "animation:spin animation-duration:1000", guidance: "One full second; use for deliberate, readable motion.", sampleLabel: "1000" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-duration"
      intro="animation-duration sets how long one animation cycle takes."
      examplesNote="Core animation-duration forms: theme duration tokens, exact CSS time values, and value-side variables."
      referenceNote="Theme duration tokens, TeaCSS-supported forms, and global keywords."
      rows={rows}
      themeTokenValues={themeTokenValues(rows)}
      supportedFormRows={animationDurationSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-duration", "animation-duration")}
      groupTitle="Theme duration tokens"
      groupNote="Bare numbers use the motion duration scale; animation-duration:500 emits a 500ms cycle."
    />
  );
}

export function AnimationDelayDemo() {
  const rows = animationRows("animation-delay", [
    { className: "animation-delay:0", sampleClassName: "animation:flash animation-delay:0 animation-duration:1000", guidance: "The baseline: the first animation cycle starts immediately.", replayable: true, sampleLabel: "0" },
    { className: "animation-delay:200", sampleClassName: "animation:flash animation-delay:200 animation-duration:1000", guidance: "A tiny stagger for sequencing small UI pieces.", replayable: true, sampleLabel: "200" },
    { className: "animation-delay:300", sampleClassName: "animation:flash animation-delay:300 animation-duration:1000", guidance: "A short but noticeable wait before the first cycle starts.", replayable: true, sampleLabel: "300" },
    { className: "animation-delay:500", sampleClassName: "animation:flash animation-delay:500 animation-duration:1000", guidance: "Half a second; useful when staged motion should clearly follow earlier content.", replayable: true, sampleLabel: "500" },
    { className: "animation-delay:700", sampleClassName: "animation:flash animation-delay:700 animation-duration:1000", guidance: "A slower stagger for choreographed sequences.", replayable: true, sampleLabel: "700" },
    { className: "animation-delay:1000", sampleClassName: "animation:flash animation-delay:1000 animation-duration:1000", guidance: "Waits a full second before the first cycle; use sparingly.", replayable: true, sampleLabel: "1000" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-delay"
      intro="animation-delay waits before the first animation cycle starts."
      examplesNote="Core animation-delay forms: theme delay tokens, exact CSS time values, and value-side variables."
      referenceNote="Theme delay tokens, TeaCSS-supported forms, and global keywords."
      rows={rows}
      themeTokenValues={themeTokenValues(rows)}
      supportedFormRows={animationDelaySupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-delay", "animation-delay")}
      groupTitle="Theme delay tokens"
      groupNote="Delay affects the start of the first cycle; it does not slow the cycle itself."
    />
  );
}

export function AnimationDirectionDemo() {
  const rows = animationRows("animation-direction", [
    { className: "animation-direction:normal", sampleClassName: "animation:spin animation-duration:1000 animation-direction:normal", guidance: "Each cycle plays from the first keyframe to the last.", sampleLabel: "normal" },
    { className: "animation-direction:reverse", sampleClassName: "animation:spin animation-duration:1000 animation-direction:reverse", guidance: "Each cycle plays from the last keyframe back to the first.", sampleLabel: "reverse" },
    { className: "animation-direction:alternate", sampleClassName: "animation:spin animation-duration:1000 animation-direction:alternate", guidance: "Odd cycles play forward, even cycles play backward.", sampleLabel: "alt" },
    { className: "animation-direction:alternate-reverse", sampleClassName: "animation:spin animation-duration:1000 animation-direction:alternate-reverse", guidance: "Odd cycles play backward, even cycles play forward.", sampleLabel: "alt-rev" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-direction"
      intro="animation-direction controls whether each keyframe cycle plays forward, backward, or alternates."
      examplesNote="Core animation-direction forms: normal, reverse, alternate, and alternate-reverse."
      referenceNote="CSS keywords and global keywords for animation-direction."
      rows={rows}
      cssKeywordValues={["normal", "reverse", "alternate", "alternate-reverse"]}
      globalKeywordRows={animationGlobalKeywordRows("animation-direction", "animation-direction")}
      groupTitle="CSS keywords"
      groupNote="Direction changes the order of keyframes; duration and timing still control speed."
    />
  );
}

export function AnimationIterationCountDemo() {
  const rows = animationRows("animation-iteration-count", [
    { className: "animation-iteration:infinite", sampleClassName: "animation:ping animation-iteration:infinite", guidance: "Loops forever until another class or state stops it.", sampleLabel: "inf" },
    { className: "animation-iteration:1", sampleClassName: "animation:ping animation-iteration:1", guidance: "Runs once, then stops after the final cycle.", replayable: true, sampleLabel: "1" },
    { className: "animation-iteration:2", sampleClassName: "animation:ping animation-iteration:2", guidance: "Runs twice; useful for a bounded attention cue.", replayable: true, sampleLabel: "2" },
    { className: "animation-iteration:3", sampleClassName: "animation:ping animation-iteration:3", guidance: "Runs three cycles, then stops.", replayable: true, sampleLabel: "3" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-iteration-count"
      intro="animation-iteration-count sets how many cycles should play."
      examplesNote="Core animation-iteration forms: infinite loops, finite counts, fractional counts, and variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-iteration-count."
      rows={rows}
      cssKeywordValues={["infinite"]}
      supportedFormRows={animationIterationSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-iteration", "animation-iteration-count")}
      groupTitle="Loop count"
      groupNote="Use a number for finite playback, or infinite for loading and ambient motion."
    />
  );
}

export function AnimationPlayStateDemo() {
  const rows = animationRows("animation-play-state", [
    { className: "animation-play:paused", sampleClassName: "animation:spin animation-play:paused", guidance: "Loads the animation but freezes it at its current position.", sampleLabel: "paused" },
    { className: "animation-play:running", sampleClassName: "animation:spin animation-play:running", guidance: "Lets the animation timeline advance normally.", sampleLabel: "run" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-play-state"
      intro="animation-play-state switches an existing animation between paused and running."
      examplesNote="Core animation-play-state forms: paused and running."
      referenceNote="CSS keywords and global keywords for animation-play-state."
      rows={rows}
      cssKeywordValues={["paused", "running"]}
      globalKeywordRows={animationGlobalKeywordRows("animation-play", "animation-play-state")}
      groupTitle="CSS keywords"
      groupNote="Use play state for interactive pauses instead of removing the animation definition."
    />
  );
}

export function AnimationFillModeDemo() {
  const rows = animationRows("animation-fill-mode", [
    { className: "animation-fill:none", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:none", guidance: "The element does not keep keyframe styles before or after playback.", replayable: true, sampleLabel: "none" },
    { className: "animation-fill:forwards", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:forwards", guidance: "After the animation ends, the final keyframe styles remain applied.", replayable: true, sampleLabel: "forward" },
    { className: "animation-fill:backwards", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:backwards", guidance: "Before the animation starts, the first keyframe styles apply during the delay.", replayable: true, sampleLabel: "back" },
    { className: "animation-fill:both", sampleClassName: "keyframes:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:both", guidance: "Combines backwards before playback and forwards after playback.", replayable: true, sampleLabel: "both" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-fill-mode"
      intro="animation-fill-mode decides whether keyframe styles apply before the first frame and after the last frame."
      examplesNote="Core animation-fill forms: none, forwards, backwards, and both."
      referenceNote="CSS keywords and global keywords for animation-fill-mode."
      rows={rows}
      cssKeywordValues={["none", "forwards", "backwards", "both"]}
      globalKeywordRows={animationGlobalKeywordRows("animation-fill", "animation-fill-mode")}
      groupTitle="CSS keywords"
      groupNote="Fill mode is easiest to understand as before and after behavior around a finite animation."
    />
  );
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
  return (
    <AnimationGuidedDemo
      property="animation-timing-function"
      intro="animation-timing-function controls the easing curve between keyframes."
      examplesNote="Core animation-timing forms: CSS timing keywords, custom easing functions, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-timing-function."
      rows={rows}
      cssKeywordValues={["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"]}
      supportedFormRows={animationTimingSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-timing", "animation-timing-function")}
      groupTitle="CSS timing keywords"
      groupNote="Every sample uses the same animation and duration; only the pacing curve changes."
    />
  );
}

export function AnimationCompositionDemo() {
  const rows = animationRows("animation-composition", [
    { className: "animation-composition:replace", sampleClassName: "animation:spin animation-composition:replace", guidance: "The animated value replaces the element's underlying value.", sampleLabel: "replace" },
    { className: "animation-composition:add", sampleClassName: "animation:spin animation-composition:add", guidance: "Adds the animated effect onto the underlying value when the property supports addition.", sampleLabel: "add" },
    { className: "animation-composition:accumulate", sampleClassName: "animation:spin animation-composition:accumulate", guidance: "Accumulates repeated animated values instead of replacing them.", sampleLabel: "acc" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-composition"
      intro="animation-composition controls how animated values combine with the element's underlying value."
      examplesNote="Core animation-composition forms: replace, add, accumulate, variables, and global keywords."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-composition."
      rows={rows}
      cssKeywordValues={["replace", "add", "accumulate"]}
      supportedFormRows={animationCompositionSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-composition", "animation-composition")}
      groupTitle="CSS keywords"
      groupNote="This is an advanced control; the visible result depends on which animated property is being composed."
    />
  );
}
