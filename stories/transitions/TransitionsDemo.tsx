import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { ruleFrameClassName, rulePreviewRow, rulePreviewRowClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import tables from "../_vocab/tables.generated.json";

const transitionTable = tables.transitions as GeneratedVocabTable;

const box: CSSProperties = {
  minWidth: 128,
  padding: "10px 14px",
  borderRadius: 6,
  cursor: "pointer",
  textAlign: "center",
};

const demoRow: CSSProperties = { ...rulePreviewRow, gap: 12 };
const demoRowClassName = `${rulePreviewRowClassName} gap:3x`;
const transitionBoxClassName = "min-w:[128px] p-y:[10px] p-x:[14px] radius:[6px] cursor:pointer text-align:center";
const behaviorTriggerClassName = `${ruleFrameClassName} group appearance:none box-sizing:border d:grid align-content:start gap:2x min-w:[176px] min-h:[112px] p:3x border-width:0 outline-offset:3 cursor:pointer font-family:inherit font-size:inherit line-height:inherit text-align:left text-color:inherit`;
const behaviorHintClassName = "font-size:[12px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_68%,transparent)]";
const behaviorStateClassName = `${transitionBoxClassName} transition-property:all transition-duration:500 opacity:0@group-hover opacity:0@group-focus-within d:none@group-hover d:none@group-focus-within text-color:white bg-color:teal-700`;
const viewFrame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const viewMuted = "color-mix(in oklab, currentColor 58%, transparent)";
const viewAccent = "#0f766e";
const viewSoft = "color-mix(in oklab, #0f766e 15%, transparent)";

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

function viewTransitionGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "view-transition-scope") {
    if (value === "none") return "Excludes the subtree from View Transition capture.";
    if (value === "all") return "Lets the subtree participate in the page View Transition capture.";
  }
  if (property === "view-transition-group") {
    if (value === "normal") return "Uses the default View Transition grouping behavior.";
    if (value === "contain") return "Keeps descendants grouped inside this captured boundary.";
    if (value === "nearest") return "Groups with the nearest eligible View Transition ancestor.";
    return `Names a shared View Transition group as ${value}.`;
  }
  if (property === "view-transition-class") {
    if (value === "none") return "Adds no class to the generated View Transition pseudo-elements.";
    if (value.startsWith("[")) return "Uses bracket syntax for one or more exact transition classes.";
    return `Adds ${value} as a View Transition class.`;
  }
  return `Sets ${property} to ${value}.`;
}

function GuidedTransitionDemo({ title, intro, property, label, note, guidance, children }: { title: string; intro: ReactNode; property: string; label: string; note: ReactNode; guidance: (value: string, className: string) => ReactNode; children: ReactNode }) {
  return (
    <StandardGeneratedDemo anchorPrefix={`transition-${title}`} guidance={guidance} intro={intro} label={label} note={note} property={property} referenceNote={`CSS transition keywords, TeaCSS-supported forms, and global keywords for ${property}.`} table={transitionTable} title={title}>
      {children}
    </StandardGeneratedDemo>
  );
}

function ViewTransitionDemo({ children, intro, note, property, referenceNote }: { children: ReactNode; intro: ReactNode; note: ReactNode; property: "view-transition-class" | "view-transition-group" | "view-transition-scope"; referenceNote: ReactNode }) {
  return (
    <StandardGeneratedDemo anchorPrefix={`transition-${property}`} guidance={(value) => viewTransitionGuidance(property, value)} intro={intro} label={property} note={note} property={property} referenceNote={referenceNote} splitDemoSections table={transitionTable} title={property}>
      {children}
    </StandardGeneratedDemo>
  );
}

export function TransitionDemo() {
  return (
    <GuidedTransitionDemo title="transition" intro="The transition shorthand animates a state change with TeaCSS's common UI defaults." property="transition" label="transition" note="Put transition on the element whose hover, focus, active, or data-state styles will change." guidance={transitionGuidance}>
      <div style={demoRow}>
        <div className="transition transition-duration:300 scale:110@hover text-color:white bg-color:teal-700" style={box}>
          hover scale
        </div>
        <div className="transition transition-property:colors transition-duration:300 bg-color:teal-700 bg-color:green-600@hover text-color:white" style={box}>
          hover color
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionPropertyDemo() {
  return (
    <GuidedTransitionDemo
      title="transition-property"
      intro="transition-property chooses which changed CSS properties are allowed to animate."
      property="transition-property"
      label="transition-property:"
      note="The animated state change must touch one of the named properties; everything else still snaps."
      guidance={transitionPropertyGuidance}
    >
      <div style={demoRow}>
        <div className="transition-property:none transition-duration:400 rotate:12@hover text-color:white bg-color:teal-700" style={box}>
          snaps
        </div>
        <div className="transition-property:transform transition-duration:400 rotate:12@hover text-color:white bg-color:teal-700" style={box}>
          transform
        </div>
        <div className="transition-property:colors transition-duration:400 bg-color:teal-700 bg-color:pink-500@hover text-color:white" style={box}>
          colors
        </div>
        <div className="transition-property:opacity transition-duration:400 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          opacity
        </div>
        <div className="transition-property:shadow transition-duration:400 box-shadow:4x@hover text-color:white bg-color:teal-700" style={box}>
          shadow
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionBehaviorDemo() {
  return (
    <GuidedTransitionDemo
      title="transition-behavior"
      intro="transition-behavior controls whether discrete properties can participate in a transition timeline."
      property="transition-behavior"
      label="transition-behavior:"
      note="Discrete properties do not interpolate frame by frame; allow-discrete mainly controls when they flip during a timed state change."
      guidance={transitionBehaviorGuidance}
    >
      <div className={demoRowClassName}>
        <button type="button" className={behaviorTriggerClassName} data-transition-trigger="" aria-label="normal transition behavior comparison">
          <span className={behaviorHintClassName}>Hover or focus this persistent frame.</span>
          <span className={`${behaviorStateClassName} transition-behavior:normal`}>normal snaps away</span>
        </button>
        <button type="button" className={behaviorTriggerClassName} data-transition-trigger="" aria-label="allow-discrete transition behavior comparison">
          <span className={behaviorHintClassName}>Hover or focus this persistent frame.</span>
          <span className={`${behaviorStateClassName} transition-behavior:discrete`}>allow-discrete can fade</span>
        </button>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionTimingFunctionDemo() {
  return (
    <GuidedTransitionDemo
      title="transition-timing-function"
      intro="The timing function sets the easing curve: how motion is paced between start and end."
      property="transition-timing-function"
      label="transition-timing:"
      note="Every sample moves the same distance and duration; only the easing curve changes."
      guidance={transitionTimingGuidance}
    >
      <div style={demoRow}>
        <div className="transition transition-duration:700 transition-timing:linear translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          linear
        </div>
        <div className="transition transition-duration:700 transition-timing:ease translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          ease
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-in translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          ease-in
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-out translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          ease-out
        </div>
        <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          ease-in-out
        </div>
        <div className="transition transition-duration:700 transition-timing:step-start translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          step-start
        </div>
        <div className="transition transition-duration:700 transition-timing:step-end translate:[18px_0]@hover text-color:white bg-color:teal-700" style={box}>
          step-end
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionDurationDemo() {
  return (
    <GuidedTransitionDemo
      title="transition-duration"
      intro="transition-duration sets how long a changed property takes to reach its new state."
      property="transition-duration"
      label="transition-duration:"
      note="Short durations feel responsive; long durations should communicate a meaningful movement or staged reveal."
      guidance={transitionDurationGuidance}
    >
      <div style={demoRow}>
        <div className="transition transition-duration:75 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          75ms
        </div>
        <div className="transition transition-duration:150 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          150ms
        </div>
        <div className="transition transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          300ms
        </div>
        <div className="transition transition-duration:700 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          700ms
        </div>
        <div className="transition transition-duration:1000 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          1000ms
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionDelayDemo() {
  return (
    <GuidedTransitionDemo title="transition-delay" intro="transition-delay waits before a transition starts." property="transition-delay" label="transition-delay:" note="Delay can create staggered motion, but too much delay makes controls feel unresponsive." guidance={transitionDelayGuidance}>
      <div style={demoRow}>
        <div className="transition transition-delay:75 transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          delay 75
        </div>
        <div className="transition transition-delay:150 transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          delay 150
        </div>
        <div className="transition transition-delay:300 transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          delay 300
        </div>
        <div className="transition transition-delay:700 transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          delay 700
        </div>
        <div className="transition transition-delay:1000 transition-duration:300 opacity:50@hover text-color:white bg-color:teal-700" style={box}>
          delay 1000
        </div>
      </div>
    </GuidedTransitionDemo>
  );
}

function ViewTransitionPanel({ className, title, detail, children, style }: { className: string; title: ReactNode; detail: ReactNode; children?: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section className={className} style={{ ...viewFrame, width: 300, minHeight: 132, display: "grid", gap: 8, alignContent: "start", ...style }}>
        <strong>{title}</strong>
        <span style={{ color: viewMuted, fontSize: 12 }}>{detail}</span>
        {children}
      </section>
    </LabeledSample>
  );
}

function MiniPage({ active = false }: { active?: boolean }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 8, alignItems: "stretch" }}>
      <div style={{ background: active ? viewAccent : "color-mix(in oklab, currentColor 9%, transparent)", minHeight: 58 }} />
      <div style={{ display: "grid", gap: 5 }}>
        <span style={{ height: 8, background: active ? viewAccent : "color-mix(in oklab, currentColor 16%, transparent)" }} />
        <span style={{ height: 8, width: "70%", background: "color-mix(in oklab, currentColor 12%, transparent)" }} />
        <span style={{ height: 8, width: "52%", background: "color-mix(in oklab, currentColor 10%, transparent)" }} />
      </div>
    </div>
  );
}

export function ViewTransitionScopeDemo() {
  return (
    <ViewTransitionDemo
      intro="Limits which subtree contributes to a View Transition capture."
      note="Use scope tokens on a subtree boundary when only part of the page should participate in a transition capture."
      property="view-transition-scope"
      referenceNote="CSS keywords and global keywords for view-transition-scope."
    >
      <DemoSection label="view-transition-scope:none" note="Keeps this subtree out of the View Transition capture.">
        <ViewTransitionPanel className="view-transition-scope:none" title="local update only" detail="no transition capture">
          <MiniPage />
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-scope:all" note="Lets the page shell participate in the shared transition capture.">
        <ViewTransitionPanel className="view-transition-scope:all" title="captures the page shell" detail="full transition scope">
          <MiniPage active />
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}

export function ViewTransitionGroupDemo() {
  return (
    <ViewTransitionDemo intro="Controls how an element participates in View Transition grouping." note="Use grouping tokens to keep captured elements together or name related transition groups." property="view-transition-group" referenceNote="CSS keywords, named groups, and global keywords for view-transition-group.">
      <DemoSection label="view-transition-group:normal" note="Uses the default grouping behavior for the captured element.">
        <ViewTransitionPanel className="view-transition-group:normal" title="normal group" detail="default transition group">
          <MiniPage />
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-group:contain" note="Keeps a component transition grouped inside its own captured boundary.">
        <ViewTransitionPanel className="view-transition-group:contain" title="contained card group" detail="card animates as one unit" style={{ background: viewSoft }}>
          <MiniPage active />
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-group:gallery" note="Names a shared group for related gallery items.">
        <ViewTransitionPanel className="view-transition-group:gallery" title="gallery group" detail="related cards transition together">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
            <span style={{ height: 42, background: viewAccent }} />
            <span style={{ height: 42, background: viewSoft, outline: `1px solid ${viewAccent}` }} />
            <span style={{ height: 42, background: viewSoft, outline: `1px solid ${viewAccent}` }} />
          </div>
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}

export function ViewTransitionClassDemo() {
  return (
    <ViewTransitionDemo
      intro="Assigns one or more classes to generated View Transition pseudo-elements."
      note="Use class tokens when generated View Transition pseudo-elements need shared styling hooks."
      property="view-transition-class"
      referenceNote="CSS keywords and TeaCSS-supported class name forms for view-transition-class."
    >
      <DemoSection label="view-transition-class:none" note="Does not add an extra transition class to the generated pseudo-elements.">
        <ViewTransitionPanel className="view-transition-class:none" title="unclassified transition" detail="default pseudo-element styling">
          <MiniPage />
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-class:card" note="Adds a card transition class for shared pseudo-element styling.">
        <ViewTransitionPanel className="view-transition-class:card" title="card transition class" detail="shared card animation style">
          <MiniPage active />
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-class:[card_featured]" note="Adds multiple classes so a featured card can receive more specific transition styling.">
        <ViewTransitionPanel className="view-transition-class:[card_featured]" title="featured transition class" detail="card + featured classes">
          <div style={{ padding: 10, background: viewAccent, color: "#fff", fontWeight: 700 }}>featured card</div>
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}
