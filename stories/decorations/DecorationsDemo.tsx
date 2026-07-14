import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import type { GeneratedGuidanceRow, GeneratedVocabTable } from "../_shared/generatedGuidance";
import { supportedValueGuidance } from "../_shared/generatedGuidance";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { colorGuidance, SampleSupport, TextDemoCanvas, type TextSample, TextSamples, textFrameClassName } from "../_shared/TextDemoCanvas";
import decorationsGeneratedTable from "../_vocab/tables.generated/decorations.json";

const decorationsTable = decorationsGeneratedTable as GeneratedVocabTable;

// Generated Core examples apply these classes dynamically. Keep every CSS
// keyword literal beside the decorations renderer so TeaCSS can discover it.
const decorationsExampleSourceHint =
  "decoration-line:underline decoration-line:overline decoration-line:strikeline decoration-line:blink decoration-line:spelling-error decoration-line:grammar-error decoration-line:none decoration-color:transparent decoration-color:current decoration-color:black decoration-color:white decoration-style:solid decoration-style:double decoration-style:dotted decoration-style:dashed decoration-style:wavy decoration-thickness:auto decoration-thickness:from-font decoration-skip-ink:auto decoration-skip-ink:none decoration-skip-ink:all decoration-skip-box:none decoration-skip-box:all decoration-skip-self:auto decoration-skip-self:skip-all decoration-skip-self:skip-underline decoration-skip-self:skip-overline decoration-skip-self:skip-line-through decoration-skip-self:no-skip decoration-skip-spaces:none decoration-skip-spaces:all decoration-skip-spaces:start decoration-skip-spaces:end underline-offset:auto underline-position:auto underline-position:under underline-position:left underline-position:right text-emphasis:none text-emphasis:filled text-emphasis:open text-emphasis:dot text-emphasis:circle text-emphasis:double-circle text-emphasis:triangle text-emphasis:sesame text-emphasis-style:none text-emphasis-style:filled text-emphasis-style:open text-emphasis-style:dot text-emphasis-style:circle text-emphasis-style:double-circle text-emphasis-style:triangle text-emphasis-style:sesame text-emphasis-color:transparent text-emphasis-color:current text-emphasis-color:black text-emphasis-color:white text-emphasis-position:over text-emphasis-position:under text-emphasis-skip:spaces text-emphasis-skip:punctuation text-emphasis-skip:symbols text-emphasis-skip:narrow text-stroke-width:0 text-stroke-width:1 text-stroke-width:2 text-stroke-width:3 text-stroke-width:4 text-stroke-width:5 text-stroke-width:6 text-stroke-width:7 text-stroke-width:8 text-stroke-width:9 text-stroke-color:transparent text-stroke-color:current text-stroke-color:black text-stroke-color:white";

function decorationGuidance(property: string, value: string): ReactNode {
  const supportedValue = supportedValueGuidance(property, value);
  if (supportedValue) return supportedValue;

  if (property === "text-decoration-line") {
    if (value === "strikeline") return "Draws a line through the text; TeaCSS maps this readable alias to line-through.";
    if (value === "blink") return "The deprecated blink value may remain visually static because conforming browsers may ignore the blinking effect.";
    if (value === "none") return "Removes text decoration lines.";
    if (value === "spelling-error") return "Uses the browser's spelling-error decoration, whose color and style are user-agent defined.";
    if (value === "grammar-error") return "Uses the browser's grammar-error decoration, whose color and style are user-agent defined.";
    if (value === "underline" || value === "overline") return `Draws an ${value} decoration line.`;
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
  if (property === "text-underline-offset") {
    if (value === "auto") return "Lets the browser choose the underline offset.";
    if (/^-?\d+(\.\d+)?$/.test(value)) return `Offsets the underline by ${value}px.`;
    return `Offsets the underline by ${value}.`;
  }
  if (property === "text-underline-position") {
    if (value === "auto") return "Uses the browser's default underline position.";
    if (value.startsWith("[")) return "Combines underline-position keywords in one explicit value.";
    return `Places the underline at ${value}.`;
  }
  if (property === "text-decoration-skip-ink") return value === "none" ? "Draws the underline through glyph descenders." : `Uses ${value} ink skipping around glyph shapes.`;
  if (property === "text-decoration-skip-box") return value === "all" ? "Limits an ancestor's decoration to this element's content box instead of its margin, border, and padding areas." : "Lets an ancestor's decoration cross this element's full margin, border, padding, and content boxes.";
  if (property === "text-decoration-skip-self") {
    if (value === "auto") return "Lets the browser decide whether decoration lines propagated from an ancestor cross this element.";
    if (value === "no-skip") return "Lets every decoration line propagated from an ancestor cross this element.";
    if (value.startsWith("[")) return "Combines several ancestor-decoration skip categories in one explicit value.";
    return `Skips ${value.replaceAll("-", " ")} lines propagated from an ancestor.`;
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
    if (value === "filled") return "Applies the default filled emphasis marks using --color-emphasis.";
    return supportedValueGuidance("text-emphasis", value);
  }
  if (property === "text-stroke-width") {
    if (value === "px") return "Uses the default px text-stroke-width shortcut.";
    return value === "0" ? "Removes the glyph outline width." : `Sets the glyph outline width to ${value}px.`;
  }
  if (property === "text-stroke-color") return colorGuidance("glyph outline", value);
  if (property === "text-stroke") {
    if (value === "[1px_currentColor]") return "Applies an explicit 1px glyph outline using the current text color.";
    return supportedValueGuidance("text-stroke", value);
  }

  return `Sets ${property} to ${value}.`;
}

function isDecorationLineSupportedForm(row: GeneratedGuidanceRow) {
  return row.value === "strikeline" || row.value.startsWith("$") || row.value.startsWith("[");
}

function decorationGeneratedContext(property: string) {
  if ((property.startsWith("text-decoration-") && property !== "text-decoration-line") || property.startsWith("text-underline-")) return "decoration-line:underline";
  if (property === "text-emphasis-color" || property === "text-emphasis-position" || property === "text-emphasis-skip") return "text-emphasis-style:filled";
  if (property === "text-stroke-color") return "text-stroke-width:2";
  return "";
}

function GeneratedDecorationSample({ property, row }: { property: string; row: GeneratedGuidanceRow }) {
  const emphasis = property.startsWith("text-emphasis");
  const ancestorDecoration = property === "text-decoration-skip-box" || property === "text-decoration-skip-self";
  return (
    <LabeledSample label={<TokenLabel>{row.className}</TokenLabel>} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      {ancestorDecoration ? (
        <p data-decorations-generated-sample={row.className} className={`decoration-line:underline w:[380px] max-w:full ${textFrameClassName}`}>
          Ancestor decoration <span className={`${row.className} d:inline-block m-x:1x p-x:1x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_28%,transparent)]`}>target box</span> continues
        </p>
      ) : (
        <p data-decorations-generated-sample={row.className} className={`${row.className} ${decorationGeneratedContext(property)} w:[380px] max-w:full ${textFrameClassName}`} lang={emphasis ? "ja" : undefined}>
          {emphasis ? "日本語の装飾例" : "Decoration sample with glyph descenders"}
        </p>
      )}
    </LabeledSample>
  );
}

type DecorationCanvasProps = {
  title: string;
  intro: ReactNode;
  property: string;
  label: ReactNode;
  note: ReactNode;
  children: ReactNode;
};

function DecorationTextCanvas(props: DecorationCanvasProps) {
  const { property } = props;
  return (
    <TextDemoCanvas
      {...props}
      table={decorationsTable}
      guidance={(value) => decorationGuidance(property, value)}
      isSupportedForm={property === "text-decoration-line" ? isDecorationLineSupportedForm : undefined}
      sourceHint={decorationsExampleSourceHint}
      standard
      dataPrefix="decorations"
      generatedSampleLabel="decoration sample"
      renderGeneratedSample={(row) => <GeneratedDecorationSample property={property} row={row} />}
    />
  );
}

function DecorationPropertyDemo({ title, intro, note, samples, supportValue }: { title: string; intro: ReactNode; note: ReactNode; samples: readonly TextSample[]; supportValue?: string }) {
  return (
    <DecorationTextCanvas title={title} intro={intro} property={title} label={`${title}:`} note={note}>
      <DemoSection label={`${title}:`}>
        <TextSamples samples={samples} />
        {supportValue ? <BrowserGatedCssNote property={title} value={supportValue} /> : null}
      </DemoSection>
    </DecorationTextCanvas>
  );
}

type AncestorDecorationSample = {
  className: string;
  label: string;
  supportValue: string;
};

function AncestorDecorationSamples({ property, samples }: { property: "text-decoration-skip-box" | "text-decoration-skip-self"; samples: readonly AncestorDecorationSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
          <SampleSupport property={property} value={sample.supportValue} />
          <p className={`decoration-line:underline w:[380px] max-w:full ${textFrameClassName}`} data-decoration-ancestor-sample={sample.className}>
            Ancestor decoration
            <span className={`${sample.className} d:inline-block m-x:1x p-x:1x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_28%,transparent)] bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]`} data-decoration-target={sample.className}>
              {sample.label}
            </span>
            continues
          </p>
        </LabeledSample>
      ))}
    </div>
  );
}

export function TextDecorationLineDemo() {
  return (
    <DecorationTextCanvas
      title="text-decoration-line"
      intro="Adds a CSS text-decoration-line through the explicit decoration-line: utility prefix."
      property="text-decoration-line"
      label="decoration-line:"
      note="Use CSS keyword values through decoration-line:; strikeline is the TeaCSS value mapped to the standard line-through output."
    >
      <DemoSection label="decoration-line:underline" note="Draws an underline decoration line.">
        <p className={`decoration-line:underline ${textFrameClassName}`}>underlined</p>
      </DemoSection>
      <DemoSection label="decoration-line:overline" note="Draws an overline decoration line.">
        <p className={`decoration-line:overline ${textFrameClassName}`}>overlined</p>
      </DemoSection>
      <DemoSection label="decoration-line:strikeline" note="Adds a line through the text.">
        <p className={`decoration-line:strikeline ${textFrameClassName}`}>struck through</p>
      </DemoSection>
      <DemoSection label="decoration-line:spelling-error" note="Uses the browser's spelling-error decoration; its color and style are user-agent defined.">
        <p className={`decoration-line:spelling-error ${textFrameClassName}`}>spelling error</p>
      </DemoSection>
      <DemoSection label="decoration-line:grammar-error" note="Uses the browser's grammar-error decoration; its color and style are user-agent defined.">
        <p className={`decoration-line:grammar-error ${textFrameClassName}`}>grammar error</p>
      </DemoSection>
      <DemoSection label="decoration-line:blink" note="The deprecated blink value may remain visually static because conforming browsers may ignore the blinking effect.">
        <p className={`decoration-line:blink ${textFrameClassName}`}>deprecated blink decoration</p>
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
  const note = "Ancestor decoration crosses the target element; all limits the line to its content box.";
  return (
    <DecorationTextCanvas title="text-decoration-skip-box" intro="Controls how a decoration line propagated from an ancestor crosses this element's box." property="text-decoration-skip-box" label="decoration-skip-box:" note={note}>
      <DemoSection label="Ancestor decoration context">
        <AncestorDecorationSamples
          property="text-decoration-skip-box"
          samples={[
            { className: "decoration-skip-box:all", label: "content-box limit", supportValue: "all" },
            { className: "decoration-skip-box:none", label: "full box crossing", supportValue: "none" },
          ]}
        />
        <BrowserGatedCssNote property="text-decoration-skip-box" value="all" />
      </DemoSection>
    </DecorationTextCanvas>
  );
}

export function TextDecorationSkipSelfDemo() {
  const note = "These values control decoration lines propagated from an ancestor, not lines created by the target itself.";
  return (
    <DecorationTextCanvas title="text-decoration-skip-self" intro="Controls which decoration lines propagated from an ancestor should skip this element." property="text-decoration-skip-self" label="decoration-skip-self:" note={note}>
      <DemoSection label="Ancestor decoration context">
        <AncestorDecorationSamples
          property="text-decoration-skip-self"
          samples={[
            { className: "decoration-skip-self:auto", label: "browser-selected", supportValue: "auto" },
            { className: "decoration-skip-self:skip-underline", label: "skip underline", supportValue: "skip-underline" },
            { className: "decoration-skip-self:[skip-underline_skip-overline]", label: "combined skip", supportValue: "skip-underline skip-overline" },
          ]}
        />
        <BrowserGatedCssNote property="text-decoration-skip-self" value="skip-underline" />
      </DemoSection>
    </DecorationTextCanvas>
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
        { className: "decoration-skip-spaces:[start_end]", sampleClassName: "decoration-line:underline decoration-skip-spaces:[start_end] white-space:pre", children: " edge spaces ", support: { property: "text-decoration-skip-spaces", value: "start end" } },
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
        { className: "underline-position:[under_left]", sampleClassName: "decoration-line:underline underline-position:[under_left]", children: "縦書きの下線位置", layoutClassName: "writing-mode:vertical-rl h:[140px]", lang: "ja", support: { property: "text-underline-position", value: "under left" } },
      ]}
      supportValue="under left"
    />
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
        { className: "text-emphasis-skip:[spaces_punctuation]", sampleClassName: "text-emphasis-style:dot text-emphasis-skip:[spaces_punctuation]", children: "空白 と、句読点。の比較", lang: "ja", support: { property: "text-emphasis-skip", value: "spaces punctuation" } },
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
      intro="Choose a style value to pair it with the semantic emphasis color, or pass a complete text-emphasis shorthand through brackets or a CSS variable."
      property="text-emphasis"
      label="text-emphasis:"
      note="Style values use `--color-emphasis`; use `:[…]` or `:$value` for a fully explicit shorthand, and longhands when one component needs to cascade independently."
    >
      <DemoSection label="text-emphasis:filled" note="Applies the default filled emphasis marks using --color-emphasis.">
        <p lang="ja" className={`text-emphasis:filled ${textFrameClassName}`}>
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
      intro="Pass a complete text-stroke shorthand through brackets or a CSS variable. This non-standard utility emits the WebKit-prefixed `-webkit-text-stroke` property."
      property="text-stroke"
      label="text-stroke:"
      note="Use `:[…]` or `:$value` for a complete shorthand, and longhands when width or color needs to cascade independently."
    >
      <DemoSection label="text-stroke:[1px_currentColor]" note="Applies an explicit 1px glyph outline using the current text color.">
        <p className={`text-stroke:[1px_currentColor] font-size:[40px] font-weight:[800] ${textFrameClassName}`}>STROKE</p>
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
