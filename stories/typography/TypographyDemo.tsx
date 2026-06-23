import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8, maxWidth: 360 } as const;

export function TypographyDemo() {
  return (
    <DemoCanvas title="Typography" intro="line-height, line-clamp, letter/word spacing, white-space, text-indent, list markers, vertical-align, hyphens, writing-mode, and truncation — the core text-flow controls.">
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

      <DemoSection label="letter-spacing:2" note="Widens the space between letters.">
        <p className="letter-spacing:2" style={{ ...frame, margin: 0 }}>SPACED OUT</p>
      </DemoSection>

      <DemoSection label="word-spacing:8px" note="Widens the space between words.">
        <p className="word-spacing:8px" style={{ ...frame, margin: 0 }}>extra room between every word</p>
      </DemoSection>

      <DemoSection label="white-space:nowrap" note="Prevents wrapping onto a second line.">
        <p className="white-space:nowrap overflow:hidden" style={{ ...frame, margin: 0 }}>
          this single line will not wrap onto a second line
        </p>
      </DemoSection>

      <DemoSection label="text-indent:8" note="Indents the first line of a block.">
        <p className="text-indent:8" style={{ ...frame, margin: 0 }}>
          The first line of this paragraph is indented while the remaining wrapped lines stay flush to the left edge.
        </p>
      </DemoSection>

      <DemoSection label="list-style-type:disc" note="Shows bullet markers on list items.">
        <ul className="list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>

      <DemoSection label="vertical-align:super" note="Raises inline text to the superscript position.">
        <p style={{ ...frame, margin: 0 }}>
          E = mc<span className="vertical-align:super" style={{ fontSize: 11 }}>2</span>
        </p>
      </DemoSection>

      <DemoSection label="hyphens:auto" note="Lets the browser break long words with hyphens.">
        <p className="hyphens:auto" lang="en" style={{ ...frame, margin: 0, width: 90, textAlign: "justify" }}>
          An incomprehensibly extraordinary supercalifragilistic demonstration.
        </p>
      </DemoSection>

      <DemoSection label="writing-mode:vertical-rl" note="Lays text out top-to-bottom in right-to-left columns.">
        <p className="writing-mode:vertical-rl" style={{ ...frame, margin: 0, height: 120 }}>
          vertical right-to-left text
        </p>
      </DemoSection>

      <DemoSection label="text-truncate" note="One-line clip with an ellipsis (overflow + nowrap combined).">
        <p className="text-truncate" style={{ ...frame, margin: 0 }}>
          this single line gets truncated with an ellipsis when it runs out of horizontal room
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
