import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;

// Per-property demos: each renders above its property's reference table.

export function TextAlignDemo() {
  return (
    <DemoCanvas title="text-align" intro="Aligns inline text within its box.">
      <DemoSection label="text-align:center" note="Centers inline text within the box.">
        <p className="text-align:center" style={frame}>
          centered
        </p>
      </DemoSection>

      <DemoSection label="text-align:right" note="Aligns inline text to the end edge.">
        <p className="text-align:right" style={frame}>
          right aligned
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextTransformDemo() {
  return (
    <DemoCanvas title="text-transform" intro="Changes the case of the rendered text.">
      <DemoSection label="text-transform:uppercase" note="Uppercases every letter.">
        <p className="text-transform:uppercase" style={frame}>
          uppercase me
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextWrapDemo() {
  return (
    <DemoCanvas title="text-wrap" intro="Controls how text wraps across lines.">
      <DemoSection label="text-wrap:balance" note="Balances line lengths across wrapped lines.">
        <p className="text-wrap:balance" style={{ ...frame, maxWidth: 260 }}>
          Balanced wrapping keeps each line a similar length for tidy headings.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextOverflowDemo() {
  return (
    <DemoCanvas title="text-overflow" intro="Controls how clipped inline text is signalled.">
      <DemoSection label="text-overflow:ellipsis" note="Truncates overflowing text with an ellipsis (needs overflow + nowrap).">
        <p className="text-overflow:ellipsis" style={{ ...frame, maxWidth: 220, overflow: "hidden", whiteSpace: "nowrap" }}>
          This sentence is far too long to fit on a single line here.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextColorDemo() {
  return (
    <DemoCanvas title="text-color" intro="Sets the text fill from the palette.">
      <DemoSection label="text-color:red-06" note="Sets text color from the palette.">
        <p className="text-color:red-06" style={frame}>
          red text
        </p>
      </DemoSection>

      <DemoSection label="text-color:emerald-06" note="Any palette token works as a text color.">
        <p className="text-color:emerald-06" style={frame}>
          emerald text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationLineDemo() {
  return (
    <DemoCanvas title="text-decoration-line" intro="Adds decoration lines to the text.">
      <DemoSection label="decoration-line:underline" note="Adds a decoration line under the text.">
        <p className="decoration-line:underline" style={frame}>
          underlined
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationStyleDemo() {
  return (
    <DemoCanvas title="text-decoration-style" intro="Styles and colors the decoration line.">
      <DemoSection label="decoration-style:wavy decoration-color:pink-06" note="Styles and colors the decoration line.">
        <p className="decoration-line:underline decoration-style:wavy decoration-color:pink-06" style={frame}>
          wavy underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextUnderlineOffsetDemo() {
  return (
    <DemoCanvas title="text-underline-offset" intro="Distances the underline from the baseline.">
      <DemoSection label="underline-offset:4" note="Pushes the underline away from the baseline.">
        <p className="decoration-line:underline underline-offset:4" style={frame}>
          offset underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextIndentDemo() {
  return (
    <DemoCanvas title="text-indent" intro="Indents the first line of a block.">
      <DemoSection label="text-indent:8" note="Indents the first line of the block.">
        <p className="text-indent:8" style={frame}>
          The first line of this paragraph is indented while the following lines start at the edge.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisStyleDemo() {
  return (
    <DemoCanvas title="text-emphasis-style" intro="Draws emphasis marks alongside each character.">
      <DemoSection label="emphasis-style:filled emphasis-color:red-06" note="Draws emphasis marks above each character.">
        <p className="emphasis-style:filled emphasis-color:red-06" style={frame}>
          emphasized
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextOrientationDemo() {
  return (
    <DemoCanvas title="text-orientation" intro="text-orientation sets how characters sit within a vertical writing mode.">
      <DemoSection label="text-orientation:upright" note="Holds each glyph upright in a vertical-rl flow.">
        <p className="text-orientation:upright" style={{ ...frame, writingMode: "vertical-rl", height: 120 }}>
          upright text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextAlignLastDemo() {
  return (
    <DemoCanvas title="text-align-last" intro="text-align-last aligns the final line of a justified block.">
      <DemoSection label="text-align-last:center" note="Centers only the last line of the block.">
        <p className="text-align-last:center" style={{ ...frame, maxWidth: 240, textAlign: "justify" }}>
          This justified paragraph spreads its lines, but the last line is centered on its own.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationColorDemo() {
  return (
    <DemoCanvas title="text-decoration-color" intro="text-decoration-color tints the decoration line independently of the text.">
      <DemoSection label="decoration-line:underline decoration-color:violet-06" note="Colors the underline with a palette token.">
        <p className="decoration-line:underline decoration-color:violet-06" style={frame}>
          colored underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationThicknessDemo() {
  return (
    <DemoCanvas title="text-decoration-thickness" intro="text-decoration-thickness sets how thick the decoration line is drawn.">
      <DemoSection label="decoration-line:underline decoration-thickness:from-font" note="Takes the underline thickness from the font metrics.">
        <p className="decoration-line:underline decoration-thickness:from-font" style={frame}>
          from-font underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisPositionDemo() {
  return (
    <DemoCanvas title="text-emphasis-position" intro="text-emphasis-position sets which side of the text the emphasis marks sit on.">
      <DemoSection label="emphasis-position:under" note="Places the emphasis marks under the text.">
        <p className="emphasis-style:filled emphasis-color:red-06 emphasis-position:under" style={frame}>
          emphasized
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisColorDemo() {
  return (
    <DemoCanvas title="text-emphasis-color" intro="text-emphasis-color tints the emphasis marks independently of the text.">
      <DemoSection label="emphasis-style:filled emphasis-color:red-06" note="Colors the emphasis marks with a palette token.">
        <p className="emphasis-style:filled emphasis-color:red-06" style={frame}>
          emphasized
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisDemo() {
  return (
    <DemoCanvas title="text-emphasis" intro="text-emphasis is the shorthand for emphasis mark fill, shape, and color.">
      <DemoSection label="emphasis:[filled_red]" note="Sets a filled red emphasis mark in one shorthand.">
        <p className="emphasis:[filled_red]" style={frame}>
          emphasized
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeWidthDemo() {
  return (
    <DemoCanvas title="text-stroke-width" intro="text-stroke-width sets how thick the outline drawn around each glyph is.">
      <DemoSection label="text-stroke-width:2 text-stroke-color:violet-06" note="Draws a 2px outline around the glyphs.">
        <p className="text-stroke-width:2 text-stroke-color:violet-06" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          STROKE
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeColorDemo() {
  return (
    <DemoCanvas title="text-stroke-color" intro="text-stroke-color tints the outline drawn around each glyph.">
      <DemoSection label="text-stroke-width:2 text-stroke-color:violet-06" note="Colors the glyph outline with a palette token.">
        <p className="text-stroke-width:2 text-stroke-color:violet-06" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          STROKE
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeDemo() {
  return (
    <DemoCanvas title="text-stroke" intro="text-stroke is the shorthand for the glyph outline width and color.">
      <DemoSection label="text-stroke:[2px_red]" note="Sets a 2px red glyph outline in one shorthand.">
        <p className="text-stroke:[2px_red]" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          STROKE
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
