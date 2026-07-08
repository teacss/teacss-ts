import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import tables from "../_vocab/tables.generated.json";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;
const supportNote = { margin: "8px 0 0", maxWidth: 640, fontSize: 13, lineHeight: 1.5, color: "color-mix(in oklab, currentColor 72%, transparent)" } as const;
const textTable = { ...tables.typography, ...tables.overflows, ...tables.decorations } as GeneratedVocabTable;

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
  if (property === "text-truncate") return "Bare shortcut for single-line truncation: nowrap, hidden overflow, and an ellipsis together.";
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
  if (property === "text-decoration-inset") {
    if (value === "auto") return "Lets the browser choose decoration inset behavior.";
    if (value.startsWith("[")) return "Uses an explicit pair of decoration insets from bracket syntax.";
    if (value.startsWith("$")) return "Reads the decoration inset from a CSS variable.";
    return `Sets text-decoration-inset to ${value}.`;
  }
  if (property === "text-decoration-skip") return value === "auto" ? "Lets the browser choose which decoration parts to skip." : "Controls whether text decoration skips are disabled or inherited through the cascade.";
  if (property === "text-underline-offset") return "Lets the browser choose the underline distance from the baseline.";
  if (property === "text-underline-position") {
    if (value === "auto") return "Lets the browser choose underline placement from writing mode and font metrics.";
    if (value === "under") return "Places the underline under the whole text instead of near the alphabetic baseline.";
    if (value === "left" || value === "right") return `Places the underline on the ${value} side in vertical writing modes.`;
    if (value.startsWith("[")) return "Combines underline placement keywords in one explicit value.";
  }
  if (property === "text-decoration-skip-ink") return value === "auto" ? "Lets underlines skip descenders such as g, j, p, and y." : "Draws the underline straight through descenders.";
  if (property === "text-decoration-skip-box") return value === "all" ? "Skips decoration over inline atomic boxes where supported." : "Controls whether decoration skips inline boxes.";
  if (property === "text-decoration-skip-inset") return value === "auto" ? "Lets the browser decide inset skipping behavior for decoration lines." : "Controls whether inset decoration skipping is disabled or inherited.";
  if (property === "text-decoration-skip-self") {
    if (value === "auto") return "Lets the browser choose self-skipping behavior for decoration lines.";
    if (value === "no-skip") return "Draws decoration lines through this element normally.";
    if (value.startsWith("[")) return "Combines several self-skip keywords in one explicit value.";
    return `Requests ${value.replaceAll("-", " ")} for decorations crossing this element.`;
  }
  if (property === "text-decoration-skip-spaces") {
    if (value === "none") return "Draws decoration through spaces.";
    if (value === "all") return "Skips all spaces when drawing decoration lines.";
    if (value.startsWith("[")) return "Combines start/end space skipping in one explicit value.";
    return `Skips spaces at the ${value} side of decoration runs.`;
  }
  if (property === "text-emphasis-style") {
    if (value === "none") return "Removes emphasis marks.";
    if (value === "filled" || value === "open") return `Uses ${value} emphasis marks.`;
    return `Uses a ${value} mark shape for emphasis.`;
  }
  if (property === "text-emphasis-position") return `Places emphasis marks on the ${value} side of the text.`;
  if (property === "text-emphasis-skip") {
    if (value.startsWith("[")) return "Combines multiple emphasis-skip categories in one explicit value.";
    return `Skips emphasis marks over ${value}.`;
  }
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

function TextCanvas({
  title,
  intro,
  property,
  label,
  note,
  children,
  exampleTitleForSection,
  groupReferenceRowsByCssProperty,
  referenceGroupDataAttribute,
}: {
  title: string;
  intro: ReactNode;
  property: string;
  label: ReactNode;
  note: ReactNode;
  children: ReactNode;
  exampleTitleForSection?: (label: string, index: number) => ReactNode;
  groupReferenceRowsByCssProperty?: boolean;
  referenceGroupDataAttribute?: `data-${string}`;
}) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`text-${property}`}
      exampleTitleForSection={exampleTitleForSection}
      groupReferenceRowsByCssProperty={groupReferenceRowsByCssProperty}
      guidance={(value, className) => textGuidance(property, value, className)}
      intro={intro}
      label={label}
      note={note}
      property={property}
      referenceGroupDataAttribute={referenceGroupDataAttribute}
      splitDemoSections
      table={textTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="browser-gated" style={supportNote}>
      {children}
    </p>
  );
}

const wrapComparisonText = "A well-composed heading needs enough words to wrap into several readable lines without leaving a lonely final word.";
const textBlock = "Readable interface copy often needs a predictable line budget, but the underlying content should stay available for layout, indexing, and assistive technology.";
const overflowReferenceProps = {
  exampleTitleForSection: (label: string) => label,
  groupReferenceRowsByCssProperty: true,
  referenceGroupDataAttribute: "data-family",
} as const;

function InlineOverflowSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p
        className={`overflow:hidden text-wrap:nowrap ${className}`}
        data-text-overflow-sample={className}
        style={{
          ...frame,
          maxWidth: 220,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </p>
    </LabeledSample>
  );
}

function TextTruncateSample() {
  return (
    <LabeledSample label="text-truncate">
      <p className="text-truncate" data-text-truncate-sample="text-truncate" style={{ ...frame, maxWidth: 220 }}>
        This filename is intentionally long so it demonstrates single-line truncation.
      </p>
    </LabeledSample>
  );
}

function BlockEllipsisSample({ className, marker }: { className: string; marker: ReactNode }) {
  return (
    <LabeledSample label={`${className} max-lines:3`}>
      <div className={`${className} max-lines:3`} data-block-ellipsis-sample={className} style={{ ...frame, display: "grid", gap: 8, maxWidth: 280 }}>
        <p style={{ margin: 0, maxHeight: 74, overflow: "hidden", lineHeight: 1.45 }}>
          {textBlock} {textBlock}
        </p>
        <span style={{ alignSelf: "start", color: "#0f766e", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12, fontWeight: 700 }}>{marker}</span>
      </div>
    </LabeledSample>
  );
}

function MaxLinesSample({ className, lines }: { className: string; lines?: number }) {
  return (
    <LabeledSample label={className}>
      <p
        className={`${className} block-ellipsis:auto`}
        data-max-lines-sample={className}
        style={{
          ...frame,
          display: lines == null ? "block" : "-webkit-box",
          maxWidth: 280,
          overflow: lines == null ? "visible" : "hidden",
          WebkitBoxOrient: lines == null ? undefined : "vertical",
          WebkitLineClamp: lines,
        }}
      >
        {textBlock} {textBlock}
      </p>
    </LabeledSample>
  );
}

function ContinueSample({ className, state }: { className: string; state: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <div className={className} data-continue-sample={className} style={{ ...frame, display: "grid", gap: 8, maxWidth: 300 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 8, alignItems: "stretch" }}>
          <div style={{ display: "grid", gap: 5, padding: 8, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)" }}>
            <span style={{ height: 8, background: "#14b8a6" }} />
            <span style={{ height: 8, width: "86%", background: "#14b8a6" }} />
            <span style={{ height: 8, width: "74%", background: "#14b8a6" }} />
          </div>
          <span style={{ borderInlineStart: "1px dashed #94a3b8" }} />
          <div style={{ display: "grid", gap: 5, padding: 8, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", opacity: className.endsWith(":discard") ? 0.35 : 1 }}>
            <span style={{ height: 8, background: "#14b8a6" }} />
            <span style={{ height: 8, width: "82%", background: "#14b8a6" }} />
            <span style={{ height: 8, width: "58%", background: "#14b8a6" }} />
          </div>
        </div>
        <strong style={{ color: "#0f766e", fontSize: 12 }}>{state}</strong>
      </div>
    </LabeledSample>
  );
}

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

type TextDemoSample = {
  className: string;
  sampleClassName?: string;
  children: ReactNode;
  style?: CSSProperties;
};

function DecorationPropertyDemo({ title, intro, note, samples, supportNote }: { title: string; intro: ReactNode; note: ReactNode; samples: readonly TextDemoSample[]; supportNote?: ReactNode }) {
  return (
    <TextCanvas title={title} intro={intro} property={title} label={`${title}:`} note={note}>
      <DemoSection label={`${title}:`} note={note}>
        <TextSamples samples={samples} />
        {supportNote ? <BrowserGatedNote>{supportNote}</BrowserGatedNote> : null}
      </DemoSection>
    </TextCanvas>
  );
}

// Per-property demos: each renders above its property's reference list,
// illustrating a few representative values side by side.

export function TextAlignDemo() {
  return (
    <TextCanvas title="text-align" intro="Aligns inline text within its box." property="text-align" label="text-align:" note="left/center/right pick physical edges; start/end follow writing direction; justify spreads full lines.">
      <DemoSection label="text-align:" note="left/center/right pick physical edges; start/end follow writing direction; justify spreads words so full lines touch both sides.">
        <TextSamples samples={textAlignSamples} />
        <BrowserGatedNote>Browser-gated reference: CSS.supports("text-align", "justify-all") may be false, so unsupported browsers compute a fallback instead of proving every-line justification visually.</BrowserGatedNote>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextTransformDemo() {
  return (
    <TextCanvas title="text-transform" intro="Changes the case of the rendered text without altering the source." property="text-transform" label="text-transform:" note="Use these values for visual casing only; the DOM text stays exactly as authored.">
      <DemoSection label="text-transform:" note="Use this for visual casing only: the DOM text stays the same, while the browser changes how it is painted.">
        <TextSamples samples={textTransformSamples} />
        <BrowserGatedNote>Browser-gated reference: CSS.supports("text-transform", "full-width") and CSS.supports("text-transform", "full-size-kana") may be false, so those rows keep the real classes visible while documenting fallback behavior.</BrowserGatedNote>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextWrapDemo() {
  return (
    <TextCanvas title="text-wrap" intro="Controls how text wraps across lines." property="text-wrap" label="text-wrap:" note="Use wrap/nowrap for the main wrapping mode, then balance/pretty/stable when line quality matters.">
      <DemoSection label="text-wrap:" note="wrap/nowrap decide whether soft line breaks are allowed; balance, pretty, and stable tune the quality of those breaks.">
        <TextSamples samples={textWrapSamples} sampleStyle={{ ...frame, maxWidth: 260 }} />
      </DemoSection>
    </TextCanvas>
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
      {...overflowReferenceProps}
    >
      <DemoSection label="Ellipsis marker" note="ellipsis marks clipped inline text with the familiar trailing marker.">
        <div style={demoSampleGrid}>
          <InlineOverflowSample className="text-overflow:ellipsis">This sentence is far too long to fit on a single line here.</InlineOverflowSample>
        </div>
      </DemoSection>

      <DemoSection label="Flush clipping" note="clip cuts the text at the box edge without adding a marker.">
        <div style={demoSampleGrid}>
          <InlineOverflowSample className="text-overflow:clip">This sentence is far too long to fit on a single line here.</InlineOverflowSample>
        </div>
      </DemoSection>

      <DemoSection label="Alias form" note="truncate remains visible as an explicit text-overflow value while text-truncate covers the bundled shortcut.">
        <div style={demoSampleGrid}>
          <InlineOverflowSample className="text-overflow:truncate">This sentence is far too long to fit on a single line here.</InlineOverflowSample>
        </div>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextTruncateDemo() {
  return (
    <TextCanvas
      title="text-truncate"
      intro="text-truncate is a bare one-line overflow shortcut. It combines no wrapping, hidden overflow, and an ellipsis marker."
      property="text-truncate"
      label="text-truncate"
      note="Use this for compact labels, table cells, and navigation items where one line is the desired limit."
      {...overflowReferenceProps}
    >
      <DemoSection label="One-line truncation" note="The full sentence remains in the DOM, but the visual box stays on one line and marks overflow with an ellipsis.">
        <div style={demoSampleGrid}>
          <TextTruncateSample />
        </div>
      </DemoSection>
    </TextCanvas>
  );
}

export function BlockEllipsisDemo() {
  return (
    <TextCanvas
      title="block-ellipsis"
      intro="block-ellipsis controls the marker used when block fragmentation clips text. It pairs with max-lines-style behavior rather than single-line inline overflow."
      property="block-ellipsis"
      label="block-ellipsis:"
      note="Use no-ellipsis to suppress the marker, auto for the browser marker, or an arbitrary quoted marker when the design needs explicit copy."
      {...overflowReferenceProps}
    >
      <DemoSection label="Browser marker" note="auto lets the browser choose the block overflow marker for clipped fragmented text.">
        <div style={demoSampleGrid}>
          <BlockEllipsisSample className="block-ellipsis:auto" marker="auto marker" />
        </div>
      </DemoSection>

      <DemoSection label="No marker" note="no-ellipsis clips without adding a visible continuation marker.">
        <div style={demoSampleGrid}>
          <BlockEllipsisSample className="block-ellipsis:no-ellipsis" marker="no marker" />
        </div>
      </DemoSection>

      <DemoSection label="Custom marker" note="Arbitrary syntax keeps the marker value on the token's value side.">
        <div style={demoSampleGrid}>
          <BlockEllipsisSample className="block-ellipsis:[quoted:more]" marker="more" />
        </div>
        <BrowserGatedNote>Browser-gated reference: block-ellipsis is part of draft overflow behavior, so the preview keeps the real class visible and uses a small marker label to explain intent where the browser does not paint it yet.</BrowserGatedNote>
      </DemoSection>
    </TextCanvas>
  );
}

export function MaxLinesDemo() {
  return (
    <TextCanvas
      title="max-lines"
      intro="max-lines limits how many lines of fragmented block content remain visible. It is a block-fragmentation control, not the single-line text-truncate shortcut."
      property="max-lines"
      label="max-lines:"
      note="Use none to clear the limit, or a positive number when a block should stop after a fixed number of lines."
      {...overflowReferenceProps}
    >
      <DemoSection label="Two-line budget" note="Two visible lines, then the block overflow behavior takes over.">
        <div style={demoSampleGrid}>
          <MaxLinesSample className="max-lines:2" lines={2} />
        </div>
      </DemoSection>

      <DemoSection label="Four-line budget" note="A larger line budget shows more content before clipping.">
        <div style={demoSampleGrid}>
          <MaxLinesSample className="max-lines:4" lines={4} />
        </div>
      </DemoSection>

      <DemoSection label="No line budget" note="none removes the line budget and lets the paragraph use its natural height.">
        <div style={demoSampleGrid}>
          <MaxLinesSample className="max-lines:none" />
        </div>
        <BrowserGatedNote>Browser-gated reference: max-lines support is still uneven, so the preview uses a WebKit line-clamp visual fallback while preserving the real TeaCSS token on the sample.</BrowserGatedNote>
      </DemoSection>
    </TextCanvas>
  );
}

export function ContinueDemo() {
  return (
    <TextCanvas
      title="continue"
      intro="continue controls what happens to fragmented content after the available fragmentainer ends. Browser support is still uneven, so examples keep the real tokens visible and explain intent."
      property="continue"
      label="continue:"
      note="Use auto for default continuation, discard to drop overflow fragments, and collapse where the CSS fragmentation behavior is supported."
      {...overflowReferenceProps}
    >
      <DemoSection label="Default continuation" note="auto keeps the browser default for overflowed fragmented content.">
        <div style={demoSampleGrid}>
          <ContinueSample className="continue:auto" state="browser default" />
        </div>
      </DemoSection>

      <DemoSection label="Discard overflow fragments" note="discard requests that content after the fragmentainer limit is dropped.">
        <div style={demoSampleGrid}>
          <ContinueSample className="continue:discard" state="overflow fragment discarded" />
        </div>
      </DemoSection>

      <DemoSection label="Collapse continuation" note="collapse requests collapsed continuation where the browser implements this draft behavior.">
        <div style={demoSampleGrid}>
          <ContinueSample className="continue:collapse" state="collapsed continuation" />
        </div>
        <BrowserGatedNote>Browser-gated reference: CSS fragmentation support for continue values varies, so visual rendering may fall back even though the TeaCSS tokens emit the correct declarations.</BrowserGatedNote>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextColorDemo() {
  return (
    <TextCanvas title="text-color" intro="Sets the text fill — any palette token works; see the Colors story for the full scale." property="text-color" label="text-color:" note="Use palette colors for text color; currentColor keeps icon/text systems inheritable.">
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
    </TextCanvas>
  );
}

export function TextDecorationLineDemo() {
  return (
    <TextCanvas title="text-decoration-line" intro="Adds decoration lines to the text — verbose or bare forms." property="text-decoration-line" label="decoration-line: / bare shorthands" note="Use prefixed utilities when teaching the CSS property; bare shorthands are compact markup aliases.">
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
    </TextCanvas>
  );
}

export function TextDecorationStyleDemo() {
  return (
    <TextCanvas title="text-decoration-style" intro="Sets the line style of the decoration." property="text-decoration-style" label="decoration-style:" note="Style changes only how an existing underline, overline, or line-through is drawn.">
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
    </TextCanvas>
  );
}

export function TextDecorationInsetDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-inset"
      intro="Moves decoration lines inward or outward where the browser supports CSS Text Decoration inset controls."
      note="Use auto for browser behavior, numbers for simple offsets, bracket syntax for paired insets, and variables when the value comes from design state."
      samples={[
        { className: "text-decoration-inset:auto", sampleClassName: "decoration-line:underline text-decoration-inset:auto", children: "auto inset" },
        { className: "text-decoration-inset:2", sampleClassName: "decoration-line:underline text-decoration-inset:2", children: "numeric inset" },
        { className: "text-decoration-inset:[1em_-1em]", sampleClassName: "decoration-line:underline text-decoration-inset:[1em_-1em]", children: "paired inset" },
      ]}
      supportNote="Browser-gated reference: text-decoration-inset is not uniformly implemented, so examples keep the emitted tokens inspectable even when visual rendering falls back."
    />
  );
}

export function TextDecorationSkipDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip"
      intro="Controls whether decoration lines skip parts of the text decoration area."
      note="Use auto for browser-selected skipping, none to draw continuously, and global keywords for cascade behavior."
      samples={[
        { className: "text-decoration-skip:auto", sampleClassName: "decoration-line:underline text-decoration-skip:auto", children: "auto skip" },
        { className: "text-decoration-skip:none", sampleClassName: "decoration-line:underline text-decoration-skip:none", children: "no skip" },
        { className: "text-decoration-skip:inherit", sampleClassName: "decoration-line:underline text-decoration-skip:inherit", children: "inherit" },
      ]}
      supportNote="Browser-gated reference: CSS Text Decoration skip controls vary by engine; the tokens still document the emitted declarations."
    />
  );
}

export function TextUnderlineOffsetDemo() {
  return (
    <TextCanvas title="text-underline-offset" intro="Distances the underline from the baseline." property="text-underline-offset" label="underline-offset:" note="Offset only matters when an underline is present; use it to keep links readable around descenders.">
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
    </TextCanvas>
  );
}

export function TextDecorationSkipBoxDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip-box"
      intro="Controls whether decoration lines skip inline boxes such as images or atomic inline content."
      note="Use all when decorations should jump over inline boxes, or none when the line should pass through."
      samples={[
        { className: "text-decoration-skip-box:all", sampleClassName: "decoration-line:underline text-decoration-skip-box:all", children: "skip inline box" },
        { className: "text-decoration-skip-box:none", sampleClassName: "decoration-line:underline text-decoration-skip-box:none", children: "draw through" },
      ]}
      supportNote="Browser-gated reference: inline-box skipping support is uneven, so examples emphasize token intent."
    />
  );
}

export function TextDecorationSkipInsetDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip-inset"
      intro="Controls inset-related skipping behavior for text decoration lines."
      note="Use auto for browser-selected behavior or none to disable inset skipping."
      samples={[
        { className: "text-decoration-skip-inset:auto", sampleClassName: "decoration-line:underline text-decoration-skip-inset:auto", children: "auto inset skip" },
        { className: "text-decoration-skip-inset:none", sampleClassName: "decoration-line:underline text-decoration-skip-inset:none", children: "no inset skip" },
      ]}
      supportNote="Browser-gated reference: text-decoration-skip-inset is draft-oriented; emitted CSS remains the source of truth."
    />
  );
}

export function TextDecorationSkipSelfDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip-self"
      intro="Controls whether decoration lines crossing this element should skip this element's own underline, overline, or line-through area."
      note="Use skip-* values for targeted self-skipping, no-skip to draw through, or bracket syntax to combine skip categories."
      samples={[
        { className: "text-decoration-skip-self:auto", sampleClassName: "decoration-line:underline text-decoration-skip-self:auto", children: "auto" },
        { className: "text-decoration-skip-self:skip-underline", sampleClassName: "decoration-line:underline text-decoration-skip-self:skip-underline", children: "skip underline" },
        { className: "text-decoration-skip-self:[skip-underline_skip-overline]", sampleClassName: "decoration-line:underline text-decoration-skip-self:[skip-underline_skip-overline]", children: "combined" },
      ]}
      supportNote="Browser-gated reference: self-skipping is not a common production CSS surface yet; examples keep the generated tokens learnable."
    />
  );
}

export function TextDecorationSkipSpacesDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip-spaces"
      intro="Controls whether decoration lines draw through spaces at the start, end, or across the full text run."
      note="Use all to skip spaces throughout the run, start/end for edge spaces, and bracket syntax to combine start and end."
      samples={[
        { className: "text-decoration-skip-spaces:none", sampleClassName: "decoration-line:underline text-decoration-skip-spaces:none", children: " spaces stay decorated " },
        { className: "text-decoration-skip-spaces:all", sampleClassName: "decoration-line:underline text-decoration-skip-spaces:all", children: " spaces may skip " },
        { className: "text-decoration-skip-spaces:[start_end]", sampleClassName: "decoration-line:underline text-decoration-skip-spaces:[start_end]", children: " edge spaces " },
      ]}
      supportNote="Browser-gated reference: space skipping support varies; inspect the token CSS for exact emitted declarations."
    />
  );
}

export function TextUnderlinePositionDemo() {
  return (
    <DecorationPropertyDemo
      title="text-underline-position"
      intro="Places the underline relative to the text baseline or vertical writing side."
      note="Use under for readable underlines beneath complex scripts, and left/right for vertical writing modes."
      samples={[
        { className: "text-underline-position:auto", sampleClassName: "decoration-line:underline text-underline-position:auto", children: "auto underline" },
        { className: "text-underline-position:under", sampleClassName: "decoration-line:underline text-underline-position:under", children: "under text" },
        { className: "text-underline-position:[under_left]", sampleClassName: "decoration-line:underline text-underline-position:[under_left]", children: "vertical combo", style: { writingMode: "vertical-rl" } },
      ]}
    />
  );
}

export function TextIndentDemo() {
  return (
    <TextCanvas title="text-indent" intro="Indents the first line of a block." property="text-indent" label="text-indent:" note="Use text-indent for first-line paragraph indentation, not for moving the entire block.">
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
    </TextCanvas>
  );
}

export function TextEmphasisStyleDemo() {
  return (
    <TextCanvas title="text-emphasis-style" intro="Draws emphasis marks alongside each character — common in East Asian typography." property="text-emphasis-style" label="emphasis-style:" note="Choose fill/open and a mark shape; pair with emphasis-color when the marks need their own color.">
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
    </TextCanvas>
  );
}

export function TextOrientationDemo() {
  return (
    <TextCanvas title="text-orientation" intro="Sets how characters sit within a vertical writing mode." property="text-orientation" label="text-orientation:" note="These values only become visible in a vertical writing mode such as vertical-rl.">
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
    </TextCanvas>
  );
}

export function TextAlignLastDemo() {
  return (
    <TextCanvas title="text-align-last" intro="Aligns the final line of a justified block." property="text-align-last" label="text-align-last:" note="Use this with multi-line text when the final line needs a different alignment than the earlier lines.">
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
    </TextCanvas>
  );
}

export function TextDecorationColorDemo() {
  return (
    <TextCanvas title="text-decoration-color" intro="Tints the decoration line independently of the text color." property="text-decoration-color" label="decoration-color:" note="Decoration color affects underline, overline, and line-through color, not the glyph fill.">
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
    </TextCanvas>
  );
}

export function TextDecorationThicknessDemo() {
  return (
    <TextCanvas title="text-decoration-thickness" intro="Sets how thick the decoration line is drawn." property="text-decoration-thickness" label="decoration-thickness:" note="Thickness affects decoration lines only; it does not change the text glyph weight.">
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
    </TextCanvas>
  );
}

export function TextEmphasisPositionDemo() {
  return (
    <TextCanvas title="text-emphasis-position" intro="Sets which side of the text the emphasis marks sit on." property="text-emphasis-position" label="emphasis-position:" note="Position is relative to the text flow, so vertical writing modes may place marks differently.">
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
    </TextCanvas>
  );
}

export function TextEmphasisSkipDemo() {
  return (
    <DecorationPropertyDemo
      title="text-emphasis-skip"
      intro="Controls which characters should not receive emphasis marks."
      note="Use spaces, punctuation, symbols, and narrow to keep emphasis marks away from categories that would clutter the line."
      samples={[
        { className: "text-emphasis-skip:spaces", sampleClassName: "emphasis-style:dot text-emphasis-skip:spaces", children: "marks skip spaces" },
        { className: "text-emphasis-skip:punctuation", sampleClassName: "emphasis-style:dot text-emphasis-skip:punctuation", children: "marks, skip punctuation." },
        { className: "text-emphasis-skip:[spaces_punctuation]", sampleClassName: "emphasis-style:dot text-emphasis-skip:[spaces_punctuation]", children: "combined skip, here." },
      ]}
      supportNote="Browser-gated reference: emphasis skip behavior depends on CSS Text support, but the token surface remains explicit."
    />
  );
}

export function TextEmphasisColorDemo() {
  return (
    <TextCanvas title="text-emphasis-color" intro="Tints the emphasis marks independently of the text color." property="text-emphasis-color" label="emphasis-color:" note="Use emphasis color when the annotation marks need to stand apart from the text color.">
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
    </TextCanvas>
  );
}

export function TextEmphasisDemo() {
  return (
    <TextCanvas title="text-emphasis" intro="The shorthand for emphasis mark fill, shape, and color in one prefix." property="text-emphasis" label="text-emphasis:" note="The shorthand sets emphasis mark style and color together; narrow utilities can override each part.">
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
    </TextCanvas>
  );
}

export function TextStrokeWidthDemo() {
  return (
    <TextCanvas title="text-stroke-width" intro="Sets how thick the outline drawn around each glyph is." property="text-stroke-width" label="text-stroke-width:" note="Stroke width outlines glyphs; keep it small unless the text is large display type.">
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
    </TextCanvas>
  );
}

export function TextStrokeColorDemo() {
  return (
    <TextCanvas title="text-stroke-color" intro="Tints the outline drawn around each glyph." property="text-stroke-color" label="text-stroke-color:" note="Stroke color affects the glyph outline; pair it with a non-zero text-stroke-width.">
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
    </TextCanvas>
  );
}

export function TextStrokeDemo() {
  return (
    <TextCanvas title="text-stroke" intro="The shorthand for the glyph outline width and color." property="text-stroke" label="text-stroke:" note="Use the shorthand when width and color belong together; use longhands when one part changes independently.">
      <DemoSection label="text-stroke:[2px_red]" note="A 2px red glyph outline in one shorthand.">
        <p className="text-stroke:[2px_red]" style={{ ...frame, fontSize: 40, fontWeight: 800 }}>
          STROKE
        </p>
      </DemoSection>
    </TextCanvas>
  );
}

export function TextJustifyDemo() {
  return (
    <TextCanvas title="text-justify" intro="Selects the justification algorithm used when text-align:justify is in effect." property="text-justify" label="text-justify:" note="This only matters when text-align:justify is active; otherwise there is no extra line filling to tune.">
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
    </TextCanvas>
  );
}

export function TextDecorationSkipInkDemo() {
  return (
    <TextCanvas title="text-decoration-skip-ink" intro="Whether underlines/overlines skip over the glyph descenders they cross." property="text-decoration-skip-ink" label="text-decoration-skip-ink:" note="Use skip ink to keep underlined text readable around descenders like g, j, p, and y.">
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
    </TextCanvas>
  );
}

export function TextWrapModeDemo() {
  return (
    <TextCanvas title="text-wrap-mode" intro="Whether lines may wrap at soft break opportunities — wrap (yes) or nowrap (no)." property="text-wrap-mode" label="text-wrap-mode:" note="This is the mode half of text-wrap; it answers whether soft wrapping is allowed at all.">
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
    </TextCanvas>
  );
}

export function TextWrapStyleDemo() {
  return (
    <TextCanvas title="text-wrap-style" intro="How wrapping balances line lengths — balance evens ragged lines, pretty improves the last few." property="text-wrap-style" label="text-wrap-style:" note="This is the quality half of text-wrap; it only matters when wrapping is allowed.">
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
    </TextCanvas>
  );
}
