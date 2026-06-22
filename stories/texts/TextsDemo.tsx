import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8 } as const;

export function TextsDemo() {
  return (
    <DemoCanvas title="Text" intro="text alignment, transform, color, decoration, and indent utilities.">
      <DemoSection label="text-align:center" note="Centers inline text.">
        <p className="text-align:center" style={{ ...frame, margin: 0 }}>centered</p>
      </DemoSection>

      <DemoSection label="text-transform:uppercase" note="Uppercases text.">
        <p className="text-transform:uppercase" style={{ ...frame, margin: 0 }}>uppercase me</p>
      </DemoSection>

      <DemoSection label="text-color:red-06" note="Sets text color from the palette.">
        <p className="text-color:red-06" style={{ ...frame, margin: 0 }}>red text</p>
      </DemoSection>

      <DemoSection label="decoration-line:underline" note="Adds a decoration line.">
        <p className="decoration-line:underline" style={{ ...frame, margin: 0 }}>underlined</p>
      </DemoSection>

      <DemoSection label="text-indent:8" note="Indents the first line.">
        <p className="text-indent:8" style={{ ...frame, margin: 0 }}>
          The first line of this paragraph is indented while the following lines start at the edge.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
