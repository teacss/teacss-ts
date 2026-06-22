import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 12 } as const;

export function InteractivityDemo() {
  return (
    <DemoCanvas title="Interactivity" intro="cursor, accent-color, caret-color, user-select, pointer-events, and resize utilities.">
      <DemoSection label="cursor:pointer" note="Hover to see the pointer cursor.">
        <div className="cursor:pointer" style={{ ...frame, display: "inline-block" }}>hover me</div>
      </DemoSection>

      <DemoSection label="accent-color:violet-06" note="Tints form controls.">
        <div style={frame}>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input className="accent-color:violet-06" type="checkbox" defaultChecked /> accented checkbox
          </label>
        </div>
      </DemoSection>

      <DemoSection label="caret-color:pink-06" note="Colors the text caret. Click into the field.">
        <input className="caret-color:pink-06" defaultValue="click to see the caret" style={{ ...frame, width: 240 }} />
      </DemoSection>

      <DemoSection label="user-select:none" note="Text cannot be selected.">
        <p className="user-select:none" style={{ ...frame, margin: 0 }}>try to select this text</p>
      </DemoSection>

      <DemoSection label="resize:both" note="Drag the bottom-right corner.">
        <textarea className="resize:both" defaultValue="resizable" style={{ ...frame, width: 200, height: 60 }} />
      </DemoSection>
    </DemoCanvas>
  );
}
