import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

export function FontsDemo() {
  return (
    <DemoCanvas title="Fonts" intro="font-size, weight, family, style, and stretch longhand utilities.">
      <DemoSection label="font-size:6" note="Font size from the scale.">
        <p className="font-size:6" style={{ ...frame, margin: 0 }}>sized text</p>
      </DemoSection>

      <DemoSection label="font-weight:700" note="Font weight.">
        <p className="font-weight:700" style={{ ...frame, margin: 0 }}>bold text</p>
      </DemoSection>

      <DemoSection label="font-family:mono" note="Font family.">
        <p className="font-family:mono" style={{ ...frame, margin: 0 }}>monospaced text</p>
      </DemoSection>

      <DemoSection label="font-style:italic" note="Font style.">
        <p className="font-style:italic" style={{ ...frame, margin: 0 }}>italic text</p>
      </DemoSection>

      <DemoSection label="font-stretch:expanded" note="Font stretch.">
        <p className="font-stretch:expanded" style={{ ...frame, margin: 0 }}>expanded text</p>
      </DemoSection>
    </DemoCanvas>
  );
}
