import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { AdjustmentGeneratedCanvas } from "./InteractivityDemo";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const muted = "color-mix(in oklab, currentColor 58%, transparent)";
const accent = "#0f766e";
const accentSoft = "color-mix(in oklab, #0f766e 15%, transparent)";
const dangerSoft = "color-mix(in oklab, #dc2626 12%, transparent)";
const row = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "stretch" } as const;
const chip = { border: "1px solid color-mix(in oklab, currentColor 14%, transparent)", background: "Canvas", color: "CanvasText", padding: "8px 10px", font: "inherit", fontSize: 12, fontWeight: 650 } as const;

function Surface({ className, title, detail, children, style }: { className: string; title: ReactNode; detail: ReactNode; children?: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section className={className} style={{ ...frame, minWidth: 190, display: "grid", gap: 8, alignContent: "start", ...style }}>
        <strong>{title}</strong>
        <span style={{ color: muted, fontSize: 12 }}>{detail}</span>
        {children}
      </section>
    </LabeledSample>
  );
}

function ControlButton({ className, children, disabled = false, style }: { className: string; children: ReactNode; disabled?: boolean; style?: CSSProperties }) {
  return (
    <button className={className} type="button" disabled={disabled} style={{ ...chip, background: disabled ? "color-mix(in oklab, currentColor 8%, transparent)" : accent, color: disabled ? muted : "#fff", borderColor: disabled ? "color-mix(in oklab, currentColor 12%, transparent)" : accent, ...style }}>
      {children}
    </button>
  );
}

function EditableField({ className, label, value, style }: { className: string; label: string; value: string; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <label style={{ ...frame, display: "grid", gap: 7, minWidth: 220, ...style }}>
        <span style={{ fontSize: 12, color: muted }}>{label}</span>
        <input className={className} defaultValue={value} style={{ border: "1px solid color-mix(in oklab, currentColor 16%, transparent)", padding: "8px 10px", font: "inherit", minWidth: 0 }} />
      </label>
    </LabeledSample>
  );
}

function GesturePad({ className, title, axis }: { className: string; title: string; axis: "free" | "x" | "y" | "locked" }) {
  const lineStyle: CSSProperties = axis === "x" ? { width: 92, height: 8 } : axis === "y" ? { width: 8, height: 58 } : axis === "locked" ? { width: 64, height: 64, transform: "rotate(45deg)" } : { width: 76, height: 42, transform: "rotate(-12deg)" };

  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 180, minHeight: 124, display: "grid", gap: 8, placeItems: "center" }}>
        <strong>{title}</strong>
        <span style={{ ...lineStyle, display: "block", borderRadius: 999, background: axis === "locked" ? dangerSoft : accentSoft, outline: `1px solid ${axis === "locked" ? "#dc2626" : accent}` }} />
      </div>
    </LabeledSample>
  );
}

function ResizeBox({ className, label, style }: { className: string; label: string; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <textarea className={className} defaultValue={label} style={{ ...frame, width: 190, height: 74, minWidth: 120, minHeight: 54, font: "inherit", ...style }} />
    </LabeledSample>
  );
}

function CaretPreview({ className, label, caret }: { className: string; label: string; caret: "bar" | "block" | "underscore" | "blink" | "manual" }) {
  const caretStyle: CSSProperties =
    caret === "block"
      ? { width: 13, height: 18, background: accent }
      : caret === "underscore"
        ? { width: 16, height: 3, background: accent, alignSelf: "end" }
        : caret === "manual"
          ? { width: 2, height: 18, background: accent, opacity: 1 }
          : caret === "blink"
            ? { width: 2, height: 18, background: accent, opacity: 0.45 }
            : { width: 2, height: 18, background: accent };

  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 210, display: "grid", gap: 8 }}>
        <strong>{label}</strong>
        <div style={{ display: "flex", gap: 4, alignItems: "center", border: "1px solid color-mix(in oklab, currentColor 14%, transparent)", padding: "8px 10px", background: "Canvas" }}>
          <span>edit</span>
          <span style={caretStyle} />
          <span style={{ color: muted }}>text</span>
        </div>
      </div>
    </LabeledSample>
  );
}

function PrintSheet({ className, title, exact = false }: { className: string; title: string; exact?: boolean }) {
  return (
    <LabeledSample label={className}>
      <section className={className} style={{ ...frame, width: 210, minHeight: 128, display: "grid", gap: 8, background: exact ? "#0f766e" : "Canvas", color: exact ? "#fff" : "CanvasText" }}>
        <strong>{title}</strong>
        <span style={{ fontSize: 12, color: exact ? "rgb(255 255 255 / 0.82)" : muted }}>{exact ? "brand-critical colors remain meaningful in print" : "decorative color may be simplified by the browser"}</span>
        <div style={{ height: 22, background: exact ? "rgb(255 255 255 / 0.28)" : "color-mix(in oklab, currentColor 9%, transparent)" }} />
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
        <div style={row}>
          <ControlButton className="cursor:pointer">click action</ControlButton>
          <ControlButton className="cursor:not-allowed" disabled>
            unavailable action
          </ControlButton>
          <ControlButton className="cursor:grab" style={{ background: "Canvas", color: "CanvasText" }}>
            draggable handle
          </ControlButton>
          <ControlButton className="cursor:text" style={{ background: "Canvas", color: "CanvasText" }}>
            editable text
          </ControlButton>
        </div>
      </DemoSection>
      <DemoSection label="cursor:col-resize" note="Resize cursors communicate the axis before the user drags a splitter.">
        <Surface className="cursor:col-resize" title="column edge" detail="drag horizontally" style={{ width: 260 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 8px 1fr", gap: 8, alignItems: "stretch" }}>
            <span style={{ minHeight: 56, background: "color-mix(in oklab, currentColor 7%, transparent)" }} />
            <span style={{ background: accent }} />
            <span style={{ minHeight: 56, background: "color-mix(in oklab, currentColor 7%, transparent)" }} />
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
          <div style={{ ...frame, position: "relative", width: 300, minHeight: 116, display: "grid", placeItems: "center" }}>
            <button type="button" style={{ ...chip, background: accent, color: "#fff" }}>
              underlying action
            </button>
            <div className="pointer-events:none" style={{ position: "absolute", inset: 18, display: "grid", placeItems: "center", background: "rgb(15 118 110 / 0.15)", border: `1px dashed ${accent}`, color: accent, fontWeight: 650 }}>
              click passes through
            </div>
          </div>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="pointer-events:stroke" note="SVG can target painted geometry such as a stroke instead of the whole box.">
        <LabeledSample label="pointer-events:stroke">
          <svg className="pointer-events:stroke" aria-label="SVG stroke click target" viewBox="0 0 140 72" style={{ ...frame, width: 210, height: 108 }}>
            <title>SVG stroke click target</title>
            <circle cx="70" cy="36" r="23" fill="transparent" stroke={accent} strokeWidth="16" />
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
        <Surface className="interactivity:inert" title="inactive panel" detail="disabled while a modal task is active" style={{ opacity: 0.62 }}>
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
        <Surface className="window-drag:move" title="drag region" detail="move the app window" style={{ width: 320 }}>
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: "#ef4444" }} />
            <span style={{ width: 10, height: 10, borderRadius: 999, background: "#f59e0b" }} />
            <span style={{ width: 10, height: 10, borderRadius: 999, background: "#22c55e" }} />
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
          <select className="appearance:auto" defaultValue="native" style={{ ...frame, width: 220 }}>
            <option value="native">native select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:none" note="Removes native chrome so the control can match a custom system.">
        <LabeledSample label="appearance:none">
          <select className="appearance:none" defaultValue="custom" style={{ ...frame, width: 220, border: `2px solid ${accent}`, borderRadius: 0 }}>
            <option value="custom">custom select</option>
          </select>
        </LabeledSample>
      </DemoSection>
      <DemoSection label="appearance:searchfield" note="Requests search-field treatment for a text input.">
        <EditableField className="appearance:searchfield" label="search control" value="filter docs" />
      </DemoSection>
      <DemoSection label="appearance:checkbox" note="Native checkbox styling remains available when the semantic control is still useful.">
        <LabeledSample label="appearance:checkbox">
          <label style={{ ...frame, display: "flex", gap: 8, alignItems: "center", width: 220 }}>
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
        <EditableField className="field-sizing:fixed" label="fixed control" value="fixed width control" style={{ width: 260 }} />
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
