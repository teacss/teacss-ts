import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { type RuleGuidanceRow, RuleGuidanceSection, rulePreviewRow } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";

type TransitionRow = RuleGuidanceRow & {
  value: string;
};

const transitionTable = tables.transitions as Record<string, VocabRow[]>;

const box: CSSProperties = {
  display: "inline-block",
  minWidth: 128,
  padding: "10px 14px",
  borderRadius: 6,
  cursor: "pointer",
  textAlign: "center",
};

const demoRow: CSSProperties = { ...rulePreviewRow, gap: 12 };

const tokenValue = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): TransitionRow[] {
  return (transitionTable[property] ?? []).map((row) => {
    const value = tokenValue(row.class);
    return { className: row.class, css: row.css, guidance: guidance(value, row.class), value };
  });
}

function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property} value.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
}

function transitionGuidance() {
  return "Use for common interactive UI where color, opacity, shadow, and transform state change should animate instead of snapping.";
}

function transitionPropertyGuidance(value: string) {
  if (value === "none") return "Animates no properties, so state changes snap immediately.";
  if (value === "all") return "Allows every animatable property on the element to transition.";
  if (value === "colors") return "Animates foreground, background, border, outline, decoration, fill, and stroke colors.";
  if (value === "opacity") return "Animates opacity changes such as fades.";
  if (value === "shadow") return "Animates box-shadow changes for focus rings, elevation, and hover depth.";
  if (value === "transform") return "Animates transform, translate, scale, and rotate changes.";
  return cascadeGuidance("transition-property", value);
}

function transitionBehaviorGuidance(value: string) {
  if (value === "normal") return "Default behavior; discrete properties such as display switch without a transition timeline.";
  if (value === "discrete") return "Allows discrete properties such as display or overlay to align with the transition timing.";
  return cascadeGuidance("transition-behavior", value);
}

function transitionTimingGuidance(value: string) {
  if (value === "linear") return "Moves at constant speed with no acceleration.";
  if (value === "ease") return "Uses the browser's default easing: quick start, soft ending.";
  if (value === "ease-in") return "Starts slowly and accelerates toward the end.";
  if (value === "ease-out") return "Starts quickly and decelerates toward the end.";
  if (value === "ease-in-out") return "Starts softly, speeds up, then settles softly.";
  if (value === "step-start") return "Jumps to the end state at the start of the duration.";
  return "Jumps to the end state at the end of the duration.";
}

function transitionDurationGuidance(value: string) {
  const ms = Number.parseInt(value, 10);
  if (ms <= 100) return `${value}ms is near-instant feedback for tiny UI responses.`;
  if (ms <= 200) return `${value}ms is a quick standard transition for common controls.`;
  if (ms <= 500) return `${value}ms makes the motion noticeable without feeling slow.`;
  return `${value}ms is long enough for emphasized or choreographed motion.`;
}

function transitionDelayGuidance(value: string) {
  const ms = Number.parseInt(value, 10);
  if (ms <= 100) return `${value}ms is a tiny stagger that still feels immediate.`;
  if (ms <= 300) return `${value}ms creates an intentional pause before the state change animates.`;
  return `${value}ms should be used sparingly for staged or choreographed UI motion.`;
}

function GuidedTransitionDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly TransitionRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`transition-${title}`}>
        {children}
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function TransitionDemo() {
  const rows = rowsFor("transition", transitionGuidance);
  return (
    <GuidedTransitionDemo title="transition" intro="The transition shorthand animates a state change with TeaCSS's common UI defaults." label="transition" note="Put transition on the element whose hover, focus, active, or data-state styles will change." rows={rows}>
      <div style={demoRow}>
        <div className="transition transition-duration:300 scale:110@hover text-color:white bg-color:violet-700" style={box}>
          hover scale
        </div>
        <div className="transition transition-property:colors transition-duration:300 bg-color:violet-700 bg-color:green-600@hover text-color:white" style={box}>
          hover color
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionPropertyDemo() {
  const rows = rowsFor("transition-property", transitionPropertyGuidance);
  return (
    <GuidedTransitionDemo title="transition-property" intro="transition-property chooses which changed CSS properties are allowed to animate." label="transition-property:" note="The animated state change must touch one of the named properties; everything else still snaps." rows={rows}>
      <div style={demoRow}>
        <div className="transition-property:none transition-duration:400 rotate:12@hover text-color:white bg-color:violet-700" style={box}>
          snaps
        </div>
        <div className="transition-property:transform transition-duration:400 rotate:12@hover text-color:white bg-color:violet-700" style={box}>
          transform
        </div>
        <div className="transition-property:colors transition-duration:400 bg-color:violet-700 bg-color:pink-500@hover text-color:white" style={box}>
          colors
        </div>
        <div className="transition-property:opacity transition-duration:400 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          opacity
        </div>
        <div className="transition-property:shadow transition-duration:400 box-shadow:4x@hover text-color:white bg-color:violet-700" style={box}>
          shadow
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionBehaviorDemo() {
  const rows = rowsFor("transition-behavior", transitionBehaviorGuidance);
  return (
    <GuidedTransitionDemo
      title="transition-behavior"
      intro="transition-behavior controls whether discrete properties can participate in a transition timeline."
      label="transition-behavior:"
      note="Discrete properties do not interpolate frame by frame; allow-discrete mainly controls when they flip during a timed state change."
      rows={rows}
    >
      <div style={demoRow}>
        <div className="transition transition-duration:500 transition-behavior:normal display:none@hover text-color:white bg-color:violet-700" style={box}>
          normal
        </div>
        <div className="transition transition-duration:500 transition-behavior:discrete display:none@hover text-color:white bg-color:violet-700" style={box}>
          allow discrete
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionTimingFunctionDemo() {
  const rows = rowsFor("transition-timing-function", transitionTimingGuidance);
  return (
    <GuidedTransitionDemo title="transition-timing-function" intro="The timing function sets the easing curve: how motion is paced between start and end." label="transition-timing:" note="Every sample moves the same distance and duration; only the easing curve changes." rows={rows}>
      <div style={demoRow}>
        <div className="transition transition-duration:700 transition-timing:linear translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          linear
        </div>
        <div className="transition transition-duration:700 transition-timing:ease translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          ease
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-in translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          ease-in
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-out translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          ease-out
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          ease-in-out
        </div>
        <div className="transition transition-duration:700 transition-timing:step-start translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          step-start
        </div>
        <div className="transition transition-duration:700 transition-timing:step-end translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
          step-end
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionDurationDemo() {
  const rows = rowsFor("transition-duration", transitionDurationGuidance);
  return (
    <GuidedTransitionDemo title="transition-duration" intro="transition-duration sets how long a changed property takes to reach its new state." label="transition-duration:" note="Short durations feel responsive; long durations should communicate a meaningful movement or staged reveal." rows={rows}>
      <div style={demoRow}>
        <div className="transition transition-duration:75 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          75ms
        </div>
        <div className="transition transition-duration:150 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          150ms
        </div>
        <div className="transition transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          300ms
        </div>
        <div className="transition transition-duration:700 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          700ms
        </div>
        <div className="transition transition-duration:1000 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          1000ms
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionDelayDemo() {
  const rows = rowsFor("transition-delay", transitionDelayGuidance);
  return (
    <GuidedTransitionDemo title="transition-delay" intro="transition-delay waits before a transition starts." label="transition-delay:" note="Delay can create staggered motion, but too much delay makes controls feel unresponsive." rows={rows}>
      <div style={demoRow}>
        <div className="transition transition-delay:75 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          delay 75
        </div>
        <div className="transition transition-delay:150 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          delay 150
        </div>
        <div className="transition transition-delay:300 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          delay 300
        </div>
        <div className="transition transition-delay:700 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          delay 700
        </div>
        <div className="transition transition-delay:1000 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
          delay 1000
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}
