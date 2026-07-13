import type { ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedVocabTable, supportedValueGuidance } from "../_shared/generatedGuidance";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { SampleSupport, type TextCanvasProps, TextDemoCanvas, TextSamples, textFrameClassName } from "../_shared/TextDemoCanvas";
import tables from "../_vocab/tables.generated.json";
import { typographyExampleSourceHint } from "./TypographyExamples";

const textTable = { ...tables.typography, ...tables.overflows } as GeneratedVocabTable;

function textGuidance(property: string, value: string, className: string): ReactNode {
  const supportedValue = supportedValueGuidance(property, value);
  if (supportedValue) return supportedValue;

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
  if (property === "text-indent") {
    if (value === "px") return "Uses TeaCSS's 1px text-indent shortcut to move the first line inward.";
    if (value === "1/2") return "Converts the TeaCSS fraction 1/2 to a 50% first-line indent.";
    if (/^-?\d+(\.\d+)?$/.test(value)) return `Uses TeaCSS's quarter-rem spacing step, so ${className} moves the first line by ${Number(value) / 4}rem.`;
    return `Sets the first-line indent to ${value}.`;
  }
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
    if (value === "truncate") return "Combines hidden overflow, an ellipsis marker, and no wrapping for one-line truncation.";
    return "Shows an ellipsis marker when overflowing inline text is clipped.";
  }
  if (property === "block-ellipsis") {
    if (value === "no-ellipsis") return "Suppresses the block overflow marker when fragmented content is clipped.";
    if (value === "auto") return "Lets the browser choose a block overflow marker for clipped block content.";
    return "Uses an explicit quoted marker for clipped block content.";
  }
  if (property === "max-lines") {
    if (value === "none") return "Removes the maximum line count so the block can grow naturally.";
    return `Limits fragmented block content to ${value} visible line${value === "1" ? "" : "s"}.`;
  }
  if (property === "continue") {
    if (value === "auto") return "Uses the browser's default continuation behavior for overflowed fragmented content.";
    if (value === "discard") return "Discards overflowing fragmented content after the fragmentainer limit.";
    if (value === "collapse") return "Collapses continuation after the fragmentainer limit where supported.";
  }
  if (property === "text-orientation") {
    if (value === "mixed") return "Keeps CJK glyphs upright and rotates Latin text in vertical writing.";
    if (value === "upright") return "Forces each glyph upright in vertical writing mode.";
    return `Uses ${value} glyph orientation in vertical writing mode.`;
  }

  return `Sets ${property} to ${value}.`;
}

type LocalTextCanvasProps = Omit<TextCanvasProps, "table" | "guidance" | "sourceHint" | "standard" | "dataPrefix">;

function TextCanvas(props: LocalTextCanvasProps) {
  const { property } = props;
  return <TextDemoCanvas {...props} table={textTable} guidance={(value, className) => textGuidance(property, value, className)} sourceHint={typographyExampleSourceHint} />;
}

function TypographyTextCanvas(props: LocalTextCanvasProps) {
  const { property } = props;
  return <TextDemoCanvas {...props} table={textTable} guidance={(value, className) => textGuidance(property, value, className)} sourceHint={typographyExampleSourceHint} standard dataPrefix="typography" />;
}

const wrapComparisonText = "A well-composed heading needs enough words to wrap into several readable lines without leaving a lonely final word.";
const overflowReferenceProps = {
  exampleTitleForSection: (label: string) => label,
  groupReferenceRowsByCssProperty: true,
  referenceGroupDataAttribute: "data-family",
} as const;

function InlineOverflowSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p className={`overflow:hidden text-wrap:nowrap ${className} w:[220px] max-w:full ${textFrameClassName}`} data-text-overflow-sample={className}>
        {children}
      </p>
    </LabeledSample>
  );
}

function TextTruncateSample() {
  return (
    <LabeledSample label="text-overflow:truncate" className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p className={`text-overflow:truncate w:[220px] max-w:full ${textFrameClassName}`} data-text-overflow-sample="text-overflow:truncate">
        This filename is intentionally long so it demonstrates single-line truncation.
      </p>
    </LabeledSample>
  );
}

const textAlignSamples = [
  { className: "text-align:left", children: "Left edge alignment" },
  { className: "text-align:center", children: "Centered inline text" },
  { className: "text-align:right", children: "Right edge alignment" },
  { className: "text-align:justify", children: "Justified text spreads words so full lines reach both sides.", layoutClassName: "w:[220px] max-w:full" },
  { className: "text-align:start", children: "In RTL text, start is the right edge", dir: "rtl" },
  { className: "text-align:end", children: "In RTL text, end is the left edge", dir: "rtl" },
  { className: "text-align:match-parent", children: "This child resolves the parent's right alignment", contextClassName: "text-align:right", support: { property: "text-align", value: "match-parent" } },
  { className: "text-align:justify-all", children: "Justifies every line when supported", layoutClassName: "w:[220px] max-w:full", support: { property: "text-align", value: "justify-all" } },
] as const;

const textTransformSamples = [
  { className: "text-transform:none", children: "Mixed Case stays as typed" },
  { className: "text-transform:uppercase", children: "uppercase me" },
  { className: "text-transform:lowercase", children: "LOWERCASE ME" },
  { className: "text-transform:capitalize", children: "capitalize each word" },
  { className: "text-transform:normalcase", children: "Alias for none" },
  { className: "text-transform:full-width", children: "日本語ABC123", lang: "ja", support: { property: "text-transform", value: "full-width" } },
  { className: "text-transform:full-size-kana", children: "ぁぃぅぇぉ", lang: "ja", support: { property: "text-transform", value: "full-size-kana" } },
] as const;

const textWrapSamples = [
  { className: "text-wrap:wrap", children: wrapComparisonText },
  { className: "text-wrap:nowrap", sampleClassName: "text-wrap:nowrap overflow:hidden text-overflow:clip", children: wrapComparisonText },
  { className: "text-wrap:balance", children: wrapComparisonText },
  { className: "text-wrap:pretty", children: wrapComparisonText },
  { className: "text-wrap:stable", children: wrapComparisonText },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating a few representative values side by side.

export function TextAlignDemo() {
  return (
    <TypographyTextCanvas
      title="text-align"
      intro="Aligns inline content inside its line box. Use `text-align:*` for physical edges, writing-direction-aware start/end alignment, centering, or full-line justification."
      property="text-align"
      label="text-align:"
      note="left/center/right pick physical edges; start/end follow writing direction; justify spreads full lines."
    >
      <DemoSection label="text-align:" note="left/center/right pick physical edges; start/end follow writing direction; justify spreads words so full lines touch both sides.">
        <TextSamples samples={textAlignSamples} />
        <BrowserGatedCssNote property="text-align" value="justify-all" effect="guaranteed every-line justification" />
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextTransformDemo() {
  return (
    <TypographyTextCanvas title="text-transform" intro="Changes the case of the rendered text without altering the source." property="text-transform" label="text-transform:" note="Use these values for visual casing only; the DOM text stays exactly as authored.">
      <DemoSection label="text-transform:" note="Use this for visual casing only: the DOM text stays the same, while the browser changes how it is painted.">
        <TextSamples samples={textTransformSamples} />
        <BrowserGatedCssNote property="text-transform" value="full-size-kana" effect="a guaranteed live kana transformation" />
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextWrapDemo() {
  return (
    <TypographyTextCanvas
      title="text-wrap"
      intro="Controls whether and how text wraps across lines. Use `text-wrap:wrap` or `text-wrap:nowrap` for the basic mode, then balance, pretty, or stable when line-break quality matters."
      property="text-wrap"
      label="text-wrap:"
      note="Use wrap/nowrap for the main wrapping mode, then balance/pretty/stable when line quality matters."
    >
      <DemoSection label="text-wrap:" note="wrap/nowrap decide whether soft line breaks are allowed; balance, pretty, and stable tune the quality of those breaks.">
        <TextSamples samples={textWrapSamples} />
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextOverflowDemo() {
  return (
    <TextCanvas
      title="text-overflow"
      intro="Controls how clipped inline text is signalled. It only becomes visible when inline overflow is clipped and wrapping is disabled."
      property="text-overflow"
      label="text-overflow:"
      note="Use text-overflow for the marker choice, then pair it with overflow hidden or clip and a nowrap line."
      isSupportedForm={(row) => row.value === "truncate"}
      {...overflowReferenceProps}
    >
      <DemoSection label="Ellipsis marker" note="ellipsis marks clipped inline text with the familiar trailing marker.">
        <div className={demoSampleGridClassName}>
          <InlineOverflowSample className="text-overflow:ellipsis">This sentence is far too long to fit on a single line here.</InlineOverflowSample>
        </div>
      </DemoSection>

      <DemoSection label="Flush clipping" note="clip cuts the text at the box edge without adding a marker.">
        <div className={demoSampleGridClassName}>
          <InlineOverflowSample className="text-overflow:clip">This sentence is far too long to fit on a single line here.</InlineOverflowSample>
        </div>
      </DemoSection>

      <DemoSection label="Single-line truncation" note="truncate is the bundled one-line form: hidden overflow, an ellipsis marker, and no wrapping.">
        <div className={demoSampleGridClassName}>
          <TextTruncateSample />
        </div>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextColorDemo() {
  return (
    <TypographyTextCanvas title="text-color" intro="Sets the text fill — any palette token works; see the Colors story for the full scale." property="text-color" label="text-color:" note="Use palette colors for text color; currentColor keeps icon/text systems inheritable.">
      <DemoSection label="text-color:red-900" note="A darker palette step keeps ordinary text readable on this light preview background.">
        <p className={`text-color:red-900 ${textFrameClassName}`}>red text</p>
      </DemoSection>
      <DemoSection label="text-color:green-900" note="Choose a palette step with enough contrast for the text size and background.">
        <p className={`text-color:green-900 ${textFrameClassName}`}>green text</p>
      </DemoSection>
      <DemoSection label="text-color:current" note="Inherits the surrounding currentColor.">
        <p className={`text-color:current ${textFrameClassName}`}>current color text</p>
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextIndentDemo() {
  return (
    <TypographyTextCanvas
      title="text-indent"
      intro="Moves only the first formatted line of a block inward or outward. Use `text-indent:*` for paragraph indentation; use margin or padding when the entire block should move."
      property="text-indent"
      label="text-indent:"
      note="Use text-indent for first-line paragraph indentation, not for moving the entire block."
    >
      <DemoSection label="text-indent:8" note="TeaCSS's quarter-rem spacing step makes this a 2rem first-line indent.">
        <p className={`text-indent:8 w:[280px] max-w:full ${textFrameClassName}`}>The first line of this paragraph is indented while the following lines start flush at the edge.</p>
      </DemoSection>
      <DemoSection label="text-indent:16" note="A deeper 4rem first-line indent using the same TeaCSS spacing step.">
        <p className={`text-indent:16 w:[280px] max-w:full ${textFrameClassName}`}>The first line of this paragraph is indented while the following lines start flush at the edge.</p>
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextOrientationDemo() {
  return (
    <TypographyTextCanvas title="text-orientation" intro="Sets how characters sit within a vertical writing mode." property="text-orientation" label="text-orientation:" note="These values only become visible in a vertical writing mode such as vertical-rl.">
      <DemoSection label="text-orientation:mixed" note="Rotates Latin glyphs sideways, keeps CJK upright (the default).">
        <SampleSupport property="text-orientation" value="mixed" />
        <p lang="ja" className={`text-orientation:mixed writing-mode:vertical-rl h:[140px] ${textFrameClassName}`}>
          縦書きABC123
        </p>
      </DemoSection>
      <DemoSection label="text-orientation:upright" note="Holds every glyph upright in a vertical-rl flow.">
        <SampleSupport property="text-orientation" value="upright" />
        <p lang="ja" className={`text-orientation:upright writing-mode:vertical-rl h:[140px] ${textFrameClassName}`}>
          縦書きABC123
        </p>
      </DemoSection>
      <DemoSection label="text-orientation:use-glyph-orientation" note="Uses the legacy SVG glyph-orientation properties where a browser still implements this value.">
        <SampleSupport property="text-orientation" value="use-glyph-orientation" />
        <p lang="ja" className={`text-orientation:use-glyph-orientation writing-mode:vertical-rl h:[140px] ${textFrameClassName}`}>
          縦書きABC123
        </p>
      </DemoSection>
      <BrowserGatedCssNote property="text-orientation" value="use-glyph-orientation" effect="a guaranteed legacy glyph-orientation result" />
    </TypographyTextCanvas>
  );
}

export function TextAlignLastDemo() {
  return (
    <TypographyTextCanvas title="text-align-last" intro="Aligns the final line of a justified block." property="text-align-last" label="text-align-last:" note="Use this with multi-line text when the final line needs a different alignment than the earlier lines.">
      <DemoSection label="text-align-last:left" note="Leaves the last line at the start edge (the default).">
        <p className={`text-align-last:left text-align:justify w:[240px] max-w:full ${textFrameClassName}`}>This justified paragraph spreads its lines, but the last line stays at the left edge.</p>
      </DemoSection>
      <DemoSection label="text-align-last:center" note="Centers only the last line of the block.">
        <p className={`text-align-last:center text-align:justify w:[240px] max-w:full ${textFrameClassName}`}>This justified paragraph spreads its lines, but the last line is centered on its own.</p>
      </DemoSection>
      <DemoSection label="text-align-last:justify" note="Stretches even the last line to both edges.">
        <p className={`text-align-last:justify text-align:justify w:[240px] max-w:full ${textFrameClassName}`}>This justified paragraph spreads its lines, and the last line is justified too.</p>
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextJustifyDemo() {
  return (
    <TypographyTextCanvas title="text-justify" intro="Selects the justification algorithm used when text-align:justify is in effect." property="text-justify" label="text-justify:" note="This only matters when text-align:justify is active; otherwise there is no extra line filling to tune.">
      <DemoSection label="text-justify:inter-word" note="Distributes extra space between words (default for Latin text).">
        <p lang="en" className={`text-align:justify text-justify:inter-word w:[220px] max-w:full ${textFrameClassName}`}>
          Justified copy spreads the spaces between words to fill each line.
        </p>
      </DemoSection>
      <DemoSection label="text-justify:none" note="Disables justification spacing entirely.">
        <p lang="en" className={`text-align:justify text-justify:none w:[220px] max-w:full ${textFrameClassName}`}>
          Justified copy spreads the spaces between words to fill each line.
        </p>
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextWrapModeDemo() {
  return (
    <TypographyTextCanvas title="text-wrap-mode" intro="Whether lines may wrap at soft break opportunities — wrap (yes) or nowrap (no)." property="text-wrap-mode" label="text-wrap-mode:" note="This is the mode half of text-wrap; it answers whether soft wrapping is allowed at all.">
      <DemoSection label="text-wrap-mode:wrap" note="Soft wrapping enabled — text breaks onto new lines.">
        <p className={`text-wrap-mode:wrap w:[200px] max-w:full ${textFrameClassName}`}>This sentence wraps onto multiple lines inside its box.</p>
      </DemoSection>
      <DemoSection label="text-wrap-mode:nowrap" note="Wrapping is disabled; the local preview clips the long line so it cannot overflow the page.">
        <p className={`text-wrap-mode:nowrap overflow:hidden text-overflow:clip w:[200px] max-w:full ${textFrameClassName}`}>This sentence stays on a single line regardless of width.</p>
      </DemoSection>
    </TypographyTextCanvas>
  );
}

export function TextWrapStyleDemo() {
  return (
    <TypographyTextCanvas title="text-wrap-style" intro="How wrapping balances line lengths — balance evens ragged lines, pretty improves the last few." property="text-wrap-style" label="text-wrap-style:" note="This is the quality half of text-wrap; it only matters when wrapping is allowed.">
      <DemoSection label="text-wrap-style:balance" note="Evens out the length of each wrapped line (best for short headings).">
        <SampleSupport property="text-wrap-style" value="balance" />
        <p className={`text-wrap-style:balance w:[260px] max-w:full ${textFrameClassName}`}>{wrapComparisonText}</p>
      </DemoSection>
      <DemoSection label="text-wrap-style:pretty" note="Tunes the last lines to avoid orphans in longer copy.">
        <SampleSupport property="text-wrap-style" value="pretty" />
        <p className={`text-wrap-style:pretty w:[260px] max-w:full ${textFrameClassName}`}>{wrapComparisonText}</p>
      </DemoSection>
      <BrowserGatedCssNote property="text-wrap-style" value="pretty" effect="identical wrapping quality across browsers" />
    </TypographyTextCanvas>
  );
}
