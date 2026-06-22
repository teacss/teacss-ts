import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8, maxWidth: 360 } as const;

export function TypographyDemo() {
  return (
    <DemoCanvas title="Typography" intro="line-height, line-clamp, list-style, letter-spacing, white-space, and hyphens utilities.">
      <DemoSection label="line-height:2" note="Doubles the line height.">
        <p className="line-height:2" style={{ ...frame, margin: 0 }}>
          A paragraph with a generous line height so the lines sit far apart from one another.
        </p>
      </DemoSection>

      <DemoSection label="line-clamp:2" note="Clamps text to two lines with an ellipsis.">
        <p className="line-clamp:2" style={{ ...frame, margin: 0 }}>
          This text is clamped to two lines; anything past the second line is truncated with an ellipsis instead of wrapping further.
        </p>
      </DemoSection>

      <DemoSection label="list-style-type:disc" note="Shows list markers.">
        <ul className="list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>

      <DemoSection label="letter-spacing:2" note="Widens letter spacing.">
        <p className="letter-spacing:2" style={{ ...frame, margin: 0 }}>SPACED OUT</p>
      </DemoSection>

      <DemoSection label="white-space:nowrap" note="Prevents wrapping.">
        <p className="white-space:nowrap overflow:hidden" style={{ ...frame, margin: 0 }}>
          this single line will not wrap onto a second line
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
