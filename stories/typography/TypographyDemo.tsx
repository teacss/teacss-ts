import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type RuleGuidanceRow, RuleGuidanceSection, ruleFrame, ruleMono } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";

type TypographyRow = RuleGuidanceRow & {
  value: string;
};

const typographyTable = tables.typography as Record<string, VocabRow[]>;
const frame: CSSProperties = { ...ruleFrame, background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10, margin: 0, maxWidth: 380 };
const chip: CSSProperties = { background: "#7c3aed", color: "#fff", padding: "5px 8px", display: "inline-block" };
const textBlock = "A paragraph of running text long enough to wrap onto several lines so spacing, wrapping, and clipping behavior is easy to compare.";
const longWord = "supercalifragilisticexpialidocious";

const tokenValue = (className: string) => {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
};

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): TypographyRow[] {
  return (typographyTable[property] ?? []).map((row) => {
    const value = tokenValue(row.class);
    return { className: row.class, css: row.css, guidance: guidance(value, row.class), value };
  });
}

function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property} value.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
}

function whiteSpaceGuidance(value: string) {
  if (value === "normal") return "Collapses spaces and newlines, then wraps text when it reaches the line edge.";
  if (value === "nowrap") return "Collapses spaces but disables wrapping, so long inline text can overflow.";
  if (value === "pre") return "Preserves spaces and line breaks exactly, like preformatted code.";
  if (value === "pre-line") return "Collapses runs of spaces while preserving explicit line breaks.";
  if (value === "pre-wrap") return "Preserves spaces and line breaks, but still wraps long lines.";
  return "Preserves spaces and line breaks with CSS break-spaces behavior, including trailing spaces.";
}

function whiteSpaceCollapseGuidance(value: string) {
  if (value === "collapse") return "Turns repeated spaces and line breaks into normal collapsed whitespace.";
  if (value === "preserve") return "Keeps spaces and line breaks as authored.";
  if (value === "preserve-breaks") return "Keeps line breaks but still collapses repeated spaces.";
  if (value === "preserve-spaces") return "Keeps spaces while converting tabs and line breaks to spaces.";
  if (value === "break-spaces") return "Preserves spaces and lets preserved space runs create wrap opportunities.";
  return cascadeGuidance("white-space-collapse", value);
}

function wordBreakGuidance(value: string) {
  if (value === "normal") return "Uses the language's normal word boundary rules.";
  if (value === "break-all" || value === "all") return "Allows breaks between almost any letters so text fits a narrow box.";
  if (value === "keep-all" || value === "keep") return "Avoids breaks inside CJK words; Latin text behaves mostly like normal.";
  if (value === "break-word") return "Legacy behavior similar to overflow-wrap:anywhere when a word would overflow.";
  return "Lets the browser keep phrase-like units together where supported.";
}

function lineBreakGuidance(value: string) {
  if (value === "auto") return "Lets the browser choose suitable line-breaking strictness for the language.";
  if (value === "loose") return "Allows looser CJK punctuation breaks, useful in narrow lines.";
  if (value === "normal") return "Uses the standard line-breaking behavior.";
  if (value === "strict") return "Applies stricter CJK punctuation and phrase break rules.";
  if (value === "anywhere") return "Allows a break between any two characters when needed.";
  return cascadeGuidance("line-break", value);
}

function overflowWrapGuidance(value: string) {
  if (value === "normal") return "Long unbroken words stay intact and may overflow their box.";
  if (value === "break-word" || value === "break") return "Breaks a long word only when it would otherwise overflow.";
  return "Allows emergency breaks anywhere, and those breaks affect min-content sizing.";
}

function hyphensGuidance(value: string) {
  if (value === "none") return "Never inserts hyphenation breaks.";
  if (value === "manual") return "Only breaks where the text author inserted soft hyphens.";
  return "Lets the browser use language dictionaries to insert hyphenation breaks.";
}

function hyphenateCharacterGuidance(value: string) {
  if (value === "auto") return "Uses the browser and locale default hyphen glyph.";
  return "Uses a CSS variable for the hyphenation marker, so quoted string details stay in CSS.";
}

function tabSizeGuidance(value: string) {
  if (value === "0") return "Makes tab characters occupy no visible advance.";
  return `Renders each tab as ${value} character column${value === "1" ? "" : "s"} in preformatted text.`;
}

function letterSpacingGuidance(value: string) {
  if (value === "normal") return "Uses the font's natural letter spacing.";
  return `Adds TeaCSS tracking step ${value} between letters.`;
}

function wordSpacingGuidance(value: string) {
  return `Adds TeaCSS spacing step ${value} between words.`;
}

function lineHeightGuidance(value: string) {
  if (value === "none") return "Uses a tight line-height of 1 for compact single-line UI text.";
  return `Uses TeaCSS line-height step ${value} to control leading between wrapped lines.`;
}

function lineClampGuidance(value: string, className: string) {
  if (className === "text-truncate") return "Single-line truncation: nowrap, hidden overflow, and an ellipsis together.";
  if (value === "none") return "Removes line clamping so the text can grow to its natural height.";
  return `Limits the block to ${value} visible line${value === "1" ? "" : "s"} and clips the rest.`;
}

function initialLetterGuidance(value: string) {
  if (value === "normal") return "Uses the normal first-letter size.";
  if (value.startsWith("[")) return "Sets both drop-cap size and sink depth explicitly.";
  return `Makes the first letter behave like a drop cap about ${value} line${value === "1" ? "" : "s"} tall.`;
}

function verticalAlignGuidance(value: string) {
  if (value === "baseline") return "Aligns the inline box with the surrounding text baseline.";
  if (value === "sub") return "Lowers the inline box to subscript position.";
  if (value === "super") return "Raises the inline box to superscript position.";
  if (value === "text-top" || value === "text-bottom") return `Aligns to the ${value.replace("-", " ")} edge of the parent text.`;
  return `Aligns the inline box to the line box's ${value} reference.`;
}

function directionGuidance(value: string) {
  if (value === "ltr") return "Sets left-to-right inline ordering.";
  if (value === "rtl") return "Sets right-to-left inline ordering.";
  return cascadeGuidance("direction", value);
}

function writingModeGuidance(value: string) {
  if (value === "horizontal-tb" || value === "normal") return "Uses normal horizontal lines flowing from top to bottom.";
  if (value === "vertical-rl") return "Creates vertical text columns that progress from right to left.";
  if (value === "vertical-lr") return "Creates vertical text columns that progress from left to right.";
  if (value === "sideways-rl") return "Rotates horizontal glyphs sideways in a right-to-left vertical flow.";
  return "Rotates horizontal glyphs sideways in a left-to-right vertical flow.";
}

function textCombineGuidance(value: string) {
  if (value === "none") return "Leaves each character in vertical text as its own upright slot.";
  if (value === "all") return "Compresses a short run into one upright glyph box inside vertical text.";
  return cascadeGuidance("text-combine-upright", value);
}

function hangingPunctuationGuidance(value: string) {
  if (value === "none") return "Keeps punctuation fully inside the text box.";
  if (value === "first") return "Allows opening punctuation to hang into the start margin.";
  if (value === "last") return "Allows closing punctuation to hang at the end edge.";
  if (value === "force-end") return "Forces stops and commas to hang when they appear at the line end.";
  if (value === "allow-end") return "Allows end punctuation to hang when it improves line fitting.";
  if (value.startsWith("[")) return "Combines multiple punctuation hanging keywords in one exact value.";
  return cascadeGuidance("hanging-punctuation", value);
}

function GuidedTypographyDemo({ title, intro, note, rows, children }: { title: string; intro: ReactNode; note: ReactNode; rows: readonly TypographyRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={`${title}:`} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`typography-${title}`}>
        {children}
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

function TextSample({ label, className, children, style }: { label: string; className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={label}>
      <p className={className} style={{ ...frame, ...style }}>
        {children}
      </p>
    </LabeledSample>
  );
}

export function WhiteSpaceDemo() {
  const rows = rowsFor("white-space", whiteSpaceGuidance);
  return (
    <GuidedTypographyDemo title="white-space" intro="Controls how spaces, newlines, and wrapping work together." note="Use white-space when the authored text's spaces and line breaks should matter." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="white-space:normal" className="white-space:normal">
          {"normal    collapses   spaces\nand wraps as needed"}
        </TextSample>
        <TextSample label="white-space:nowrap" className="white-space:nowrap overflow:hidden" style={{ width: 180 }}>
          this single line will not wrap onto a second line
        </TextSample>
        <TextSample label="white-space:pre" className="white-space:pre overflow:auto">
          {"pre    keeps     spaces\nand explicit line breaks"}
        </TextSample>
        <TextSample label="white-space:pre-wrap" className="white-space:pre-wrap" style={{ width: 180 }}>
          {"pre-wrap    keeps     spaces\nbut still wraps long text"}
        </TextSample>
        <TextSample label="white-space:break-spaces" className="white-space:break-spaces" style={{ width: 180 }}>
          {"spaces    stay    visible     and can wrap"}
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function WhiteSpaceCollapseDemo() {
  const rows = rowsFor("white-space-collapse", whiteSpaceCollapseGuidance);
  return (
    <GuidedTypographyDemo title="white-space-collapse" intro="Controls the collapse longhand behind white-space." note="Use it when wrapping behavior and whitespace preservation need to be reasoned about separately." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="white-space-collapse:collapse" className="white-space-collapse:collapse">
          {"spaces    and\nnewlines   collapse"}
        </TextSample>
        <TextSample label="white-space-collapse:preserve" className="white-space-collapse:preserve">
          {"spaces    and\nnewlines   preserved"}
        </TextSample>
        <TextSample label="white-space-collapse:preserve-breaks" className="white-space-collapse:preserve-breaks">
          {"breaks\nstay, spaces    collapse"}
        </TextSample>
        <TextSample label="white-space-collapse:break-spaces" className="white-space-collapse:break-spaces" style={{ width: 180 }}>
          {"wide     space runs can wrap"}
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function WordBreakDemo() {
  const rows = rowsFor("word-break", wordBreakGuidance);
  return (
    <GuidedTypographyDemo title="word-break" intro="Controls where lines may break inside words." note="Use word-break for language-level word breaking; use overflow-wrap for emergency breaks around long tokens." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="word-break:normal" className="word-break:normal" style={{ width: 132 }}>
          {longWord}
        </TextSample>
        <TextSample label="word-break:break-all" className="word-break:break-all" style={{ width: 132 }}>
          {longWord}
        </TextSample>
        <TextSample label="word-break:keep-all" className="word-break:keep-all" style={{ width: 132 }}>
          keep-all 한국어 텍스트 줄바꿈
        </TextSample>
        <TextSample label="word-break:auto-phrase" className="word-break:auto-phrase" style={{ width: 160 }}>
          phrase-aware line breaking
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineBreakDemo() {
  const rows = rowsFor("line-break", lineBreakGuidance);
  return (
    <GuidedTypographyDemo title="line-break" intro="Controls how strict line breaking is, especially around CJK punctuation." note="Line-break differences are easiest to see in narrow CJK text, punctuation-heavy text, and vertical writing modes." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="line-break:loose" className="line-break:loose" style={{ width: 180 }}>
          約物の禁則処理をゆるく適用します。
        </TextSample>
        <TextSample label="line-break:strict" className="line-break:strict" style={{ width: 180 }}>
          約物の禁則処理を厳格に適用します。
        </TextSample>
        <TextSample label="line-break:anywhere" className="line-break:anywhere" style={{ width: 180 }}>
          {longWord} can break anywhere
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function OverflowWrapDemo() {
  const rows = rowsFor("overflow-wrap", overflowWrapGuidance);
  return (
    <GuidedTypographyDemo title="overflow-wrap" intro="Lets long words break when they would otherwise overflow the box." note="This is usually the safest fix for long URLs, hashes, file names, and user-generated words." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="overflow-wrap:normal" className="overflow-wrap:normal" style={{ width: 132 }}>
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:break-word" className="overflow-wrap:break-word" style={{ width: 132 }}>
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:anywhere" className="overflow-wrap:anywhere" style={{ width: 132 }}>
          {longWord}
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function HyphensDemo() {
  const rows = rowsFor("hyphens", hyphensGuidance);
  return (
    <GuidedTypographyDemo title="hyphens" intro="Controls whether the browser may insert hyphenation breaks." note="Hyphenation needs a language, so these samples set lang=en." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="hyphens:none" className="hyphens:none" style={{ width: 110, textAlign: "justify" }}>
          <span lang="en">An incomprehensibly extraordinary demonstration.</span>
        </TextSample>
        <TextSample label="hyphens:manual" className="hyphens:manual" style={{ width: 110, textAlign: "justify" }}>
          <span lang="en">A manu&shy;ally hyphen&shy;ated example.</span>
        </TextSample>
        <TextSample label="hyphens:auto" className="hyphens:auto" style={{ width: 110, textAlign: "justify" }}>
          <span lang="en">An incomprehensibly extraordinary demonstration.</span>
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function HyphenateCharacterDemo() {
  const rows = rowsFor("hyphenate-character", hyphenateCharacterGuidance);
  return (
    <GuidedTypographyDemo title="hyphenate-character" intro="Chooses the visible glyph used at a hyphenation break." note="Custom characters are best expressed through CSS variables so quotes and locale-specific glyphs remain in CSS." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="hyphenate-character:auto" className="hyphens:auto hyphenate-character:auto" style={{ width: 110, textAlign: "justify" }}>
          <span lang="en">hyphenation demonstration</span>
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function TabSizeDemo() {
  const rows = rowsFor("tab-size", tabSizeGuidance);
  return (
    <GuidedTypographyDemo title="tab-size" intro="Sets how many character columns a tab occupies in preformatted text." note="Tab size only matters when tabs are preserved, usually inside preformatted code or data." rows={rows}>
      <div style={demoSampleGrid}>
        <LabeledSample label="tab-size:1">
          <pre className="tab-size:1" style={{ ...frame, fontFamily: ruleMono }}>
            {"name\tvalue\nfoo\tbar"}
          </pre>
        </LabeledSample>
        <LabeledSample label="tab-size:2">
          <pre className="tab-size:2" style={{ ...frame, fontFamily: ruleMono }}>
            {"name\tvalue\nfoo\tbar"}
          </pre>
        </LabeledSample>
        <LabeledSample label="tab-size:4">
          <pre className="tab-size:4" style={{ ...frame, fontFamily: ruleMono }}>
            {"name\tvalue\nfoo\tbar"}
          </pre>
        </LabeledSample>
        <LabeledSample label="tab-size:8">
          <pre className="tab-size:8" style={{ ...frame, fontFamily: ruleMono }}>
            {"name\tvalue\nfoo\tbar"}
          </pre>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LetterSpacingDemo() {
  const rows = rowsFor("letter-spacing", letterSpacingGuidance);
  return (
    <GuidedTypographyDemo title="letter-spacing" intro="Controls space between individual letters." note="Use small tracking changes for labels and all-caps text; large tracking can hurt readability." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="letter-spacing:normal" className="letter-spacing:normal">
          NORMAL TRACKING
        </TextSample>
        <TextSample label="letter-spacing:2x" className="letter-spacing:2x">
          SPACED OUT
        </TextSample>
        <TextSample label="letter-spacing:5x" className="letter-spacing:5x">
          WIDE OPEN
        </TextSample>
        <TextSample label="letter-spacing:9x" className="letter-spacing:9x">
          MAX TRACKING
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function WordSpacingDemo() {
  const rows = rowsFor("word-spacing", wordSpacingGuidance);
  return (
    <GuidedTypographyDemo title="word-spacing" intro="Controls space between words." note="Word spacing can help short labels breathe, but too much spacing makes paragraphs hard to scan." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="word-spacing:1x" className="word-spacing:1x">
          a little room between words
        </TextSample>
        <TextSample label="word-spacing:5x" className="word-spacing:5x">
          more room between every word
        </TextSample>
        <TextSample label="word-spacing:9x" className="word-spacing:9x">
          maximum room between words
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineHeightDemo() {
  const rows = rowsFor("line-height", lineHeightGuidance);
  return (
    <GuidedTypographyDemo title="line-height" intro="Controls leading: the distance from one text baseline to the next." note="Use line-height to make wrapped copy readable before reaching for margins between lines." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="line-height:none" className="line-height:none" style={{ width: 240 }}>
          {textBlock}
        </TextSample>
        <TextSample label="line-height:3x" className="line-height:3x" style={{ width: 240 }}>
          {textBlock}
        </TextSample>
        <TextSample label="line-height:6x" className="line-height:6x" style={{ width: 240 }}>
          {textBlock}
        </TextSample>
        <TextSample label="line-height:9x" className="line-height:9x" style={{ width: 240 }}>
          {textBlock}
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineClampDemo() {
  const rows = rowsFor("line-clamp", lineClampGuidance);
  return (
    <GuidedTypographyDemo title="line-clamp" intro="Clips multi-line text to a fixed number of visible lines." note="Use line clamp for previews and summaries; keep the full content available somewhere else." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="line-clamp:none" className="line-clamp:none" style={{ width: 250 }}>
          {textBlock}
        </TextSample>
        <TextSample label="line-clamp:1" className="line-clamp:1" style={{ width: 250 }}>
          {textBlock}
        </TextSample>
        <TextSample label="line-clamp:3" className="line-clamp:3" style={{ width: 250 }}>
          {textBlock}
        </TextSample>
        <TextSample label="text-truncate" className="text-truncate" style={{ width: 250 }}>
          this single line gets truncated with an ellipsis when it runs out of horizontal room
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function InitialLetterDemo() {
  const rows = rowsFor("initial-letter", initialLetterGuidance);
  return (
    <GuidedTypographyDemo title="initial-letter" intro="Creates a large first letter, also known as a drop cap." note="Initial-letter works best on the first letter of real body copy, not as a decorative floating box." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="initial-letter:normal" className="initial-letter:normal" style={{ width: 280 }}>
          This paragraph starts normally.
        </TextSample>
        <LabeledSample label="initial-letter:2">
          <p style={{ ...frame, width: 280 }}>
            <span className="initial-letter:2" style={{ fontWeight: 700, paddingRight: 6 }}>
              T
            </span>
            his paragraph opens with a two-line drop cap.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter:[2_1]">
          <p style={{ ...frame, width: 280 }}>
            <span className="initial-letter:[2_1]" style={{ fontWeight: 700, paddingRight: 6 }}>
              O
            </span>
            nce size and sink are both set, the cap aligns to the first line.
          </p>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function VerticalAlignDemo() {
  const rows = rowsFor("vertical-align", verticalAlignGuidance);
  return (
    <GuidedTypographyDemo title="vertical-align" intro="Aligns inline content against the surrounding line box." note="Vertical-align affects inline, inline-block, and table-cell layout; it does not align normal block children." rows={rows}>
      <div style={demoSampleGrid}>
        <LabeledSample label="vertical-align:baseline">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:baseline" style={{ ...chip, fontSize: 12 }}>
              baseline
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:sub">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:sub" style={{ ...chip, fontSize: 12 }}>
              sub
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:super">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:super" style={{ ...chip, fontSize: 12 }}>
              super
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:text-top">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:text-top" style={{ ...chip, fontSize: 12 }}>
              text-top
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:text-bottom">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:text-bottom" style={{ ...chip, fontSize: 12 }}>
              text-bottom
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:middle">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:middle" style={{ ...chip, fontSize: 12 }}>
              middle
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:top">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:top" style={{ ...chip, fontSize: 12 }}>
              top
            </span>{" "}
            base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:bottom">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="vertical-align:bottom" style={{ ...chip, fontSize: 12 }}>
              bottom
            </span>{" "}
            base
          </p>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function DirectionDemo() {
  const rows = rowsFor("direction", directionGuidance);
  return (
    <GuidedTypographyDemo title="direction" intro="Sets the base inline direction for text and inline ordering." note="Use semantic dir attributes when possible; use the utility when the layout surface itself needs an explicit direction." rows={rows}>
      <div style={demoSampleGrid}>
        <LabeledSample label="direction:ltr">
          <div className="direction:ltr" style={frame}>
            <span style={chip}>1</span> <span style={chip}>2</span> <span style={chip}>3</span>
          </div>
        </LabeledSample>
        <LabeledSample label="direction:rtl">
          <div className="direction:rtl" style={frame}>
            <span style={chip}>1</span> <span style={chip}>2</span> <span style={chip}>3</span>
          </div>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function WritingModeDemo() {
  const rows = rowsFor("writing-mode", writingModeGuidance);
  return (
    <GuidedTypographyDemo title="writing-mode" intro="Changes whether text lines flow horizontally, vertically, or sideways." note="Writing mode changes block and inline axes, so spacing and alignment utilities may feel rotated too." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="writing-mode:horizontal-tb" className="writing-mode:horizontal-tb">
          horizontal text
        </TextSample>
        <TextSample label="writing-mode:vertical-rl" className="writing-mode:vertical-rl" style={{ height: 140 }}>
          vertical text right-to-left
        </TextSample>
        <TextSample label="writing-mode:vertical-lr" className="writing-mode:vertical-lr" style={{ height: 140 }}>
          vertical text left-to-right
        </TextSample>
        <TextSample label="writing-mode:sideways-rl" className="writing-mode:sideways-rl" style={{ height: 140 }}>
          sideways text
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextCombineUprightDemo() {
  const rows = rowsFor("text-combine-upright", textCombineGuidance);
  return (
    <GuidedTypographyDemo title="text-combine-upright" intro="Combines a short run into one upright glyph slot inside vertical text." note="This is useful for dates, numbers, and short Latin runs in Japanese-style vertical text." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="text-combine-upright:none" className="writing-mode:vertical-rl text-combine-upright:none" style={{ height: 140 }}>
          令和25年
        </TextSample>
        <TextSample label="text-combine-upright:all" className="writing-mode:vertical-rl" style={{ height: 140 }}>
          令和<span className="text-combine-upright:all">25</span>年
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function HangingPunctuationDemo() {
  const rows = rowsFor("hanging-punctuation", hangingPunctuationGuidance);
  return (
    <GuidedTypographyDemo title="hanging-punctuation" intro="Lets punctuation hang outside the text box edge for cleaner optical margins." note="Browser support varies, but the mental model is simple: punctuation can borrow space from the margin instead of disturbing text edges." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="hanging-punctuation:none" className="hanging-punctuation:none" style={{ width: 240 }}>
          "No hanging punctuation keeps quotes inside the box."
        </TextSample>
        <TextSample label="hanging-punctuation:first" className="hanging-punctuation:first" style={{ width: 240 }}>
          "Opening punctuation can hang into the margin."
        </TextSample>
        <TextSample label="hanging-punctuation:force-end" className="hanging-punctuation:force-end" style={{ width: 240 }}>
          End punctuation may hang at the edge.
        </TextSample>
        <TextSample label="hanging-punctuation:[first_force-end]" className="hanging-punctuation:[first_force-end]" style={{ width: 240 }}>
          "Both start and end punctuation can hang."
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}
