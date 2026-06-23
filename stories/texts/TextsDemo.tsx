import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8, margin: 0 } as const;

export function TextsDemo() {
  return (
    <DemoCanvas title="Text" intro="alignment, transform, wrapping, overflow, color, decoration, indent, and emphasis utilities — the core of TeaCSS text styling.">
      <DemoSection label="text-align:center" note="Centers inline text within the box.">
        <p className="text-align:center" style={frame}>centered</p>
      </DemoSection>

      <DemoSection label="text-align:right" note="Aligns inline text to the end edge.">
        <p className="text-align:right" style={frame}>right aligned</p>
      </DemoSection>

      <DemoSection label="text-transform:uppercase" note="Uppercases every letter.">
        <p className="text-transform:uppercase" style={frame}>uppercase me</p>
      </DemoSection>

      <DemoSection label="text-wrap:balance" note="Balances line lengths across wrapped lines.">
        <p className="text-wrap:balance" style={{ ...frame, maxWidth: 260 }}>
          Balanced wrapping keeps each line a similar length for tidy headings.
        </p>
      </DemoSection>

      <DemoSection label="text-overflow:ellipsis" note="Truncates overflowing text with an ellipsis (needs overflow + nowrap).">
        <p className="text-overflow:ellipsis" style={{ ...frame, maxWidth: 220, overflow: "hidden", whiteSpace: "nowrap" }}>
          This sentence is far too long to fit on a single line here.
        </p>
      </DemoSection>

      <DemoSection label="text-color:red-06" note="Sets text color from the palette.">
        <p className="text-color:red-06" style={frame}>red text</p>
      </DemoSection>

      <DemoSection label="text-color:emerald-06" note="Any palette token works as a text color.">
        <p className="text-color:emerald-06" style={frame}>emerald text</p>
      </DemoSection>

      <DemoSection label="decoration-line:underline" note="Adds a decoration line under the text.">
        <p className="decoration-line:underline" style={frame}>underlined</p>
      </DemoSection>

      <DemoSection label="decoration-style:wavy decoration-color:pink-06" note="Styles and colors the decoration line.">
        <p className="decoration-line:underline decoration-style:wavy decoration-color:pink-06" style={frame}>wavy underline</p>
      </DemoSection>

      <DemoSection label="underline-offset:4" note="Pushes the underline away from the baseline.">
        <p className="decoration-line:underline underline-offset:4" style={frame}>offset underline</p>
      </DemoSection>

      <DemoSection label="text-indent:8" note="Indents the first line of the block.">
        <p className="text-indent:8" style={frame}>
          The first line of this paragraph is indented while the following lines start at the edge.
        </p>
      </DemoSection>

      <DemoSection label="text-emphasis-style:filled text-emphasis-color:red-06" note="Draws emphasis marks above each character.">
        <p className="text-emphasis-style:filled text-emphasis-color:red-06" style={frame}>emphasized</p>
      </DemoSection>
    </DemoCanvas>
  );
}
