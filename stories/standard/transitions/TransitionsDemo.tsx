import { DemoSection } from "@teacss/storybooks/standard/DemoCanvas";
import { LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, supportedValueGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import { motionTimingThemeValues } from "@teacss/storybooks/standard/motionTiming";
import { ruleFrameClassName, rulePreviewRowClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { StandardGeneratedDemo } from "@teacss/storybooks/standard/StandardGeneratedSections";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import { startViewTransition, type ViewTransitionHost } from "@teacss/storybooks/standard/viewTransitions";
import { createContext, type ReactNode, useContext, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import transitionsTable from "../_vocab/tables.generated/transitions.json";

const transitionTable = transitionsTable as GeneratedVocabTable;
const demoRowClassName = `${rulePreviewRowClassName} gap:3x`;
const transitionBoxClassName = "appearance:none box-sizing:border-box min-w:[128px] p-y:[10px] p-x:[14px] border-width:0 rd:[6px] cursor:pointer text-align:center font-family:inherit font-size:inherit line-height:inherit outline-offset:3 transition-duration:0@motion-reduce transition-delay:0@motion-reduce";
const behaviorTriggerClassName = `${ruleFrameClassName} group appearance:none box-sizing:border-box d:grid align-content:start gap:2x min-w:[176px] min-h:[112px] p:3x border-width:0 outline-offset:3 cursor:pointer font-family:inherit font-size:inherit line-height:inherit text-align:left text-color:inherit`;
const behaviorHintClassName = "font-size:[12px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_68%,transparent)]";
const behaviorStateClassName = `${transitionBoxClassName} transition-property:all transition-duration:500 opacity:0@group-hover opacity:0@group-focus-within d:none@group-hover d:none@group-focus-within text-color:primary-100 bg-color:primary-900`;
const viewPanelClassName = `${ruleFrameClassName} box-sizing:border-box d:grid align-content:start gap:2x w:100% max-w:[360px] min-h:[150px] p:[10px] overflow:hidden`;
const viewPanelStackClassName = "d:grid gap:2x min-w:0 max-w:100%";
const viewDetailClassName = "font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const viewControlRowClassName = "d:flex flex-wrap:wrap align-items:center gap:2x max-w:[360px]";
const viewButtonClassName =
  "appearance:none min-h:[38px] p-y:[7px] p-x:[11px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_22%,transparent)] border-color:primary-900@hover rd:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] bg-color:[color-mix(in_oklab,var(--color-primary-900)_12%,transparent)]@hover text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const viewStatusClassName = "m:0 flex-grow:1 flex-shrink:1 flex-basis:[180px] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const miniPageClassName = "d:grid grid-columns:[80px_minmax(0,1fr)] grid-columns:[64px_minmax(0,1fr)]@max-[480px] gap:2x align-items:stretch min-w:0";
const miniPageRailClassName = "min-h:[62px] rd:1x";
const miniPageLinesClassName = "d:grid align-content:center gap:[5px] min-w:0";
const miniPageLineClassName = "d:block h:[8px] rd:9999px";
const groupChildClassName = "d:grid place-items:center min-h:[62px] p:2x rd:2x bg-color:[color-mix(in_oklab,var(--color-primary-900)_14%,transparent)] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,var(--color-primary-900)_48%,transparent)] font-size:[12px] font-weight:7x text-align:center";

function transitionGuidance(value: string) {
  const supported = supportedValueGuidance("transition", value);
  if (supported) return supported;
  return `${transitionPropertyGuidance(value)} This preset also applies ease timing and a 150ms duration.`;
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
  if (value === "allow-discrete") return "Allows discrete properties such as display or overlay to align with the transition timing.";
  return cascadeGuidance("transition-behavior", value);
}

function transitionTimingGuidance(value: string) {
  const supported = supportedValueGuidance("transition-timing-function", value);
  if (supported) {
    if (value.startsWith("[")) return "Uses an explicit CSS easing function from bracket syntax.";
    if (value.startsWith("$")) return "Reads transition-timing-function from a value-side CSS variable.";
    return supported;
  }
  if (value === "linear") return "Moves at constant speed with no acceleration.";
  if (value === "ease") return "Uses the browser's default easing: quick start, soft ending.";
  if (value === "ease-in") return "Starts slowly and accelerates toward the end.";
  if (value === "ease-out") return "Starts quickly and decelerates toward the end.";
  if (value === "ease-in-out") return "Starts softly, speeds up, then settles softly.";
  if (value === "step-start") return "Jumps to the end state at the start of the duration.";
  if (value === "step-end") return "Jumps to the end state at the end of the duration.";
  if (value === "accelerate") return "Uses the accelerating theme curve through --timing-accelerate.";
  if (value === "decelerate") return "Uses the decelerating theme curve through --timing-decelerate.";
  if (value === "smooth") return "Uses the emphasized smooth theme curve through --timing-smooth.";
  if (value === "tooltip") return "Uses the fast entrance theme curve through --timing-tooltip.";
  return `Sets transition-timing-function to ${value}.`;
}

function transitionDurationGuidance(value: string) {
  const supported = supportedValueGuidance("transition-duration", value);
  if (supported) return supported;
  const ms = Number.parseInt(value, 10);
  if (ms <= 100) return `${value}ms is near-instant feedback for tiny UI responses.`;
  if (ms <= 200) return `${value}ms is a quick standard transition for common controls.`;
  if (ms <= 500) return `${value}ms makes the motion noticeable without feeling slow.`;
  return `${value}ms is long enough for emphasized or choreographed motion.`;
}

function transitionDelayGuidance(value: string) {
  const supported = supportedValueGuidance("transition-delay", value);
  if (supported) return supported;
  const ms = Number.parseInt(value, 10);
  if (ms <= 100) return `${value}ms is a tiny stagger that still feels immediate.`;
  if (ms <= 300) return `${value}ms creates an intentional pause before the state change animates.`;
  return `${value}ms should be used sparingly for staged or choreographed UI motion.`;
}

function viewTransitionGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "view-transition-scope") {
    if (value === "none") return "Creates no scope boundary, so descendant transition names remain in the surrounding transition scope.";
    if (value === "all") return "Creates a subtree scope that isolates descendant transition names from names outside that boundary.";
  }
  if (property === "view-transition-group") {
    if (value === "normal") return "Adds no explicit parent, so this named capture stays in the default flat transition tree.";
    if (value === "contain") return "Makes this named capture a container for independently named descendant groups.";
    if (value === "nearest") return "Nests this named capture under its nearest independently captured ancestor.";
    return `Nests this named capture under an ancestor whose view-transition-name is ${value}.`;
  }
  if (property === "view-transition-class") {
    if (value === "none") return "Adds no class to the generated View Transition pseudo-elements.";
    if (value.startsWith("[")) return "Uses bracket syntax for exact transition classes after view-transition-name makes the element capturable.";
    return `Adds ${value} as a pseudo-element styling hook after view-transition-name makes the element capturable.`;
  }
  return `Sets ${property} to ${value}.`;
}

const TransitionComparisonContext = createContext<{ active: boolean; toggle: () => void } | null>(null);

function TransitionComparison({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const toggle = () => setActive((current) => !current);

  return (
    <div data-transition-comparison="" className="d:grid gap:2x">
      <div>
        <button type="button" data-transition-comparison-toggle="" className={viewButtonClassName} aria-pressed={active} onClick={toggle}>
          Toggle comparison
        </button>
      </div>
      <TransitionComparisonContext.Provider value={{ active, toggle }}>{children}</TransitionComparisonContext.Provider>
    </div>
  );
}

function GuidedTransitionDemo({
  title,
  intro,
  property,
  label,
  note,
  guidance,
  children,
  synchronized = true,
  themeTokenValues,
}: {
  title: string;
  intro: ReactNode;
  property: string;
  label: string;
  note: ReactNode;
  guidance: (value: string, className: string) => ReactNode;
  children: ReactNode;
  synchronized?: boolean;
  themeTokenValues?: readonly string[];
}) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`transition-${title}`}
      guidance={guidance}
      intro={intro}
      label={label}
      note={note}
      property={property}
      referenceNote={`${themeTokenValues?.length ? "Theme timing tokens, " : ""}CSS transition keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
      table={transitionTable}
      themeTokenValues={themeTokenValues}
      title={title}
    >
      {synchronized ? <TransitionComparison>{children}</TransitionComparison> : children}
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

function TransitionSampleButton({ activeClassName, children, className }: { activeClassName: string; children: ReactNode; className: string }) {
  const comparison = useContext(TransitionComparisonContext);
  const active = comparison?.active ?? false;
  return (
    <button type="button" data-transition-sample="" data-transition-active-class={activeClassName} aria-pressed={active} onClick={comparison?.toggle} className={`${className} ${active ? activeClassName : ""} ${transitionBoxClassName}`}>
      {children}
    </button>
  );
}

export function TransitionDemo() {
  return (
    <GuidedTransitionDemo
      title="transition"
      intro="transition-property:all opts every changing property into the transition."
      property="transition"
      label="transition:"
      note="Compose transition property, timing, and duration explicitly. Values after transition: always represent the complete native CSS shorthand."
      guidance={transitionGuidance}
    >
      <div className={demoRowClassName}>
        <TransitionSampleButton activeClassName="scale:110" className="transition-property:all transition-duration:300 text-color:primary-100 bg-color:primary-900">
          scale
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="bg-color:primary-850!" className="transition-property:colors transition-duration:300 bg-color:primary-900 text-color:primary-100">
          color
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition:[opacity_200ms_ease] text-color:primary-100 bg-color:primary-900">
          shorthand
        </TransitionSampleButton>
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
      <div className={demoRowClassName}>
        <TransitionSampleButton activeClassName="rotate:12" className="transition-property:none transition-duration:400 text-color:primary-100 bg-color:primary-900">
          snaps
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="rotate:12" className="transition-property:transform transition-duration:400 text-color:primary-100 bg-color:primary-900">
          transform
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="bg-color:primary-850!" className="transition-property:colors transition-duration:400 bg-color:primary-900 text-color:primary-100">
          colors
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:opacity transition-duration:400 text-color:primary-100 bg-color:primary-900">
          opacity
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="shadow:4x" className="transition-property:shadow transition-duration:400 text-color:primary-100 bg-color:primary-900">
          shadow
        </TransitionSampleButton>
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
      synchronized={false}
    >
      <div className={demoRowClassName}>
        <button type="button" className={behaviorTriggerClassName} data-transition-trigger="" aria-label="normal transition behavior comparison">
          <span className={behaviorHintClassName}>Hover or focus this persistent frame.</span>
          <span className={`${behaviorStateClassName} transition-behavior:normal`}>normal snaps away</span>
        </button>
        <button type="button" className={behaviorTriggerClassName} data-transition-trigger="" aria-label="allow-discrete transition behavior comparison">
          <span className={behaviorHintClassName}>Hover or focus this persistent frame.</span>
          <span className={`${behaviorStateClassName} transition-behavior:allow-discrete`}>allow-discrete can fade</span>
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
      themeTokenValues={motionTimingThemeValues}
    >
      <div className={demoRowClassName}>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:linear text-color:primary-100 bg-color:primary-900">
          linear
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:ease text-color:primary-100 bg-color:primary-900">
          ease
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:ease-in text-color:primary-100 bg-color:primary-900">
          ease-in
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:ease-out text-color:primary-100 bg-color:primary-900">
          ease-out
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:ease-in-out text-color:primary-100 bg-color:primary-900">
          ease-in-out
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:step-start text-color:primary-100 bg-color:primary-900">
          step-start
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:step-end text-color:primary-100 bg-color:primary-900">
          step-end
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:accelerate text-color:primary-100 bg-color:primary-900">
          accelerate
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:decelerate text-color:primary-100 bg-color:primary-900">
          decelerate
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:smooth text-color:primary-100 bg-color:primary-900">
          smooth
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="translate:[18px_0]" className="transition-property:all transition-duration:700 transition-timing:tooltip text-color:primary-100 bg-color:primary-900">
          tooltip
        </TransitionSampleButton>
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
      <div className={demoRowClassName}>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-duration:75 text-color:primary-100 bg-color:primary-900">
          75ms
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-duration:150 text-color:primary-100 bg-color:primary-900">
          150ms
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-duration:300 text-color:primary-100 bg-color:primary-900">
          300ms
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-duration:700 text-color:primary-100 bg-color:primary-900">
          700ms
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-duration:1000 text-color:primary-100 bg-color:primary-900">
          1000ms
        </TransitionSampleButton>
      </div>
    </GuidedTransitionDemo>
  );
}

export function TransitionDelayDemo() {
  return (
    <GuidedTransitionDemo title="transition-delay" intro="transition-delay waits before a transition starts." property="transition-delay" label="transition-delay:" note="Delay can create staggered motion, but too much delay makes controls feel unresponsive." guidance={transitionDelayGuidance}>
      <div className={demoRowClassName}>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-delay:75 transition-duration:300 text-color:primary-100 bg-color:primary-900">
          delay 75
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-delay:150 transition-duration:300 text-color:primary-100 bg-color:primary-900">
          delay 150
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-delay:300 transition-duration:300 text-color:primary-100 bg-color:primary-900">
          delay 300
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-delay:700 transition-duration:300 text-color:primary-100 bg-color:primary-900">
          delay 700
        </TransitionSampleButton>
        <TransitionSampleButton activeClassName="opacity:50" className="transition-property:all transition-delay:1000 transition-duration:300 text-color:primary-100 bg-color:primary-900">
          delay 1000
        </TransitionSampleButton>
      </div>
    </GuidedTransitionDemo>
  );
}

type ViewTransitionApi = "document" | "element";
type ViewTransitionRunState = "fallback" | "native" | "pending" | "ready";

function ViewTransitionPanel({ api = "document", captureKind, children, className, detail, label, parentCapture = false, title }: { api?: ViewTransitionApi; captureKind: string; children: (active: boolean) => ReactNode; className: string; detail: ReactNode; label: string; parentCapture?: boolean; title: ReactNode }) {
  const panelRef = useRef<HTMLElement>(null);
  const pendingRef = useRef(false);
  const panelId = useId();
  const [active, setActive] = useState(false);
  const [runState, setRunState] = useState<ViewTransitionRunState>("ready");
  const apiCall = api === "element" ? "element.startViewTransition()" : "document.startViewTransition()";

  const toggle = () => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    const host = (api === "element" ? panelRef.current : typeof document === "undefined" ? null : document) as unknown as ViewTransitionHost | null;
    setRunState("pending");
    startViewTransition(
      host,
      () => {
        flushSync(() => {
          setActive((current) => !current);
        });
      },
      (mode) => {
        pendingRef.current = false;
        setRunState(mode);
      },
    );
  };

  const status =
    runState === "ready"
      ? `Ready: this button requests ${apiCall}.`
      : runState === "pending"
        ? `Requested ${apiCall}; waiting for the transition to finish.`
        : runState === "native"
          ? `The last ${apiCall} transition finished.`
          : `${apiCall} is unavailable or was rejected; the state still changed without transition animation.`;

  return (
    <LabeledSample label={label} className="min-w:0 max-w:100%">
      <div className={viewPanelStackClassName}>
        <section id={panelId} ref={panelRef} className={`${className} ${viewPanelClassName}`} data-view-transition-capture={captureKind} data-view-transition-parent={parentCapture ? "" : undefined} data-view-transition-state={active ? "expanded" : "compact"}>
          <strong>{title}</strong>
          <span className={viewDetailClassName}>{detail}</span>
          {children(active)}
        </section>
        <div className={viewControlRowClassName}>
          <button type="button" className={viewButtonClassName} data-view-transition-trigger="" aria-expanded={active} aria-controls={panelId} disabled={runState === "pending"} onClick={toggle}>
            Toggle panel state
          </button>
          <p className={viewStatusClassName} data-view-transition-api={runState} aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </LabeledSample>
  );
}

function MiniPage({ active }: { active: boolean }) {
  const railPositionClassName = active ? "grid-column:[2/3] grid-row:[1/2] bg-color:primary-900" : "grid-column:[1/2] grid-row:[1/2] bg-color:[color-mix(in_oklab,currentColor_9%,transparent)]";
  const linesPositionClassName = active ? "grid-column:[1/2] grid-row:[1/2]" : "grid-column:[2/3] grid-row:[1/2]";

  return (
    <div className={miniPageClassName} aria-hidden="true">
      <div className={`${railPositionClassName} ${miniPageRailClassName}`} />
      <div className={`${linesPositionClassName} ${miniPageLinesClassName}`}>
        <span className={`${miniPageLineClassName} ${active ? "bg-color:primary-900" : "bg-color:[color-mix(in_oklab,currentColor_16%,transparent)]"}`} />
        <span className={`${miniPageLineClassName} w:3/4 bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]`} />
        <span className={`${miniPageLineClassName} w:1/2 bg-color:[color-mix(in_oklab,currentColor_10%,transparent)]`} />
      </div>
    </div>
  );
}

export function ViewTransitionScopeDemo() {
  return (
    <ViewTransitionDemo
      intro="Creates or omits a subtree boundary for View Transition name discovery."
      note="view-transition-scope isolates descendant names; the JavaScript API still starts the transition and performs the underlying state change."
      property="view-transition-scope"
      referenceNote="CSS keywords and global keywords for view-transition-scope."
    >
      <BrowserGatedCssNote property="view-transition-scope" value="all" effect="isolated subtree name discovery and element-scoped transition behavior" />
      <DemoSection label="view-transition-scope:none" note="Creates no new boundary. The named panel remains in the document transition's surrounding name scope.">
        <ViewTransitionPanel captureKind="scope" className="view-transition-scope:none view-transition-name:scope-none-panel" label="view-transition-scope:none" title="document-scoped names" detail="The button starts a document transition; none does not opt this panel out of capture.">
          {(active) => <MiniPage active={active} />}
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-scope:all" note="Establishes a subtree scope. When supported, the control starts the transition on that element instead of the whole document.">
        <ViewTransitionPanel api="element" captureKind="scope" className="view-transition-scope:all view-transition-name:scope-all-panel" label="view-transition-scope:all" title="isolated subtree names" detail="The element API captures this panel and its descendants as an isolated transition root.">
          {(active) => <MiniPage active={active} />}
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}

export function ViewTransitionGroupDemo() {
  return (
    <ViewTransitionDemo
      intro="Builds parent-child relationships between independently named View Transition captures."
      note="view-transition-group only affects elements that already have view-transition-name; use it to preserve clipping, transforms, or shared movement in the generated transition tree."
      property="view-transition-group"
      referenceNote="CSS keywords, named ancestor groups, and global keywords for view-transition-group."
    >
      <BrowserGatedCssNote property="view-transition-group" value="contain" effect="nested generated View Transition pseudo-element groups" />
      <DemoSection label="view-transition-group:normal" note="The parent and child are both captured, but normal adds no nesting container, so the generated groups stay flat.">
        <ViewTransitionPanel captureKind="group" className="view-transition-name:group-normal-parent view-transition-group:normal" label="view-transition-group:normal" parentCapture title="flat capture tree" detail="Both names are real captures; normal does not make the parent group contain the child group.">
          {(active) => (
            <div data-view-transition-child="" className={`view-transition-name:group-normal-child ${groupChildClassName} ${active ? "justify-self:end w:2/3 bg-color:[color-mix(in_oklab,var(--color-primary-900)_18%,transparent)]" : "justify-self:start w:1/2"}`}>
              named child
            </div>
          )}
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-group:contain" note="contain turns this named parent capture into a container for independently named descendants.">
        <ViewTransitionPanel
          captureKind="group"
          className="view-transition-name:group-contain-parent view-transition-group:contain"
          label="view-transition-group:contain"
          parentCapture
          title="nested capture tree"
          detail="The child's generated group nests under this parent's generated group when the browser supports View Transitions Level 2."
        >
          {(active) => (
            <div data-view-transition-child="" className={`view-transition-name:group-contain-child ${groupChildClassName} ${active ? "justify-self:end w:2/3 bg-color:[color-mix(in_oklab,var(--color-primary-900)_18%,transparent)]" : "justify-self:start w:1/2"}`}>
              contained child
            </div>
          )}
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-group:gallery" note="A custom identifier points each named child group at the captured ancestor whose view-transition-name is gallery.">
        <ViewTransitionPanel captureKind="group" className="view-transition-name:gallery" label="view-transition-group:gallery" parentCapture title="named ancestor group" detail="Each card owns a unique capture name and explicitly chooses the gallery ancestor as its generated parent group.">
          {(active) => (
            <div className="d:grid grid-columns:[repeat(3,minmax(0,1fr))] gap:[6px] min-w:0">
              <span data-view-transition-child="" className={`view-transition-name:gallery-card view-transition-group:gallery ${groupChildClassName} ${active ? "order:last bg-color:primary-900 text-color:primary-100" : "order:first"}`}>
                A
              </span>
              <span className={`view-transition-name:gallery-card-two view-transition-group:gallery ${groupChildClassName} ${active ? "order:first" : "order:0"}`}>B</span>
              <span className="view-transition-name:gallery-card-three view-transition-group:gallery order:0 d:grid place-items:center min-h:[62px] p:2x rd:2x bg-color:[color-mix(in_oklab,var(--color-primary-900)_14%,transparent)] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,var(--color-primary-900)_48%,transparent)] font-size:[12px] font-weight:7x text-align:center">
                C
              </span>
            </div>
          )}
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}

export function ViewTransitionClassDemo() {
  return (
    <ViewTransitionDemo
      intro="Assigns one or more classes to generated View Transition pseudo-elements."
      note="view-transition-class does not capture an element by itself. Pair it with view-transition-name, then target the class from generated View Transition pseudo-element selectors."
      property="view-transition-class"
      referenceNote="CSS keywords and TeaCSS-supported class name forms for view-transition-class."
    >
      <BrowserGatedCssNote property="view-transition-class" value="card" effect="class-qualified generated View Transition pseudo-element selectors" />
      <DemoSection label="view-transition-class:none" note="Does not add an extra transition class to the generated pseudo-elements.">
        <ViewTransitionPanel captureKind="class" className="view-transition-class:none view-transition-name:class-none-card" label="view-transition-class:none" title="named, unclassified capture" detail="view-transition-name creates the capture; none adds no reusable pseudo-element selector hook.">
          {(active) => <MiniPage active={active} />}
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-class:card" note="Adds a card transition class for shared pseudo-element styling.">
        <ViewTransitionPanel captureKind="class" className="view-transition-class:card view-transition-name:class-card" label="view-transition-class:card" title="named capture + card hook" detail="The real API transition runs; *.card pseudo-element selectors can style this capture alongside other card names.">
          {(active) => <MiniPage active={active} />}
        </ViewTransitionPanel>
      </DemoSection>
      <DemoSection label="view-transition-class:[card_featured]" note="Adds multiple classes so a featured card can receive more specific transition styling.">
        <ViewTransitionPanel
          captureKind="class"
          className="view-transition-class:[card_featured] view-transition-name:class-featured-card"
          label="view-transition-class:[card_featured]"
          title="named capture + two hooks"
          detail="Bracket syntax emits card featured so broad and specific pseudo-element selectors can share the same capture."
        >
          {(active) => <div className={`d:grid place-items:center min-h:[68px] p:[10px] font-weight:7x ${active ? "bg-color:primary-850 text-color:primary-100" : "bg-color:primary-900 text-color:primary-100"}`}>featured card</div>}
        </ViewTransitionPanel>
      </DemoSection>
    </ViewTransitionDemo>
  );
}
