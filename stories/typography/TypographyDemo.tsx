import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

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
        <p className="letter-spacing:2" style={{ ...frame, margin: 0 }}>SPACED OUT</p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WordSpacingDemo() {
  return (
    <DemoCanvas title="word-spacing" intro="Widens (or tightens) the space between words.">
      <DemoSection label="word-spacing:8px" note="Widens the space between words.">
        <p className="word-spacing:8px" style={{ ...frame, margin: 0 }}>extra room between every word</p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function WhiteSpaceDemo() {
  return (
    <DemoCanvas title="white-space" intro="Controls how whitespace collapses and whether text wraps, plus first-line indentation.">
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
    </DemoCanvas>
  );
}

export function ListStyleTypeDemo() {
  return (
    <DemoCanvas title="list-style-type" intro="Sets the marker shown on list items.">
      <DemoSection label="list-style-type:disc" note="Shows bullet markers on list items.">
        <ul className="list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <DemoCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box.">
      <DemoSection label="list-style-position:inside" note="Pulls the marker inside the content flow.">
        <ul className="list-style-position:inside" style={{ ...frame, margin: 0 }}>
          <li>inside marker one</li>
          <li>inside marker two</li>
        </ul>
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

export function ContentDemo() {
  return (
    <DemoCanvas title="content" intro="Sets generated content; takes effect on pseudo-elements such as ::before and ::after.">
      <DemoSection label="content:open-quote" note="Generates an opening quotation mark on the matching pseudo-element (no visible change on a plain block).">
        <p className="content:open-quote" style={{ ...frame, margin: 0 }}>generated content value</p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TabSizeDemo() {
  return (
    <DemoCanvas title="tab-size" intro="Sets how many spaces a tab character occupies in preformatted text.">
      <DemoSection label="tab-size:4" note="Renders each tab as four character widths.">
        <pre className="tab-size:4" style={{ ...frame, margin: 0 }}>{"name\tvalue\nfoo\tbar"}</pre>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvas title="content-visibility" intro="Lets the browser skip rendering off-screen content until it is needed.">
      <DemoSection label="content-vis:auto" note="Defers rendering of off-screen content for performance; no visible change here.">
        <div className="content-vis:auto" style={frame}>deferred-render region</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterIncrementDemo() {
  return (
    <DemoCanvas title="counter-increment" intro="Advances a named CSS counter, typically used with generated content.">
      <DemoSection label="counter-increment:[section]" note="Increments the 'section' counter; surfaces through a counter()-based marker.">
        <div className="counter-increment:[section]" style={frame}>increments section counter</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <DemoCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element.">
      <DemoSection label="counter-reset:[section]" note="Initializes the 'section' counter to zero for descendants.">
        <div className="counter-reset:[section]" style={frame}>resets section counter</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <DemoCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating nesting scope.">
      <DemoSection label="counter-set:[section]" note="Sets the 'section' counter to a fixed value.">
        <div className="counter-set:[section]" style={frame}>sets section counter</div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListImageDemo() {
  return (
    <DemoCanvas title="list-style-image" intro="Sets list-style-image — an image marker for list items. `none` clears it; a real image is supplied via an arbitrary bracket value (an image URL), omitted here so no asset is bundled.">
      <DemoSection label="list-style-image:none" note="No image marker (the default); a custom marker takes an arbitrary image-URL value.">
        <ul className="list-style-image:none" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>item one</li>
          <li>item two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function VerticalAlignDemo() {
  return (
    <DemoCanvas title="vertical-align" intro="Aligns inline content against the line box.">
      <DemoSection label="vertical-align:super" note="Raises inline text to the superscript position.">
        <p style={{ ...frame, margin: 0 }}>
          E = mc<span className="vertical-align:super" style={{ fontSize: 11 }}>2</span>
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
