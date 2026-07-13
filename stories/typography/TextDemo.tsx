import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoCompactFrameClassName, demoSampleGridClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, supportedValueGuidance } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo, standardGeneratedRows } from "../_shared/StandardGeneratedSections";
import { BrowserGatedCssNote, CssSupportStatus } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";
import { completeTypographyExampleGroups, decorationsExampleSourceHint, isSupportedTypographyForm, typographyExampleSourceHint } from "./TypographyExamples";

const textFrameClassName = `${demoCompactFrameClassName} box-sizing:border-box m:0`;
const sampleSupportClassName = "d:flex flex-wrap:wrap gap:1x m-b:1x";
const textTable = { ...tables.typography, ...tables.overflows, ...tables.decorations } as GeneratedVocabTable;

type TextSample = {
  className: string;
  sampleClassName?: string;
  children: ReactNode;
  layoutClassName?: string;
  contextClassName?: string;
  dir?: "ltr" | "rtl";
  lang?: string;
  support?: {
    property: string;
    value: string;
  };
};

function SampleSupport({ property, value }: { property: string; value: string }) {
  return (
    <span className={sampleSupportClassName}>
      <CssSupportStatus property={property} value={value} />
    </span>
  );
}

function TextSamples({ codeLabels = false, samples }: { codeLabels?: boolean; samples: readonly TextSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={codeLabels ? <TokenLabel>{sample.className}</TokenLabel> : sample.className} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
          {sample.support ? <SampleSupport property={sample.support.property} value={sample.support.value} /> : null}
          {sample.contextClassName ? (
            <div className={sample.contextClassName}>
              <p className={`${sample.sampleClassName ?? sample.className} ${sample.layoutClassName ?? "w:[260px] max-w:full"} ${textFrameClassName}`} data-text-sample={sample.className} dir={sample.dir} lang={sample.lang}>
                {sample.children}
              </p>
            </div>
          ) : (
            <p className={`${sample.sampleClassName ?? sample.className} ${sample.layoutClassName ?? "w:[260px] max-w:full"} ${textFrameClassName}`} data-text-sample={sample.className} dir={sample.dir} lang={sample.lang}>
              {sample.children}
            </p>
          )}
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
  if (property === "text-decoration-line") {
    if (value === "strikeline") return "Draws a line through the text; TeaCSS maps this readable alias to line-through.";
    if (className === "strikeline") return "Bare shorthand for a line-through decoration.";
    if (className === "blinkline" || value === "blink") return "Requests the legacy blink decoration where supported.";
    if (className === "noneline" || value === "none") return "Removes text decoration lines.";
    return `Draws a ${value} decoration line.`;
  }
  if (property === "text-decoration-style") return `Draws the existing decoration line with a ${value} style.`;
  if (property === "text-decoration-color") return colorGuidance("decoration line", value);
  if (property === "text-decoration-thickness") {
    if (value === "auto") return "Lets the browser choose the decoration thickness.";
    if (value === "from-font") return "Uses underline thickness from the active font metrics.";
    if (/^-?\d+(\.\d+)?$/.test(value)) return `Draws a ${value}px decoration line.`;
    return `Sets the decoration thickness to ${value}.`;
  }
  if (property === "text-decoration-inset") {
    if (value === "auto") return "Lets the browser choose decoration inset behavior.";
    if (value.startsWith("[")) return "Uses an explicit pair of decoration insets from bracket syntax.";
    if (value.startsWith("$")) return "Reads the decoration inset from a CSS variable.";
    return `Sets text-decoration-inset to ${value}.`;
  }
  if (property === "text-decoration-skip") return value === "auto" ? "Lets the browser choose which decoration parts to skip." : "Controls whether text decoration skips are disabled or inherited through the cascade.";
  if (property === "text-underline-offset") {
    if (value === "auto") return "Lets the browser choose the underline distance from the baseline.";
    if (/^-?\d+(\.\d+)?$/.test(value)) return `Offsets the underline ${value}px from its normal position.`;
    return `Sets the underline offset to ${value}.`;
  }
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
    if (value === "text-emphasis") return "Applies the default filled emphasis marks using the current text color.";
    return supportedValueGuidance("text-emphasis", value);
  }
  if (property === "text-stroke-width") {
    if (value === "px") return "Uses the default px text-stroke-width shortcut.";
    return value === "0" ? "Removes the glyph outline width." : `Sets the glyph outline width to ${value}px.`;
  }
  if (property === "text-stroke-color") return colorGuidance("glyph outline", value);
  if (property === "text-stroke") {
    if (value === "text-stroke") return "Applies the default 1px glyph outline using the current text color.";
    return supportedValueGuidance("text-stroke", value);
  }

  return `Sets ${property} to ${value}.`;
}

type TextCanvasProps = {
  title: string;
  intro: ReactNode;
  property: string;
  label: ReactNode;
  note: ReactNode;
  children: ReactNode;
  exampleTitleForSection?: (label: string, index: number) => ReactNode;
  groupReferenceRowsByCssProperty?: boolean;
  isSupportedForm?: (row: GeneratedGuidanceRow) => boolean;
  referenceGroupDataAttribute?: `data-${string}`;
  decorationsStandard?: boolean;
  typographyStandard?: boolean;
};

function decorationGeneratedContext(property: string) {
  if ((property.startsWith("text-decoration-") && property !== "text-decoration-line") || property.startsWith("text-underline-")) return "decoration-line:underline";
  if (property === "text-emphasis-color" || property === "text-emphasis-position" || property === "text-emphasis-skip") return "text-emphasis-style:filled";
  if (property === "text-stroke-color") return "text-stroke-width:2";
  return "";
}

function GeneratedDecorationSample({ property, row }: { property: string; row: GeneratedGuidanceRow }) {
  const emphasis = property.startsWith("text-emphasis");
  return (
    <LabeledSample label={<TokenLabel>{row.className}</TokenLabel>} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p data-decorations-generated-sample={row.className} className={`${row.className} ${decorationGeneratedContext(property)} w:[380px] max-w:full ${textFrameClassName}`} lang={emphasis ? "ja" : undefined}>
        {emphasis ? "日本語の装飾例" : "Decoration sample with glyph descenders"}
      </p>
    </LabeledSample>
  );
}

function TextCanvas(props: TextCanvasProps) {
  const { title, intro, property, label, note, children, exampleTitleForSection, groupReferenceRowsByCssProperty, isSupportedForm, referenceGroupDataAttribute, decorationsStandard = false, typographyStandard = false } = props;
  const standard = decorationsStandard || typographyStandard;
  const dataPrefix = decorationsStandard ? "decorations" : "typography";
  const guidance = (value: string, className: string) => textGuidance(property, value, className);
  const rows = standard ? standardGeneratedRows(textTable, property, guidance) : [];
  const resolvedSupportedForm = isSupportedForm ?? (standard ? isSupportedTypographyForm : undefined);
  const isColorProperty = property.endsWith("-color");
  const exampleGroups = standard
    ? completeTypographyExampleGroups({
        children,
        completeThemeTokens: !isColorProperty,
        dataPrefix,
        generatedSampleLabel: decorationsStandard ? "decoration sample" : "typography sample",
        note,
        renderGeneratedSample: decorationsStandard ? (row) => <GeneratedDecorationSample property={property} row={row} /> : undefined,
        rows,
      })
    : undefined;
  const examplesNote = standard ? (isColorProperty ? "Representative theme tokens and CSS color keywords are shown here; the complete palette and keyword surface remains in Token reference." : "Every CSS keyword is shown, followed by representative supported forms when available.") : undefined;
  const referenceNote = standard ? (isColorProperty ? `Theme palette tokens, CSS color keywords, TeaCSS-supported forms, and global keywords for ${property}.` : `Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${property}.`) : undefined;

  return (
    <StandardGeneratedDemo
      anchorPrefix={`text-${property}`}
      exampleGroups={exampleGroups}
      examplesNote={examplesNote}
      exampleTitleForSection={exampleTitleForSection}
      groupReferenceRowsByCssProperty={groupReferenceRowsByCssProperty}
      guidance={guidance}
      intro={intro}
      isSupportedForm={resolvedSupportedForm}
      label={label}
      listAttribute={standard ? (`data-${dataPrefix}-example-list` as `data-${string}`) : undefined}
      note={note}
      property={property}
      referenceGroupDataAttribute={referenceGroupDataAttribute}
      referenceNote={referenceNote}
      rowAttribute={standard ? (`data-${dataPrefix}-example-row` as `data-${string}`) : undefined}
      sourceHint={decorationsStandard ? decorationsExampleSourceHint : typographyStandard ? typographyExampleSourceHint : undefined}
      splitDemoSections
      table={textTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

function TypographyTextCanvas(props: Omit<TextCanvasProps, "typographyStandard">) {
  return <TextCanvas {...props} typographyStandard />;
}

function DecorationTextCanvas(props: Omit<TextCanvasProps, "decorationsStandard">) {
  return <TextCanvas {...props} decorationsStandard />;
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

type TextDemoSample = TextSample;

function DecorationPropertyDemo({ title, intro, note, samples, supportValue }: { title: string; intro: ReactNode; note: ReactNode; samples: readonly TextDemoSample[]; supportValue?: string }) {
  return (
    <DecorationTextCanvas title={title} intro={intro} property={title} label={`${title}:`} note={note}>
      <DemoSection label={`${title}:`} note={note}>
        <TextSamples samples={samples} />
        {supportValue ? <BrowserGatedCssNote property={title} value={supportValue} /> : null}
      </DemoSection>
    </DecorationTextCanvas>
  );
}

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

export function TextDecorationLineDemo() {
  return (
    <DecorationTextCanvas title="text-decoration-line" intro="Adds decoration lines to the text — verbose or bare forms." property="text-decoration-line" label="decoration-line: / bare shorthands" note="Use prefixed utilities when teaching the CSS property; bare shorthands are compact markup aliases.">
      <DemoSection label="decoration-line:underline" note="Adds a line under the text.">
        <p className={`decoration-line:underline ${textFrameClassName}`}>underlined</p>
      </DemoSection>
      <DemoSection label="decoration-line:overline" note="Adds a line above the text.">
        <p className={`decoration-line:overline ${textFrameClassName}`}>overlined</p>
      </DemoSection>
      <DemoSection label="decoration-line:strikeline" note="Adds a line through the text.">
        <p className={`decoration-line:strikeline ${textFrameClassName}`}>struck through</p>
      </DemoSection>
      <DemoSection label="underline · strikeline" note="Bare shorthands — same effect without the property prefix.">
        <p className={textFrameClassName}>
          <span className="underline">underline</span> · <span className="strikeline">strikeline</span>
        </p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextDecorationStyleDemo() {
  return (
    <DecorationTextCanvas
      title="text-decoration-style"
      intro="Changes how an existing underline, overline, or line-through is drawn. Use `decoration-style:*` after choosing a decoration line; it does not create the line by itself."
      property="text-decoration-style"
      label="decoration-style:"
      note="Style changes only how an existing underline, overline, or line-through is drawn."
    >
      <DemoSection label="decoration-style:solid" note="A plain solid line.">
        <p className={`decoration-line:underline decoration-style:solid ${textFrameClassName}`}>solid underline</p>
      </DemoSection>
      <DemoSection label="decoration-style:dashed" note="A dashed line.">
        <p className={`decoration-line:underline decoration-style:dashed ${textFrameClassName}`}>dashed underline</p>
      </DemoSection>
      <DemoSection label="decoration-style:dotted" note="A dotted line.">
        <p className={`decoration-line:underline decoration-style:dotted ${textFrameClassName}`}>dotted underline</p>
      </DemoSection>
      <DemoSection label="decoration-style:wavy" note="A wavy line, often used for spell-check style emphasis.">
        <p className={`decoration-line:underline decoration-style:wavy decoration-color:pink-500 ${textFrameClassName}`}>wavy underline</p>
      </DemoSection>
      <DemoSection label="decoration-style:double" note="A double line.">
        <p className={`decoration-line:underline decoration-style:double ${textFrameClassName}`}>double underline</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextUnderlineOffsetDemo() {
  return (
    <DecorationTextCanvas title="text-underline-offset" intro="Distances the underline from the baseline." property="text-underline-offset" label="underline-offset:" note="Offset only matters when an underline is present; use it to keep links readable around descenders.">
      <DemoSection label="underline-offset:auto" note="Lets the browser pick the offset (the default).">
        <p className={`decoration-line:underline underline-offset:auto ${textFrameClassName}`}>auto offset underline</p>
      </DemoSection>
      <DemoSection label="underline-offset:2" note="A small gap below the baseline.">
        <p className={`decoration-line:underline underline-offset:2 ${textFrameClassName}`}>2px offset underline</p>
      </DemoSection>
      <DemoSection label="underline-offset:4" note="A larger gap below the baseline.">
        <p className={`decoration-line:underline underline-offset:4 ${textFrameClassName}`}>4px offset underline</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextDecorationSkipBoxDemo() {
  return (
    <DecorationPropertyDemo
      title="text-decoration-skip-box"
      intro="Controls whether decoration lines skip inline boxes such as images or atomic inline content."
      note="Use all when decorations should jump over inline boxes, or none when the line should pass through."
      samples={[
        {
          className: "decoration-skip-box:all",
          sampleClassName: "decoration-line:underline decoration-skip-box:all",
          support: { property: "text-decoration-skip-box", value: "all" },
          children: (
            <>
              decoration crosses <span className="d:inline-block p-x:1x bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]">atomic box</span> after
            </>
          ),
        },
        {
          className: "decoration-skip-box:none",
          sampleClassName: "decoration-line:underline decoration-skip-box:none",
          support: { property: "text-decoration-skip-box", value: "none" },
          children: (
            <>
              decoration crosses <span className="d:inline-block p-x:1x bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]">atomic box</span> after
            </>
          ),
        },
      ]}
      supportValue="all"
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
        { className: "decoration-skip-inset:auto", sampleClassName: "decoration-line:underline decoration-skip-inset:auto", children: "auto inset skip", support: { property: "text-decoration-skip-inset", value: "auto" } },
        { className: "decoration-skip-inset:none", sampleClassName: "decoration-line:underline decoration-skip-inset:none", children: "no inset skip", support: { property: "text-decoration-skip-inset", value: "none" } },
      ]}
      supportValue="auto"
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
        { className: "decoration-skip-self:auto", sampleClassName: "decoration-line:underline decoration-skip-self:auto", children: "auto", support: { property: "text-decoration-skip-self", value: "auto" } },
        { className: "decoration-skip-self:skip-underline", sampleClassName: "decoration-line:underline decoration-skip-self:skip-underline", children: "skip underline", support: { property: "text-decoration-skip-self", value: "skip-underline" } },
        {
          className: "decoration-skip-self:[skip-underline_skip-overline]",
          sampleClassName: "decoration-line:underline decoration-skip-self:[skip-underline_skip-overline]",
          children: "combined",
          support: { property: "text-decoration-skip-self", value: "skip-underline skip-overline" },
        },
      ]}
      supportValue="skip-underline"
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
        { className: "decoration-skip-spaces:none", sampleClassName: "decoration-line:underline decoration-skip-spaces:none white-space:pre", children: " spaces stay decorated ", support: { property: "text-decoration-skip-spaces", value: "none" } },
        { className: "decoration-skip-spaces:all", sampleClassName: "decoration-line:underline decoration-skip-spaces:all white-space:pre", children: " spaces may skip ", support: { property: "text-decoration-skip-spaces", value: "all" } },
        {
          className: "decoration-skip-spaces:[start_end]",
          sampleClassName: "decoration-line:underline decoration-skip-spaces:[start_end] white-space:pre",
          children: " edge spaces ",
          support: { property: "text-decoration-skip-spaces", value: "start end" },
        },
      ]}
      supportValue="all"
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
        { className: "underline-position:auto", sampleClassName: "decoration-line:underline underline-position:auto", children: "auto underline", support: { property: "text-underline-position", value: "auto" } },
        { className: "underline-position:under", sampleClassName: "decoration-line:underline underline-position:under", children: "under text", support: { property: "text-underline-position", value: "under" } },
        {
          className: "underline-position:[under_left]",
          sampleClassName: "decoration-line:underline underline-position:[under_left]",
          children: "縦書きの下線位置",
          layoutClassName: "writing-mode:vertical-rl h:[140px]",
          lang: "ja",
          support: { property: "text-underline-position", value: "under left" },
        },
      ]}
      supportValue="under left"
    />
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

export function TextEmphasisStyleDemo() {
  return (
    <DecorationTextCanvas title="text-emphasis-style" intro="Draws emphasis marks alongside each character — common in East Asian typography." property="text-emphasis-style" label="text-emphasis-style:" note="Choose fill/open and a mark shape; pair with text-emphasis-color when the marks need their own color.">
      <DemoSection label="text-emphasis-style:filled" note="A solid filled mark over each character.">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:red-500 ${textFrameClassName}`}>
          日本語の強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-style:open" note="A hollow mark over each character.">
        <p lang="ja" className={`text-emphasis-style:open text-emphasis-color:red-500 ${textFrameClassName}`}>
          日本語の強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-style:circle" note="A circle-shaped mark over each character.">
        <p lang="ja" className={`text-emphasis-style:circle text-emphasis-color:red-500 ${textFrameClassName}`}>
          日本語の強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-style:sesame" note="A sesame-dot mark over each character.">
        <p lang="ja" className={`text-emphasis-style:sesame text-emphasis-color:red-500 ${textFrameClassName}`}>
          日本語の強調表示
        </p>
      </DemoSection>
    </DecorationTextCanvas>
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

export function TextDecorationColorDemo() {
  return (
    <DecorationTextCanvas title="text-decoration-color" intro="Tints the decoration line independently of the text color." property="text-decoration-color" label="decoration-color:" note="Decoration color affects underline, overline, and line-through color, not the glyph fill.">
      <DemoSection label="decoration-color:teal-500" note="A palette token colors the underline.">
        <p className={`decoration-line:underline decoration-color:teal-500 ${textFrameClassName}`}>teal underline</p>
      </DemoSection>
      <DemoSection label="decoration-color:red-500" note="Any palette token works.">
        <p className={`decoration-line:underline decoration-color:red-500 ${textFrameClassName}`}>red underline</p>
      </DemoSection>
      <DemoSection label="decoration-color:current" note="Falls back to the text's currentColor.">
        <p className={`decoration-line:underline decoration-color:current ${textFrameClassName}`}>current-color underline</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextDecorationThicknessDemo() {
  return (
    <DecorationTextCanvas title="text-decoration-thickness" intro="Sets how thick the decoration line is drawn." property="text-decoration-thickness" label="decoration-thickness:" note="Thickness affects decoration lines only; it does not change the text glyph weight.">
      <DemoSection label="decoration-thickness:from-font" note="Takes the underline thickness from the font metrics.">
        <p className={`decoration-line:underline decoration-thickness:from-font ${textFrameClassName}`}>from-font underline</p>
      </DemoSection>
      <DemoSection label="decoration-thickness:2" note="A fixed 2px line.">
        <p className={`decoration-line:underline decoration-thickness:2 ${textFrameClassName}`}>2px underline</p>
      </DemoSection>
      <DemoSection label="decoration-thickness:4" note="A heavier 4px line.">
        <p className={`decoration-line:underline decoration-thickness:4 ${textFrameClassName}`}>4px underline</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextEmphasisPositionDemo() {
  return (
    <DecorationTextCanvas title="text-emphasis-position" intro="Sets which side of the text the emphasis marks sit on." property="text-emphasis-position" label="text-emphasis-position:" note="Position is relative to the text flow, so vertical writing modes may place marks differently.">
      <DemoSection label="text-emphasis-position:over" note="Places the emphasis marks above the text (the default).">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:red-500 text-emphasis-position:over ${textFrameClassName}`}>
          強調位置の比較
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-position:under" note="Places the emphasis marks below the text.">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:red-500 text-emphasis-position:under ${textFrameClassName}`}>
          強調位置の比較
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-position:[over_right]" note="Combines the flow-relative over position with the right side in vertical writing.">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:red-500 text-emphasis-position:[over_right] writing-mode:vertical-rl h:[140px] ${textFrameClassName}`}>
          縦書きの強調位置
        </p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextEmphasisSkipDemo() {
  return (
    <DecorationPropertyDemo
      title="text-emphasis-skip"
      intro="Controls which characters should not receive emphasis marks."
      note="Use spaces, punctuation, symbols, and narrow to keep emphasis marks away from categories that would clutter the line."
      samples={[
        { className: "text-emphasis-skip:spaces", sampleClassName: "text-emphasis-style:dot text-emphasis-skip:spaces", children: "強調 空白 の比較", lang: "ja", support: { property: "text-emphasis-skip", value: "spaces" } },
        { className: "text-emphasis-skip:punctuation", sampleClassName: "text-emphasis-style:dot text-emphasis-skip:punctuation", children: "強調、句読点。の比較", lang: "ja", support: { property: "text-emphasis-skip", value: "punctuation" } },
        {
          className: "text-emphasis-skip:[spaces_punctuation]",
          sampleClassName: "text-emphasis-style:dot text-emphasis-skip:[spaces_punctuation]",
          children: "空白 と、句読点。の比較",
          lang: "ja",
          support: { property: "text-emphasis-skip", value: "spaces punctuation" },
        },
      ]}
      supportValue="spaces"
    />
  );
}

export function TextEmphasisColorDemo() {
  return (
    <DecorationTextCanvas title="text-emphasis-color" intro="Tints the emphasis marks independently of the text color." property="text-emphasis-color" label="text-emphasis-color:" note="Use emphasis color when the annotation marks need to stand apart from the text color.">
      <DemoSection label="text-emphasis-color:red-500" note="A palette token colors the marks.">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:red-500 ${textFrameClassName}`}>
          赤い強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis-color:blue-500" note="Any palette token works.">
        <p lang="ja" className={`text-emphasis-style:filled text-emphasis-color:blue-500 ${textFrameClassName}`}>
          青い強調表示
        </p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextEmphasisDemo() {
  return (
    <DecorationTextCanvas
      title="text-emphasis"
      intro="Use the bare class for the project default, or pass a complete text-emphasis shorthand through brackets or a CSS variable."
      property="text-emphasis"
      label="text-emphasis"
      note="Use the bare class for default filled marks, `:[…]` or `:$value` for a complete shorthand, and longhands when one component needs to cascade independently."
    >
      <DemoSection label="text-emphasis" note="Applies the default filled emphasis marks using the current text color.">
        <p lang="ja" className={`text-emphasis ${textFrameClassName}`}>
          既定の強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis:[filled_red]" note="Sets the complete emphasis style and color explicitly in one bracket value.">
        <p lang="ja" className={`text-emphasis:[filled_red] ${textFrameClassName}`}>
          赤い強調表示
        </p>
      </DemoSection>
      <DemoSection label="text-emphasis:$value" note="Reads the complete text-emphasis shorthand from --value.">
        <p lang="ja" className={`text-emphasis:$value ${textFrameClassName}`} style={{ "--value": "open sesame #0f766e" } as CSSProperties}>
          変数の強調表示
        </p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextStrokeWidthDemo() {
  return (
    <DecorationTextCanvas
      title="text-stroke-width"
      intro="Sets how thick the outline drawn around each glyph is. This non-standard utility emits the WebKit-prefixed `-webkit-text-stroke-width` property."
      property="text-stroke-width"
      label="text-stroke-width:"
      note="Stroke width outlines glyphs; keep it small unless the text is large display type."
    >
      <DemoSection label="text-stroke-width:1" note="A thin 1px glyph outline.">
        <p className={`text-stroke-width:1 text-stroke-color:teal-500 font-size:[40px] font-weight:[800] ${textFrameClassName}`}>THIN</p>
      </DemoSection>
      <DemoSection label="text-stroke-width:2" note="A 2px glyph outline.">
        <p className={`text-stroke-width:2 text-stroke-color:teal-500 font-size:[40px] font-weight:[800] ${textFrameClassName}`}>BOLD</p>
      </DemoSection>
      <DemoSection label="text-stroke-width:4" note="A heavy 4px glyph outline.">
        <p className={`text-stroke-width:4 text-stroke-color:teal-500 font-size:[40px] font-weight:[800] ${textFrameClassName}`}>HEAVY</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextStrokeColorDemo() {
  return (
    <DecorationTextCanvas
      title="text-stroke-color"
      intro="Tints the outline drawn around each glyph. This non-standard utility emits the WebKit-prefixed `-webkit-text-stroke-color` property."
      property="text-stroke-color"
      label="text-stroke-color:"
      note="Stroke color affects the glyph outline; pair it with a non-zero text-stroke-width."
    >
      <DemoSection label="text-stroke-color:teal-500" note="A palette token colors the glyph outline.">
        <p className={`text-stroke-width:2 text-stroke-color:teal-500 font-size:[40px] font-weight:[800] ${textFrameClassName}`}>TEAL</p>
      </DemoSection>
      <DemoSection label="text-stroke-color:red-500" note="Any palette token works.">
        <p className={`text-stroke-width:2 text-stroke-color:red-500 font-size:[40px] font-weight:[800] ${textFrameClassName}`}>RED</p>
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextStrokeDemo() {
  return (
    <DecorationTextCanvas
      title="text-stroke"
      intro="Use the bare class for the project default, or pass a complete text-stroke shorthand through brackets or a CSS variable. This non-standard utility emits the WebKit-prefixed `-webkit-text-stroke` property."
      property="text-stroke"
      label="text-stroke"
      note="Use the bare class for the default 1px current-color outline, `:[…]` or `:$value` for a complete shorthand, and longhands when width or color needs to cascade independently."
    >
      <DemoSection label="text-stroke" note="Applies the default 1px glyph outline using the current text color.">
        <p className={`text-stroke font-size:[40px] font-weight:[800] ${textFrameClassName}`}>STROKE</p>
      </DemoSection>
      <DemoSection label="text-stroke:[2px_red]" note="Sets the complete stroke width and color explicitly in one bracket value.">
        <p className={`text-stroke:[2px_red] font-size:[40px] font-weight:[800] ${textFrameClassName}`}>BRACKET</p>
      </DemoSection>
      <DemoSection label="text-stroke:$value" note="Reads the complete glyph stroke from --value.">
        <p className={`text-stroke:$value font-size:[40px] font-weight:[800] ${textFrameClassName}`} style={{ "--value": "2px #0f766e" } as CSSProperties}>
          VARIABLE
        </p>
      </DemoSection>
    </DecorationTextCanvas>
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

export function TextDecorationSkipInkDemo() {
  return (
    <DecorationTextCanvas title="text-decoration-skip-ink" intro="Whether underlines/overlines skip over the glyph descenders they cross." property="text-decoration-skip-ink" label="decoration-skip-ink:" note="Use skip ink to keep underlined text readable around descenders like g, j, p, and y.">
      <DemoSection label="decoration-skip-ink:auto" note="The underline lifts around descenders like g, j, p, y.">
        <p className={`decoration-line:underline decoration-skip-ink:auto font-size:[24px] ${textFrameClassName}`}>jumping greyhounds</p>
      </DemoSection>
      <DemoSection label="decoration-skip-ink:none" note="The underline runs straight through every descender.">
        <p className={`decoration-line:underline decoration-skip-ink:none font-size:[24px] ${textFrameClassName}`}>jumping greyhounds</p>
      </DemoSection>
    </DecorationTextCanvas>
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
