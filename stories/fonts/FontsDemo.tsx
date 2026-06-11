import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

export function FontsDemo() {
  return (
    <DemoCanvas title="Fonts" intro="font-size, weight, family, style, and stretch longhand utilities.">
      <DemoSection label="fsz:6" note="Font size from the scale.">
        <p className="fsz:6" style={{ ...frame, margin: 0 }}>sized text</p>
      </DemoSection>

      <DemoSection label="fwt:700" note="Font weight.">
        <p className="fwt:700" style={{ ...frame, margin: 0 }}>bold text</p>
      </DemoSection>

      <DemoSection label="ffm:mono" note="Font family.">
        <p className="ffm:mono" style={{ ...frame, margin: 0 }}>monospaced text</p>
      </DemoSection>

      <DemoSection label="fsy:italic" note="Font style.">
        <p className="fsy:italic" style={{ ...frame, margin: 0 }}>italic text</p>
      </DemoSection>

      <DemoSection label="fsr:expanded" note="Font stretch.">
        <p className="fsr:expanded" style={{ ...frame, margin: 0 }}>expanded text</p>
      </DemoSection>
    </DemoCanvas>
  );
}
