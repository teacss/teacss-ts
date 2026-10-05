import { LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { motionTimingThemeValues } from "@teacss/storybooks/standard/motionTiming";
import type { ReactNode } from "react";
import { animation as animationTheme } from "../../../packages-presets/preset-standard/src/themes/animation";
import { animationThemeSourceTokens } from "./AnimationTheme.source";
import { type AnimationDemoRow, type AnimationExampleGroup, AnimationReplayGroup, AnimationStoryCanvas, animationGlobalKeywordRows, animationReferenceRow, animationRows, animationSampleReplayKey } from "./animationGuidance";

export { AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo } from "./AnimationAuthoredDemo";

const animationStageClassName = "d:grid place-items:center min-h:[92px] min-w:[132px] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] overflow:hidden";
const animationBoxClassName = "d:grid place-items:center w:[56px] h:[56px] text-color:primary-100 bg-color:primary-900 rd:2x font-family:mono font-size:[12px] font-weight:7x animation-play:paused!@motion-reduce";
const infiniteThemeAnimationNames = new Set(
  Object.entries(animationTheme.iterations)
    .filter(([, iteration]) => String(iteration).includes("infinite"))
    .map(([name]) => name),
);
const featuredAnimationGuidance: Readonly<Record<string, string>> = {
  spin: "A continuous rotation that emits the spin keyframes only when used.",
  ping: "Scales outward and fades, useful for attention rings or live indicators.",
  pulse: "Fades opacity in and out for subtle loading or attention states.",
  bounce: "Moves up and down repeatedly when motion itself should call attention.",
  flash: "Flashes opacity on and off once for a stronger attention cue.",
  "heart-beat": "Uses a custom duration and easing from the theme for a heartbeat effect.",
};

const sampleText = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

const themeAnimationSampleLabel = (name: string) =>
  name.length <= 8
    ? name
    : name
        .split("-")
        .map((part) => part[0])
        .join("")
        .slice(0, 5);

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

function AnimationSamples({ rows, playbackControls = true }: { rows: readonly AnimationDemoRow[]; playbackControls?: boolean }) {
  const previewRows = rows.filter((row) => row.preview);
  const replayableCount = previewRows.filter((row) => row.replayable).length;
  const samples = (replayRun: number, paused: boolean) =>
    previewRows.map((row) => (
      <LabeledSample key={row.className} label={row.className}>
        <div className={animationStageClassName}>
          <div
            key={animationSampleReplayKey(row.className, Boolean(row.replayable), replayRun)}
            className={`${row.sampleClassName ?? row.className} ${animationBoxClassName} ${paused ? "animation-play:paused!" : ""}`}
            data-animation-replayable={row.replayable ? "" : undefined}
            data-animation-replay-stable={row.replayable ? undefined : ""}
            data-animation-run={row.replayable ? replayRun : undefined}
          >
            {row.sampleLabel ?? sampleText(row.className)}
          </div>
        </div>
      </LabeledSample>
    ));

  if (!playbackControls) return samples(0, false);

  return <AnimationReplayGroup replayableCount={replayableCount}>{samples}</AnimationReplayGroup>;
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
  playbackControls,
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
  playbackControls?: boolean;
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
      samples: [<AnimationSamples key="samples" rows={rows} playbackControls={playbackControls} />],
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
    ...animationThemeSourceTokens.map((className) => {
      const name = className.slice("animation:".length);
      return {
        className,
        guidance: featuredAnimationGuidance[name] ?? `Runs the ${name} theme animation and emits its keyframes on demand.`,
        replayable: !infiniteThemeAnimationNames.has(name),
        sampleLabel: themeAnimationSampleLabel(name),
      };
    }),
  ]);
  return (
    <AnimationGuidedDemo
      property="animation"
      intro="The animation shorthand chooses a named theme animation or clears animation entirely."
      examplesNote="Core animation forms: clearing animation, every named theme animation, and full shorthand values."
      referenceNote="Theme animation tokens, CSS keywords, and TeaCSS-supported shorthand forms."
      rows={rows}
      cssKeywordValues={["none"]}
      themeTokenValues={themeTokenValues(rows, ["none"])}
      supportedFormRows={animationSupportedRows}
      groupTitle="Theme animation shorthands"
      groupNote="Every theme animation is shown here. Use animation:<name> when the theme already defines the keyframes, duration, timing, and iteration behavior you want."
    />
  );
}

export function AnimationNameDemo() {
  const rows = animationRows("animation-name", [
    { className: "animation-name:none", guidance: "Detaches the element from keyframes; paired timing longhands have nothing to play.", sampleLabel: "none" },
    {
      className: "animation-name:spin",
      sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite",
      guidance: "References the already-defined spin keyframes. This preview uses animation:spin to make the theme resource available.",
      sampleLabel: "spin",
    },
    { className: "animation-name:pulse", sampleClassName: "animation:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite", guidance: "References reusable pulse keyframes; animation:pulse provides the theme resource used by this preview.", sampleLabel: "pulse" },
    { className: "animation-name:fade-in", sampleClassName: "animation:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:infinite", guidance: "References the fade-in keyframes while the explicit longhands independently control playback.", sampleLabel: "fade" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-name"
      intro="animation-name chooses which @keyframes rule the element should play."
      examplesNote="Core animation-name forms: none, named keyframes, comma-separated names, and value-side variables."
      referenceNote="Named animation identifiers, CSS keywords, TeaCSS-supported forms, and global keywords."
      rows={rows}
      cssKeywordValues={["none"]}
      themeTokenValues={themeTokenValues(rows, ["none"])}
      supportedFormRows={animationNameSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-name", "animation-name")}
      groupTitle="Named keyframe references"
      groupNote="animation-name only selects an already-defined @keyframes resource. Define raw keyframes at the stylesheet top level, or use a named animation:<name> utility when TeaCSS should emit theme keyframes."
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
      examplesNote="Core animation-duration forms: Bare millisecond values, auto, exact CSS time values, and value-side variables."
      referenceNote="Bare millisecond values, TeaCSS-supported forms, and global keywords."
      rows={rows}
      supportedFormRows={animationDurationSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-duration", "animation-duration")}
      groupTitle="Millisecond values"
      groupNote="Bare numeric values emit milliseconds directly; animation-duration:500 emits a 500ms cycle."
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
      examplesNote="Core animation-delay forms: Bare millisecond values, exact CSS time values, and value-side variables."
      referenceNote="Bare millisecond values, TeaCSS-supported forms, and global keywords."
      rows={rows}
      supportedFormRows={animationDelaySupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-delay", "animation-delay")}
      groupTitle="Millisecond values"
      groupNote="Delay affects the start of the first cycle; it does not slow the cycle itself."
    />
  );
}

export function AnimationDirectionDemo() {
  const rows = animationRows("animation-direction", [
    { className: "animation-direction:normal", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-direction:normal", guidance: "Each cycle plays from the first keyframe to the last.", sampleLabel: "normal" },
    { className: "animation-direction:reverse", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-direction:reverse", guidance: "Each cycle plays from the last keyframe back to the first.", sampleLabel: "reverse" },
    { className: "animation-direction:alternate", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-direction:alternate", guidance: "Odd cycles play forward, even cycles play backward.", sampleLabel: "alt" },
    { className: "animation-direction:alternate-reverse", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-direction:alternate-reverse", guidance: "Odd cycles play backward, even cycles play forward.", sampleLabel: "alt-rev" },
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
    { className: "animation-play:paused", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:paused", guidance: "Loads the animation but freezes it at its current position.", sampleLabel: "paused" },
    { className: "animation-play:running", sampleClassName: "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:running", guidance: "Lets the animation timeline advance normally.", sampleLabel: "run" },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-play-state"
      playbackControls={false}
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
    { className: "animation-fill:none", sampleClassName: "opacity:25 animation:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:none", guidance: "Returns to the underlying 25% opacity after playback.", replayable: true, sampleLabel: "none" },
    { className: "animation-fill:forwards", sampleClassName: "opacity:25 animation:fade-in animation-name:fade-in animation-duration:1000 animation-iteration:1 animation-fill:forwards", guidance: "Keeps the final fully opaque keyframe after playback.", replayable: true, sampleLabel: "forward" },
    { className: "animation-fill:backwards", sampleClassName: "opacity:25 animation:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:backwards", guidance: "Uses the transparent first frame during the delay, then returns to 25% opacity.", replayable: true, sampleLabel: "back" },
    { className: "animation-fill:both", sampleClassName: "opacity:25 animation:fade-in animation-name:fade-in animation-duration:1000 animation-delay:500 animation-fill:both", guidance: "Uses the first frame during the delay and keeps the fully opaque final frame.", replayable: true, sampleLabel: "both" },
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
    { className: "animation-timing:linear", sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:linear animation-duration:1400 animation-iteration:1 animation-fill:both", guidance: "Moves at constant speed between keyframes.", replayable: true, sampleLabel: "linear" },
    { className: "animation-timing:ease", sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:ease animation-duration:1400 animation-iteration:1 animation-fill:both", guidance: "Uses the browser's default easing curve.", replayable: true, sampleLabel: "ease" },
    { className: "animation-timing:ease-in", sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:ease-in animation-duration:1400 animation-iteration:1 animation-fill:both", guidance: "Starts slowly and accelerates into the motion.", replayable: true, sampleLabel: "in" },
    { className: "animation-timing:ease-out", sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:ease-out animation-duration:1400 animation-iteration:1 animation-fill:both", guidance: "Starts quickly and slows as it finishes.", replayable: true, sampleLabel: "out" },
    {
      className: "animation-timing:ease-in-out",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:ease-in-out animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Starts and ends gently, with more speed in the middle.",
      replayable: true,
      sampleLabel: "in-out",
    },
    {
      className: "animation-timing:step-start",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:step-start animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Jumps at the start of each interval instead of interpolating smoothly.",
      replayable: true,
      sampleLabel: "start",
    },
    { className: "animation-timing:step-end", sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:step-end animation-duration:1400 animation-iteration:1 animation-fill:both", guidance: "Jumps at the end of each interval.", replayable: true, sampleLabel: "end" },
    {
      className: "animation-timing:accelerate",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:accelerate animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Uses the accelerating theme curve through --timing-accelerate.",
      replayable: true,
      sampleLabel: "accelerate",
    },
    {
      className: "animation-timing:decelerate",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:decelerate animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Uses the decelerating theme curve through --timing-decelerate.",
      replayable: true,
      sampleLabel: "decelerate",
    },
    {
      className: "animation-timing:smooth",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:smooth animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Uses the emphasized smooth theme curve through --timing-smooth.",
      replayable: true,
      sampleLabel: "smooth",
    },
    {
      className: "animation-timing:tooltip",
      sampleClassName: "animation:slide-in-up animation-name:slide-in-up animation-timing:tooltip animation-duration:1400 animation-iteration:1 animation-fill:both",
      guidance: "Uses the fast entrance theme curve through --timing-tooltip.",
      replayable: true,
      sampleLabel: "tooltip",
    },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-timing-function"
      intro="animation-timing-function controls the easing curve between keyframes."
      examplesNote="Core animation-timing forms: CSS timing keywords, custom easing functions, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-timing-function."
      rows={rows}
      cssKeywordValues={["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"]}
      themeTokenValues={motionTimingThemeValues}
      supportedFormRows={animationTimingSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-timing", "animation-timing-function")}
      groupTitle="CSS keywords and theme timing tokens"
      groupNote="Every sample uses the same animation and duration; only the pacing curve changes. Theme tokens remain visible beside their CSS keyword counterparts."
    />
  );
}

export function AnimationCompositionDemo() {
  const rows = animationRows("animation-composition", [
    {
      className: "animation-composition:replace",
      sampleClassName: "transform:[scale(.75)] animation:ping animation-name:ping animation-duration:1000 animation-delay:-500 animation-iteration:1 animation-fill:both animation-play:paused animation-composition:replace",
      guidance: "At the fixed midpoint, the animated scale replaces the underlying 0.75 scale.",
      sampleLabel: "replace",
    },
    {
      className: "animation-composition:add",
      sampleClassName: "transform:[scale(.75)] animation:ping animation-name:ping animation-duration:1000 animation-delay:-500 animation-iteration:1 animation-fill:both animation-play:paused animation-composition:add",
      guidance: "At the same midpoint, the animated transform is added after the underlying scale.",
      sampleLabel: "add",
    },
    {
      className: "animation-composition:accumulate",
      sampleClassName: "transform:[scale(.75)] animation:ping animation-name:ping animation-duration:1000 animation-delay:-500 animation-iteration:1 animation-fill:both animation-play:paused animation-composition:accumulate",
      guidance: "At the same midpoint, transform parameters accumulate with the underlying scale.",
      sampleLabel: "acc",
    },
  ]);
  return (
    <AnimationGuidedDemo
      property="animation-composition"
      playbackControls={false}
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
