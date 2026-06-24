import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;

// Per-property demos: each renders above its property's reference table.

export function LineHeightDemo() {
  return (
    <DemoCanvas title="line-height" intro="Controls the leading between wrapped lines.">
      <DemoSection label="line-height:2" note="Doubles the line height.">
        <p className="line-height:2" style={{ ...frame, margin: 0 }}>
          A paragraph with a generous line height so the lines sit far apart from one another.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function LineClampDemo() {
  return (
    <DemoCanvas title="line-clamp" intro="Truncates multi-line text to a fixed number of lines, plus single-line truncation.">
      <DemoSection label="line-clamp:2" note="Clamps text to two lines with an ellipsis.">
        <p className="line-clamp:2" style={{ ...frame, margin: 0 }}>
          This text is clamped to two lines; anything past the second line is truncated with an ellipsis instead of wrapping further.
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

export function LetterSpacingDemo() {
  return (
    <DemoCanvas title="letter-spacing" intro="Widens (or tightens) the space between letters.">
      <DemoSection label="letter-spacing:2" note="Widens the space between letters.">
        <p className="letter-spacing:2" style={{ ...frame, margin: 0 }}>
          SPACED OUT
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WordSpacingDemo() {
  return (
    <DemoCanvas title="word-spacing" intro="Widens (or tightens) the space between words.">
      <DemoSection label="word-spacing:8px" note="Widens the space between words.">
        <p className="word-spacing:8px" style={{ ...frame, margin: 0 }}>
          extra room between every word
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WhiteSpaceDemo() {
  return (
    <DemoCanvas title="white-space" intro="Controls how whitespace collapses and whether text wraps.">
      <DemoSection label="white-space:nowrap" note="Prevents wrapping onto a second line.">
        <p className="white-space:nowrap overflow:hidden" style={{ ...frame, margin: 0 }}>
          this single line will not wrap onto a second line
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WordBreakDemo() {
  return (
    <DemoCanvas title="word-break" intro="Controls where lines may break inside words.">
      <DemoSection label="word-break:break-all" note="Breaks anywhere, even mid-word, to fit a narrow box.">
        <p className="word-break:break-all" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OverflowWrapDemo() {
  return (
    <DemoCanvas title="overflow-wrap" intro="Lets long words break to avoid overflowing the box.">
      <DemoSection label="overflow-wrap:break-word" note="Breaks an over-long word only when it would otherwise overflow.">
        <p className="overflow-wrap:break-word" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TabSizeDemo() {
  return (
    <DemoCanvas title="tab-size" intro="Sets how many spaces a tab character occupies in preformatted text.">
      <DemoSection label="tab-size:4" note="Renders each tab as four character widths.">
        <pre className="tab-size:4" style={{ ...frame, margin: 0 }}>
          {"name\tvalue\nfoo\tbar"}
        </pre>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VerticalAlignDemo() {
  return (
    <DemoCanvas title="vertical-align" intro="Aligns inline content against the line box.">
      <DemoSection label="vertical-align:super" note="Raises inline text to the superscript position.">
        <p style={{ ...frame, margin: 0 }}>
          E = mc
          <span className="vertical-align:super" style={{ fontSize: 11 }}>
            2
          </span>
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HyphensDemo() {
  return (
    <DemoCanvas title="hyphens" intro="Lets the browser hyphenate long words at line breaks.">
      <DemoSection label="hyphens:auto" note="Lets the browser break long words with hyphens.">
        <p className="hyphens:auto" lang="en" style={{ ...frame, margin: 0, width: 90, textAlign: "justify" }}>
          An incomprehensibly extraordinary supercalifragilistic demonstration.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DirectionDemo() {
  return (
    <DemoCanvas title="direction" intro="Sets the base text direction — left-to-right or right-to-left.">
      <DemoSection label="direction:rtl" note="Flows inline content right-to-left.">
        <div className="direction:rtl" style={frame}>
          <span style={box}>1</span> <span style={box}>2</span> <span style={box}>3</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WritingModeDemo() {
  return (
    <DemoCanvas title="writing-mode" intro="Sets the block flow direction of text.">
      <DemoSection label="writing-mode:vertical-rl" note="Lays text out top-to-bottom in right-to-left columns.">
        <p className="writing-mode:vertical-rl" style={{ ...frame, margin: 0, height: 120 }}>
          vertical right-to-left text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
