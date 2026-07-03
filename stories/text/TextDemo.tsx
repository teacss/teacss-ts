import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import tables from "../_vocab/tables.generated.json";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;
const supportNote = { margin: "8px 0 0", maxWidth: 640, fontSize: 13, lineHeight: 1.5, color: "color-mix(in oklab, currentColor 72%, transparent)" } as const;
const textTable = { ...tables.paragraphs, ...tables.textflow, ...tables.characters, ...tables.overflows, ...tables.decorations, ...tables.writing } as GeneratedVocabTable;

type TextSample = {
  className: string;
  sampleClassName?: string;
  children: ReactNode;
  style?: CSSProperties;
};

function TextSamples({ samples, sampleStyle = frame }: { samples: readonly TextSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <p className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children}
          </p>
        </LabeledSample>
      ))}
    </div>
  );
}

function colorGuidance(target: string, value: string) {
  if (value === "transparent") return `Makes the ${target} transparent while keeping the element in flow.`;
  if (value === "current") return `Uses currentColor so the ${target} follows the surrounding text color.`;
  if (value === "black" || value === "white") return `Uses the literal ${value} color for the ${target}.`;
  return `Uses the ${value} palette color for the ${target}.`;
}

function textGuidance(property: string, value: string, className: string): ReactNode {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "text-align") {
    if (value === "left" || value === "center" || value === "right") return `Aligns inline text to the ${value} side of the box.`;
    if (value === "justify") return "Spreads words so full lines touch both edges of the box.";
    if (value === "start" || value === "end") return `Aligns to the logical ${value} side, following the writing direction.`;
    if (value === "match-parent") return "Uses the parent's computed alignment after resolving start/end.";
    return "Justifies every line where the browser supports text-align: justify-all.";
  }
  if (property === "text-align-last") {
    if (value === "auto") return "Uses the browser's normal last-line behavior for the current text-align value.";
    if (value === "justify") return "Justifies the final line too, instead of leaving it ragged.";
    return `Aligns only the final line to ${value}.`;
  }
  if (property === "text-indent") return "Uses the default px text-indent shortcut to move the first line inward.";
  if (property === "text-transform") {
    if (value === "none" || value === "normalcase") return "Keeps the rendered casing the same as the source text.";
    if (value === "uppercase" || value === "lowercase" || value === "capitalize") return `Visually renders text as ${value} without changing the DOM text.`;
    if (value === "full-width") return "Expands Latin letters and digits into full-width forms where supported.";
    return "Uses full-size kana forms where the font and language support them.";
  }
  if (property === "text-wrap") {
    if (value === "wrap" || value === "nowrap") return value === "wrap" ? "Allows normal soft wrapping inside the box." : "Keeps text on one line until forced to overflow.";
    return `Uses ${value} wrapping to improve line breaks for headings or readable copy.`;
  }
  if (property === "text-wrap-mode") return value === "wrap" ? "Allows text to wrap at soft break opportunities." : "Disables soft wrapping so text stays on one line.";
  if (property === "text-wrap-style") {
    if (value === "auto") return "Uses the browser's default wrapping style.";
    return `Uses ${value} line balancing behavior when wrapping is allowed.`;
  }
  if (property === "text-justify") {
    if (value === "auto") return "Lets the browser choose a justification method for the language.";
    if (value === "none") return "Turns off extra justification spacing.";
    return `Uses ${value} spacing to fill justified lines.`;
  }
  if (property === "text-overflow") {
    if (value === "clip") return "Clips overflowing inline text without adding a marker.";
    return "Shows an ellipsis marker when overflowing inline text is clipped.";
  }
  if (property === "text-orientation") {
    if (value === "mixed") return "Keeps CJK glyphs upright and rotates Latin text in vertical writing.";
    if (value === "upright") return "Forces each glyph upright in vertical writing mode.";
    return `Uses ${value} glyph orientation in vertical writing mode.`;
  }
  if (property === "text-decoration-line") {
    if (value === "strikeline") return "Draws a line through the text; TeaCSS maps this readable alias to line-through.";
    if (className === "strikeline") return "Bare shorthand for a line-through decoration.";
    if (className === "blinkline" || value === "blink") return "Requests the legacy blink decoration where supported.";
    if (className === "noneline" || value === "none") return "Removes text decoration lines.";
    return `Draws a ${value} decoration line.`;
  }
  if (property === "text-decoration-style") return `Draws the existing decoration line with a ${value} style.`;
  if (property === "text-decoration-color") return colorGuidance("decoration line", value);
  if (property === "text-decoration-thickness") return value === "from-font" ? "Uses underline thickness from the active font metrics." : "Lets the browser choose the decoration thickness.";
  if (property === "text-underline-offset") return "Lets the browser choose the underline distance from the baseline.";
  if (property === "text-decoration-skip-ink") return value === "auto" ? "Lets underlines skip descenders such as g, j, p, and y." : "Draws the underline straight through descenders.";
  if (property === "text-emphasis-style") {
    if (value === "none") return "Removes emphasis marks.";
    if (value === "filled" || value === "open") return `Uses ${value} emphasis marks.`;
    return `Uses a ${value} mark shape for emphasis.`;
  }
  if (property === "text-emphasis-position") return `Places emphasis marks on the ${value} side of the text.`;
  if (property === "text-emphasis-color") return colorGuidance("emphasis marks", value);
  if (property === "text-emphasis") {
    if (value === "none") return "Clears the full text-emphasis shorthand.";
    if (value.startsWith("[")) return "Uses an explicit shorthand value for emphasis mark shape and color.";
    return "Uses the inherited text-emphasis shorthand.";
  }
  if (property === "text-stroke-width") {
    if (value === "px") return "Uses the default px text-stroke-width shortcut.";
    return value === "0" ? "Removes the glyph outline width." : `Sets the glyph outline width to ${value}px.`;
  }
  if (property === "text-stroke-color") return colorGuidance("glyph outline", value);
  if (property === "text-stroke") {
    if (value.startsWith("[")) return "Uses an explicit shorthand value for glyph outline width and color.";
    if (value === "inherit") return "Inherits the full glyph outline shorthand from the parent.";
    return value === "0" ? "Removes the glyph outline." : `Sets the glyph outline shorthand to ${value}px.`;
  }

  return `Sets ${property} to ${value}.`;
}

function TextGuidance({ property, label, note }: { property: string; label: string; note: ReactNode }) {
  return <GeneratedRuleGuidanceSection table={textTable} property={property} label={label} note={note} guidance={(value, className) => textGuidance(property, value, className)} anchorPrefix={`text-${property}`} />;
}

function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="browser-gated" style={supportNote}>
      {children}
    </p>
  );
}

const wrapComparisonText = "A well-composed heading needs enough words to wrap into several readable lines without leaving a lonely final word.";

const textAlignSamples = [
  { className: "text-align:left", children: "Left edge alignment" },
  { className: "text-align:center", children: "Centered inline text" },
  { className: "text-align:right", children: "Right edge alignment" },
  { className: "text-align:justify", children: "Justified text spreads words so full lines reach both sides.", style: { maxWidth: 220 } },
  { className: "text-align:start", children: "Start follows the writing direction" },
  { className: "text-align:end", children: "End follows the writing direction" },
  { className: "text-align:match-parent", children: "Matches the computed parent alignment" },
  { className: "text-align:justify-all", children: "Justifies every line when supported", style: { maxWidth: 220 } },
] as const;

const textTransformSamples = [
  { className: "text-transform:none", children: "Mixed Case stays as typed" },
  { className: "text-transform:uppercase", children: "uppercase me" },
  { className: "text-transform:lowercase", children: "LOWERCASE ME" },
  { className: "text-transform:capitalize", children: "capitalize each word" },
  { className: "text-transform:normalcase", children: "Alias for none" },
  { className: "text-transform:full-width", children: "Latin 123 kana" },
  { className: "text-transform:full-size-kana", children: "ぁぃぅぇぉ" },
] as const;

const textWrapSamples = [
  { className: "text-wrap:wrap", children: wrapComparisonText },
  { className: "text-wrap:nowrap", sampleClassName: "text-wrap:nowrap overflow:hidden", children: wrapComparisonText, style: { textOverflow: "clip" } },
  { className: "text-wrap:balance", children: wrapComparisonText },
  { className: "text-wrap:pretty", children: wrapComparisonText },
  { className: "text-wrap:stable", children: wrapComparisonText },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating a few representative values side by side.

export function TextAlignDemo() {
  return (
    <DemoCanvas title="text-align" intro="Aligns inline text within its box.">
      <TextGuidance property="text-align" label="text-align:" note="left/center/right pick physical edges; start/end follow writing direction; justify spreads full lines." />
      <DemoSection label="text-align:" note="left/center/right pick physical edges; start/end follow writing direction; justify spreads words so full lines touch both sides.">
        <TextSamples samples={textAlignSamples} />
        <BrowserGatedNote>Browser-gated reference: CSS.supports("text-align", "justify-all") may be false, so unsupported browsers compute a fallback instead of proving every-line justification visually.</BrowserGatedNote>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextTransformDemo() {
  return (
    <DemoCanvas title="text-transform" intro="Changes the case of the rendered text without altering the source.">
      <TextGuidance property="text-transform" label="text-transform:" note="Use these values for visual casing only; the DOM text stays exactly as authored." />
      <DemoSection label="text-transform:" note="Use this for visual casing only: the DOM text stays the same, while the browser changes how it is painted.">
        <TextSamples samples={textTransformSamples} />
        <BrowserGatedNote>Browser-gated reference: CSS.supports("text-transform", "full-width") and CSS.supports("text-transform", "full-size-kana") may be false, so those rows keep the real classes visible while documenting fallback behavior.</BrowserGatedNote>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextWrapDemo() {
  return (
    <DemoCanvas title="text-wrap" intro="Controls how text wraps across lines.">
      <TextGuidance property="text-wrap" label="text-wrap:" note="Use wrap/nowrap for the main wrapping mode, then balance/pretty/stable when line quality matters." />
      <DemoSection label="text-wrap:" note="wrap/nowrap decide whether soft line breaks are allowed; balance, pretty, and stable tune the quality of those breaks.">
        <TextSamples samples={textWrapSamples} sampleStyle={{ ...frame, maxWidth: 260 }} />
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextOverflowDemo() {
  return (
    <DemoCanvas title="text-overflow" intro="Controls how clipped inline text is signalled (needs overflow + nowrap).">
      <TextGuidance property="text-overflow" label="text-overflow:" note="text-overflow only shows when the text is clipped, usually with overflow hidden and no wrapping." />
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
      <TextGuidance property="text-color" label="text-color:" note="Use palette colors for text color; currentColor keeps icon/text systems inheritable." />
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
      <TextGuidance property="text-decoration-line" label="decoration-line: / bare shorthands" note="Use prefixed utilities when teaching the CSS property; bare shorthands are compact markup aliases." />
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
      <TextGuidance property="text-decoration-style" label="decoration-style:" note="Style changes only how an existing underline, overline, or line-through is drawn." />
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
      <TextGuidance property="text-underline-offset" label="underline-offset:" note="Offset only matters when an underline is present; use it to keep links readable around descenders." />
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
      <TextGuidance property="text-indent" label="text-indent:" note="Use text-indent for first-line paragraph indentation, not for moving the entire block." />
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
      <TextGuidance property="text-emphasis-style" label="emphasis-style:" note="Choose fill/open and a mark shape; pair with emphasis-color when the marks need their own color." />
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
      <TextGuidance property="text-orientation" label="text-orientation:" note="These values only become visible in a vertical writing mode such as vertical-rl." />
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
      <TextGuidance property="text-align-last" label="text-align-last:" note="Use this with multi-line text when the final line needs a different alignment than the earlier lines." />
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
      <TextGuidance property="text-decoration-color" label="decoration-color:" note="Decoration color affects underline, overline, and line-through color, not the glyph fill." />
      <DemoSection label="decoration-color:teal-500" note="A palette token colors the underline.">
        <p className="decoration-line:underline decoration-color:teal-500" style={frame}>
          teal underline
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
      <TextGuidance property="text-decoration-thickness" label="decoration-thickness:" note="Thickness affects decoration lines only; it does not change the text glyph weight." />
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
      <TextGuidance property="text-emphasis-position" label="emphasis-position:" note="Position is relative to the text flow, so vertical writing modes may place marks differently." />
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
      <TextGuidance property="text-emphasis-color" label="emphasis-color:" note="Use emphasis color when the annotation marks need to stand apart from the text color." />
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
      <TextGuidance property="text-emphasis" label="text-emphasis:" note="The shorthand sets emphasis mark style and color together; narrow utilities can override each part." />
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
      <TextGuidance property="text-stroke-width" label="text-stroke-width:" note="Stroke width outlines glyphs; keep it small unless the text is large display type." />
      <DemoSection label="text-stroke-width:1" note="A thin 1px glyph outline.">
        <p className="text-stroke-width:1 text-stroke-color:teal-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          THIN
        </p>
      </DemoSection>
      <DemoSection label="text-stroke-width:2" note="A 2px glyph outline.">
        <p className="text-stroke-width:2 text-stroke-color:teal-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          BOLD
        </p>
      </DemoSection>
      <DemoSection label="text-stroke-width:4" note="A heavy 4px glyph outline.">
        <p className="text-stroke-width:4 text-stroke-color:teal-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          HEAVY
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TextStrokeColorDemo() {
  return (
    <DemoCanvas title="text-stroke-color" intro="Tints the outline drawn around each glyph.">
      <TextGuidance property="text-stroke-color" label="text-stroke-color:" note="Stroke color affects the glyph outline; pair it with a non-zero text-stroke-width." />
      <DemoSection label="text-stroke-color:teal-500" note="A palette token colors the glyph outline.">
        <p className="text-stroke-width:2 text-stroke-color:teal-500" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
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
      <TextGuidance property="text-stroke" label="text-stroke:" note="Use the shorthand when width and color belong together; use longhands when one part changes independently." />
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
      <TextGuidance property="text-justify" label="text-justify:" note="This only matters when text-align:justify is active; otherwise there is no extra line filling to tune." />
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
      <TextGuidance property="text-decoration-skip-ink" label="text-decoration-skip-ink:" note="Use skip ink to keep underlined text readable around descenders like g, j, p, and y." />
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
      <TextGuidance property="text-wrap-mode" label="text-wrap-mode:" note="This is the mode half of text-wrap; it answers whether soft wrapping is allowed at all." />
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
      <TextGuidance property="text-wrap-style" label="text-wrap-style:" note="This is the quality half of text-wrap; it only matters when wrapping is allowed." />
      <DemoSection label="text-wrap-style:balance" note="Evens out the length of each wrapped line (best for short headings).">
        <p className="text-wrap-style:balance" style={{ ...frame, maxWidth: 260 }}>
          {wrapComparisonText}
        </p>
      </DemoSection>
      <DemoSection label="text-wrap-style:pretty" note="Tunes the last lines to avoid orphans in longer copy.">
        <p className="text-wrap-style:pretty" style={{ ...frame, maxWidth: 260 }}>
          {wrapComparisonText}
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
