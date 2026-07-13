import { type ReactNode, useState } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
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
const editableFrameClassName = `${frameClassName} d:grid gap:[7px] min-w:0`;
const editableInputClassName = "box-sizing:border min-w:0 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_16%,transparent)] p-y:2x p-x:[10px] font-family:inherit font-size:inherit font-weight:inherit line-height:inherit";
const appearanceControlClassName = "box-sizing:border w:[220px] max-w:full font-family:inherit font-size:inherit line-height:inherit";
const gesturePadClassName = `${frameClassName} box-sizing:border w:[210px] h:[132px] overflow:auto`;
const gestureContentBaseClassName = "box-sizing:border d:grid gap:2x place-items:center p:3x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const gestureLineBaseClassName = "d:block radius:full";
const resizeBoxClassName = `${frameClassName} box-sizing:border w:[190px] h:[74px] min-w:[120px] min-h:[54px] font-family:inherit font-size:inherit font-weight:inherit line-height:inherit`;
const caretPreviewClassName = `${frameClassName} w:[210px] d:grid gap:2x`;
const popoverClassName = `${frameClassName} m:0 max-w:[240px] bg-color:Canvas text-color:CanvasText`;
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

function ControlButton({ className, children, disabled = false, onClick, tone = "primary" }: { className: string; children: ReactNode; disabled?: boolean; onClick?: () => void; tone?: "primary" | "neutral" }) {
  return (
    <button className={`${className} ${disabled ? disabledControlClassName : tone === "neutral" ? neutralControlClassName : primaryControlClassName}`} type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

function EditableField({ className, inputClassName = "", inputType, label, value, sizeClassName = "w:[260px] max-w:full" }: { className: string; inputClassName?: string; inputType?: "search"; label: string; value: string; sizeClassName?: string }) {
  return (
    <LabeledSample label={className}>
      <label className={`${editableFrameClassName} ${sizeClassName}`}>
        <span className={mutedTextClassName}>{label}</span>
        <input className={`${className} ${editableInputClassName}${inputClassName ? ` ${inputClassName}` : ""}`} defaultValue={value} type={inputType} />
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
  const contentSizeClassName = axis === "x" ? "min-w:[360px] min-h:[104px]" : axis === "y" ? "min-w:[180px] min-h:[280px]" : "min-w:[340px] min-h:[240px]";

  return (
    <LabeledSample label={className}>
      <section aria-label={`${title} touch surface`} className={`${className} ${gesturePadClassName}`} data-touch-surface="">
        <div className={`${gestureContentBaseClassName} ${contentSizeClassName}`}>
          <strong>{title}</strong>
          <span className={mutedTextClassName}>Use a touchscreen or simulated touch input to test the allowed pan direction.</span>
          <span className={`${gestureLineBaseClassName} ${lineClassName} ${lineToneClassName}`} />
        </div>
      </section>
    </LabeledSample>
  );
}

function ResizeBox({ accessibleLabel, className, label }: { accessibleLabel: string; className: string; label: string }) {
  return (
    <LabeledSample label={className}>
      <textarea aria-label={accessibleLabel} className={`${className} ${resizeBoxClassName}`} defaultValue={label} />
    </LabeledSample>
  );
}

function CaretField({ accessibleLabel, className, label, value }: { accessibleLabel: string; className: string; label: string; value: string }) {
  return (
    <LabeledSample label={className}>
      <label className={caretPreviewClassName}>
        <strong>{label}</strong>
        <span className={mutedTextClassName}>Focus the editable field to inspect the browser-rendered caret.</span>
        <input aria-label={accessibleLabel} className={`${className} ${editableInputClassName}`} defaultValue={value} />
      </label>
    </LabeledSample>
  );
}

function InterestInvoker({ className, detail, label, targetId }: { className: string; detail: string; label: string; targetId: string }) {
  const interestFor = { interestfor: targetId } as Record<string, string>;
  const hintPopover = { popover: "hint" } as Record<string, string>;

  return (
    <LabeledSample label={className}>
      <div className={`${frameClassName} d:grid gap:2x w:[260px]`}>
        <button {...interestFor} aria-controls={targetId} className={`${className} ${primaryControlClassName}`} type="button">
          {label}
        </button>
        <span className={mutedTextClassName}>Hover or focus the invoker to request its hint popover.</span>
        <div {...hintPopover} className={popoverClassName} id={targetId}>
          {detail}
        </div>
      </div>
    </LabeledSample>
  );
}

function InterestInvokerSupportNote() {
  return (
    <BrowserGatedNote>
      Live timing requires both the CSS property and the HTML interest-invoker API. If <code>interestTargetElement</code> is unavailable, the real <code>interestfor</code> and <code>popover="hint"</code> markup remains inspectable, but hovering or focusing will not open the hint.
    </BrowserGatedNote>
  );
}

function PrintSheet({ className, detail, title }: { className: string; detail: string; title: string }) {
  return (
    <LabeledSample label={className}>
      <section className={`${className} ${printSheetClassName} bg-color:teal-700 text-color:white`} data-print-preview-sample="">
        <strong>{title}</strong>
        <span className="font-size:[12px] text-color:[rgb(255_255_255_/_0.82)]">{detail}</span>
        <div className="h:[22px] bg-color:[rgb(255_255_255_/_0.28)]" />
        <span className="font-size:[11px] text-color:[rgb(255_255_255_/_0.82)]">On-screen illustration only</span>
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
  const [normalActivations, setNormalActivations] = useState(0);
  const [passThroughActivations, setPassThroughActivations] = useState(0);
  const [strokeHits, setStrokeHits] = useState(0);
  const activateStroke = () => setStrokeHits((count) => count + 1);

  return (
    <AuthoredInteractivityCanvas title="pointer-events" intro="Controls whether an element responds to pointer input.">
      <DemoSection label="pointer-events:auto" note="The element remains the active click target.">
        <Surface className="pointer-events:auto" title="normal target" detail="button receives the pointer event">
          <ControlButton className="pointer-events:auto" onClick={() => setNormalActivations((count) => count + 1)}>
            open menu
          </ControlButton>
          <output aria-live="polite">{normalActivations} activations</output>
        </Surface>
      </DemoSection>
      <DemoSection label="pointer-events:none" note="The overlay is visually present, but the click passes through to the control below.">
        <LabeledSample label="pointer-events:none">
          <div className={`${frameClassName} position:relative w:[300px] min-h:[116px] d:grid place-items:center`}>
            <button type="button" className={primaryControlClassName} onClick={() => setPassThroughActivations((count) => count + 1)}>
              underlying action
            </button>
            <div className="pointer-events:none position:absolute i:[18px] d:grid place-items:center bg-color:[rgb(15_118_110_/_0.15)] border-width:1 border-style:dashed border-color:teal-700 text-color:teal-700 font-weight:[650]">click passes through</div>
            <output aria-live="polite" className="position:absolute i-b:[4px] i-a:[10px] font-size:[12px]">
              {passThroughActivations} activations
            </output>
          </div>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="pointer-events:stroke" note="SVG can target painted geometry such as a stroke instead of the whole box; the counter changes only when the painted ring is hit.">
        <LabeledSample label="pointer-events:stroke">
          <div className={`${frameClassName} d:grid gap:2x justify-items:start w:[240px] max-w:full`}>
            <button aria-label="Painted SVG stroke hit target" className="pointer-events:none appearance:none border-width:0 p:0 bg-color:transparent outline-offset:2" data-pointer-stroke-control="" onClick={activateStroke} type="button">
              <svg aria-hidden="true" className="w:[210px] h:[108px]" focusable="false" viewBox="0 0 140 72">
                <circle className="pointer-events:stroke cursor:pointer" cx="70" cy="36" data-pointer-stroke-target="" fill="transparent" r="23" stroke="#0f766e" strokeWidth="16" />
                <text className="pointer-events:none" x="70" y="41" textAnchor="middle" fontSize="12" fill="currentColor">
                  click ring
                </text>
              </svg>
            </button>
            <output aria-live="polite">{strokeHits} stroke hits</output>
            <span className={mutedTextClassName}>Click the painted ring; its transparent center and the surrounding frame do not increment the counter.</span>
          </div>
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
        <ResizeBox accessibleLabel="Both-axis resizable note" className="resize:both" label="both physical axes" />
      </DemoSection>
      <DemoSection label="resize:horizontal" note="Only width changes along the horizontal physical axis.">
        <ResizeBox accessibleLabel="Horizontal-axis resizable note" className="resize:horizontal" label="horizontal physical axis" />
      </DemoSection>
      <DemoSection label="resize:vertical" note="Only height changes along the vertical physical axis.">
        <ResizeBox accessibleLabel="Vertical-axis resizable note" className="resize:vertical" label="vertical physical axis" />
      </DemoSection>
      <DemoSection label="resize:inline" note="Follows the logical inline axis for the element's writing mode.">
        <ResizeBox accessibleLabel="Logical inline-axis resizable note" className="resize:inline" label="logical inline axis" />
      </DemoSection>
      <DemoSection label="resize:block" note="Follows the logical block axis for the element's writing mode.">
        <ResizeBox accessibleLabel="Logical block-axis resizable note" className="resize:block" label="logical block axis" />
      </DemoSection>
      <DemoSection label="resize:none" note="Removes the resize handle from fixed controls.">
        <ResizeBox accessibleLabel="Fixed-size note" className="resize:none" label="fixed size" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InteractivityControlDemo() {
  const [activeActivations, setActiveActivations] = useState(0);
  const [inertActivations, setInertActivations] = useState(0);

  return (
    <AuthoredInteractivityCanvas title="interactivity" intro="Controls whether a subtree participates in user interaction.">
      <DemoSection label="interactivity:auto" note="The panel remains interactive and participates in normal focus and hit testing.">
        <Surface className="interactivity:auto" title="active panel" detail="controls are available">
          <ControlButton className="cursor:pointer" onClick={() => setActiveActivations((count) => count + 1)}>
            continue
          </ControlButton>
          <output aria-live="polite">{activeActivations} activations</output>
        </Surface>
      </DemoSection>
      <DemoSection label="interactivity:inert" note="The subtree is represented but not available for interaction.">
        <Surface className="interactivity:inert" title="inactive panel" detail="try focusing or activating the enabled descendant" sizeClassName="opacity:62">
          <ControlButton className="cursor:pointer" onClick={() => setInertActivations((count) => count + 1)}>
            try blocked action
          </ControlButton>
        </Surface>
        <output aria-live="polite">{inertActivations} inert activations</output>
        <BrowserGatedCssNote property="interactivity" value="inert" effect="guaranteed inert-subtree behavior in every browser" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay" intro="Sets the delay before interest-triggered UI opens and closes.">
      <DemoSection label="interest-delay:normal" note="Uses the browser's normal hover or interest timing.">
        <InterestInvoker className="interest-delay:normal" detail="Default open and close timing." label="normal preview" targetId="interest-delay-normal-preview" />
      </DemoSection>
      <DemoSection label="interest-delay:100" note="Uses the same short delay for both showing and hiding interest UI.">
        <InterestInvoker className="interest-delay:100" detail="100ms open and close delay." label="quick preview" targetId="interest-delay-quick-preview" />
      </DemoSection>
      <DemoSection label="interest-delay:[120ms_400ms]" note="Sets asymmetric timing for fast open and calmer close behavior.">
        <InterestInvoker className="interest-delay:[120ms_400ms]" detail="120ms open and 400ms close delay." label="asymmetric preview" targetId="interest-delay-asymmetric-preview" />
        <InterestInvokerSupportNote />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayStartDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay-start" intro="Sets the opening delay for interest-triggered UI.">
      <DemoSection label="interest-delay-start:100" note="Opens the preview quickly after intent is detected.">
        <InterestInvoker className="interest-delay-start:100" detail="100ms before showing." label="quick open" targetId="interest-delay-start-quick-preview" />
      </DemoSection>
      <DemoSection label="interest-delay-start:200" note="Requires a more deliberate hover or focus before showing extra UI.">
        <InterestInvoker className="interest-delay-start:200" detail="200ms before showing." label="delayed open" targetId="interest-delay-start-delayed-preview" />
        <InterestInvokerSupportNote />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function InterestDelayEndDemo() {
  return (
    <AuthoredInteractivityCanvas title="interest-delay-end" intro="Sets the closing delay for interest-triggered UI.">
      <DemoSection label="interest-delay-end:100" note="Hides the preview quickly after interest ends.">
        <InterestInvoker className="interest-delay-end:100" detail="100ms before closing." label="quick hide" targetId="interest-delay-end-quick-preview" />
      </DemoSection>
      <DemoSection label="interest-delay-end:[0.4s]" note="Keeps the popover open briefly so small pointer slips do not dismiss it.">
        <InterestInvoker className="interest-delay-end:[0.4s]" detail="400ms before closing." label="delayed hide" targetId="interest-delay-end-delayed-preview" />
        <InterestInvokerSupportNote />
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
        <BrowserGatedCssNote property="window-drag" value="none" effect="guaranteed window dragging in ordinary browser tabs" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function AppearanceDemo() {
  return (
    <AuthoredInteractivityCanvas title="appearance" intro="Chooses native, base, or primitive control appearance while preserving the control's HTML semantics.">
      <DemoSection label="appearance:auto" note="Uses the platform's normal native control rendering.">
        <LabeledSample label="appearance:auto">
          <select aria-label="Native appearance select" className={`appearance:auto ${frameClassName} w:[220px]`} defaultValue="native">
            <option value="native">native select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:none" note="Removes native chrome so the control can match a custom system.">
        <LabeledSample label="appearance:none">
          <select aria-label="Custom appearance select" className={`appearance:none ${frameClassName} w:[220px] border-width:2 border-style:solid border-color:teal-700 radius:0`} defaultValue="custom">
            <option value="custom">custom select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:base" note="Requests the CSS UI 4 base appearance: a styleable, usable UA starting point instead of platform-native chrome.">
        <LabeledSample label="appearance:base">
          <button className={`appearance:base ${appearanceControlClassName}`} data-appearance-base-control="" type="button">
            base appearance button
          </button>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:base-select" note="Applies the base appearance only to a select control or its picker; other elements use auto behavior.">
        <LabeledSample label="appearance:base-select">
          <select aria-label="Base appearance select" className={`appearance:base-select ${appearanceControlClassName}`} data-appearance-base-select="" defaultValue="base">
            <option value="base">base select</option>
          </select>
        </LabeledSample>
        <BrowserGatedNote>
          Widgets without a base appearance fall back to auto. base-select applies base only to select and <code>::picker(select)</code>, then behaves like auto elsewhere. The current CSS UI 4 draft notes that the complete cross-control base stylesheet is not ready to ship, so browser rendering may still match auto.
        </BrowserGatedNote>
      </DemoSection>
      <DemoSection label="appearance:searchfield" note="Requests search-field treatment for a text input.">
        <EditableField className="appearance:searchfield" inputType="search" label="search control" value="filter docs" />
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
        <EditableField className="field-sizing:fixed" label="fixed control" value="short" />
      </DemoSection>
      <DemoSection label="field-sizing:content" note="Lets supported controls shrink-wrap their value instead of stretching to the fixed comparison width.">
        <EditableField className="field-sizing:content" inputClassName="justify-self:start max-w:full" label="content-sized control" value="short" sizeClassName="w:max max-w:full justify-self:start" />
        <BrowserGatedCssNote property="field-sizing" value="content" effect="guaranteed content-sized form controls in every browser" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function CaretShapeDemo() {
  return (
    <AuthoredInteractivityCanvas title="caret-shape" intro="Renders the text caret as a bar, block, or underscore.">
      <DemoSection label="caret-shape:bar" note="Uses the familiar vertical insertion marker.">
        <CaretField accessibleLabel="Bar caret field" className="caret-shape:bar caret-color:teal-500" label="bar caret" value="focus to inspect the bar caret" />
      </DemoSection>
      <DemoSection label="caret-shape:block" note="Uses a block caret for terminal-like editors.">
        <CaretField accessibleLabel="Block caret field" className="caret-shape:block caret-color:teal-500" label="block caret" value="focus to inspect the block caret" />
      </DemoSection>
      <DemoSection label="caret-shape:underscore" note="Uses an underline caret for compact command fields.">
        <CaretField accessibleLabel="Underscore caret field" className="caret-shape:underscore caret-color:teal-500" label="underscore caret" value="focus to inspect the underscore caret" />
        <BrowserGatedCssNote property="caret-shape" value="block" effect="guaranteed live caret-shape rendering" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function CaretAnimationDemo() {
  return (
    <AuthoredInteractivityCanvas title="caret-animation" intro="Controls whether the insertion caret follows browser-managed animation.">
      <DemoSection label="caret-animation:auto" note="Lets the browser manage the caret blink.">
        <CaretField accessibleLabel="Automatic caret animation field" className="caret-animation:auto caret-color:teal-500" label="automatic blink" value="focus to inspect browser animation" />
      </DemoSection>
      <DemoSection label="caret-animation:manual" note="Keeps the caret available for an editor that controls its own blink state.">
        <CaretField accessibleLabel="Manual caret animation field" className="caret-animation:manual caret-color:teal-500" label="manual animation" value="focus to inspect the unanimated caret" />
        <BrowserGatedCssNote property="caret-animation" value="manual" effect="guaranteed live caret animation behavior" />
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}

export function PrintColorAdjustDemo() {
  return (
    <AuthoredInteractivityCanvas title="print-color-adjust" intro="Tells the browser whether it may simplify backgrounds and colors in printed output; the on-screen samples intentionally do not simulate a print result.">
      <DemoSection label="print-color-adjust:economy" note="In print preview, allows decorative color to be simplified for ink, contrast, or user preferences.">
        <PrintSheet className="print-color-adjust:economy" detail="The browser may simplify this authored teal surface when printing." title="economy request" />
      </DemoSection>
      <DemoSection label="print-color-adjust:exact" note="In print preview, asks the browser to preserve authored colors when they carry meaning.">
        <PrintSheet className="print-color-adjust:exact" detail="Requests preserving the same authored teal surface when printing." title="exact request" />
        <BrowserGatedNote>Both samples intentionally match on screen. Open print preview to inspect the browser's print treatment; user print settings and printer capabilities can still override the requested color policy.</BrowserGatedNote>
      </DemoSection>
    </AuthoredInteractivityCanvas>
  );
}
