import { LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { ruleFrameClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import type { ReactNode } from "react";
import { type AnimationExampleGroup, AnimationStoryCanvas, animationGlobalKeywordRows, animationReferenceRow, animationRows } from "./animationGuidance";

const authoredFrameClassName = `${ruleFrameClassName} box-sizing:border-box p:[10px]`;
const motionLabelClassName = "text-color:[color-mix(in_oklab,currentColor_58%,transparent)] font-size:[12px]";
const motionBoxBaseClassName = "d:grid place-items:center text-color:primary-100 bg-color:primary-900 font-family:mono font-size:[12px] font-weight:7x animation-play:paused!@motion-reduce";
const timelineSceneClassName = `${authoredFrameClassName} w:[300px] d:grid gap:[10px]`;
const timelineHeaderClassName = "d:flex justify-content:space-between gap:2x";
const scrollViewportClassName = "h:[164px] overflow-y:auto overscroll-behavior-y:contain d:grid justify-items:center bg-color:[color-mix(in_oklab,var(--color-primary-900)_8%,transparent)] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)]";
const scrollSpacerClassName = "h:[112px] w:100% d:grid place-items:center text-color:[color-mix(in_oklab,currentColor_48%,transparent)] font-size:[11px]";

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
          <MotionBox className={`animation:fade-in animation-name:fade-in ${durationClassName} ${className} animation-fill:both`} compact scrollTarget>
            fade
          </MotionBox>
          <span className={scrollSpacerClassName}>scroll up</span>
        </section>
        <span className={motionLabelClassName}>{instruction}</span>
      </div>
    </LabeledSample>
  );
}

const animationTimelineSupportedRows = [
  animationReferenceRow("animation-timeline:$value", "animation-timeline:var(--value);", "Reads animation-timeline from a value-side CSS variable."),
  animationReferenceRow("animation-timeline:[scroll(root)]", "animation-timeline:scroll(root);", "Uses bracket syntax for an explicit scroll() timeline source."),
] as const;

const animationRangeStartSupportedRows = [
  animationReferenceRow("animation-range-start:$value", "animation-range-start:var(--value);", "Reads animation-range-start from a value-side CSS variable."),
  animationReferenceRow("animation-range-start:[entry_20%]", "animation-range-start:entry 20%;", "Uses bracket syntax for an explicit entry start offset."),
] as const;

const animationRangeEndSupportedRows = [
  animationReferenceRow("animation-range-end:$value", "animation-range-end:var(--value);", "Reads animation-range-end from a value-side CSS variable."),
  animationReferenceRow("animation-range-end:[exit_80%]", "animation-range-end:exit 80%;", "Uses bracket syntax for an explicit exit end offset."),
] as const;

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
