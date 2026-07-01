import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoChip, demoFrame } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection, rulePreviewRow } from "../_shared/RuleTokenGallery";

const frame = demoFrame;
const chip = { ...demoChip, padding: "6px 10px", background: "#fff" } as const;

// Per-property demos: each renders above its property's reference list.

const appearanceValues = [
  ["none", "Remove native control chrome so the element can be fully custom styled."],
  ["auto", "Use the browser's normal native appearance for this control."],
  ["base", "Use the generic base control appearance where the browser supports it."],
  ["base-select", "Use the base select-control appearance where supported."],
  ["textfield", "Ask the control to render like a text input."],
  ["menulist-button", "Ask the control to render like the button portion of a menu list."],
  ["button", "Ask the control to render like a native button."],
  ["searchfield", "Ask the control to render like a native search input."],
  ["textarea", "Ask the control to render like a multi-line text area."],
  ["push-button", "Ask the control to render like a push button."],
  ["slider-horizontal", "Ask the control to render like a horizontal slider."],
  ["checkbox", "Ask the control to render like a checkbox."],
  ["radio", "Ask the control to render like a radio button."],
  ["square-button", "Ask the control to render like a compact square button."],
  ["menulist", "Ask the control to render like a menu-list select."],
  ["listbox", "Ask the control to render like a list box."],
  ["meter", "Ask the control to render like a meter."],
  ["progress-bar", "Ask the control to render like a progress bar."],
  ["inherit", "Copy the parent's appearance value."],
  ["initial", "Reset appearance to its CSS initial value."],
  ["revert", "Roll appearance back to the value from a lower cascade origin."],
  ["revert-layer", "Roll appearance back across earlier cascade layers."],
  ["unset", "Use inherit when inherited, otherwise use the initial value."],
] as const;

const appearanceRows = appearanceValues.map(
  ([value, guidance]): RuleGuidanceRow => ({
    className: `appearance:${value}`,
    guidance,
    css: `appearance:${value};`,
  }),
);

const userSelectRows = [
  { className: "user-select:auto", guidance: "Let the browser choose normal selection behavior for the element.", css: "user-select:auto;" },
  { className: "user-select:text", guidance: "Force ordinary text selection when an ancestor disables it.", css: "user-select:text;" },
  { className: "user-select:none", guidance: "Prevent accidental text selection on drag handles, buttons, and custom controls.", css: "user-select:none;" },
  { className: "user-select:contain", guidance: "Keep a selection from escaping outside this element where supported.", css: "user-select:contain;" },
  { className: "user-select:all", guidance: "Select the whole block at once, useful for copyable commands or tokens.", css: "user-select:all;" },
] satisfies readonly RuleGuidanceRow[];

const pointerEventsRows = [
  { className: "pointer-events:auto", guidance: "Use the normal hit-testing behavior for HTML elements.", css: "pointer-events:auto;" },
  { className: "pointer-events:none", guidance: "Make the element transparent to pointer hit-testing so clicks pass through.", css: "pointer-events:none;" },
  { className: "pointer-events:all", guidance: "Make an SVG element respond anywhere in its painted or unpainted shape.", css: "pointer-events:all;" },
  { className: "pointer-events:visiblePainted", guidance: "SVG hit-testing: only visible painted fill or stroke can receive events.", css: "pointer-events:visiblePainted;" },
  { className: "pointer-events:visibleFill", guidance: "SVG hit-testing: only the visible fill area can receive events.", css: "pointer-events:visibleFill;" },
  { className: "pointer-events:visibleStroke", guidance: "SVG hit-testing: only the visible stroke can receive events.", css: "pointer-events:visibleStroke;" },
  { className: "pointer-events:visible", guidance: "SVG hit-testing: visible fill or stroke geometry can receive events.", css: "pointer-events:visible;" },
  { className: "pointer-events:painted", guidance: "SVG hit-testing: painted fill or stroke can receive events, even if hidden by visibility.", css: "pointer-events:painted;" },
  { className: "pointer-events:fill", guidance: "SVG hit-testing: the fill geometry is the click target.", css: "pointer-events:fill;" },
  { className: "pointer-events:stroke", guidance: "SVG hit-testing: the stroke geometry is the click target.", css: "pointer-events:stroke;" },
  { className: "pointer-events:bounding-box", guidance: "SVG hit-testing: the element's bounding box is the click target.", css: "pointer-events:bounding-box;" },
] satisfies readonly RuleGuidanceRow[];

const resizeRows = [
  { className: "resize:none", guidance: "Remove the resize handle.", css: "resize:none;" },
  { className: "resize:both", guidance: "Allow resizing in both physical axes.", css: "resize:both;" },
  { className: "resize:horizontal", guidance: "Allow width-only resizing.", css: "resize:horizontal;" },
  { className: "resize:vertical", guidance: "Allow height-only resizing.", css: "resize:vertical;" },
  { className: "resize:block", guidance: "Allow resizing in the logical block axis.", css: "resize:block;" },
  { className: "resize:inline", guidance: "Allow resizing in the logical inline axis.", css: "resize:inline;" },
  { className: "resize:x", guidance: "TeaCSS alias for resize:horizontal.", css: "resize:horizontal;" },
  { className: "resize:y", guidance: "TeaCSS alias for resize:vertical.", css: "resize:vertical;" },
] satisfies readonly RuleGuidanceRow[];

const touchActionRows = [
  { className: "touch-action:auto", guidance: "Let the browser handle all normal browser gestures.", css: "touch-action:auto;" },
  { className: "touch-action:none", guidance: "Disable browser gestures so a custom gesture surface can handle touch input.", css: "touch-action:none;" },
  { className: "touch-action:pan-x", guidance: "Allow horizontal panning only.", css: "touch-action:pan-x;" },
  { className: "touch-action:pan-y", guidance: "Allow vertical panning only.", css: "touch-action:pan-y;" },
  { className: "touch-action:pan-left", guidance: "Allow panning that starts toward the left.", css: "touch-action:pan-left;" },
  { className: "touch-action:pan-right", guidance: "Allow panning that starts toward the right.", css: "touch-action:pan-right;" },
  { className: "touch-action:pan-up", guidance: "Allow panning that starts upward.", css: "touch-action:pan-up;" },
  { className: "touch-action:pan-down", guidance: "Allow panning that starts downward.", css: "touch-action:pan-down;" },
  { className: "touch-action:pinch-zoom", guidance: "Allow pinch zooming while restricting other gestures through neighboring values.", css: "touch-action:pinch-zoom;" },
  { className: "touch-action:manipulation", guidance: "Allow panning and pinch zooming while disabling double-tap zoom delays.", css: "touch-action:manipulation;" },
] satisfies readonly RuleGuidanceRow[];

const colorSchemeRows = [
  { className: "color-scheme:normal", guidance: "Use the page's normal color-scheme negotiation.", css: "color-scheme:normal;" },
  { className: "color-scheme:light", guidance: "Tell native widgets to render in light mode.", css: "color-scheme:light;" },
  { className: "color-scheme:dark", guidance: "Tell native widgets to render in dark mode.", css: "color-scheme:dark;" },
  { className: "color-scheme:light-dark", guidance: "Support light first, then dark if the environment chooses it.", css: "color-scheme:light dark;" },
  { className: "color-scheme:dark-light", guidance: "Support dark first, then light if the environment chooses it.", css: "color-scheme:dark light;" },
  { className: "color-scheme:only-light", guidance: "Force only the light scheme for this subtree.", css: "color-scheme:only light;" },
  { className: "color-scheme:only-dark", guidance: "Force only the dark scheme for this subtree.", css: "color-scheme:only dark;" },
] satisfies readonly RuleGuidanceRow[];

const fieldSizingRows = [
  { className: "field-sizing:fixed", guidance: "Keep the form control at its specified width and height.", css: "field-sizing:fixed;" },
  { className: "field-sizing:content", guidance: "Let the control become content-sized where supported.", css: "field-sizing:content;" },
] satisfies readonly RuleGuidanceRow[];

export function CursorDemo() {
  return (
    <DemoCanvas title="cursor" intro="Sets the mouse cursor shown when hovering the element.">
      <DemoSection label="cursor:* (representative values)" note="Hover each chip to see its cursor shape.">
        <div style={{ ...frame, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="cursor:pointer" style={chip}>
            pointer
          </span>
          <span className="cursor:grab" style={chip}>
            grab
          </span>
          <span className="cursor:move" style={chip}>
            move
          </span>
          <span className="cursor:text" style={chip}>
            text
          </span>
          <span className="cursor:crosshair" style={chip}>
            crosshair
          </span>
          <span className="cursor:help" style={chip}>
            help
          </span>
          <span className="cursor:not-allowed" style={chip}>
            not-allowed
          </span>
          <span className="cursor:wait" style={chip}>
            wait
          </span>
          <span className="cursor:progress" style={chip}>
            progress
          </span>
          <span className="cursor:zoom-in" style={chip}>
            zoom-in
          </span>
          <span className="cursor:col-resize" style={chip}>
            col-resize
          </span>
          <span className="cursor:ns-resize" style={chip}>
            ns-resize
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function AccentColorDemo() {
  return (
    <DemoCanvas title="accent-color" intro="Tints native form controls without restyling them from scratch.">
      <DemoSection label="accent-color:violet-500" note="Tints native form controls (checkbox, radio, range) violet.">
        <div style={{ ...frame, display: "flex", gap: 16, alignItems: "center" }}>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:violet-500" type="checkbox" defaultChecked /> checkbox
          </label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:violet-500" type="radio" defaultChecked /> radio
          </label>
          <input className="accent-color:violet-500" type="range" defaultValue={60} />
        </div>
      </DemoSection>

      <DemoSection label="accent-color:teal-500" note="The same controls tinted a different palette color.">
        <div style={{ ...frame, display: "flex", gap: 16, alignItems: "center" }}>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:teal-500" type="checkbox" defaultChecked /> checkbox
          </label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:teal-500" type="radio" defaultChecked /> radio
          </label>
          <input className="accent-color:teal-500" type="range" defaultValue={40} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CaretColorDemo() {
  return (
    <DemoCanvas title="caret-color" intro="Colors the text-insertion caret in editable fields.">
      <DemoSection label="caret-color:pink-500" note="Colors the text-insertion caret. Click into the field.">
        <input className="caret-color:pink-500" defaultValue="click to see the caret" style={{ ...frame, width: 240 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function CaretShapeDemo() {
  return (
    <DemoCanvas title="caret-shape" intro="Renders the text caret as a bar, block, or underscore.">
      <DemoSection label="caret-shape:block" note="Renders the caret as a block instead of a thin bar. Click into the field.">
        <input className="caret-shape:block caret-color:violet-500" defaultValue="block-shaped caret" style={{ ...frame, width: 240 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function UserSelectDemo() {
  return (
    <DemoCanvas title="user-select" intro="Controls whether text can be selected with the mouse or keyboard.">
      <RuleGuidanceSection label="user-select:" note="Selection utilities are useful when a surface alternates between readable text, copyable snippets, and drag-like controls." rows={userSelectRows} anchorPrefix="user-select">
        <div style={{ display: "grid", gap: 8 }}>
          <p className="user-select:none" style={{ ...frame, margin: 0 }}>
            try to select this drag handle text
          </p>
          <p className="user-select:all" style={{ ...frame, margin: 0 }}>
            click once to select this whole copyable token
          </p>
          <p className="user-select:text" style={{ ...frame, margin: 0 }}>
            select any part of this normal paragraph freely
          </p>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function PointerEventsDemo() {
  return (
    <DemoCanvas title="pointer-events" intro="Controls whether an element responds to mouse and pointer input.">
      <RuleGuidanceSection label="pointer-events:" note="HTML mostly uses auto or none; SVG adds paint-aware click target values for fill, stroke, and bounding boxes." rows={pointerEventsRows} anchorPrefix="pointer-events">
        <div style={rulePreviewRow}>
          <button type="button" className="pointer-events:auto" style={frame}>
            normal click target
          </button>
          <button type="button" className="pointer-events:none" style={{ ...frame, opacity: 0.6, cursor: "default" }}>
            pass-through target
          </button>
          <svg className="pointer-events:stroke" aria-label="SVG stroke click target" viewBox="0 0 120 64" style={{ ...frame, width: 160, height: 88 }}>
            <title>SVG stroke click target</title>
            <circle cx="60" cy="32" r="22" fill="transparent" stroke="#7c3aed" strokeWidth="14" />
          </svg>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ResizeDemo() {
  return (
    <DemoCanvas title="resize" intro="Lets the user drag-resize an element, in one or both axes.">
      <RuleGuidanceSection label="resize:" note="Physical values name screen axes; logical values follow writing mode. TeaCSS also keeps x/y aliases for horizontal/vertical." rows={resizeRows} anchorPrefix="resize">
        <div style={rulePreviewRow}>
          <textarea className="resize:both" defaultValue="both axes" style={{ ...frame, width: 180, height: 60 }} />
          <textarea className="resize:horizontal" defaultValue="horizontal only" style={{ ...frame, width: 180, height: 60 }} />
          <textarea className="resize:vertical" defaultValue="vertical only" style={{ ...frame, width: 180, height: 60 }} />
          <textarea className="resize:none" defaultValue="no handle" style={{ ...frame, width: 180, height: 60 }} />
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function AppearanceDemo() {
  return (
    <DemoCanvas title="appearance" intro="Strips a control's native chrome so it can be styled from scratch.">
      <RuleGuidanceSection label="appearance:" note="Appearance utilities choose the browser-native control style, or remove it for custom styling." rows={appearanceRows} guidanceHeader="Description" anchorPrefix="appearance">
        <div style={rulePreviewRow}>
          <select className="appearance:auto" defaultValue="native" style={{ ...frame, width: 190 }}>
            <option value="native">appearance:auto</option>
          </select>
          <select className="appearance:none" defaultValue="custom" style={{ ...frame, width: 190, borderRadius: 0, border: "2px solid #7c3aed" }}>
            <option value="custom">appearance:none</option>
          </select>
          <input className="appearance:searchfield" type="search" defaultValue="searchfield" style={{ ...frame, width: 190 }} />
          <label style={{ ...frame, display: "flex", gap: 8, alignItems: "center" }}>
            <input className="appearance:checkbox" type="checkbox" defaultChecked /> checkbox
          </label>
          <label style={{ ...frame, display: "flex", gap: 8, alignItems: "center" }}>
            <input className="appearance:radio" type="radio" defaultChecked /> radio
          </label>
          <meter className="appearance:meter" min={0} max={100} value={72} style={{ ...frame, width: 190 }}>
            72%
          </meter>
          <progress className="appearance:progress-bar" max={100} value={52} style={{ ...frame, width: 190 }}>
            52%
          </progress>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function TouchActionDemo() {
  return (
    <DemoCanvas title="touch-action" intro="Declares which touch gestures the browser may handle on the element.">
      <RuleGuidanceSection label="touch-action:" note="Touch action is a contract with the browser: keep browser gestures when the page should scroll or zoom, remove them for a custom gesture surface." rows={touchActionRows} anchorPrefix="touch-action">
        <div style={rulePreviewRow}>
          <div className="touch-action:auto" style={frame}>
            browser gestures allowed
          </div>
          <div className="touch-action:pan-x" style={frame}>
            horizontal pan surface
          </div>
          <div className="touch-action:pan-y" style={frame}>
            vertical pan surface
          </div>
          <div className="touch-action:none" style={frame}>
            custom gesture surface
          </div>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function ColorSchemeDemo() {
  return (
    <DemoCanvas title="color-scheme" intro="Opts a subtree into the browser's light or dark UI for native widgets.">
      <RuleGuidanceSection label="color-scheme:" note="Color scheme affects browser-rendered native widgets such as inputs, selects, scrollbars, and form control internals." rows={colorSchemeRows} anchorPrefix="color-scheme">
        <div style={rulePreviewRow}>
          <div className="color-scheme:light" style={{ ...frame, background: "#fff", color: "#18181b" }}>
            <input defaultValue="light native widgets" style={{ width: 180 }} />
          </div>
          <div className="color-scheme:dark" style={{ ...frame, background: "#27272a", color: "#fafafa" }}>
            <input defaultValue="dark native widgets" style={{ width: 180 }} />
          </div>
          <div className="color-scheme:light-dark" style={{ ...frame }}>
            <input defaultValue="light dark support" style={{ width: 180 }} />
          </div>
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function FieldSizingDemo() {
  return (
    <DemoCanvas title="field-sizing" intro="Lets a form control size itself to its content instead of a fixed box.">
      <RuleGuidanceSection label="field-sizing:" note="Fixed controls obey the declared box; content-sized controls can grow to fit their own value in supported browsers." rows={fieldSizingRows} anchorPrefix="field-sizing">
        <div style={rulePreviewRow}>
          <input className="field-sizing:fixed" defaultValue="fixed width control" style={{ ...frame, width: 180 }} />
          <input className="field-sizing:content" defaultValue="content-sized control" style={frame} />
        </div>
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

export function UserDragDemo() {
  return (
    <DemoCanvas title="user-drag" intro="Controls whether an element can be picked up and dragged with the mouse (WebKit).">
      <DemoSection label="user-drag:none" note="Stops the element from being dragged as a draggable item. Try to drag each chip — the second resists.">
        <div style={{ ...frame, display: "flex", gap: 8 }}>
          <span style={chip}>draggable (default)</span>
          <span className="user-drag:none" style={chip}>
            user-drag:none
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PrintColorAdjustDemo() {
  return (
    <DemoCanvas title="print-color-adjust" intro="Tells the browser whether it may strip backgrounds and colors to save ink when printing.">
      <DemoSection label="print-color-adjust:exact" note="exact forces backgrounds and colors to print as-shown instead of being optimized away. Only affects the printed page.">
        <div className="print-color-adjust:exact bg-color:violet-500" style={{ ...frame, color: "#fff" }}>
          prints its background exactly
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
