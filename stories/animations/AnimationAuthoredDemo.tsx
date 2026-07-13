import type { ReactNode } from "react";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { type AnimationDemoRow, type AnimationExampleGroup, AnimationReplayGroup, AnimationStoryCanvas, animationGlobalKeywordRows, animationReferenceRow, animationRows, animationSampleReplayKey } from "./animationGuidance";

const authoredFrameClassName = `${ruleFrameClassName} box-sizing:border p:[10px]`;
const motionStageClassName = `${authoredFrameClassName} w:[220px] min-h:[126px] d:grid gap:2x align-content:center justify-items:center overflow:hidden`;
const motionLabelClassName = "text-color:[color-mix(in_oklab,currentColor_58%,transparent)] font-size:[12px]";
const motionBoxBaseClassName = "d:grid place-items:center text-color:white bg-color:teal-700 font-family:mono font-size:[12px] font-weight:7x animation-play:paused!@motion-reduce";
const timelineSceneClassName = `${authoredFrameClassName} w:[300px] d:grid gap:[10px]`;
const timelineHeaderClassName = "d:flex justify-content:between gap:2x";
const scrollViewportClassName = "h:[164px] overflow-y:auto overscroll-y:contain d:grid justify-items:center bg-color:[color-mix(in_oklab,#0f766e_8%,transparent)] outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)]";
const scrollSpacerClassName = "h:[112px] w:full d:grid place-items:center text-color:[color-mix(in_oklab,currentColor_48%,transparent)] font-size:[11px]";

function MotionStage({ className, label, children }: { className: string; label: ReactNode; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <div className={`${className} ${motionStageClassName}`}>
        {children}
        <span className={motionLabelClassName}>{label}</span>
      </div>
    </LabeledSample>
  );
}

function MotionBox({ children, className = "", compact = false, scrollTarget = false }: { children: ReactNode; className?: string; compact?: boolean; scrollTarget?: boolean }) {
  return (
    <div className={`${className} ${motionBoxBaseClassName} ${compact ? "w:[42px] h:[42px]" : "w:[58px] h:[58px]"}`} data-scroll-animation-target={scrollTarget ? "" : undefined}>
      {children}
    </div>
  );
}

function ScrollDrivenScene({ className, title, kind, progressSource = "scroll" }: { className: string; title: string; kind: string; progressSource?: "time" | "detached" | "scroll" }) {
  const durationClassName = progressSource === "time" ? "animation-duration:1600 animation-direction:alternate animation-iteration:infinite" : progressSource === "detached" ? "animation-duration:1600" : "animation-duration:auto";
  const instruction = progressSource === "time" ? "Time advances automatically; scrolling does not drive this target." : progressSource === "detached" ? "No timeline advances this target; scrolling does not change it." : "The target owns the timeline and range classes; scroll this frame to drive it.";

  return (
    <LabeledSample label={className}>
      <div className={timelineSceneClassName}>
        <div className={timelineHeaderClassName}>
          <strong>{title}</strong>
          <span className={motionLabelClassName}>{kind}</span>
        </div>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: this overflow region must be keyboard-scrollable. */}
        <section className={scrollViewportClassName} tabIndex={0} aria-label={`${title}; scroll to inspect animation progress`}>
          <span className={scrollSpacerClassName}>scroll down</span>
          <MotionBox className={`keyframes:fade-in animation-name:fade-in ${durationClassName} ${className} animation-fill:both`} compact scrollTarget>
            fade
          </MotionBox>
          <span className={scrollSpacerClassName}>scroll up</span>
        </section>
        <span className={motionLabelClassName}>{instruction}</span>
      </div>
    </LabeledSample>
  );
}

function themeTokenValues(rows: readonly AnimationDemoRow[]) {
  return rows.map((row) => row.value);
}

const animationTimelineSupportedRows = [
  animationReferenceRow("animation-timeline:$value", "animation-timeline:var(--value);", "Reads animation-timeline from a value-side CSS variable."),
  animationReferenceRow("animation-timeline:[scroll(root)]", "animation-timeline:scroll(root);", "Uses bracket syntax for an explicit scroll() timeline source."),
] as const;

const animationRangeSupportedRows = [
  animationReferenceRow("animation-range:$value", "animation-range:var(--value);", "Reads animation-range from a value-side CSS variable."),
  animationReferenceRow("animation-range:[entry_20%_exit_80%]", "animation-range:entry 20% exit 80%;", "Uses bracket syntax for a full range with explicit entry and exit offsets."),
] as const;

const animationRangeStartSupportedRows = [
  animationReferenceRow("animation-range-start:$value", "animation-range-start:var(--value);", "Reads animation-range-start from a value-side CSS variable."),
  animationReferenceRow("animation-range-start:[entry_20%]", "animation-range-start:entry 20%;", "Uses bracket syntax for an explicit entry start offset."),
] as const;

const animationRangeEndSupportedRows = [
  animationReferenceRow("animation-range-end:$value", "animation-range-end:var(--value);", "Reads animation-range-end from a value-side CSS variable."),
  animationReferenceRow("animation-range-end:[exit_80%]", "animation-range-end:exit 80%;", "Uses bracket syntax for an explicit exit end offset."),
] as const;

export function KeyframesDemo() {
  const rows = animationRows("keyframes", [
    { className: "keyframes:spin", guidance: "Defines named keyframes for continuous rotation, then pairs them with animation-name and timing longhands.", sampleLabel: "spin" },
    { className: "keyframes:pulse", guidance: "Defines opacity keyframes for soft loading and attention states.", sampleLabel: "pulse" },
    { className: "keyframes:slide-in-up", guidance: "Defines entrance keyframes that can be reused by named animation utilities.", sampleLabel: "slide" },
    { className: "keyframes:fade-in", guidance: "Defines a simple fade used by view and scroll driven demos.", sampleLabel: "fade" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "Theme keyframes",
      note: "Use keyframes:<name> to emit a reusable @keyframes block, then pair it with animation-name and timing longhands when you need manual composition.",
      samples: [
        <AnimationReplayGroup key="keyframes-replay" replayableCount={2}>
          {(replayRun, paused) => [
            <MotionStage key="spin" className="keyframes:spin" label="named keyframes">
              <MotionBox className={`keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:paused!@motion-reduce ${paused ? "animation-play:paused!" : ""}`}>spin</MotionBox>
            </MotionStage>,
            <MotionStage key="pulse" className="keyframes:pulse" label="opacity pulse">
              <MotionBox className={`keyframes:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite animation-play:paused!@motion-reduce ${paused ? "animation-play:paused!" : ""}`}>pulse</MotionBox>
            </MotionStage>,
            <MotionStage key="slide" className="keyframes:slide-in-up" label="entrance motion">
              <MotionBox key={animationSampleReplayKey("keyframes:slide-in-up", true, replayRun)} className={`keyframes:slide-in-up animation-name:slide-in-up animation-duration:700 animation-fill:both animation-play:paused!@motion-reduce ${paused ? "animation-play:paused!" : ""}`}>
                slide
              </MotionBox>
            </MotionStage>,
            <MotionStage key="fade" className="keyframes:fade-in" label="fade motion">
              <MotionBox key={animationSampleReplayKey("keyframes:fade-in", true, replayRun)} className={`keyframes:fade-in animation-name:fade-in animation-duration:700 animation-fill:both animation-play:paused!@motion-reduce ${paused ? "animation-play:paused!" : ""}`}>
                fade
              </MotionBox>
            </MotionStage>,
          ]}
        </AnimationReplayGroup>,
      ],
    },
  ];

  return (
    <AnimationStoryCanvas
      property="keyframes"
      intro="Exposes named @keyframes blocks that animation-name or animation utilities can play."
      examplesNote="Core keyframes forms: named theme keyframes used directly with animation longhands."
      referenceNote="Theme keyframe tokens for the generated @keyframes surface."
      rows={rows}
      groups={groups}
      themeTokenValues={themeTokenValues(rows)}
    />
  );
}

export function AnimationTimelineDemo() {
  const rows = animationRows("animation-timeline", [
    { className: "animation-timeline:auto", guidance: "Uses the ordinary document time timeline.", sampleLabel: "auto" },
    { className: "animation-timeline:none", guidance: "Detaches the animation from a timeline, so it has no progress source.", sampleLabel: "none" },
    { className: "animation-timeline:[scroll()]", guidance: "Maps animation progress to a scroll container.", sampleLabel: "scroll()" },
    { className: "animation-timeline:[view()]", guidance: "Maps animation progress to how the element enters and leaves the viewport.", sampleLabel: "view()" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keywords",
      note: "auto uses the default document time timeline. none detaches the animation from any progress source.",
      samples: [<ScrollDrivenScene key="auto" className="animation-timeline:auto" title="time timeline" kind="auto" progressSource="time" />, <ScrollDrivenScene key="none" className="animation-timeline:none" title="no active timeline" kind="none" progressSource="detached" />],
    },
    {
      title: "Supported forms",
      note: "Use bracket syntax for timeline functions such as scroll() and view().",
      samples: [
        <div key="scroll" className="d:grid gap:2x">
          <ScrollDrivenScene className="animation-timeline:[scroll()]" title="scroll progress" kind="scroll()" />
          <BrowserGatedCssNote property="animation-timeline" value="scroll()" effect="guaranteed live scroll-driven animation support" />
        </div>,
        <ScrollDrivenScene key="view" className="animation-timeline:[view()]" title="view timeline" kind="view()" />,
      ],
    },
  ];

  return (
    <AnimationStoryCanvas
      property="animation-timeline"
      intro="Drives animation progress from document time, scroll progress, or a view timeline."
      examplesNote="Core animation-timeline forms: CSS timeline keywords, scroll() and view() functions, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-timeline."
      rows={rows}
      groups={groups}
      cssKeywordValues={["auto", "none"]}
      supportedFormRows={animationTimelineSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-timeline", "animation-timeline")}
    />
  );
}

export function AnimationRangeDemo() {
  const rows = animationRows("animation-range", [
    { className: "animation-range:normal", guidance: "Uses the timeline's normal attachment range.", sampleLabel: "normal" },
    { className: "animation-range:cover", guidance: "Maps playback across the full view-progress range, from the subject first entering the visibility range until it fully exits.", sampleLabel: "cover" },
    { className: "animation-range:contain", guidance: "Maps playback across the interval where the subject is fully contained by, or fully covers, the view-progress visibility range.", sampleLabel: "contain" },
    { className: "animation-range:entry", guidance: "Maps playback to the entry phase as the target comes into view.", sampleLabel: "entry" },
    { className: "animation-range:exit", guidance: "Maps playback to the exit phase as the target leaves view.", sampleLabel: "exit" },
    { className: "animation-range:entry-crossing", guidance: "Maps playback across the entry-side crossing interval.", sampleLabel: "entry-x" },
    { className: "animation-range:exit-crossing", guidance: "Maps playback across the exit-side crossing interval.", sampleLabel: "exit-x" },
    { className: "animation-range:scroll", guidance: "Maps playback to the full scroll range of the scroll container underlying the view-progress timeline.", sampleLabel: "scroll" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the timeline's default attachment range.",
      samples: [<ScrollDrivenScene key="normal" className="animation-timeline:[view()] animation-range:normal" title="normal range" kind="default attachment" />],
    },
    {
      title: "Supported forms",
      note: "Standard named ranges use bare values. Use bracket syntax only when adding explicit offsets or complete start/end combinations.",
      samples: [
        <ScrollDrivenScene key="cover" className="animation-timeline:[view()] animation-range:cover" title="cover phase" kind="cover" />,
        <ScrollDrivenScene key="contain" className="animation-timeline:[view()] animation-range:contain" title="contain phase" kind="contain" />,
        <ScrollDrivenScene key="entry" className="animation-timeline:[view()] animation-range:entry" title="entry phase" kind="entry" />,
        <ScrollDrivenScene key="exit" className="animation-timeline:[view()] animation-range:exit" title="exit phase" kind="exit" />,
        <ScrollDrivenScene key="entry-crossing" className="animation-timeline:[view()] animation-range:entry-crossing" title="entry crossing" kind="entry-crossing" />,
        <ScrollDrivenScene key="exit-crossing" className="animation-timeline:[view()] animation-range:exit-crossing" title="exit crossing" kind="exit-crossing" />,
        <ScrollDrivenScene key="scroll" className="animation-timeline:[view()] animation-range:scroll" title="scroll-container range" kind="scroll" />,
      ],
    },
  ];

  return (
    <AnimationStoryCanvas
      property="animation-range"
      intro="Sets the start and end range for a scroll-driven or view-driven animation."
      examplesNote="Core animation-range forms: normal, named range phases, explicit offsets, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-range."
      rows={rows}
      groups={groups}
      cssKeywordValues={["normal"]}
      supportedFormRows={animationRangeSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-range", "animation-range")}
    />
  );
}

export function AnimationRangeStartDemo() {
  const rows = animationRows("animation-range-start", [
    { className: "animation-range-start:normal", guidance: "Uses the normal start boundary from the attached timeline.", sampleLabel: "normal" },
    { className: "animation-range-start:cover", guidance: "Starts when the subject first enters the view-progress visibility range.", sampleLabel: "cover" },
    { className: "animation-range-start:contain", guidance: "Starts when the subject first becomes fully contained by, or fully covers, the view-progress visibility range.", sampleLabel: "contain" },
    { className: "animation-range-start:entry", guidance: "Starts playback during the target's entry phase.", sampleLabel: "entry" },
    { className: "animation-range-start:exit", guidance: "Starts playback as the target begins to leave.", sampleLabel: "exit" },
    { className: "animation-range-start:entry-crossing", guidance: "Starts at the entry-side crossing boundary.", sampleLabel: "entry-x" },
    { className: "animation-range-start:exit-crossing", guidance: "Starts at the exit-side crossing boundary.", sampleLabel: "exit-x" },
    { className: "animation-range-start:scroll", guidance: "Starts at the startmost scroll position of the scroll container underlying the view-progress timeline.", sampleLabel: "scroll" },
    { className: "animation-range-start:10%", guidance: "Starts at an explicit 10% timeline offset.", sampleLabel: "10%" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the start boundary from the attached timeline's default range.",
      samples: [<ScrollDrivenScene key="normal" className="animation-timeline:[view()] animation-range-start:normal" title="normal start" kind="default start" />],
    },
    {
      title: "Supported forms",
      note: "Standard named boundaries use bare values. Use bracket syntax when adding an explicit offset.",
      samples: [
        <ScrollDrivenScene key="cover" className="animation-timeline:[view()] animation-range-start:cover" title="cover start" kind="cover" />,
        <ScrollDrivenScene key="contain" className="animation-timeline:[view()] animation-range-start:contain" title="contain start" kind="contain" />,
        <ScrollDrivenScene key="entry" className="animation-timeline:[view()] animation-range-start:entry" title="entry start" kind="entry" />,
        <ScrollDrivenScene key="exit" className="animation-timeline:[view()] animation-range-start:exit" title="exit start" kind="exit" />,
        <ScrollDrivenScene key="entry-crossing" className="animation-timeline:[view()] animation-range-start:entry-crossing" title="entry crossing start" kind="entry-crossing" />,
        <ScrollDrivenScene key="exit-crossing" className="animation-timeline:[view()] animation-range-start:exit-crossing" title="exit crossing start" kind="exit-crossing" />,
        <ScrollDrivenScene key="scroll" className="animation-timeline:[view()] animation-range-start:scroll" title="scroll-container start" kind="scroll" />,
        <ScrollDrivenScene key="ten-percent" className="animation-timeline:[view()] animation-range-start:10%" title="10% start" kind="length-percentage" />,
      ],
    },
  ];

  return (
    <AnimationStoryCanvas
      property="animation-range-start"
      intro="Sets only where a scroll-driven animation begins."
      examplesNote="Core animation-range-start forms: normal, named start phases, explicit offsets, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-range-start."
      rows={rows}
      groups={groups}
      cssKeywordValues={["normal"]}
      supportedFormRows={animationRangeStartSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-range-start", "animation-range-start")}
    />
  );
}

export function AnimationRangeEndDemo() {
  const rows = animationRows("animation-range-end", [
    { className: "animation-range-end:normal", guidance: "Uses the normal end boundary from the attached timeline.", sampleLabel: "normal" },
    { className: "animation-range-end:cover", guidance: "Finishes when the subject fully exits the view-progress visibility range.", sampleLabel: "cover" },
    { className: "animation-range-end:contain", guidance: "Finishes when the subject stops being fully contained by, or fully covering, the view-progress visibility range.", sampleLabel: "contain" },
    { className: "animation-range-end:entry", guidance: "Finishes when the entry phase boundary is reached.", sampleLabel: "entry" },
    { className: "animation-range-end:exit", guidance: "Finishes at the end of the exit phase.", sampleLabel: "exit" },
    { className: "animation-range-end:entry-crossing", guidance: "Finishes at the entry-side crossing boundary.", sampleLabel: "entry-x" },
    { className: "animation-range-end:exit-crossing", guidance: "Finishes at the exit-side crossing boundary.", sampleLabel: "exit-x" },
    { className: "animation-range-end:scroll", guidance: "Finishes at the endmost scroll position of the scroll container underlying the view-progress timeline.", sampleLabel: "scroll" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the end boundary from the attached timeline's default range.",
      samples: [<ScrollDrivenScene key="normal" className="animation-timeline:[view()] animation-range-end:normal" title="normal end" kind="default end" />],
    },
    {
      title: "Supported forms",
      note: "Standard named boundaries use bare values. Use bracket syntax when adding an explicit offset.",
      samples: [
        <ScrollDrivenScene key="cover" className="animation-timeline:[view()] animation-range-end:cover" title="cover end" kind="cover" />,
        <ScrollDrivenScene key="contain" className="animation-timeline:[view()] animation-range-end:contain" title="contain end" kind="contain" />,
        <ScrollDrivenScene key="entry" className="animation-timeline:[view()] animation-range-end:entry" title="entry end" kind="entry" />,
        <ScrollDrivenScene key="exit" className="animation-timeline:[view()] animation-range-end:exit" title="exit end" kind="exit" />,
        <ScrollDrivenScene key="entry-crossing" className="animation-timeline:[view()] animation-range-end:entry-crossing" title="entry crossing end" kind="entry-crossing" />,
        <ScrollDrivenScene key="exit-crossing" className="animation-timeline:[view()] animation-range-end:exit-crossing" title="exit crossing end" kind="exit-crossing" />,
        <ScrollDrivenScene key="scroll" className="animation-timeline:[view()] animation-range-end:scroll" title="scroll-container end" kind="scroll" />,
      ],
    },
  ];

  return (
    <AnimationStoryCanvas
      property="animation-range-end"
      intro="Sets only where a scroll-driven animation finishes."
      examplesNote="Core animation-range-end forms: normal, named end phases, explicit offsets, and value-side variables."
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for animation-range-end."
      rows={rows}
      groups={groups}
      cssKeywordValues={["normal"]}
      supportedFormRows={animationRangeEndSupportedRows}
      globalKeywordRows={animationGlobalKeywordRows("animation-range-end", "animation-range-end")}
    />
  );
}
