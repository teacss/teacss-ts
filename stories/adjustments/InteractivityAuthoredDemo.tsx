import type { ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { AdjustmentGeneratedCanvas } from "./InteractivityDemo";

const outlineClassName = "outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)]";
const frameClassName = `${outlineClassName} box-sizing:border p:[10px] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const mutedTextClassName = "text-color:[color-mix(in_oklab,currentColor_58%,transparent)] font-size:[12px]";
const rowClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:stretch min-w:0";
const surfaceClassName = `${frameClassName} min-w:[190px] d:grid gap:2x align-content:start`;
const controlButtonClassName = "appearance:none border-width:1 border-style:solid p-y:2x p-x:[10px] font-family:inherit font-size:[12px] font-weight:[650] line-height:inherit";
const primaryControlClassName = `${controlButtonClassName} border-color:teal-700 bg-color:teal-700 text-color:white`;
const neutralControlClassName = `${controlButtonClassName} border-color:[color-mix(in_oklab,currentColor_14%,transparent)] bg-color:Canvas text-color:CanvasText`;
const disabledControlClassName = `${controlButtonClassName} border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_8%,transparent)] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]`;
const editableFrameClassName = `${frameClassName} d:grid gap:[7px] min-w:[220px]`;
const editableInputClassName = "box-sizing:border min-w:0 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_16%,transparent)] p-y:2x p-x:[10px] font-family:inherit font-size:inherit font-weight:inherit line-height:inherit";
const gesturePadClassName = `${frameClassName} w:[180px] min-h:[124px] d:grid gap:2x place-items:center`;
const gestureLineBaseClassName = "d:block radius:full";
const resizeBoxClassName = `${frameClassName} box-sizing:border w:[190px] h:[74px] min-w:[120px] min-h:[54px] font-family:inherit font-size:inherit font-weight:inherit line-height:inherit`;
const caretPreviewClassName = `${frameClassName} w:[210px] d:grid gap:2x`;
const caretFieldClassName = "d:flex gap:1x align-items:center border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_14%,transparent)] p-y:2x p-x:[10px] bg-color:Canvas";
const caretBarClassName = "d:block w:[2px] h:[18px] bg-color:teal-700";
const printSheetClassName = `${outlineClassName} box-sizing:border p:[10px] w:[210px] min-h:[128px] d:grid gap:2x`;

function Surface({ className, title, detail, children, sizeClassName = "" }: { className: string; title: ReactNode; detail: ReactNode; children?: ReactNode; sizeClassName?: string }) {
  return (
    <LabeledSample label={className}>
      <section className={`${className} ${surfaceClassName} ${sizeClassName}`}>
        <strong>{title}</strong>
        <span className={mutedTextClassName}>{detail}</span>
        {children}
      </section>
    </LabeledSample>
  );
}

function ControlButton({ className, children, disabled = false, tone = "primary" }: { className: string; children: ReactNode; disabled?: boolean; tone?: "primary" | "neutral" }) {
  return (
    <button className={`${className} ${disabled ? disabledControlClassName : tone === "neutral" ? neutralControlClassName : primaryControlClassName}`} type="button" disabled={disabled}>
      {children}
    </button>
  );
}

function EditableField({ className, label, value, sizeClassName = "" }: { className: string; label: string; value: string; sizeClassName?: string }) {
  return (
    <LabeledSample label={className}>
      <label className={`${editableFrameClassName} ${sizeClassName}`}>
        <span className={mutedTextClassName}>{label}</span>
        <input className={`${className} ${editableInputClassName}`} defaultValue={value} />
      </label>
    </LabeledSample>
  );
}

function GesturePad({ className, title, axis }: { className: string; title: string; axis: "free" | "x" | "y" | "locked" }) {
  const lineClassName =
    axis === "x"
      ? "w:[92px] h:2x"
      : axis === "y"
        ? "w:2x h:[58px]"
        : axis === "locked"
          ? "w:[64px] h:[64px] rotate:45 bg-color:[color-mix(in_oklab,#dc2626_12%,transparent)] outline outline-width:1 outline-color:red-600"
          : "w:[76px] h:[42px] rotate:-12 bg-color:[color-mix(in_oklab,#0f766e_15%,transparent)] outline outline-width:1 outline-color:teal-700";
  const lineToneClassName = axis === "locked" || axis === "free" ? "" : "bg-color:[color-mix(in_oklab,#0f766e_15%,transparent)] outline outline-width:1 outline-color:teal-700";

  return (
    <LabeledSample label={className}>
      <div className={`${className} ${gesturePadClassName}`}>
        <strong>{title}</strong>
        <span className={`${gestureLineBaseClassName} ${lineClassName} ${lineToneClassName}`} />
      </div>
    </LabeledSample>
  );
}

function ResizeBox({ className, label }: { className: string; label: string }) {
  return (
    <LabeledSample label={className}>
      <textarea className={`${className} ${resizeBoxClassName}`} defaultValue={label} />
    </LabeledSample>
  );
}

function CaretPreview({ className, label, caret }: { className: string; label: string; caret: "bar" | "block" | "underscore" | "blink" | "manual" }) {
  const caretClassName = caret === "block" ? "d:block w:[13px] h:[18px] bg-color:teal-700" : caret === "underscore" ? "d:block w:[16px] h:[3px] align-self:end bg-color:teal-700" : caret === "blink" ? `${caretBarClassName} opacity:45` : caretBarClassName;

  return (
    <LabeledSample label={className}>
      <div className={`${className} ${caretPreviewClassName}`}>
        <strong>{label}</strong>
        <div className={caretFieldClassName}>
          <span>edit</span>
          <span className={caretClassName} />
          <span className="text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">text</span>
        </div>
      </div>
    </LabeledSample>
  );
}

function PrintSheet({ className, title, exact = false }: { className: string; title: string; exact?: boolean }) {
  return (
    <LabeledSample label={className}>
      <section className={`${className} ${printSheetClassName} ${exact ? "bg-color:teal-700 text-color:white" : "bg-color:Canvas text-color:CanvasText"}`}>
        <strong>{title}</strong>
        <span className={`font-size:[12px] ${exact ? "text-color:[rgb(255_255_255_/_0.82)]" : "text-color:[color-mix(in_oklab,currentColor_58%,transparent)]"}`}>{exact ? "brand-critical colors remain meaningful in print" : "decorative color may be simplified by the browser"}</span>
        <div className={`h:[22px] ${exact ? "bg-color:[rgb(255_255_255_/_0.28)]" : "bg-color:[color-mix(in_oklab,currentColor_9%,transparent)]"}`} />
      </section>
    </LabeledSample>
  );
}

function AuthoredInteractivityCanvas({ title, intro, property = title, note = `Representative authored examples for ${property}.`, children }: { title: string; intro: ReactNode; property?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <AdjustmentGeneratedCanvas intro={intro} note={note} property={property} title={title}>
      {children}
    </AdjustmentGeneratedCanvas>
  );
}

export function CursorDemo() {
  return (
    <AuthoredInteractivityCanvas title="cursor" intro="Sets the mouse cursor shown when hovering the element.">
      <DemoSection label="cursor:pointer" note="Signals that a target performs a click action.">
        <div className={rowClassName}>
          <ControlButton className="cursor:pointer">click action</ControlButton>
          <ControlButton className="cursor:not-allowed" disabled>
            unavailable action
          </ControlButton>
          <ControlButton className="cursor:grab" tone="neutral">
            draggable handle
          </ControlButton>
          <ControlButton className="cursor:text" tone="neutral">
            editable text
          </ControlButton>
        </div>
      </DemoSection>
      <DemoSection label="cursor:col-resize" note="Resize cursors communicate the axis before the user drags a splitter.">
        <Surface className="cursor:col-resize" title="column edge" detail="drag horizontally" sizeClassName="w:[260px]">
          <div className="d:grid grid-columns:[1fr_8px_1fr] gap:2x align-items:stretch">
            <span className="min-h:[56px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)]" />
            <span className="bg-color:teal-700" />
            <span className="min-h:[56px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)]" />
          </div>
        </Surface>
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function PointerEventsDemo() {
  return (
    <AuthoredInteractivityCanvas title="pointer-events" intro="Controls whether an element responds to pointer input.">
      <DemoSection label="pointer-events:auto" note="The element remains the active click target.">
        <Surface className="pointer-events:auto" title="normal target" detail="button receives the pointer event">
          <ControlButton className="pointer-events:auto">open menu</ControlButton>
        </Surface>
      </DemoSection>
      <DemoSection label="pointer-events:none" note="The overlay is visually present, but the click passes through to the control below.">
        <LabeledSample label="pointer-events:none">
          <div className={`${frameClassName} position:relative w:[300px] min-h:[116px] d:grid place-items:center`}>
            <button type="button" className={primaryControlClassName}>
              underlying action
            </button>
            <div className="pointer-events:none position:absolute i:[18px] d:grid place-items:center bg-color:[rgb(15_118_110_/_0.15)] border-width:1 border-style:dashed border-color:teal-700 text-color:teal-700 font-weight:[650]">click passes through</div>
          </div>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="pointer-events:stroke" note="SVG can target painted geometry such as a stroke instead of the whole box.">
        <LabeledSample label="pointer-events:stroke">
          <svg className={`pointer-events:stroke ${frameClassName} w:[210px] h:[108px]`} aria-label="SVG stroke click target" viewBox="0 0 140 72">
            <title>SVG stroke click target</title>
            <circle cx="70" cy="36" r="23" fill="transparent" stroke="#0f766e" strokeWidth="16" />
            <text x="70" y="41" textAnchor="middle" fontSize="12" fill="currentColor">
              stroke hit area
            </text>
          </svg>
        </LabeledSample>
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function UserSelectDemo() {
  return (
    <AuthoredInteractivityCanvas title="user-select" intro="Controls whether users may select text in an element. Use `user-select:none` for drag handles, `all` for one-click copy surfaces, and `text` for normal readable content.">
      <DemoSection label="user-select:none" note="Prevents accidental selection on drag handles and command surfaces.">
        <Surface className="user-select:none" title="drag handle" detail="selection disabled" />
      </DemoSection>
      <DemoSection label="user-select:all" note="A single click can select the whole command for copying.">
        <Surface className="user-select:all" title="copyable command" detail="bun add teacss" />
      </DemoSection>
      <DemoSection label="user-select:text" note="Keeps normal paragraph selection available inside richer surfaces.">
        <Surface className="user-select:text" title="readable note" detail="select any part of this text normally" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function UserDragDemo() {
  return (
    <AuthoredInteractivityCanvas
      title="user-drag"
      intro={
        <>
          Controls whether an element can become the dragged item in WebKit-compatible browsers. This is a non-standard compatibility property; use the{" "}
          <a href="https://www.w3.org/TR/html5/editing.html#dnd" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C HTML drag-and-drop model
          </a>{" "}
          for the standard interaction contract.
        </>
      }
    >
      <DemoSection label="user-drag:auto" note="Leaves the browser's default drag behavior in place.">
        <Surface className="user-drag:auto" title="image card" detail="browser decides whether it can be dragged" />
      </DemoSection>
      <DemoSection label="user-drag:none" note="Locks the object in place so dragging can be reserved for the surrounding UI.">
        <Surface className="user-drag:none" title="drag locked" detail="element itself will not be picked up" />
        <BrowserGatedCssNote property="user-drag" value="none" effect="a guaranteed drag-disable behavior outside WebKit-compatible implementations" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function TouchActionDemo() {
  return (
    <AuthoredInteractivityCanvas title="touch-action" intro="Declares which touch gestures the browser may handle.">
      <DemoSection label="touch-action:auto" note="Keeps normal browser gestures such as scroll and pinch zoom.">
        <GesturePad className="touch-action:auto" title="browser gestures" axis="free" />
      </DemoSection>
      <DemoSection label="touch-action:none" note="Reserves touch input for a custom gesture surface.">
        <GesturePad className="touch-action:none" title="custom gesture surface" axis="locked" />
      </DemoSection>
      <DemoSection label="touch-action:pan-x" note="Allows horizontal panning while blocking vertical gesture handling.">
        <GesturePad className="touch-action:pan-x" title="horizontal pan surface" axis="x" />
      </DemoSection>
      <DemoSection label="touch-action:pan-y" note="Allows vertical panning while blocking horizontal gesture handling.">
        <GesturePad className="touch-action:pan-y" title="vertical pan surface" axis="y" />
      </DemoSection>
      <DemoSection label="touch-action:manipulation" note="Keeps pan and pinch behavior while removing double-tap delays.">
        <GesturePad className="touch-action:manipulation" title="fast manipulation" axis="free" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function ResizeDemo() {
  return (
    <AuthoredInteractivityCanvas title="resize" intro="Lets the user drag-resize an element in one or both axes.">
      <DemoSection label="resize:both" note="A note or editor can grow in both axes.">
        <ResizeBox className="resize:both" label="resizable note" />
      </DemoSection>
      <DemoSection label="resize:horizontal" note="Only inline size can change.">
        <ResizeBox className="resize:horizontal" label="horizontal only" />
      </DemoSection>
      <DemoSection label="resize:vertical" note="Only block size can change.">
        <ResizeBox className="resize:vertical" label="vertical only" />
      </DemoSection>
      <DemoSection label="resize:none" note="Removes the resize handle from fixed controls.">
        <ResizeBox className="resize:none" label="fixed size" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InteractivityControlDemo() {
  return (
    <AuthoredInteractivityCanvas title="interactivity" intro="Controls whether a subtree participates in user interaction.">
      <DemoSection label="interactivity:auto" note="The panel remains interactive and participates in normal focus and hit testing.">
        <Surface className="interactivity:auto" title="active panel" detail="controls are available">
          <ControlButton className="interactivity:auto">continue</ControlButton>
        </Surface>
      </DemoSection>
      <DemoSection label="interactivity:inert" note="The subtree is represented but not available for interaction.">
        <Surface className="interactivity:inert" title="inactive panel" detail="disabled while a modal task is active" sizeClassName="opacity:62">
          <ControlButton className="interactivity:inert" disabled>
            blocked action
          </ControlButton>
        </Surface>
        <BrowserGatedCssNote property="interactivity" value="inert" effect="guaranteed inert-subtree behavior in every browser" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay" intro="Sets the delay before interest-triggered UI opens and closes.">
      <DemoSection label="interest-delay:normal" note="Uses the browser's normal hover or interest timing.">
        <Surface className="interest-delay:normal" title="normal preview" detail="default open and close timing" />
      </DemoSection>
      <DemoSection label="interest-delay:100" note="Uses the same short delay for both showing and hiding interest UI.">
        <Surface className="interest-delay:100" title="quick preview" detail="100ms open and close delay" />
      </DemoSection>
      <DemoSection label="interest-delay:[120ms_400ms]" note="Sets asymmetric timing for fast open and calmer close behavior.">
        <Surface className="interest-delay:[120ms_400ms]" title="asymmetric delay" detail="120ms open, 400ms close" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayStartDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay-start" intro="Sets the opening delay for interest-triggered UI.">
      <DemoSection label="interest-delay-start:100" note="Opens the preview quickly after intent is detected.">
        <Surface className="interest-delay-start:100" title="quick open" detail="100ms before showing" />
      </DemoSection>
      <DemoSection label="interest-delay-start:200" note="Requires a more deliberate hover or focus before showing extra UI.">
        <Surface className="interest-delay-start:200" title="delayed open" detail="200ms before showing" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayEndDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay-end" intro="Sets the closing delay for interest-triggered UI.">
      <DemoSection label="interest-delay-end:100" note="Hides the preview quickly after interest ends.">
        <Surface className="interest-delay-end:100" title="quick hide" detail="100ms before closing" />
      </DemoSection>
      <DemoSection label="interest-delay-end:[0.4s]" note="Keeps the popover open briefly so small pointer slips do not dismiss it.">
        <Surface className="interest-delay-end:[0.4s]" title="delayed hide" detail="400ms before closing" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function WindowDragDemo() {
  return (
    <AuthoredInteractivityCanvas title="window-drag" intro="Marks regions that can drag an app window in supporting environments.">
      <DemoSection label="window-drag:move" note="A custom title bar can become the drag region.">
        <Surface className="window-drag:move" title="drag region" detail="move the app window" sizeClassName="w:[320px]">
          <div className="d:flex gap:[6px]">
            <span className="w:[10px] h:[10px] radius:full bg-color:red-500" />
            <span className="w:[10px] h:[10px] radius:full bg-color:amber-500" />
            <span className="w:[10px] h:[10px] radius:full bg-color:green-500" />
          </div>
        </Surface>
      </DemoSection>
      <DemoSection label="window-drag:none" note="Interactive buttons inside the title bar opt out of window dragging.">
        <Surface className="window-drag:none" title="button zone" detail="normal click target inside the title bar">
          <ControlButton className="window-drag:none">settings</ControlButton>
        </Surface>
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function AppearanceDemo() {
  return (
    <AuthoredInteractivityCanvas title="appearance" intro="Chooses native control chrome or removes it for custom styling.">
      <DemoSection label="appearance:auto" note="Uses the platform's normal native control rendering.">
        <LabeledSample label="appearance:auto">
          <select className={`appearance:auto ${frameClassName} w:[220px]`} defaultValue="native">
            <option value="native">native select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:none" note="Removes native chrome so the control can match a custom system.">
        <LabeledSample label="appearance:none">
          <select className={`appearance:none ${frameClassName} w:[220px] border-width:2 border-style:solid border-color:teal-700 radius:0`} defaultValue="custom">
            <option value="custom">custom select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:searchfield" note="Requests search-field treatment for a text input.">
        <EditableField className="appearance:searchfield" label="search control" value="filter docs" />
      </DemoSection>
      <DemoSection label="appearance:checkbox" note="Native checkbox styling remains available when the semantic control is still useful.">
        <LabeledSample label="appearance:checkbox">
          <label className={`${frameClassName} d:flex gap:2x align-items:center w:[220px]`}>
            <input className="appearance:checkbox" type="checkbox" defaultChecked /> native checkbox
          </label>
        </LabeledSample>
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function FieldSizingDemo() {
  return (
    <AuthoredInteractivityCanvas title="field-sizing" intro="Lets a form control stay fixed or size itself from its content.">
      <DemoSection label="field-sizing:fixed" note="Keeps the declared width even when the value is short.">
        <EditableField className="field-sizing:fixed" label="fixed control" value="fixed width control" sizeClassName="w:[260px]" />
      </DemoSection>
      <DemoSection label="field-sizing:content" note="Lets supported controls fit their own value.">
        <EditableField className="field-sizing:content" label="content-sized control" value="content-sized control" />
        <BrowserGatedCssNote property="field-sizing" value="content" effect="guaranteed content-sized form controls in every browser" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function CaretShapeDemo() {
  return (
    <AuthoredInteractivityCanvas title="caret-shape" intro="Renders the text caret as a bar, block, or underscore.">
      <DemoSection label="caret-shape:bar" note="Uses the familiar vertical insertion marker.">
        <CaretPreview className="caret-shape:bar" label="bar caret" caret="bar" />
      </DemoSection>
      <DemoSection label="caret-shape:block" note="Uses a block caret for terminal-like editors.">
        <CaretPreview className="caret-shape:block" label="block caret" caret="block" />
      </DemoSection>
      <DemoSection label="caret-shape:underscore" note="Uses an underline caret for compact command fields.">
        <CaretPreview className="caret-shape:underscore" label="underscore caret" caret="underscore" />
        <BrowserGatedCssNote property="caret-shape" value="block" effect="guaranteed live caret-shape rendering" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function CaretAnimationDemo() {
  return (
    <AuthoredInteractivityCanvas title="caret-animation" intro="Controls whether the insertion caret follows browser-managed animation.">
      <DemoSection label="caret-animation:auto" note="Lets the browser manage the caret blink.">
        <CaretPreview className="caret-animation:auto" label="automatic blink" caret="blink" />
      </DemoSection>
      <DemoSection label="caret-animation:manual" note="Keeps the caret available for an editor that controls its own blink state.">
        <CaretPreview className="caret-animation:manual" label="manual blink" caret="manual" />
        <BrowserGatedCssNote property="caret-animation" value="manual" effect="guaranteed live caret animation behavior" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function PrintColorAdjustDemo() {
  return (
    <AuthoredInteractivityCanvas title="print-color-adjust" intro="Tells the browser whether it may simplify backgrounds and colors when printing.">
      <DemoSection label="print-color-adjust:economy" note="Allows decorative color to be simplified for ink or contrast.">
        <PrintSheet className="print-color-adjust:economy" title="economy print" />
      </DemoSection>
      <DemoSection label="print-color-adjust:exact" note="Preserves brand-critical colors when the color carries meaning.">
        <PrintSheet className="print-color-adjust:exact" title="brand-critical colors" exact />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}
