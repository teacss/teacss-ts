import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleStack } from "../_shared/RuleTokenGallery";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 12 } as const;
const chip = { padding: "6px 10px", background: "#fff" } as const;

// Per-property demos: each renders above its property's reference list.

const appearanceRows = [
  ["appearance:none", "appearance:none;"],
  ["appearance:auto", "appearance:auto;"],
  ["appearance:base", "appearance:base;"],
  ["appearance:base-select", "appearance:base-select;"],
  ["appearance:textfield", "appearance:textfield;"],
  ["appearance:menulist-button", "appearance:menulist-button;"],
  ["appearance:button", "appearance:button;"],
  ["appearance:searchfield", "appearance:searchfield;"],
  ["appearance:textarea", "appearance:textarea;"],
  ["appearance:push-button", "appearance:push-button;"],
  ["appearance:slider-horizontal", "appearance:slider-horizontal;"],
  ["appearance:checkbox", "appearance:checkbox;"],
  ["appearance:radio", "appearance:radio;"],
  ["appearance:square-button", "appearance:square-button;"],
  ["appearance:menulist", "appearance:menulist;"],
  ["appearance:listbox", "appearance:listbox;"],
  ["appearance:meter", "appearance:meter;"],
  ["appearance:progress-bar", "appearance:progress-bar;"],
  ["appearance:inherit", "appearance:inherit;"],
  ["appearance:initial", "appearance:initial;"],
  ["appearance:revert", "appearance:revert;"],
  ["appearance:revert-layer", "appearance:revert-layer;"],
  ["appearance:unset", "appearance:unset;"],
] as const;

const appearanceGroups: RuleTokenGroup[] = [
  {
    title: "appearance",
    rows: appearanceRows.map(([className, css]): RuleTokenRow => ({ className, css })),
  },
];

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
      <DemoSection label="user-select:none" note="Text cannot be selected with the mouse or keyboard.">
        <p className="user-select:none" style={{ ...frame, margin: 0 }}>
          try to select this text — you can't
        </p>
      </DemoSection>

      <DemoSection label="user-select:all" note="A single click selects the whole block at once, not just a word.">
        <p className="user-select:all" style={{ ...frame, margin: 0 }}>
          click once anywhere — the entire line selects
        </p>
      </DemoSection>

      <DemoSection label="user-select:text" note="Normal text selection (the default for text content).">
        <p className="user-select:text" style={{ ...frame, margin: 0 }}>
          select any part of this text freely
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function PointerEventsDemo() {
  return (
    <DemoCanvas title="pointer-events" intro="Controls whether an element responds to mouse and pointer input.">
      <DemoSection label="pointer-events:none" note="The element ignores all mouse events — hover and clicks pass through.">
        <button type="button" className="pointer-events:none" onClick={() => alert("never fires")} style={{ ...frame, opacity: 0.6, cursor: "default" }}>
          un-clickable button
        </button>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ResizeDemo() {
  return (
    <DemoCanvas title="resize" intro="Lets the user drag-resize an element, in one or both axes.">
      <DemoSection label="resize:both" note="Drag the bottom-right corner to resize freely on both axes.">
        <textarea className="resize:both" defaultValue="resizable: both" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>

      <DemoSection label="resize:horizontal" note="Drag the right edge — only horizontal resizing is allowed.">
        <textarea className="resize:horizontal" defaultValue="resizable: horizontal only" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>

      <DemoSection label="resize:vertical" note="Drag the bottom edge — only vertical resizing is allowed.">
        <textarea className="resize:vertical" defaultValue="resizable: vertical only" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>

      <DemoSection label="resize:none" note="The resize grip is removed — the textarea can't be dragged at all.">
        <textarea className="resize:none" defaultValue="not resizable" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function AppearanceDemo() {
  return (
    <DemoCanvas title="appearance" intro="Strips a control's native chrome so it can be styled from scratch.">
      <div style={ruleStack}>
        <RuleExample label="appearance:" note="Appearance utilities choose the browser-native control style, or remove it for custom styling.">
          <RuleTokenGroups groups={appearanceGroups} anchorPrefix="appearance" />
        </RuleExample>

        <DemoSection label="appearance:none" note="Strips the browser's native styling so a control can be styled from scratch (here a stripped-down select).">
          <select className="appearance:none" defaultValue="b" style={{ ...frame, width: 200 }}>
            <option value="a">native chrome removed</option>
            <option value="b">appearance:none</option>
          </select>
        </DemoSection>
      </div>
    </DemoCanvas>
  );
}

export function TouchActionDemo() {
  return (
    <DemoCanvas title="touch-action" intro="Declares which touch gestures the browser may handle on the element.">
      <DemoSection label="touch-action:none" note="Disables browser touch gestures (pan/zoom) on the element — used for custom drag/gesture surfaces. No visible change on desktop.">
        <div className="touch-action:none" style={{ ...frame }}>
          custom-gesture surface
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ColorSchemeDemo() {
  return (
    <DemoCanvas title="color-scheme" intro="Opts a subtree into the browser's light or dark UI for native widgets.">
      <DemoSection label="color-scheme:dark" note="Opts the subtree into the browser's dark UI for form controls and scrollbars.">
        <div className="color-scheme:dark" style={{ ...frame, background: "#27272a", color: "#fafafa" }}>
          <input defaultValue="dark-scheme input" style={{ width: 200 }} />
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FieldSizingDemo() {
  return (
    <DemoCanvas title="field-sizing" intro="Lets a form control size itself to its content instead of a fixed box.">
      <DemoSection label="field-sizing:content" note="The control grows to fit its content instead of a fixed width. Type into the field to see it expand (supported browsers).">
        <input className="field-sizing:content" defaultValue="type here" style={{ ...frame }} />
      </DemoSection>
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
