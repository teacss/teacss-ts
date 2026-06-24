import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating a few representative values side by side.

const para = "A paragraph of running text long enough to wrap onto several lines so the leading between rows is easy to compare.";

export function LineHeightDemo() {
  return (
    <DemoCanvas title="line-height" intro="Controls the leading between wrapped lines — unitless multipliers scale with font size.">
      <DemoSection label="line-height:1" note="Tight leading; lines nearly touch.">
        <p className="line-height:1" style={{ ...frame, margin: 0 }}>
          {para}
        </p>
      </DemoSection>
      <DemoSection label="line-height:normal" note="The font's default leading.">
        <p className="line-height:normal" style={{ ...frame, margin: 0 }}>
          {para}
        </p>
      </DemoSection>
      <DemoSection label="line-height:2" note="Doubles the line height for airy copy.">
        <p className="line-height:2" style={{ ...frame, margin: 0 }}>
          {para}
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function LineClampDemo() {
  return (
    <DemoCanvas title="line-clamp" intro="Truncates multi-line text to a fixed number of lines, plus single-line truncation.">
      <DemoSection label="line-clamp:1" note="Clamps to one line with an ellipsis.">
        <p className="line-clamp:1" style={{ ...frame, margin: 0 }}>
          This text is clamped; anything past the limit is cut off with an ellipsis instead of wrapping further down the block.
        </p>
      </DemoSection>
      <DemoSection label="line-clamp:2" note="Clamps to two lines.">
        <p className="line-clamp:2" style={{ ...frame, margin: 0 }}>
          This text is clamped; anything past the limit is cut off with an ellipsis instead of wrapping further down the block.
        </p>
      </DemoSection>
      <DemoSection label="line-clamp:3" note="Clamps to three lines.">
        <p className="line-clamp:3" style={{ ...frame, margin: 0 }}>
          This text is clamped; anything past the limit is cut off with an ellipsis instead of wrapping further down the block.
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
      <DemoSection label="letter-spacing:normal" note="The font's natural tracking.">
        <p className="letter-spacing:normal" style={{ ...frame, margin: 0 }}>
          NORMAL TRACKING
        </p>
      </DemoSection>
      <DemoSection label="letter-spacing:2" note="Widens the gaps between letters.">
        <p className="letter-spacing:2" style={{ ...frame, margin: 0 }}>
          SPACED OUT
        </p>
      </DemoSection>
      <DemoSection label="letter-spacing:4" note="A wider tracking still.">
        <p className="letter-spacing:4" style={{ ...frame, margin: 0 }}>
          WIDE OPEN
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WordSpacingDemo() {
  return (
    <DemoCanvas title="word-spacing" intro="Widens (or tightens) the space between words.">
      <DemoSection label="word-spacing:4px" note="A subtle extra gap between words.">
        <p className="word-spacing:4px" style={{ ...frame, margin: 0 }}>
          a little extra room between words
        </p>
      </DemoSection>
      <DemoSection label="word-spacing:12px" note="A pronounced gap between words.">
        <p className="word-spacing:12px" style={{ ...frame, margin: 0 }}>
          a lot of room between every word
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WhiteSpaceDemo() {
  return (
    <DemoCanvas title="white-space" intro="Controls how whitespace collapses and whether text wraps.">
      <DemoSection label="white-space:normal" note="Collapses runs of whitespace and wraps freely (the default).">
        <p className="white-space:normal" style={{ ...frame, margin: 0 }}>
          {"normal    collapses   spaces\nand newlines, wrapping as needed"}
        </p>
      </DemoSection>
      <DemoSection label="white-space:nowrap" note="Collapses whitespace but never wraps onto a second line.">
        <p className="white-space:nowrap overflow:hidden" style={{ ...frame, margin: 0 }}>
          this single line will not wrap onto a second line
        </p>
      </DemoSection>
      <DemoSection label="white-space:pre" note="Preserves every space and newline verbatim, like a code block.">
        <p className="white-space:pre overflow:auto" style={{ ...frame, margin: 0 }}>
          {"pre    keeps     spaces\nand explicit line breaks"}
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WordBreakDemo() {
  return (
    <DemoCanvas title="word-break" intro="Controls where lines may break inside words.">
      <DemoSection label="word-break:normal" note="Breaks only at normal break points; a long word can overflow.">
        <p className="word-break:normal" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
      <DemoSection label="word-break:break-all" note="Breaks anywhere, even mid-word, to fit a narrow box.">
        <p className="word-break:break-all" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
      <DemoSection label="word-break:keep-all" note="Forbids breaks within CJK words (no effect on Latin runs).">
        <p className="word-break:keep-all" style={{ ...frame, margin: 0, width: 120 }}>
          keep-all 한국어 텍스트 줄바꿈
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function OverflowWrapDemo() {
  return (
    <DemoCanvas title="overflow-wrap" intro="Lets long words break to avoid overflowing the box.">
      <DemoSection label="overflow-wrap:normal" note="Long words stay intact and may overflow the box.">
        <p className="overflow-wrap:normal" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
      <DemoSection label="overflow-wrap:break-word" note="Breaks an over-long word only when it would otherwise overflow.">
        <p className="overflow-wrap:break-word" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
      <DemoSection label="overflow-wrap:anywhere" note="Like break-word, but also lets the break shrink the box's min-content width.">
        <p className="overflow-wrap:anywhere" style={{ ...frame, margin: 0, width: 120 }}>
          supercalifragilisticexpialidocious
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TabSizeDemo() {
  return (
    <DemoCanvas title="tab-size" intro="Sets how many spaces a tab character occupies in preformatted text.">
      <DemoSection label="tab-size:2" note="Renders each tab as two character widths.">
        <pre className="tab-size:2" style={{ ...frame, margin: 0 }}>
          {"name\tvalue\nfoo\tbar"}
        </pre>
      </DemoSection>
      <DemoSection label="tab-size:4" note="Renders each tab as four character widths.">
        <pre className="tab-size:4" style={{ ...frame, margin: 0 }}>
          {"name\tvalue\nfoo\tbar"}
        </pre>
      </DemoSection>
      <DemoSection label="tab-size:8" note="Renders each tab as eight character widths.">
        <pre className="tab-size:8" style={{ ...frame, margin: 0 }}>
          {"name\tvalue\nfoo\tbar"}
        </pre>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VerticalAlignDemo() {
  return (
    <DemoCanvas title="vertical-align" intro="Aligns inline content against the surrounding line box.">
      <DemoSection label="vertical-align:super" note="Raises inline text to the superscript position.">
        <p style={{ ...frame, margin: 0 }}>
          E = mc
          <span className="vertical-align:super" style={{ fontSize: 11 }}>
            2
          </span>
        </p>
      </DemoSection>
      <DemoSection label="vertical-align:sub" note="Lowers inline text to the subscript position.">
        <p style={{ ...frame, margin: 0 }}>
          H
          <span className="vertical-align:sub" style={{ fontSize: 11 }}>
            2
          </span>
          O
        </p>
      </DemoSection>
      <DemoSection label="vertical-align:middle" note="Centers an inline box against the line's x-height.">
        <p style={{ ...frame, margin: 0 }}>
          baseline{" "}
          <span className="vertical-align:middle" style={box}>
            middle
          </span>{" "}
          baseline
        </p>
      </DemoSection>
      <DemoSection label="vertical-align:top" note="Aligns an inline box to the top of the line.">
        <p style={{ ...frame, margin: 0, fontSize: 22 }}>
          tall line{" "}
          <span className="vertical-align:top" style={{ ...box, fontSize: 12 }}>
            top
          </span>{" "}
          tall line
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HyphensDemo() {
  return (
    <DemoCanvas title="hyphens" intro="Controls whether the browser hyphenates long words at line breaks.">
      <DemoSection label="hyphens:none" note="Never inserts hyphens; long words wrap whole or overflow.">
        <p className="hyphens:none" lang="en" style={{ ...frame, margin: 0, width: 90, textAlign: "justify" }}>
          An incomprehensibly extraordinary demonstration.
        </p>
      </DemoSection>
      <DemoSection label="hyphens:auto" note="Lets the browser break long words with soft hyphens.">
        <p className="hyphens:auto" lang="en" style={{ ...frame, margin: 0, width: 90, textAlign: "justify" }}>
          An incomprehensibly extraordinary demonstration.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function DirectionDemo() {
  return (
    <DemoCanvas title="direction" intro="Sets the base text direction — left-to-right or right-to-left.">
      <DemoSection label="direction:ltr" note="Flows inline content left-to-right (the default).">
        <div className="direction:ltr" style={frame}>
          <span style={box}>1</span> <span style={box}>2</span> <span style={box}>3</span>
        </div>
      </DemoSection>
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
      <DemoSection label="writing-mode:horizontal-tb" note="Standard horizontal rows flowing top-to-bottom (the default).">
        <p className="writing-mode:horizontal-tb" style={{ ...frame, margin: 0 }}>
          horizontal top-to-bottom text
        </p>
      </DemoSection>
      <DemoSection label="writing-mode:vertical-rl" note="Lays text out top-to-bottom in right-to-left columns.">
        <p className="writing-mode:vertical-rl" style={{ ...frame, margin: 0, height: 120 }}>
          vertical right-to-left text
        </p>
      </DemoSection>
      <DemoSection label="writing-mode:vertical-lr" note="Vertical columns running left-to-right instead.">
        <p className="writing-mode:vertical-lr" style={{ ...frame, margin: 0, height: 120 }}>
          vertical left-to-right text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function LineBreakDemo() {
  return (
    <DemoCanvas title="line-break" intro="How strictly the UA breaks lines, mainly affecting CJK punctuation — auto | loose | normal | strict | anywhere.">
      <DemoSection label="line-break:strict" note="Applies the strictest set of line-breaking rules.">
        <p className="line-break:strict" style={{ ...frame, maxWidth: 200 }}>
          約物の禁則処理を厳格に適用します。
        </p>
      </DemoSection>
      <DemoSection label="line-break:anywhere" note="Allows a break between any two characters.">
        <p className="line-break:anywhere" style={{ ...frame, maxWidth: 200 }}>
          supercalifragilisticexpialidocious breaks anywhere
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WhiteSpaceCollapseDemo() {
  return (
    <DemoCanvas title="white-space-collapse" intro="How runs of white space and line breaks collapse — the collapse longhand of white-space.">
      <DemoSection label="white-space-collapse:collapse" note="Collapses runs of spaces and newlines into one (default).">
        <p className="white-space-collapse:collapse" style={{ ...frame }}>
          {"spaces    and\nnewlines   collapse"}
        </p>
      </DemoSection>
      <DemoSection label="white-space-collapse:preserve" note="Preserves every space and newline as authored.">
        <p className="white-space-collapse:preserve" style={{ ...frame }}>
          {"spaces    and\nnewlines   preserved"}
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HyphenateCharacterDemo() {
  return (
    <DemoCanvas title="hyphenate-character" intro="The glyph shown at a soft-hyphenation break. auto uses the UA default; a custom string must come through a $var (CSS string quotes are unsupported in [ ]).">
      <DemoSection label="hyphenate-character:auto" note="Uses the locale's default hyphen glyph at break points.">
        <p lang="en" className="hyphens:auto hyphenate-character:auto" style={{ ...frame, maxWidth: 90 }}>
          hyphenation example
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextCombineUprightDemo() {
  return (
    <DemoCanvas title="text-combine-upright" intro="Combines a short run of characters into the space of one upright glyph (tate-chu-yoko) in vertical text.">
      <DemoSection label="text-combine-upright:all" note="Packs the run into a single upright square — here inside vertical text.">
        <p className="writing-mode:vertical-rl" style={{ ...frame, height: 140 }}>
          令和<span className="text-combine-upright:all">25</span>年
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function HangingPunctuationDemo() {
  return (
    <DemoCanvas title="hanging-punctuation" intro="Lets opening/closing punctuation hang outside the text box edge for a cleaner margin.">
      <DemoSection label="hanging-punctuation:first" note="Hangs an opening quote/bracket into the start margin.">
        <p className="hanging-punctuation:first" style={{ ...frame, maxWidth: 220 }}>
          “Hanging punctuation pulls the opening quote into the margin.”
        </p>
      </DemoSection>
      <DemoSection label="hanging-punctuation:[first_force-end]" note="Combines first with force-end (stop pushed to the line edge).">
        <p className="hanging-punctuation:[first_force-end]" style={{ ...frame, maxWidth: 220 }}>
          “Both ends hang for a tidy optical margin.”
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function InitialLetterDemo() {
  return (
    <DemoCanvas title="initial-letter" intro="Sizes and sinks the first letter as a drop cap — a bare number sets the size (lines tall); [size_sink] also sets how far it sinks.">
      <DemoSection label="initial-letter:3" note="A drop cap three lines tall, sunk by default.">
        <p style={{ ...frame, maxWidth: 280 }}>
          <span className="initial-letter:3" style={{ fontWeight: 700, paddingRight: 6 }}>
            T
          </span>
          his paragraph opens with a three-line drop cap created purely with initial-letter.
        </p>
      </DemoSection>
      <DemoSection label="initial-letter:[2_1]" note="A two-line cap that sinks one line.">
        <p style={{ ...frame, maxWidth: 280 }}>
          <span className="initial-letter:[2_1]" style={{ fontWeight: 700, paddingRight: 6 }}>
            O
          </span>
          nce the size and sink are both given, the cap aligns to the first line.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
