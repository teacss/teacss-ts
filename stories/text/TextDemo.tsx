import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;

// Per-property demos: each renders above its property's reference list,
// illustrating a few representative values side by side.

export function TextAlignDemo() {
  return (
    <DemoCanvas title="text-align" intro="Aligns inline text within its box.">
      <DemoSection label="text-align:left" note="Aligns inline text to the start edge (the default).">
        <p className="text-align:left" style={frame}>
          left aligned
        </p>
      </DemoSection>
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
      <DemoSection label="text-align:justify" note="Stretches each line to both edges except the last.">
        <p className="text-align:justify" style={{ ...frame, maxWidth: 240 }}>
          Justified text spreads the words so every full line reaches both edges of the box.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextTransformDemo() {
  return (
    <DemoCanvas title="text-transform" intro="Changes the case of the rendered text without altering the source.">
      <DemoSection label="text-transform:uppercase" note="Uppercases every letter.">
        <p className="text-transform:uppercase" style={frame}>
          uppercase me
        </p>
      </DemoSection>
      <DemoSection label="text-transform:lowercase" note="Lowercases every letter.">
        <p className="text-transform:lowercase" style={frame}>
          LOWERCASE ME
        </p>
      </DemoSection>
      <DemoSection label="text-transform:capitalize" note="Capitalizes the first letter of each word.">
        <p className="text-transform:capitalize" style={frame}>
          capitalize each word
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextWrapDemo() {
  return (
    <DemoCanvas title="text-wrap" intro="Controls how text wraps across lines.">
      <DemoSection label="text-wrap:balance" note="Balances line lengths across wrapped lines, good for headings.">
        <p className="text-wrap:balance" style={{ ...frame, maxWidth: 260 }}>
          Balanced wrapping keeps each line a similar length for tidy headings.
        </p>
      </DemoSection>
      <DemoSection label="text-wrap:pretty" note="Avoids short final-line orphans in body copy.">
        <p className="text-wrap:pretty" style={{ ...frame, maxWidth: 260 }}>
          Pretty wrapping tweaks the last few lines so a lone word never dangles alone.
        </p>
      </DemoSection>
      <DemoSection label="text-wrap:nowrap" note="Prevents wrapping entirely; the line may overflow.">
        <p className="text-wrap:nowrap overflow:hidden" style={{ ...frame, maxWidth: 260 }}>
          Nowrap keeps this whole sentence on one single unbroken line.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextOverflowDemo() {
  return (
    <DemoCanvas title="text-overflow" intro="Controls how clipped inline text is signalled (needs overflow + nowrap).">
      <DemoSection label="text-overflow:ellipsis" note="Marks truncated text with a trailing ellipsis.">
        <p className="text-overflow:ellipsis" style={{ ...frame, maxWidth: 220, overflow: "hidden", whiteSpace: "nowrap" }}>
          This sentence is far too long to fit on a single line here.
        </p>
      </DemoSection>
      <DemoSection label="text-overflow:clip" note="Cuts the text off flush with the box edge, no marker.">
        <p className="text-overflow:clip" style={{ ...frame, maxWidth: 220, overflow: "hidden", whiteSpace: "nowrap" }}>
          This sentence is far too long to fit on a single line here.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextColorDemo() {
  return (
    <DemoCanvas title="text-color" intro="Sets the text fill — any palette token works; see the Colors story for the full scale.">
      <DemoSection label="text-color:red-500" note="A palette token as the text color.">
        <p className="text-color:red-500" style={frame}>
          red text
        </p>
      </DemoSection>
      <DemoSection label="text-color:green-600" note="Any palette token works as a text color.">
        <p className="text-color:green-600" style={frame}>
          green text
        </p>
      </DemoSection>
      <DemoSection label="text-color:current" note="Inherits the surrounding currentColor.">
        <p className="text-color:current" style={frame}>
          current color text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationLineDemo() {
  return (
    <DemoCanvas title="text-decoration-line" intro="Adds decoration lines to the text — verbose or bare forms.">
      <DemoSection label="decoration-line:underline" note="Adds a line under the text.">
        <p className="decoration-line:underline" style={frame}>
          underlined
        </p>
      </DemoSection>
      <DemoSection label="decoration-line:overline" note="Adds a line above the text.">
        <p className="decoration-line:overline" style={frame}>
          overlined
        </p>
      </DemoSection>
      <DemoSection label="decoration-line:strikeline" note="Adds a line through the text.">
        <p className="decoration-line:strikeline" style={frame}>
          struck through
        </p>
      </DemoSection>
      <DemoSection label="underline · strikeline" note="Bare shorthands — same effect without the property prefix.">
        <p style={frame}>
          <span className="underline">underline</span> · <span className="strikeline">strikeline</span>
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationStyleDemo() {
  return (
    <DemoCanvas title="text-decoration-style" intro="Sets the line style of the decoration.">
      <DemoSection label="decoration-style:solid" note="A plain solid line.">
        <p className="decoration-line:underline decoration-style:solid" style={frame}>
          solid underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-style:dashed" note="A dashed line.">
        <p className="decoration-line:underline decoration-style:dashed" style={frame}>
          dashed underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-style:dotted" note="A dotted line.">
        <p className="decoration-line:underline decoration-style:dotted" style={frame}>
          dotted underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-style:wavy" note="A wavy line, often used for spell-check style emphasis.">
        <p className="decoration-line:underline decoration-style:wavy decoration-color:pink-500" style={frame}>
          wavy underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-style:double" note="A double line.">
        <p className="decoration-line:underline decoration-style:double" style={frame}>
          double underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextUnderlineOffsetDemo() {
  return (
    <DemoCanvas title="text-underline-offset" intro="Distances the underline from the baseline.">
      <DemoSection label="underline-offset:auto" note="Lets the browser pick the offset (the default).">
        <p className="decoration-line:underline underline-offset:auto" style={frame}>
          auto offset underline
        </p>
      </DemoSection>
      <DemoSection label="underline-offset:2" note="A small gap below the baseline.">
        <p className="decoration-line:underline underline-offset:2" style={frame}>
          2px offset underline
        </p>
      </DemoSection>
      <DemoSection label="underline-offset:4" note="A larger gap below the baseline.">
        <p className="decoration-line:underline underline-offset:4" style={frame}>
          4px offset underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextIndentDemo() {
  return (
    <DemoCanvas title="text-indent" intro="Indents the first line of a block.">
      <DemoSection label="text-indent:8" note="Indents the first line by two character widths.">
        <p className="text-indent:8" style={{ ...frame, maxWidth: 280 }}>
          The first line of this paragraph is indented while the following lines start flush at the edge.
        </p>
      </DemoSection>
      <DemoSection label="text-indent:16" note="A deeper first-line indent.">
        <p className="text-indent:16" style={{ ...frame, maxWidth: 280 }}>
          The first line of this paragraph is indented while the following lines start flush at the edge.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisStyleDemo() {
  return (
    <DemoCanvas title="text-emphasis-style" intro="Draws emphasis marks alongside each character — common in East Asian typography.">
      <DemoSection label="emphasis-style:filled" note="A solid filled mark over each character.">
        <p className="emphasis-style:filled emphasis-color:red-500" style={frame}>
          filled marks
        </p>
      </DemoSection>
      <DemoSection label="emphasis-style:open" note="A hollow mark over each character.">
        <p className="emphasis-style:open emphasis-color:red-500" style={frame}>
          open marks
        </p>
      </DemoSection>
      <DemoSection label="emphasis-style:circle" note="A circle-shaped mark over each character.">
        <p className="emphasis-style:circle emphasis-color:red-500" style={frame}>
          circle marks
        </p>
      </DemoSection>
      <DemoSection label="emphasis-style:sesame" note="A sesame-dot mark over each character.">
        <p className="emphasis-style:sesame emphasis-color:red-500" style={frame}>
          sesame marks
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextOrientationDemo() {
  return (
    <DemoCanvas title="text-orientation" intro="Sets how characters sit within a vertical writing mode.">
      <DemoSection label="text-orientation:mixed" note="Rotates Latin glyphs sideways, keeps CJK upright (the default).">
        <p className="text-orientation:mixed" style={{ ...frame, writingMode: "vertical-rl", height: 140 }}>
          mixed 縦書き text
        </p>
      </DemoSection>
      <DemoSection label="text-orientation:upright" note="Holds every glyph upright in a vertical-rl flow.">
        <p className="text-orientation:upright" style={{ ...frame, writingMode: "vertical-rl", height: 140 }}>
          upright text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextAlignLastDemo() {
  return (
    <DemoCanvas title="text-align-last" intro="Aligns the final line of a justified block.">
      <DemoSection label="text-align-last:left" note="Leaves the last line at the start edge (the default).">
        <p className="text-align-last:left" style={{ ...frame, maxWidth: 240, textAlign: "justify" }}>
          This justified paragraph spreads its lines, but the last line stays at the left edge.
        </p>
      </DemoSection>
      <DemoSection label="text-align-last:center" note="Centers only the last line of the block.">
        <p className="text-align-last:center" style={{ ...frame, maxWidth: 240, textAlign: "justify" }}>
          This justified paragraph spreads its lines, but the last line is centered on its own.
        </p>
      </DemoSection>
      <DemoSection label="text-align-last:justify" note="Stretches even the last line to both edges.">
        <p className="text-align-last:justify" style={{ ...frame, maxWidth: 240, textAlign: "justify" }}>
          This justified paragraph spreads its lines, and the last line is justified too.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationColorDemo() {
  return (
    <DemoCanvas title="text-decoration-color" intro="Tints the decoration line independently of the text color.">
      <DemoSection label="decoration-color:violet-500" note="A palette token colors the underline.">
        <p className="decoration-line:underline decoration-color:violet-500" style={frame}>
          violet underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-color:red-500" note="Any palette token works.">
        <p className="decoration-line:underline decoration-color:red-500" style={frame}>
          red underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-color:current" note="Falls back to the text's currentColor.">
        <p className="decoration-line:underline decoration-color:current" style={frame}>
          current-color underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationThicknessDemo() {
  return (
    <DemoCanvas title="text-decoration-thickness" intro="Sets how thick the decoration line is drawn.">
      <DemoSection label="decoration-thickness:from-font" note="Takes the underline thickness from the font metrics.">
        <p className="decoration-line:underline decoration-thickness:from-font" style={frame}>
          from-font underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-thickness:2" note="A fixed 2px line.">
        <p className="decoration-line:underline decoration-thickness:2" style={frame}>
          2px underline
        </p>
      </DemoSection>
      <DemoSection label="decoration-thickness:4" note="A heavier 4px line.">
        <p className="decoration-line:underline decoration-thickness:4" style={frame}>
          4px underline
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisPositionDemo() {
  return (
    <DemoCanvas title="text-emphasis-position" intro="Sets which side of the text the emphasis marks sit on.">
      <DemoSection label="emphasis-position:over" note="Places the emphasis marks above the text (the default).">
        <p className="emphasis-style:filled emphasis-color:red-500 emphasis-position:over" style={frame}>
          marks above
        </p>
      </DemoSection>
      <DemoSection label="emphasis-position:under" note="Places the emphasis marks below the text.">
        <p className="emphasis-style:filled emphasis-color:red-500 emphasis-position:under" style={frame}>
          marks below
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisColorDemo() {
  return (
    <DemoCanvas title="text-emphasis-color" intro="Tints the emphasis marks independently of the text color.">
      <DemoSection label="emphasis-color:red-500" note="A palette token colors the marks.">
        <p className="emphasis-style:filled emphasis-color:red-500" style={frame}>
          red marks
        </p>
      </DemoSection>
      <DemoSection label="emphasis-color:blue-500" note="Any palette token works.">
        <p className="emphasis-style:filled emphasis-color:blue-500" style={frame}>
          blue marks
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextEmphasisDemo() {
  return (
    <DemoCanvas title="text-emphasis" intro="The shorthand for emphasis mark fill, shape, and color in one prefix.">
      <DemoSection label="text-emphasis:[filled_red]" note="A filled red mark.">
        <p className="text-emphasis:[filled_red]" style={frame}>
          filled red
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis:[open_dot]" note="An open dot mark.">
        <p className="text-emphasis:[open_dot]" style={frame}>
          open dot
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeWidthDemo() {
  return (
    <DemoCanvas title="text-stroke-width" intro="Sets how thick the outline drawn around each glyph is.">
      <DemoSection label="text-stroke-width:1" note="A thin 1px glyph outline.">
        <p className="text-stroke-width:1 text-stroke-color:violet-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          THIN
        </p>
      </DemoSection>
      <DemoSection label="text-stroke-width:2" note="A 2px glyph outline.">
        <p className="text-stroke-width:2 text-stroke-color:violet-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          BOLD
        </p>
      </DemoSection>
      <DemoSection label="text-stroke-width:4" note="A heavy 4px glyph outline.">
        <p className="text-stroke-width:4 text-stroke-color:violet-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          HEAVY
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeColorDemo() {
  return (
    <DemoCanvas title="text-stroke-color" intro="Tints the outline drawn around each glyph.">
      <DemoSection label="text-stroke-color:violet-500" note="A palette token colors the glyph outline.">
        <p className="text-stroke-width:2 text-stroke-color:violet-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          VIOLET
        </p>
      </DemoSection>
      <DemoSection label="text-stroke-color:red-500" note="Any palette token works.">
        <p className="text-stroke-width:2 text-stroke-color:red-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          RED
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeDemo() {
  return (
    <DemoCanvas title="text-stroke" intro="The shorthand for the glyph outline width and color.">
      <DemoSection label="text-stroke:[2px_red]" note="A 2px red glyph outline in one shorthand.">
        <p className="text-stroke:[2px_red]" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          STROKE
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextJustifyDemo() {
  return (
    <DemoCanvas title="text-justify" intro="Selects the justification algorithm used when text-align:justify is in effect.">
      <DemoSection label="text-justify:inter-word" note="Distributes extra space between words (default for Latin text).">
        <p className="text-align:justify text-justify:inter-word" style={{ ...frame, maxWidth: 220 }}>
          Justified copy spreads the spaces between words to fill each line.
        </p>
      </DemoSection>
      <DemoSection label="text-justify:none" note="Disables justification spacing entirely.">
        <p className="text-align:justify text-justify:none" style={{ ...frame, maxWidth: 220 }}>
          Justified copy spreads the spaces between words to fill each line.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextDecorationSkipInkDemo() {
  return (
    <DemoCanvas title="text-decoration-skip-ink" intro="Whether underlines/overlines skip over the glyph descenders they cross.">
      <DemoSection label="text-decoration-skip-ink:auto" note="The underline lifts around descenders like g, j, p, y.">
        <p className="decoration-line:underline text-decoration-skip-ink:auto" style={{ ...frame, fontSize: 24 }}>
          jumping greyhounds
        </p>
      </DemoSection>
      <DemoSection label="text-decoration-skip-ink:none" note="The underline runs straight through every descender.">
        <p className="decoration-line:underline text-decoration-skip-ink:none" style={{ ...frame, fontSize: 24 }}>
          jumping greyhounds
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextWrapModeDemo() {
  return (
    <DemoCanvas title="text-wrap-mode" intro="Whether lines may wrap at soft break opportunities — wrap (yes) or nowrap (no).">
      <DemoSection label="text-wrap-mode:wrap" note="Soft wrapping enabled — text breaks onto new lines.">
        <p className="text-wrap-mode:wrap" style={{ ...frame, maxWidth: 200 }}>
          This sentence wraps onto multiple lines inside its box.
        </p>
      </DemoSection>
      <DemoSection label="text-wrap-mode:nowrap" note="Wrapping disabled — text stays on one line and overflows.">
        <p className="text-wrap-mode:nowrap" style={{ ...frame, maxWidth: 200, overflow: "hidden" }}>
          This sentence stays on a single line regardless of width.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextWrapStyleDemo() {
  return (
    <DemoCanvas title="text-wrap-style" intro="How wrapping balances line lengths — balance evens ragged lines, pretty improves the last few.">
      <DemoSection label="text-wrap-style:balance" note="Evens out the length of each wrapped line (best for short headings).">
        <p className="text-wrap-style:balance" style={{ ...frame, maxWidth: 260 }}>
          A balanced heading that avoids a lonely last word
        </p>
      </DemoSection>
      <DemoSection label="text-wrap-style:pretty" note="Tunes the last lines to avoid orphans in longer copy.">
        <p className="text-wrap-style:pretty" style={{ ...frame, maxWidth: 260 }}>
          A pretty-wrapped paragraph keeps its final lines from leaving a single orphan word behind.
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
