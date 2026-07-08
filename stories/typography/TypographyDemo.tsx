import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrame, ruleMono } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

type TypographyRow = GeneratedGuidanceRow;
type TypographyExampleSample = {
  key: string;
  node: ReactNode;
};

const typographyTable = { ...tables.typography, ...tables.overflows } as GeneratedVocabTable;
const frame: CSSProperties = { ...ruleFrame, background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10, margin: 0, maxWidth: 380 };
const supportNote: CSSProperties = { margin: "10px 0 0", maxWidth: 680, fontSize: 13, lineHeight: 1.5, color: "color-mix(in oklab, currentColor 72%, transparent)" };
const chip: CSSProperties = { background: "#0f766e", color: "#fff", padding: "5px 8px", display: "inline-block" };
const textBlock = "A paragraph of running text long enough to wrap onto several lines so spacing, wrapping, and clipping behavior is easy to compare.";
const longWord = "supercalifragilisticexpialidocious";
const cjkLineBreakText = "「約物」や、句読点。禁則処理を比較します。";

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): TypographyRow[] {
  return rowsForGeneratedGuidance(typographyTable, property, guidance);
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
  return `Uses TeaCSS letter-spacing scale step ${value}; the theme decides whether that step is loose, neutral, or tight.`;
}

function wordSpacingGuidance(value: string) {
  return `Uses TeaCSS word-spacing scale step ${value}; lower steps can tighten and upper steps can loosen depending on the theme.`;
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

function lineGridGuidance(value: string) {
  if (value === "match-parent") return "Uses the parent element's baseline grid for descendants.";
  if (value === "create") return "Creates a new baseline grid from this element's own font and line layout settings.";
  return cascadeGuidance("line-grid", value);
}

function lineSnapGuidance(value: string) {
  if (value === "none") return "Leaves line boxes on normal line stacking, without snapping to the grid.";
  if (value === "baseline") return "Moves each line box so its dominant baseline aligns with the line grid.";
  if (value === "contain") return "Centers the line box between grid edges so the whole line is contained by the rhythm.";
  return cascadeGuidance("line-snap", value);
}

function boxSnapGuidance(value: string) {
  if (value === "none") return "Leaves block boxes at their normal position instead of snapping to the grid.";
  if (value === "block-start") return "Snaps the block-start edge to the nearest line grid position.";
  if (value === "block-end") return "Snaps the block-end edge to the nearest line grid position.";
  if (value === "center") return "Centers the block between grid positions.";
  if (value === "first-baseline") return "Snaps the first line's dominant baseline to the line grid.";
  if (value === "last-baseline") return "Snaps the last line's dominant baseline to the line grid.";
  return cascadeGuidance("box-snap", value);
}

function blockStepSizeGuidance(value: string) {
  if (value === "none") return "Lets the block keep its natural outer height and restart rhythm afterward.";
  if (value.startsWith("[")) return "Uses an exact CSS length expression as the block rhythm step.";
  return `Rounds the block's outer height to a multiple of ${value}.`;
}

function blockStepInsertGuidance(value: string) {
  if (value === "margin-box") return "Adds rhythm adjustment outside the border as extra margin.";
  if (value === "padding-box") return "Adds rhythm adjustment inside the border as extra padding.";
  if (value === "content-box") return "Adds rhythm adjustment to the content box height.";
  return cascadeGuidance("block-step-insert", value);
}

function blockStepAlignGuidance(value: string) {
  if (value === "auto") return "Chooses alignment from align-self when possible, otherwise centers the adjustment.";
  if (value === "center") return "Splits extra rhythm space evenly before and after the block.";
  if (value === "start") return "Places extra rhythm space on the block-end side.";
  if (value === "end") return "Places extra rhythm space on the block-start side.";
  return cascadeGuidance("block-step-align", value);
}

function blockStepRoundGuidance(value: string) {
  if (value === "up") return "Only grows the block to reach the next rhythm step.";
  if (value === "down") return "Only shrinks the block to reach a rhythm step.";
  if (value === "nearest") return "Uses whichever step is closest, growing on a tie.";
  return cascadeGuidance("block-step-round", value);
}

function blockStepGuidance(value: string) {
  if (value === "none") return "Resets block rhythm adjustment for this interruption.";
  if (value.startsWith("[")) return "Sets size, insertion, alignment, and rounding in one exact shorthand value.";
  if (["margin-box", "padding-box", "content-box"].includes(value)) return blockStepInsertGuidance(value);
  if (["auto", "center", "start", "end"].includes(value)) return blockStepAlignGuidance(value);
  if (["up", "down", "nearest"].includes(value)) return blockStepRoundGuidance(value);
  return blockStepSizeGuidance(value);
}

function lineHeightStepGuidance(value: string) {
  if (value === "0") return "Disables line-height stepping so lines use their normal line-height.";
  if (value.startsWith("[")) return "Uses an exact CSS length expression as the line box step.";
  return `Rounds each line box to a ${value} vertical rhythm step.`;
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

function dominantBaselineGuidance(value: string) {
  if (value === "auto") return "Lets the browser choose the dominant baseline from the writing mode and script.";
  return `Uses the ${value} baseline as the dominant baseline for aligned text.`;
}

function baselineSourceGuidance(value: string) {
  if (value === "auto") return "Uses the browser's default baseline set for this formatting context.";
  return `Uses the ${value} baseline set when an inline box exposes more than one baseline.`;
}

function alignmentBaselineGuidance(value: string) {
  if (value === "baseline") return "Aligns this box to the dominant baseline of its alignment context.";
  if (value.startsWith("[")) return "Uses an exact legacy or experimental baseline keyword.";
  return `Aligns this box using the ${value} baseline.`;
}

function baselineShiftGuidance(value: string) {
  if (value === "sub") return "Moves the inline box down to subscript position.";
  if (value === "super") return "Moves the inline box up to superscript position.";
  if (value === "top" || value === "center" || value === "bottom") return `Aligns the shifted subtree to the line box ${value}.`;
  return `Offsets the inline box after baseline alignment by ${value}.`;
}

function lineFitEdgeGuidance(value: string) {
  if (value === "leading") return "Measures the inline box with ascent/descent plus positive half-leading.";
  if (value.startsWith("[")) return "Uses two exact text-edge metrics, one for the over edge and one for the under edge.";
  return `Measures inline layout bounds with the ${value} text edge metric.`;
}

function textBoxTrimGuidance(value: string) {
  if (value === "none") return "Leaves the start and end leading space intact.";
  if (value === "trim-start") return "Trims leading space at the block-start edge.";
  if (value === "trim-end") return "Trims leading space at the block-end edge.";
  return cascadeGuidance("text-box-trim", value) || "Trims leading space at both block edges.";
}

function textBoxEdgeGuidance(value: string) {
  if (value === "auto") return "Copies the relevant line-fit-edge metric for text-box trimming.";
  if (value.startsWith("[")) return "Uses exact over and under metrics for text-box trimming.";
  return `Uses the ${value} metric for text-box trimming.`;
}

function inlineSizingGuidance(value: string) {
  if (value === "normal") return "Sizes inline boxes from the chosen font metrics.";
  if (value === "stretch") return "Stretches the inline box to the full line box height.";
  return cascadeGuidance("inline-sizing", value);
}

function initialLetterAlignGuidance(value: string) {
  if (value === "alphabetic") return "Aligns a drop cap with Latin-style cap height and alphabetic baselines.";
  if (value === "ideographic") return "Aligns a drop cap with ideographic ink metrics.";
  if (value === "hanging") return "Uses hanging-script alignment metrics.";
  if (value === "leading") return "Aligns against the line leading edges.";
  if (value === "border-box") return "Uses the initial-letter box border edges as the alignment points.";
  if (value.startsWith("[")) return "Combines border-box alignment with a script-specific metric.";
  return cascadeGuidance("initial-letter-align", value);
}

function initialLetterWrapGuidance(value: string) {
  if (value === "none") return "Keeps impacted lines aligned to the initial letter's rectangular margin edge.";
  if (value === "first") return "Lets only the first affected line contour toward the initial letter glyph.";
  if (value === "all") return "Lets every affected line contour around the initial letter glyph.";
  if (value === "grid") return "Expands the exclusion area to align with a character grid.";
  return `Offsets the contour area by ${value}.`;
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

function isThemeTypographyRow(row: TypographyRow) {
  return !row.value.startsWith("$") && /var\(--(?:line-height|letter-spacing|word-spacing)-/.test(row.css ?? "");
}

function isSupportedTypographyForm(row: TypographyRow) {
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

function TypographyTokenReference({ rows, title }: { rows: readonly TypographyRow[]; title: string }) {
  const themeRows = rows.filter((row) => isThemeTypographyRow(row));
  const supportedRows = rows.filter((row) => isSupportedTypographyForm(row));
  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = rows.filter((row) => !isThemeTypographyRow(row) && !isSupportedTypographyForm(row) && !isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [];

  if (themeRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: referenceRows(themeRows),
    });
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  if (globalRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={`typography-${title}`} groups={groups} />;
}

function TypographyExamplesSection({ note, title, children }: { note: ReactNode; title: string; children: ReactNode }) {
  const groups: readonly CoreExampleGroup<TypographyExampleSample>[] = [
    {
      title,
      note,
      samples: [{ key: "examples", node: children }],
    },
  ];

  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-typography-example-list"
      renderSamples={(group) => (
        <div style={{ display: "grid", gap: 12 }}>
          {group.samples.map((sample) => (
            <div key={sample.key}>{sample.node}</div>
          ))}
        </div>
      )}
      rowAttribute="data-typography-example-row"
    />
  );
}

function GuidedTypographyDemo({ title, intro, note, rows, children }: { title: string; intro: ReactNode; note: ReactNode; rows: readonly TypographyRow[]; children: ReactNode }) {
  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote="Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught."
      reference={<TypographyTokenReference rows={rows} title={title} />}
      referenceNote={`Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${title}.`}
    >
      <TypographyExamplesSection title={title} note={note}>
        {children}
      </TypographyExamplesSection>
    </DemoCanvasWithReference>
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

function LineClampSample({ label, className, lines, children }: { label: string; className: string; lines?: number; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <p
        className={className}
        data-line-clamp-sample={label}
        style={{
          ...frame,
          display: lines == null ? "block" : "-webkit-box",
          maxWidth: 250,
          overflow: lines == null ? "visible" : "hidden",
          WebkitBoxOrient: lines == null ? undefined : "vertical",
          WebkitLineClamp: lines,
        }}
      >
        {children}
      </p>
    </LabeledSample>
  );
}

function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="browser-gated" style={supportNote}>
      {children}
    </p>
  );
}

function BrowserGatedCssNote({ property, value, effect }: { property: string; value: string; effect: string }) {
  return (
    <BrowserGatedNote>
      Browser-gated draft reference: CSS.supports("{property}", "{value}") may be false in current browsers, so these cards keep the real TeaCSS classes inspectable instead of promising {effect}.
    </BrowserGatedNote>
  );
}

function GridRhythmSample({ label, className, children, style }: { label: string; className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={label}>
      <div
        className={className}
        style={{
          ...frame,
          backgroundImage: "linear-gradient(to bottom, transparent 23px, color-mix(in oklab, currentColor 24%, transparent) 24px)",
          backgroundSize: "100% 24px",
          minHeight: 104,
          ...style,
        }}
      >
        {children}
      </div>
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
        <TextSample label="line-break:loose" className="line-break:loose" style={{ width: 112 }}>
          {cjkLineBreakText}
        </TextSample>
        <TextSample label="line-break:strict" className="line-break:strict" style={{ width: 112 }}>
          {cjkLineBreakText}
        </TextSample>
        <TextSample label="line-break:anywhere" className="line-break:anywhere" style={{ width: 112 }}>
          {longWord} can break anywhere
        </TextSample>
      </div>
      <p data-support="comparison-context" style={supportNote}>
        Comparison context: loose and strict use identical punctuation-heavy CJK copy in the same narrow box; similar line fragments can still happen depending on font metrics and browser line-breaking data.
      </p>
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
      <div data-min-content-comparison="overflow-wrap" style={{ display: "grid", gridTemplateColumns: "repeat(2, max-content)", gap: 12, alignItems: "start" }}>
        <TextSample label="overflow-wrap:break-word min-content" className="overflow-wrap:break-word" style={{ width: "min-content", maxWidth: 160 }}>
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:anywhere min-content" className="overflow-wrap:anywhere" style={{ width: "min-content", maxWidth: 160 }}>
          {longWord}
        </TextSample>
      </div>
      <p data-support="comparison-context" style={supportNote}>
        Min-content reference: anywhere contributes emergency break opportunities to intrinsic sizing, while break-word only breaks after overflow would otherwise occur.
      </p>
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
    <GuidedTypographyDemo title="letter-spacing" intro="Controls space between individual letters." note="Theme letter-spacing steps are explicit scale choices: some are neutral or tighter, not guaranteed extra tracking." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="letter-spacing:normal" className="letter-spacing:normal">
          TRACKING SAMPLE
        </TextSample>
        <TextSample label="letter-spacing:2x" className="letter-spacing:2x">
          TRACKING SAMPLE
        </TextSample>
        <TextSample label="letter-spacing:5x" className="letter-spacing:5x">
          TRACKING SAMPLE
        </TextSample>
        <TextSample label="letter-spacing:9x" className="letter-spacing:9x">
          TRACKING SAMPLE
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function WordSpacingDemo() {
  const rows = rowsFor("word-spacing", wordSpacingGuidance);
  return (
    <GuidedTypographyDemo title="word-spacing" intro="Controls space between words." note="Theme word-spacing steps can tighten, stay neutral, or loosen; use explicit arbitrary values when the direction must be guaranteed." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="word-spacing:1x" className="word-spacing:1x">
          word spacing sample text
        </TextSample>
        <TextSample label="word-spacing:5x" className="word-spacing:5x">
          word spacing sample text
        </TextSample>
        <TextSample label="word-spacing:9x" className="word-spacing:9x">
          word spacing sample text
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
  return (
    <StandardGeneratedDemo
      anchorPrefix="typography-line-clamp"
      exampleTitleForSection={(label) => label}
      groupReferenceRowsByCssProperty
      guidance={lineClampGuidance}
      intro="Clips multi-line text to a fixed number of visible lines."
      note="Use line clamp for previews and summaries; keep the full content available somewhere else."
      property="line-clamp"
      referenceGroupDataAttribute="data-family"
      splitDemoSections
      table={typographyTable}
      title="line-clamp"
    >
      <DemoSection label="No clamp" note="none removes line clamping so the text can grow to its natural height.">
        <div style={demoSampleGrid}>
          <LineClampSample label="line-clamp:none" className="line-clamp:none">
            {textBlock} {textBlock}
          </LineClampSample>
        </div>
      </DemoSection>

      <DemoSection label="Multi-line clamps" note="Numeric values keep a preview to a fixed number of visible lines.">
        <div style={demoSampleGrid}>
          <LineClampSample label="line-clamp:1" className="line-clamp:1" lines={1}>
            {textBlock} {textBlock}
          </LineClampSample>
          <LineClampSample label="line-clamp:3" className="line-clamp:3" lines={3}>
            {textBlock} {textBlock}
          </LineClampSample>
        </div>
      </DemoSection>

      <DemoSection label="Single-line shortcut" note="text-truncate is the one-line overflow shortcut; use it when the desired clamp is exactly one inline line.">
        <div style={demoSampleGrid}>
          <LineClampSample label="text-truncate" className="text-truncate">
            this single line gets truncated with an ellipsis when it runs out of horizontal room
          </LineClampSample>
        </div>
      </DemoSection>
    </StandardGeneratedDemo>
  );
}

export function LineGridDemo() {
  const rows = rowsFor("line-grid", lineGridGuidance);
  return (
    <GuidedTypographyDemo title="line-grid" intro="Defines where a baseline grid comes from for the block's descendants." note="Line-grid creates the rhythm source; line-snap and box-snap decide which boxes align to that rhythm." rows={rows}>
      <BrowserGatedCssNote property="line-grid" value="create" effect="a guaranteed live baseline-grid source" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="line-grid:match-parent" className="line-grid:match-parent line-height:4x">
          <p>match-parent follows the surrounding baseline rhythm.</p>
          <p>Descendant lines stay on the inherited grid.</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-grid:create" className="line-grid:create line-height:4x">
          <p>create starts a new rhythm from this block.</p>
          <p>Use it when a section needs its own grid.</p>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineSnapDemo() {
  const rows = rowsFor("line-snap", lineSnapGuidance);
  return (
    <GuidedTypographyDemo title="line-snap" intro="Controls whether line boxes snap to a line grid." note="Line-snap is inherited, so setting it on a text container can align all directly contained line boxes." rows={rows}>
      <BrowserGatedCssNote property="line-snap" value="baseline" effect="guaranteed live line snapping" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="line-snap:none" className="line-grid:create line-snap:none line-height:3x">
          <p>normal line stacking</p>
          <p>does not seek grid lines</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-snap:baseline" className="line-grid:create line-snap:baseline line-height:3x">
          <p>dominant baselines</p>
          <p>snap to the grid</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-snap:contain" className="line-grid:create line-snap:contain line-height:3x">
          <p>whole line boxes</p>
          <p>fit between grid edges</p>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BoxSnapDemo() {
  const rows = rowsFor("box-snap", boxSnapGuidance);
  return (
    <GuidedTypographyDemo title="box-snap" intro="Controls how block boxes align to a baseline grid." note="Use box-snap for replaced blocks, side notes, tables, or callouts that should keep vertical rhythm with surrounding text." rows={rows}>
      <BrowserGatedCssNote property="box-snap" value="block-start" effect="guaranteed live block snapping" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="box-snap:none" className="line-grid:create line-height:3x">
          <section className="box-snap:none" style={{ border: "1px solid currentColor", padding: 6 }}>
            no block snapping
          </section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:block-start" className="line-grid:create line-height:3x">
          <section className="box-snap:block-start" style={{ border: "1px solid currentColor", padding: 6 }}>
            start edge snaps
          </section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:center" className="line-grid:create line-height:3x">
          <section className="box-snap:center" style={{ border: "1px solid currentColor", padding: 6 }}>
            block is centered on rhythm
          </section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:first-baseline" className="line-grid:create line-height:3x">
          <section className="box-snap:first-baseline" style={{ border: "1px solid currentColor", padding: 6 }}>
            first baseline aligns
          </section>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepSizeDemo() {
  const rows = rowsFor("block-step-size", blockStepSizeGuidance);
  return (
    <GuidedTypographyDemo title="block-step-size" intro="Sets the step unit used to round a block's outer height." note="Use it on block-level interruptions that should land back on a vertical rhythm after their content." rows={rows}>
      <BrowserGatedCssNote property="block-step-size" value="24px" effect="guaranteed live block-height rounding" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="block-step-size:none" className="block-step-size:none line-height:4x">
          <p>natural block height</p>
          <p>does not force a rhythm step</p>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-size:6" className="block-step-size:6 line-height:4x">
          <p>outer height rounds</p>
          <p>to a TeaCSS length step</p>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-size:24px" className="block-step-size:24px line-height:4x">
          <p>explicit CSS length</p>
          <p>sets the rhythm unit</p>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepInsertDemo() {
  const rows = rowsFor("block-step-insert", blockStepInsertGuidance);
  return (
    <GuidedTypographyDemo title="block-step-insert" intro="Chooses where block-step adjustment space is inserted." note="The same rhythm step can feel different depending on whether the extra space behaves like margin, padding, or content height." rows={rows}>
      <BrowserGatedCssNote property="block-step-insert" value="margin-box" effect="guaranteed live block-step insertion" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="block-step-insert:margin-box" className="block-step-size:6 block-step-insert:margin-box">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>extra space outside the border</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-insert:padding-box" className="block-step-size:6 block-step-insert:padding-box">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>extra space inside the border</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-insert:content-box" className="block-step-size:6 block-step-insert:content-box">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>content box absorbs the step</section>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepAlignDemo() {
  const rows = rowsFor("block-step-align", blockStepAlignGuidance);
  return (
    <GuidedTypographyDemo title="block-step-align" intro="Chooses which side receives extra block rhythm space." note="Start and end are logical sides, so they follow the writing mode rather than fixed physical top or bottom." rows={rows}>
      <BrowserGatedCssNote property="block-step-align" value="center" effect="guaranteed live block-step alignment" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="block-step-align:start" className="block-step-size:6 block-step-align:start">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>space lands after the block</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-align:center" className="block-step-size:6 block-step-align:center">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>space splits around the block</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-align:end" className="block-step-size:6 block-step-align:end">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>space lands before the block</section>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepRoundDemo() {
  const rows = rowsFor("block-step-round", blockStepRoundGuidance);
  return (
    <GuidedTypographyDemo title="block-step-round" intro="Chooses how a block rounds to the nearest rhythm step." note="Most layouts use up to avoid clipping; down and nearest are explicit when the design can tolerate shrinking." rows={rows}>
      <BrowserGatedCssNote property="block-step-round" value="nearest" effect="guaranteed live block-step rounding" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="block-step-round:up" className="block-step-size:6 block-step-round:up">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>grow to the next step</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-round:down" className="block-step-size:6 block-step-round:down">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>shrink to a step</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step-round:nearest" className="block-step-size:6 block-step-round:nearest">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>choose the closest step</section>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepDemo() {
  const rows = rowsFor("block-step", blockStepGuidance);
  return (
    <GuidedTypographyDemo title="block-step" intro="Sets block rhythm size, insertion, alignment, and rounding as a shorthand." note="Use bracket values when more than one longhand belongs in the same block-step declaration." rows={rows}>
      <BrowserGatedCssNote property="block-step" value="24px padding-box start nearest" effect="guaranteed live block-rhythm shorthand behavior" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="block-step:none" className="block-step:none">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>natural interruption</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step:6" className="block-step:6">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>step-sized interruption</section>
        </GridRhythmSample>
        <GridRhythmSample label="block-step:[24px_padding-box_start_nearest]" className="block-step:[24px_padding-box_start_nearest]">
          <section style={{ border: "1px solid currentColor", padding: 6 }}>combined shorthand</section>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineHeightStepDemo() {
  const rows = rowsFor("line-height-step", lineHeightStepGuidance);
  return (
    <GuidedTypographyDemo title="line-height-step" intro="Rounds line boxes up to a fixed vertical rhythm step." note="This is the line-box side of CSS Rhythm; block-step handles block interruptions around the text." rows={rows}>
      <BrowserGatedCssNote property="line-height-step" value="24px" effect="guaranteed live line-box step rounding" />
      <div style={demoSampleGrid}>
        <GridRhythmSample label="line-height-step:0" className="line-height-step:0 line-height:3x" style={{ width: 240 }}>
          <p>{textBlock}</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-height-step:6" className="line-height-step:6 line-height:3x" style={{ width: 240 }}>
          <p>{textBlock}</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-height-step:24px" className="line-height-step:24px line-height:3x" style={{ width: 240 }}>
          <p>{textBlock}</p>
        </GridRhythmSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function InitialLetterDemo() {
  const rows = rowsFor("initial-letter", initialLetterGuidance);
  return (
    <GuidedTypographyDemo title="initial-letter" intro="Creates a large first letter, also known as a drop cap." note="Initial-letter works best on the first letter of real body copy, not as a decorative floating box." rows={rows}>
      <BrowserGatedNote>Browser-gated reference: CSS.supports("initial-letter", "2") may vary by engine and the live drop-cap effect depends on a valid first formatted letter context, so these rows show the real classes without promising identical geometry everywhere.</BrowserGatedNote>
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

function SvgBaselineSample({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <svg viewBox="0 0 260 86" role="img" aria-label={label} style={{ ...frame, width: 260, height: 86, display: "block" }}>
        <line x1="14" x2="246" y1="48" y2="48" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
        <text x="22" y="48" style={{ fontSize: 12, fill: "currentColor", opacity: 0.7 }}>
          baseline
        </text>
        <text className={className} x="118" y="48" style={{ fontSize: 28, fill: "currentColor", fontWeight: 700 }}>
          {children}
        </text>
      </svg>
    </LabeledSample>
  );
}

export function DominantBaselineDemo() {
  const rows = rowsFor("dominant-baseline", dominantBaselineGuidance);
  return (
    <GuidedTypographyDemo title="dominant-baseline" intro="Chooses the baseline table used to align inline and SVG text." note="Dominant baseline is easiest to inspect in SVG text and mixed-script typography." rows={rows}>
      <div style={demoSampleGrid}>
        <SvgBaselineSample label="dominant-baseline:auto" className="dominant-baseline:auto">
          Auto
        </SvgBaselineSample>
        <SvgBaselineSample label="dominant-baseline:central" className="dominant-baseline:central">
          Central
        </SvgBaselineSample>
        <SvgBaselineSample label="dominant-baseline:hanging" className="dominant-baseline:hanging">
          Hanging
        </SvgBaselineSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BaselineSourceDemo() {
  const rows = rowsFor("baseline-source", baselineSourceGuidance);
  return (
    <GuidedTypographyDemo title="baseline-source" intro="Chooses whether baseline alignment reads from the first or last baseline set." note="Baseline source matters most for multi-line inline boxes and layout engines that expose several baselines." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="baseline-source:auto" className="baseline-source:auto">
          Auto baseline source follows the formatting context.
        </TextSample>
        <TextSample label="baseline-source:first" className="baseline-source:first">
          First baseline source aligns from the first baseline set.
        </TextSample>
        <TextSample label="baseline-source:last" className="baseline-source:last">
          Last baseline source aligns from the last baseline set.
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function AlignmentBaselineDemo() {
  const rows = rowsFor("alignment-baseline", alignmentBaselineGuidance);
  return (
    <GuidedTypographyDemo title="alignment-baseline" intro="Chooses which baseline of this inline box aligns to its context." note="Use alignment-baseline when vertical-align's shorthand value needs to be split into explicit longhands." rows={rows}>
      <div style={demoSampleGrid}>
        <SvgBaselineSample label="alignment-baseline:baseline" className="alignment-baseline:baseline">
          Base
        </SvgBaselineSample>
        <SvgBaselineSample label="alignment-baseline:middle" className="alignment-baseline:middle">
          Middle
        </SvgBaselineSample>
        <SvgBaselineSample label="alignment-baseline:mathematical" className="alignment-baseline:mathematical">
          Math
        </SvgBaselineSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BaselineShiftDemo() {
  const rows = rowsFor("baseline-shift", baselineShiftGuidance);
  return (
    <GuidedTypographyDemo title="baseline-shift" intro="Offsets inline content after its baseline has been aligned." note="Baseline-shift covers subscript, superscript, line-relative positions, and exact length or percentage offsets." rows={rows}>
      <div style={demoSampleGrid}>
        <LabeledSample label="baseline-shift:sub">
          <p style={{ ...frame, fontSize: 22 }}>
            H
            <span className="baseline-shift:sub" style={{ ...chip, fontSize: 12 }}>
              2
            </span>
            O
          </p>
        </LabeledSample>
        <LabeledSample label="baseline-shift:super">
          <p style={{ ...frame, fontSize: 22 }}>
            x
            <span className="baseline-shift:super" style={{ ...chip, fontSize: 12 }}>
              2
            </span>
          </p>
        </LabeledSample>
        <LabeledSample label="baseline-shift:10px">
          <p style={{ ...frame, fontSize: 22 }}>
            base{" "}
            <span className="baseline-shift:10px" style={{ ...chip, fontSize: 12 }}>
              10px
            </span>{" "}
            base
          </p>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineFitEdgeDemo() {
  const rows = rowsFor("line-fit-edge", lineFitEdgeGuidance);
  return (
    <GuidedTypographyDemo title="line-fit-edge" intro="Chooses which font metrics contribute to inline box height." note="Text-edge values make line-box sizing explicit instead of relying only on font ascent and descent." rows={rows}>
      <BrowserGatedCssNote property="line-fit-edge" value="text" effect="guaranteed live inline metric changes" />
      <div style={demoSampleGrid}>
        <TextSample label="line-fit-edge:leading" className="line-fit-edge:leading" style={{ border: "1px solid currentColor" }}>
          leading keeps normal line gap metrics
        </TextSample>
        <TextSample label="line-fit-edge:text" className="line-fit-edge:text" style={{ border: "1px solid currentColor" }}>
          text measures against text over and under edges
        </TextSample>
        <TextSample label="line-fit-edge:[cap_alphabetic]" className="line-fit-edge:[cap_alphabetic]" style={{ border: "1px solid currentColor" }}>
          cap to alphabetic uses exact over and under metrics
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextBoxTrimDemo() {
  const rows = rowsFor("text-box-trim", textBoxTrimGuidance);
  return (
    <GuidedTypographyDemo title="text-box-trim" intro="Trims leading space from the start or end of a text box." note="Pair text-box-trim with text-box-edge when box edges need to hug the visible text metrics." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="text-box-trim:none" className="text-box-trim:none" style={{ border: "1px solid currentColor" }}>
          Leading remains part of the box.
        </TextSample>
        <TextSample label="text-box-trim:trim-start" className="text-box-trim:trim-start" style={{ border: "1px solid currentColor" }}>
          Start leading may be trimmed.
        </TextSample>
        <TextSample label="text-box-trim:trim-both" className="text-box-trim:trim-both" style={{ border: "1px solid currentColor" }}>
          Both block edges may trim leading.
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextBoxEdgeDemo() {
  const rows = rowsFor("text-box-edge", textBoxEdgeGuidance);
  return (
    <GuidedTypographyDemo title="text-box-edge" intro="Chooses the font metric used when text-box trimming runs." note="The current W3C grammar uses bracket values for two-part text-edge pairs such as cap alphabetic." rows={rows}>
      <div style={demoSampleGrid}>
        <TextSample label="text-box-edge:auto" className="text-box-edge:auto text-box-trim:trim-both" style={{ border: "1px solid currentColor" }}>
          auto follows line-fit-edge.
        </TextSample>
        <TextSample label="text-box-edge:text" className="text-box-edge:text text-box-trim:trim-both" style={{ border: "1px solid currentColor" }}>
          text uses text over and under metrics.
        </TextSample>
        <TextSample label="text-box-edge:[cap_alphabetic]" className="text-box-edge:[cap_alphabetic] text-box-trim:trim-both" style={{ border: "1px solid currentColor" }}>
          cap alphabetic sets exact over and under metrics.
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function InlineSizingDemo() {
  const rows = rowsFor("inline-sizing", inlineSizingGuidance);
  return (
    <GuidedTypographyDemo title="inline-sizing" intro="Chooses how an inline box contributes to line height." note="Inline sizing is a draft control for whether the inline box keeps normal metrics or stretches to the line box." rows={rows}>
      <BrowserGatedCssNote property="inline-sizing" value="stretch" effect="a guaranteed live inline sizing effect" />
      <div style={demoSampleGrid}>
        <TextSample label="inline-sizing:normal" className="inline-sizing:normal" style={{ border: "1px solid currentColor" }}>
          normal inline sizing follows text metrics
        </TextSample>
        <TextSample label="inline-sizing:stretch" className="inline-sizing:stretch" style={{ border: "1px solid currentColor" }}>
          stretch inline sizing fills the line box
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function InitialLetterAlignDemo() {
  const rows = rowsFor("initial-letter-align", initialLetterAlignGuidance);
  return (
    <GuidedTypographyDemo title="initial-letter-align" intro="Chooses the metrics used to align a CSS initial letter." note="Different scripts need different over and under alignment points, so this longhand keeps that decision explicit." rows={rows}>
      <BrowserGatedCssNote property="initial-letter-align" value="alphabetic" effect="guaranteed live initial-letter alignment" />
      <div style={demoSampleGrid}>
        <LabeledSample label="initial-letter-align:alphabetic">
          <p style={{ ...frame, width: 280 }}>
            <span className="initial-letter:2 initial-letter-align:alphabetic" style={{ fontWeight: 700, paddingRight: 6 }}>
              A
            </span>
            lphabetic alignment fits Latin drop caps.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-align:ideographic">
          <p style={{ ...frame, width: 280 }}>
            <span className="initial-letter:2 initial-letter-align:ideographic" style={{ fontWeight: 700, paddingRight: 6 }}>
              字
            </span>
            ideographic alignment fits CJK initial letters.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-align:border-box">
          <p style={{ ...frame, width: 280 }}>
            <span className="initial-letter:2 initial-letter-align:border-box" style={{ border: "1px solid currentColor", fontWeight: 700, paddingRight: 6 }}>
              B
            </span>
            order-box alignment uses box edges.
          </p>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function InitialLetterWrapDemo() {
  const rows = rowsFor("initial-letter-wrap", initialLetterWrapGuidance);
  return (
    <GuidedTypographyDemo title="initial-letter-wrap" intro="Controls how lines wrap beside an initial-letter box." note="This W3C feature is marked at-risk, but the longhand is useful for teaching the drop-cap exclusion model." rows={rows}>
      <BrowserGatedCssNote property="initial-letter-wrap" value="all" effect="guaranteed live initial-letter contour wrapping" />
      <div style={demoSampleGrid}>
        <LabeledSample label="initial-letter-wrap:none">
          <p style={{ ...frame, width: 290 }}>
            <span className="initial-letter:3 initial-letter-wrap:none" style={{ fontWeight: 700, paddingRight: 8 }}>
              A
            </span>
            rectangular exclusion keeps the following lines aligned to the margin edge.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-wrap:all">
          <p style={{ ...frame, width: 290 }}>
            <span className="initial-letter:3 initial-letter-wrap:all" style={{ fontWeight: 700, paddingRight: 8 }}>
              A
            </span>
            contour wrapping lets every impacted line approach the glyph outline.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-wrap:-40%">
          <p style={{ ...frame, width: 290 }}>
            <span className="initial-letter:3 initial-letter-wrap:-40%" style={{ fontWeight: 700, paddingRight: 8 }}>
              V
            </span>
            a percentage offset can tune the contour fallback around a particular glyph.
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
      <BrowserGatedNote>Browser-gated reference: CSS.supports("hanging-punctuation", "first") may be false in current browsers, so these rows keep the real TeaCSS classes inspectable while documenting fallback behavior.</BrowserGatedNote>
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

function genericTypographyGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("[")) return `Uses an explicit CSS value for ${property}; bracket syntax preserves spaces and combined keywords.`;
  if (value.startsWith("$")) return `Reads ${property} from a CSS variable.`;
  return `Sets ${property} to ${value.replaceAll("-", " ")}.`;
}

type SimpleTypographySample = {
  label: string;
  className: string;
  children: ReactNode;
  style?: CSSProperties;
};

function SimpleTypographyDemo({ property, intro, note, samples, supportNote }: { property: string; intro: ReactNode; note: ReactNode; samples: readonly SimpleTypographySample[]; supportNote?: ReactNode }) {
  const rows = rowsFor(property, (value) => genericTypographyGuidance(property, value));
  return (
    <GuidedTypographyDemo title={property} intro={intro} note={note} rows={rows}>
      {supportNote ? <BrowserGatedNote>{supportNote}</BrowserGatedNote> : null}
      <div style={demoSampleGrid}>
        {samples.map((sample) => (
          <TextSample key={sample.label} label={sample.label} className={sample.className} style={sample.style}>
            {sample.children}
          </TextSample>
        ))}
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextAlignAllDemo() {
  return (
    <SimpleTypographyDemo
      property="text-align-all"
      intro="Sets alignment for every line, including lines that normal text-align-last behavior may treat specially."
      note="Use this when all lines in a block should share one alignment model: logical, physical, centered, justified, or inherited."
      samples={[
        { label: "text-align-all:start", className: "text-align-all:start", children: "Start follows writing direction across every line.", style: { width: 240 } },
        { label: "text-align-all:center", className: "text-align-all:center", children: "Every line is centered inside the measure.", style: { width: 240 } },
        { label: "text-align-all:justify", className: "text-align-all:justify", children: "Justified copy spreads words across the full line measure.", style: { width: 240 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("text-align-all", "center") may be false, so examples keep emitted tokens visible even when rendering falls back.'
    />
  );
}

export function TextGroupAlignDemo() {
  return (
    <SimpleTypographyDemo
      property="text-group-align"
      intro="Aligns text as a group when the CSS Text group alignment model is available."
      note="Use none to disable group alignment, or side/center keywords when grouped inline content needs a shared edge."
      samples={[
        { label: "text-group-align:none", className: "text-group-align:none", children: "No group alignment is requested.", style: { width: 240 } },
        { label: "text-group-align:start", className: "text-group-align:start", children: "Group content aligns to the logical start side.", style: { width: 240 } },
        { label: "text-group-align:center", className: "text-group-align:center", children: "Group content aligns around the center.", style: { width: 240 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("text-group-align", "center") may be false in current browsers.'
    />
  );
}

export function WhiteSpaceTrimDemo() {
  return (
    <SimpleTypographyDemo
      property="white-space-trim"
      intro="Trims whitespace before, after, or inside preserved white-space runs."
      note="Use discard-before/after for edge whitespace, discard-inner for internal preserved whitespace, and bracket syntax to combine trims."
      samples={[
        { label: "white-space-trim:none", className: "white-space:pre-wrap white-space-trim:none", children: "  leading and trailing spaces stay visible  ", style: { width: 260 } },
        { label: "white-space-trim:discard-before", className: "white-space:pre-wrap white-space-trim:discard-before", children: "  leading spaces are trim candidates", style: { width: 260 } },
        { label: "white-space-trim:[discard-before_discard-after]", className: "white-space:pre-wrap white-space-trim:[discard-before_discard-after]", children: "  both edges can trim  ", style: { width: 260 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("white-space-trim", "discard-before") may be false; the examples document authored syntax and emitted CSS.'
    />
  );
}

export function WrapBeforeDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-before"
      intro="Requests a soft wrap or avoids wrapping immediately before an inline box."
      note="Use avoid values to keep a boundary together, or line/flex values when a boundary should encourage wrapping."
      samples={[
        { label: "wrap-before:auto", className: "wrap-before:auto", children: "The browser chooses wrapping before this phrase.", style: { width: 230 } },
        { label: "wrap-before:avoid", className: "wrap-before:avoid", children: "Avoid a wrap before this phrase.", style: { width: 230 } },
        { label: "wrap-before:line", className: "wrap-before:line", children: "Request a line wrap before this phrase.", style: { width: 230 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("wrap-before", "avoid") may be false in current browsers.'
    />
  );
}

export function WrapAfterDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-after"
      intro="Requests a soft wrap or avoids wrapping immediately after an inline box."
      note="Use avoid values to keep content together after this point, or line/flex values when a following wrap should be encouraged."
      samples={[
        { label: "wrap-after:auto", className: "wrap-after:auto", children: "The browser chooses wrapping after this phrase.", style: { width: 230 } },
        { label: "wrap-after:avoid", className: "wrap-after:avoid", children: "Avoid a wrap after this phrase.", style: { width: 230 } },
        { label: "wrap-after:line", className: "wrap-after:line", children: "Request a line wrap after this phrase.", style: { width: 230 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("wrap-after", "avoid") may be false in current browsers.'
    />
  );
}

export function WrapInsideDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-inside"
      intro="Controls whether wrapping is allowed inside a selected inline region."
      note="Use avoid when a term, label, or short phrase should stay together if possible."
      samples={[
        { label: "wrap-inside:auto", className: "wrap-inside:auto", children: "The browser can wrap inside this phrase.", style: { width: 220 } },
        { label: "wrap-inside:avoid", className: "wrap-inside:avoid", children: "Try to keep this phrase together.", style: { width: 220 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("wrap-inside", "avoid") may be false in current browsers.'
    />
  );
}

export function TextAutospaceDemo() {
  return (
    <SimpleTypographyDemo
      property="text-autospace"
      intro="Controls automatic spacing inserted between scripts, ideographs, numbers, and punctuation."
      note="Use auto/normal for browser defaults, no-autospace to disable, or precise ideograph/punctuation categories for CJK typography."
      samples={[
        { label: "text-autospace:auto", className: "text-autospace:auto", children: "漢字ABC123、punctuation", style: { width: 260 } },
        { label: "text-autospace:no-autospace", className: "text-autospace:no-autospace", children: "漢字ABC123、punctuation", style: { width: 260 } },
        { label: "text-autospace:[ideograph-alpha_ideograph-numeric_replace]", className: "text-autospace:[ideograph-alpha_ideograph-numeric_replace]", children: "漢字ABC123", style: { width: 260 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("text-autospace", "auto") may be false depending on engine.'
    />
  );
}

export function TextSpacingDemo() {
  return (
    <SimpleTypographyDemo
      property="text-spacing"
      intro="Shorthand for CJK text spacing and trimming behavior."
      note="Use normal/auto for defaults, trim-* for punctuation spacing, and ideograph-* values when Latin or numeric runs meet ideographs."
      samples={[
        { label: "text-spacing:normal", className: "text-spacing:normal", children: "「漢字」ABC123、かな", style: { width: 260 } },
        { label: "text-spacing:trim-both", className: "text-spacing:trim-both", children: "「漢字」ABC123、かな", style: { width: 260 } },
        { label: "text-spacing:[trim-both_ideograph-alpha]", className: "text-spacing:[trim-both_ideograph-alpha]", children: "「漢字」ABC", style: { width: 260 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("text-spacing", "normal") may be false in current browsers.'
    />
  );
}

export function TextSpacingTrimDemo() {
  return (
    <SimpleTypographyDemo
      property="text-spacing-trim"
      intro="Controls trimming around punctuation and spaces in CJK text spacing."
      note="Use space-* values to preserve spacing and trim-* values to compress punctuation edges."
      samples={[
        { label: "text-spacing-trim:space-all", className: "text-spacing-trim:space-all", children: "「漢字」 punctuation spacing", style: { width: 260 } },
        { label: "text-spacing-trim:trim-start", className: "text-spacing-trim:trim-start", children: "「漢字」 punctuation spacing", style: { width: 260 } },
        { label: "text-spacing-trim:trim-both", className: "text-spacing-trim:trim-both", children: "「漢字」 punctuation spacing", style: { width: 260 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("text-spacing-trim", "trim-both") may be false in current browsers.'
    />
  );
}

export function WordSpaceTransformDemo() {
  return (
    <SimpleTypographyDemo
      property="word-space-transform"
      intro="Transforms word spaces into script-aware spacing forms."
      note="Use space for normal spaces, ideographic-space for CJK spacing, and auto-phrase when phrase-aware spacing is available."
      samples={[
        { label: "word-space-transform:none", className: "word-space-transform:none", children: "word spacing sample", style: { width: 240 } },
        { label: "word-space-transform:ideographic-space", className: "word-space-transform:ideographic-space", children: "漢字 word spacing", style: { width: 240 } },
        { label: "word-space-transform:[ideographic-space_auto-phrase]", className: "word-space-transform:[ideographic-space_auto-phrase]", children: "漢字 phrase spacing", style: { width: 240 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("word-space-transform", "ideographic-space") may be false in current browsers.'
    />
  );
}

export function HyphenateLimitZoneDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-zone"
      intro="Sets the ragged-edge zone where hyphenation is allowed to improve line fit."
      note="Use numbers, percentages, lengths, arbitrary values, or CSS variables depending on how tightly the column should hyphenate."
      samples={[
        { label: "hyphenate-limit-zone:0", className: "hyphens:auto hyphenate-limit-zone:0", children: longWord, style: { width: 150 } },
        { label: "hyphenate-limit-zone:25%", className: "hyphens:auto hyphenate-limit-zone:25%", children: longWord, style: { width: 150 } },
        { label: "hyphenate-limit-zone:[4em]", className: "hyphens:auto hyphenate-limit-zone:[4em]", children: longWord, style: { width: 150 } },
      ]}
    />
  );
}

export function HyphenateLimitCharsDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-chars"
      intro="Controls the minimum word length and before/after fragments allowed for hyphenation."
      note="Use auto for browser defaults, a single number for minimum word length, or bracket syntax for full before/after control."
      samples={[
        { label: "hyphenate-limit-chars:auto", className: "hyphens:auto hyphenate-limit-chars:auto", children: longWord, style: { width: 150 } },
        { label: "hyphenate-limit-chars:6", className: "hyphens:auto hyphenate-limit-chars:6", children: longWord, style: { width: 150 } },
        { label: "hyphenate-limit-chars:[auto_3_4]", className: "hyphens:auto hyphenate-limit-chars:[auto_3_4]", children: longWord, style: { width: 150 } },
      ]}
    />
  );
}

export function HyphenateLimitLinesDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-lines"
      intro="Limits how many consecutive lines may end with hyphenation."
      note="Use no-limit when consecutive hyphenation is acceptable, or a small number when the text should avoid a ladder of hyphens."
      samples={[
        { label: "hyphenate-limit-lines:no-limit", className: "hyphens:auto hyphenate-limit-lines:no-limit", children: `${longWord} ${longWord}`, style: { width: 150 } },
        { label: "hyphenate-limit-lines:2", className: "hyphens:auto hyphenate-limit-lines:2", children: `${longWord} ${longWord}`, style: { width: 150 } },
      ]}
    />
  );
}

export function HyphenateLimitLastDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-last"
      intro="Controls whether the last line before a column, page, or spread break can hyphenate."
      note="Use none to avoid last-line hyphenation or scope the limit to columns, pages, or spreads."
      samples={[
        { label: "hyphenate-limit-last:none", className: "hyphens:auto hyphenate-limit-last:none", children: `${longWord} ${longWord}`, style: { width: 150 } },
        { label: "hyphenate-limit-last:column", className: "hyphens:auto hyphenate-limit-last:column", children: `${longWord} ${longWord}`, style: { width: 150 } },
        { label: "hyphenate-limit-last:spread", className: "hyphens:auto hyphenate-limit-last:spread", children: `${longWord} ${longWord}`, style: { width: 150 } },
      ]}
    />
  );
}

export function LinePaddingDemo() {
  return (
    <SimpleTypographyDemo
      property="line-padding"
      intro="Adds inline padding at line edges for line layout systems that support it."
      note="Use numbers, lengths, arbitrary values, or variables when line edge breathing room should be explicit."
      samples={[
        { label: "line-padding:0", className: "line-padding:0", children: "No extra line-edge padding.", style: { width: 220 } },
        { label: "line-padding:2", className: "line-padding:2", children: "Small line-edge padding.", style: { width: 220 } },
        { label: "line-padding:0.5em", className: "line-padding:0.5em", children: "Font-relative line padding.", style: { width: 220 } },
      ]}
      supportNote='Browser-gated reference: CSS.supports("line-padding", "0.5em") may be false in current browsers.'
    />
  );
}

export function UnicodeBidiDemo() {
  return (
    <SimpleTypographyDemo
      property="unicode-bidi"
      intro="Controls bidirectional text isolation and override behavior together with direction."
      note="Use isolate for embedded bidirectional runs, plaintext for user-generated text, and override values only when the glyph order must be forced."
      samples={[
        { label: "unicode-bidi:normal", className: "unicode-bidi:normal", children: "ABC אבג 123", style: { width: 240 } },
        { label: "unicode-bidi:isolate direction:rtl", className: "unicode-bidi:isolate direction:rtl", children: "ABC אבג 123", style: { width: 240 } },
        { label: "unicode-bidi:plaintext", className: "unicode-bidi:plaintext", children: "ABC אבג 123", style: { width: 240 } },
      ]}
    />
  );
}

export function RubyPositionDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-position"
      intro="Places ruby annotations over, under, or between base text."
      note="Use over/under for common annotation placement, inter-character for vertical East Asian layouts, and bracket syntax for combined alternation."
      samples={[
        {
          label: "ruby-position:over",
          className: "ruby-position:over",
          children: (
            <ruby>
              漢<rt>kan</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-position:under",
          className: "ruby-position:under",
          children: (
            <ruby>
              漢<rt>kan</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-position:[alternate_under]",
          className: "ruby-position:[alternate_under]",
          children: (
            <ruby>
              漢<rt>kan</rt>
            </ruby>
          ),
        },
      ]}
    />
  );
}

export function RubyAlignDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-align"
      intro="Aligns ruby annotations relative to their base text."
      note="Use start/center for short annotations and space-* values when ruby text should distribute across the base."
      samples={[
        {
          label: "ruby-align:start",
          className: "ruby-align:start",
          children: (
            <ruby>
              東京<rt>Tokyo</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-align:center",
          className: "ruby-align:center",
          children: (
            <ruby>
              東京<rt>Tokyo</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-align:space-between",
          className: "ruby-align:space-between",
          children: (
            <ruby>
              東京<rt>Tokyo</rt>
            </ruby>
          ),
        },
      ]}
    />
  );
}

export function RubyMergeDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-merge"
      intro="Controls whether adjacent ruby annotations remain separate or merge across bases."
      note="Use separate for independent annotations, merge for shared annotation spans, and auto for browser behavior."
      samples={[
        {
          label: "ruby-merge:separate",
          className: "ruby-merge:separate",
          children: (
            <ruby>
              東京<rt>とう</rt>都<rt>きょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-merge:merge",
          className: "ruby-merge:merge",
          children: (
            <ruby>
              東京<rt>とう</rt>都<rt>きょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-merge:auto",
          className: "ruby-merge:auto",
          children: (
            <ruby>
              東京<rt>とう</rt>都<rt>きょう</rt>
            </ruby>
          ),
        },
      ]}
      supportNote='Browser-gated reference: CSS.supports("ruby-merge", "merge") may be false in current browsers.'
    />
  );
}

export function RubyOverhangDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-overhang"
      intro="Controls whether ruby annotations may overhang adjacent text."
      note="Use auto for browser-managed overhang, none when annotations must stay within their base."
      samples={[
        {
          label: "ruby-overhang:auto",
          className: "ruby-overhang:auto",
          children: (
            <ruby>
              漢字<rt>kanji</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-overhang:none",
          className: "ruby-overhang:none",
          children: (
            <ruby>
              漢字<rt>kanji</rt>
            </ruby>
          ),
        },
      ]}
      supportNote='Browser-gated reference: CSS.supports("ruby-overhang", "auto") may be false in current browsers.'
    />
  );
}
