import type { CSSProperties, ReactNode } from "react";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { type AnimationDemoRow, type AnimationExampleGroup, AnimationReplayGroup, AnimationStoryCanvas, animationGlobalKeywordRows, animationReferenceRow, animationRows, animationSampleReplayKey } from "./animationGuidance";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const muted = "color-mix(in oklab, currentColor 58%, transparent)";
const accent = "#0f766e";
const accentSoft = "color-mix(in oklab, #0f766e 16%, transparent)";

function MotionStage({ className, label, children, style }: { className: string; label: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 220, minHeight: 126, display: "grid", gap: 8, alignContent: "center", justifyItems: "center", overflow: "hidden", ...style }}>
        {children}
        <span style={{ color: muted, fontSize: 12 }}>{label}</span>
      </div>
    </LabeledSample>
  );
}

function MotionBox({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ width: 58, height: 58, display: "grid", placeItems: "center", background: accent, color: "#fff", fontFamily: "ui-monospace, monospace", fontSize: 12, fontWeight: 700, ...style }}>
      {children}
    </div>
  );
}

function TimelineScene({ className, title, progress, kind }: { className: string; title: string; progress: string; kind: string }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 300, display: "grid", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <strong>{title}</strong>
          <span style={{ color: muted, fontSize: 12 }}>{kind}</span>
        </div>
        <div style={{ height: 12, borderRadius: 999, background: "color-mix(in oklab, currentColor 9%, transparent)", overflow: "hidden" }}>
          <span style={{ display: "block", width: progress, height: "100%", background: accent }} />
        </div>
        <div style={{ minHeight: 52, display: "grid", placeItems: "center", background: accentSoft }}>
          <MotionBox className="animation:fade-in" style={{ width: 42, height: 42 }}>
            fade
          </MotionBox>
        </div>
      </div>
    </LabeledSample>
  );
}

function RangeScene({ className, title, start = "20%", end = "78%", marker = "active range" }: { className: string; title: string; start?: string; end?: string; marker?: string }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 320, display: "grid", gap: 10 }}>
        <strong>{title}</strong>
        <div style={{ position: "relative", height: 72, background: "linear-gradient(90deg, color-mix(in oklab, currentColor 6%, transparent), color-mix(in oklab, currentColor 2%, transparent))", border: "1px solid color-mix(in oklab, currentColor 12%, transparent)" }}>
          <span style={{ position: "absolute", left: start, right: `calc(100% - ${end})`, top: 22, height: 14, borderRadius: 999, background: accent }} />
          <span style={{ position: "absolute", left: start, top: 44, color: muted, fontSize: 11 }}>start</span>
          <span style={{ position: "absolute", left: end, top: 44, color: muted, fontSize: 11 }}>end</span>
        </div>
        <span style={{ color: muted, fontSize: 12 }}>{marker}</span>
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
          {(replayRun) => [
            <MotionStage key="spin" className="keyframes:spin" label="named keyframes">
              <MotionBox className="keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite animation-play:paused@motion-reduce">spin</MotionBox>
            </MotionStage>,
            <MotionStage key="pulse" className="keyframes:pulse" label="opacity pulse">
              <MotionBox className="keyframes:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite animation-play:paused@motion-reduce">pulse</MotionBox>
            </MotionStage>,
            <MotionStage key="slide" className="keyframes:slide-in-up" label="entrance motion">
              <MotionBox key={animationSampleReplayKey("keyframes:slide-in-up", true, replayRun)} className="keyframes:slide-in-up animation-name:slide-in-up animation-duration:700 animation-fill:both animation-play:paused@motion-reduce">
                slide
              </MotionBox>
            </MotionStage>,
            <MotionStage key="fade" className="keyframes:fade-in" label="fade motion">
              <MotionBox key={animationSampleReplayKey("keyframes:fade-in", true, replayRun)} className="keyframes:fade-in animation-name:fade-in animation-duration:700 animation-fill:both animation-play:paused@motion-reduce">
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
      samples: [<TimelineScene key="auto" className="animation:fade-in animation-timeline:auto" title="time timeline" progress="42%" kind="auto" />, <TimelineScene key="none" className="animation:fade-in animation-timeline:none" title="no active timeline" progress="0%" kind="none" />],
    },
    {
      title: "Supported forms",
      note: "Use bracket syntax for timeline functions such as scroll() and view().",
      samples: [
        <div key="scroll" style={{ display: "grid", gap: 8 }}>
          <TimelineScene className="animation:fade-in animation-timeline:[scroll()]" title="scroll progress" progress="64%" kind="scroll()" />
          <BrowserGatedCssNote property="animation-timeline" value="scroll()" effect="guaranteed live scroll-driven animation support" />
        </div>,
        <TimelineScene key="view" className="animation:fade-in animation-timeline:[view()]" title="view timeline" progress="72%" kind="view()" />,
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
    { className: "animation-range:[cover]", guidance: "Maps playback while the target covers the timeline subject area.", sampleLabel: "cover" },
    { className: "animation-range:[entry]", guidance: "Maps playback to the entry phase as the target comes into view.", sampleLabel: "entry" },
    { className: "animation-range:[exit]", guidance: "Maps playback to the exit phase as the target leaves view.", sampleLabel: "exit" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the timeline's default attachment range.",
      samples: [<RangeScene key="normal" className="animation:fade-in animation-timeline:[view()] animation-range:normal" title="normal range" marker="default attachment" />],
    },
    {
      title: "Supported forms",
      note: "Use bracket syntax for named timeline ranges and explicit range offsets.",
      samples: [
        <RangeScene key="cover" className="animation:fade-in animation-timeline:[view()] animation-range:[cover]" title="cover phase" start="10%" end="88%" marker="cover phase" />,
        <RangeScene key="entry" className="animation:fade-in animation-timeline:[view()] animation-range:[entry]" title="entry phase" start="8%" end="46%" marker="entry phase" />,
        <RangeScene key="exit" className="animation:fade-in animation-timeline:[view()] animation-range:[exit]" title="exit phase" start="54%" end="92%" marker="exit phase" />,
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
    { className: "animation-range-start:[cover]", guidance: "Starts when the cover phase begins.", sampleLabel: "cover" },
    { className: "animation-range-start:[entry]", guidance: "Starts playback during the target's entry phase.", sampleLabel: "entry" },
    { className: "animation-range-start:[exit]", guidance: "Starts playback as the target begins to leave.", sampleLabel: "exit" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the start boundary from the attached timeline's default range.",
      samples: [<RangeScene key="normal" className="animation:fade-in animation-timeline:[view()] animation-range-start:normal" title="normal start" start="18%" end="78%" marker="default start boundary" />],
    },
    {
      title: "Supported forms",
      note: "Use bracket syntax when only the start boundary needs a named phase or offset.",
      samples: [
        <RangeScene key="cover" className="animation:fade-in animation-timeline:[view()] animation-range-start:[cover]" title="cover start" start="10%" end="80%" marker="start boundary: cover" />,
        <RangeScene key="entry" className="animation:fade-in animation-timeline:[view()] animation-range-start:[entry]" title="entry start" start="24%" end="84%" marker="start boundary: entry" />,
        <RangeScene key="exit" className="animation:fade-in animation-timeline:[view()] animation-range-start:[exit]" title="exit start" start="58%" end="94%" marker="start boundary: exit" />,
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
    { className: "animation-range-end:[cover]", guidance: "Finishes at the cover boundary.", sampleLabel: "cover" },
    { className: "animation-range-end:[entry]", guidance: "Finishes when the entry phase boundary is reached.", sampleLabel: "entry" },
    { className: "animation-range-end:[exit]", guidance: "Finishes at the end of the exit phase.", sampleLabel: "exit" },
  ]);
  const groups: readonly AnimationExampleGroup[] = [
    {
      title: "CSS keyword",
      note: "normal uses the end boundary from the attached timeline's default range.",
      samples: [<RangeScene key="normal" className="animation:fade-in animation-timeline:[view()] animation-range-end:normal" title="normal end" start="18%" end="78%" marker="default end boundary" />],
    },
    {
      title: "Supported forms",
      note: "Use bracket syntax when only the end boundary needs a named phase or offset.",
      samples: [
        <RangeScene key="cover" className="animation:fade-in animation-timeline:[view()] animation-range-end:[cover]" title="cover end" start="10%" end="82%" marker="end boundary: cover" />,
        <RangeScene key="entry" className="animation:fade-in animation-timeline:[view()] animation-range-end:[entry]" title="entry end" start="12%" end="48%" marker="end boundary: entry" />,
        <RangeScene key="exit" className="animation:fade-in animation-timeline:[view()] animation-range-end:[exit]" title="exit end" start="52%" end="94%" marker="end boundary: exit" />,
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
