import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 12 } as const;

export function InteractivityDemo() {
  return (
    <DemoCanvas
      title="Interactivity"
      intro="cursor, accent-color, caret-color, user-select, pointer-events, resize, appearance, touch-action, caret-shape, color-scheme, and field-sizing utilities."
    >
      <DemoSection label="cursor:pointer" note="Hover each chip to see its cursor: pointer, grab, not-allowed, wait, zoom-in.">
        <div style={{ ...frame, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className="cursor:pointer" style={{ padding: "6px 10px", background: "#fff", borderRadius: 6 }}>pointer</span>
          <span className="cursor:grab" style={{ padding: "6px 10px", background: "#fff", borderRadius: 6 }}>grab</span>
          <span className="cursor:not-allowed" style={{ padding: "6px 10px", background: "#fff", borderRadius: 6 }}>not-allowed</span>
          <span className="cursor:wait" style={{ padding: "6px 10px", background: "#fff", borderRadius: 6 }}>wait</span>
          <span className="cursor:zoom-in" style={{ padding: "6px 10px", background: "#fff", borderRadius: 6 }}>zoom-in</span>
        </div>
      </DemoSection>

      <DemoSection label="accent-color:violet-06" note="Tints native form controls (checkbox, radio, range).">
        <div style={{ ...frame, display: "flex", gap: 16, alignItems: "center" }}>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:violet-06" type="checkbox" defaultChecked /> checkbox
          </label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input className="accent-color:violet-06" type="radio" defaultChecked /> radio
          </label>
          <input className="accent-color:violet-06" type="range" defaultValue={60} />
        </div>
      </DemoSection>

      <DemoSection label="caret-color:pink-06" note="Colors the text-insertion caret. Click into the field.">
        <input className="caret-color:pink-06" defaultValue="click to see the caret" style={{ ...frame, width: 240 }} />
      </DemoSection>

      <DemoSection label="caret-shape:block" note="Renders the caret as a block instead of a thin bar. Click into the field.">
        <input className="caret-shape:block caret-color:violet-06" defaultValue="block-shaped caret" style={{ ...frame, width: 240 }} />
      </DemoSection>

      <DemoSection label="user-select:none" note="Text cannot be selected with the mouse.">
        <p className="user-select:none" style={{ ...frame, margin: 0 }}>try to select this text — you can't</p>
      </DemoSection>

      <DemoSection label="pointer-events:none" note="The element ignores all mouse events — hover and clicks pass through.">
        <button
          type="button"
          className="pointer-events:none"
          onClick={() => alert("never fires")}
          style={{ ...frame, opacity: 0.6, cursor: "default" }}
        >
          un-clickable button
        </button>
      </DemoSection>

      <DemoSection label="resize:both" note="Drag the bottom-right corner to resize freely.">
        <textarea className="resize:both" defaultValue="resizable: both" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>

      <DemoSection label="resize:vertical" note="Drag the bottom edge — only vertical resizing is allowed.">
        <textarea className="resize:vertical" defaultValue="resizable: vertical only" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>

      <DemoSection label="appearance:none" note="Strips the browser's native styling so a control can be styled from scratch (here a stripped-down select).">
        <select className="appearance:none" defaultValue="b" style={{ ...frame, width: 200, borderRadius: 6 }}>
          <option value="a">native chrome removed</option>
          <option value="b">appearance:none</option>
        </select>
      </DemoSection>

      <DemoSection label="touch-action:none" note="Disables browser touch gestures (pan/zoom) on the element — used for custom drag/gesture surfaces. No visible change on desktop.">
        <div className="touch-action:none" style={{ ...frame }}>custom-gesture surface</div>
      </DemoSection>

      <DemoSection label="color-scheme:dark" note="Opts the subtree into the browser's dark UI for form controls and scrollbars.">
        <div className="color-scheme:dark" style={{ ...frame, background: "#27272a", color: "#fafafa" }}>
          <input defaultValue="dark-scheme input" style={{ width: 200 }} />
        </div>
      </DemoSection>

      <DemoSection label="field-sizing:content" note="The control grows to fit its content instead of a fixed width. Type into the field to see it expand (supported browsers).">
        <input className="field-sizing:content" defaultValue="type here" style={{ ...frame }} />
      </DemoSection>
    </DemoCanvas>
  );
}
