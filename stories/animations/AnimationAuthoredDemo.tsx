import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const muted = "color-mix(in oklab, currentColor 58%, transparent)";
const accent = "#0f766e";
const accentSoft = "color-mix(in oklab, #0f766e 16%, transparent)";
const row = { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "stretch" } as const;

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

export function KeyframesDemo() {
  return (
    <DemoCanvas title="keyframes" intro="Exposes named @keyframes blocks that animation-name or animation utilities can play.">
      <DemoSection label="keyframes:spin" note="Defines named keyframes for continuous rotation, then pairs them with animation-name and timing longhands.">
        <div style={row}>
          <MotionStage className="keyframes:spin" label="named keyframes">
            <MotionBox className="keyframes:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-iteration:infinite">spin</MotionBox>
          </MotionStage>
        </div>
      </DemoSection>
      <DemoSection label="keyframes:pulse" note="Defines opacity keyframes for soft loading and attention states.">
        <MotionStage className="keyframes:pulse" label="opacity pulse">
          <MotionBox className="keyframes:pulse animation-name:pulse animation-duration:1000 animation-iteration:infinite">pulse</MotionBox>
        </MotionStage>
      </DemoSection>
      <DemoSection label="keyframes:slide-in-up" note="Defines entrance keyframes that can be reused by named animation utilities.">
        <MotionStage className="keyframes:slide-in-up" label="entrance motion">
          <MotionBox className="keyframes:slide-in-up animation-name:slide-in-up animation-duration:700 animation-fill:both">slide</MotionBox>
        </MotionStage>
      </DemoSection>
      <DemoSection label="keyframes:fade-in" note="Defines a simple fade used by view and scroll driven demos.">
        <MotionStage className="keyframes:fade-in" label="fade motion">
          <MotionBox className="keyframes:fade-in animation-name:fade-in animation-duration:700 animation-fill:both">fade</MotionBox>
        </MotionStage>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationTimelineDemo() {
  return (
    <DemoCanvas title="animation-timeline" intro="Drives animation progress from document time, scroll progress, or a view timeline.">
      <DemoSection label="animation-timeline:auto" note="Uses the ordinary document time timeline.">
        <TimelineScene className="animation:fade-in animation-timeline:auto" title="time timeline" progress="42%" kind="auto" />
      </DemoSection>
      <DemoSection label="animation-timeline:none" note="Detaches the animation from a timeline, so it has no progress source.">
        <TimelineScene className="animation:fade-in animation-timeline:none" title="no active timeline" progress="0%" kind="none" />
      </DemoSection>
      <DemoSection label="animation-timeline:[scroll()]" note="Maps animation progress to a scroll container.">
        <TimelineScene className="animation:fade-in animation-timeline:[scroll()]" title="scroll progress" progress="64%" kind="scroll()" />
        <BrowserGatedCssNote property="animation-timeline" value="scroll()" effect="guaranteed live scroll-driven animation support" />
      </DemoSection>
      <DemoSection label="animation-timeline:[view()]" note="Maps animation progress to how the element enters and leaves the viewport.">
        <TimelineScene className="animation:fade-in animation-timeline:[view()]" title="view timeline" progress="72%" kind="view()" />
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeDemo() {
  return (
    <DemoCanvas title="animation-range" intro="Sets the start and end range for a scroll-driven or view-driven animation.">
      <DemoSection label="animation-range:normal" note="Uses the timeline's normal attachment range.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range:normal" title="normal range" marker="default attachment" />
      </DemoSection>
      <DemoSection label="animation-range:[cover]" note="Maps playback while the target covers the timeline subject area.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range:[cover]" title="cover phase" start="10%" end="88%" marker="cover phase" />
      </DemoSection>
      <DemoSection label="animation-range:[entry]" note="Maps playback to the entry phase as the target comes into view.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range:[entry]" title="entry phase" start="8%" end="46%" marker="entry phase" />
      </DemoSection>
      <DemoSection label="animation-range:[exit]" note="Maps playback to the exit phase as the target leaves view.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range:[exit]" title="exit phase" start="54%" end="92%" marker="exit phase" />
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeStartDemo() {
  return (
    <DemoCanvas title="animation-range-start" intro="Sets only where a scroll-driven animation begins.">
      <DemoSection label="animation-range-start:normal" note="Uses the normal start boundary from the attached timeline.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-start:normal" title="normal start" start="18%" end="78%" marker="default start boundary" />
      </DemoSection>
      <DemoSection label="animation-range-start:[cover]" note="Starts when the cover phase begins.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-start:[cover]" title="cover start" start="10%" end="80%" marker="start boundary: cover" />
      </DemoSection>
      <DemoSection label="animation-range-start:[entry]" note="Starts playback during the target's entry phase.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-start:[entry]" title="entry start" start="24%" end="84%" marker="start boundary: entry" />
      </DemoSection>
      <DemoSection label="animation-range-start:[exit]" note="Starts playback as the target begins to leave.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-start:[exit]" title="exit start" start="58%" end="94%" marker="start boundary: exit" />
      </DemoSection>
    </DemoCanvas>
  );
}

export function AnimationRangeEndDemo() {
  return (
    <DemoCanvas title="animation-range-end" intro="Sets only where a scroll-driven animation finishes.">
      <DemoSection label="animation-range-end:normal" note="Uses the normal end boundary from the attached timeline.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-end:normal" title="normal end" start="18%" end="78%" marker="default end boundary" />
      </DemoSection>
      <DemoSection label="animation-range-end:[cover]" note="Finishes at the cover boundary.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-end:[cover]" title="cover end" start="10%" end="82%" marker="end boundary: cover" />
      </DemoSection>
      <DemoSection label="animation-range-end:[entry]" note="Finishes when the entry phase boundary is reached.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-end:[entry]" title="entry end" start="12%" end="48%" marker="end boundary: entry" />
      </DemoSection>
      <DemoSection label="animation-range-end:[exit]" note="Finishes at the end of the exit phase.">
        <RangeScene className="animation:fade-in animation-timeline:[view()] animation-range-end:[exit]" title="exit end" start="52%" end="94%" marker="end boundary: exit" />
      </DemoSection>
    </DemoCanvas>
  );
}
