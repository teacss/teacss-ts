import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample as BaseLabeledSample, demoFrameClassName, demoSampleGridClassName, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance, supportedValueGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote, CssSupportStatus } from "../_shared/SupportNotes";
import { isGlobalKeywordValue, referenceRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";
import { completeTypographyExampleGroups, isSupportedTypographyForm, isThemeTypographyRow, typographyExampleSourceHint } from "./TypographyExamples";

type TypographyRow = GeneratedGuidanceRow;

const typographyTable = { ...tables.typography, ...tables.overflows } as GeneratedVocabTable;
const typographyFrameClassName = `${demoFrameClassName} box-sizing:border-box m:0`;
const supportNoteClassName = "m-t:[10px] m-x:0 m-b:0 max-w:[680px] font-size:[13px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_72%,transparent)]";
const chipClassName = "d:inline-block bg-color:[#0f766e] text-color:white p-y:[5px] p-x:2x";
const inlineComparisonClassName = `${typographyFrameClassName} w:[380px] max-w:full font-size:[22px]`;
const inlineComparisonChipClassName = `${chipClassName} font-size:[12px]`;
const rhythmBlockClassName = "border-width:1 border-style:solid border-color:current p:[6px]";
const initialLetterClassName = "font-weight:7x p-r:[6px]";
const wrappedInitialLetterClassName = "font-weight:7x p-r:2x";
const gridRhythmClassName = `${typographyFrameClassName} bg-image:[linear-gradient(to_bottom,transparent_23px,color-mix(in_oklab,currentColor_24%,transparent)_24px)] bg-size:[100%_24px] min-h:[104px]`;
const textBlock = "A paragraph of running text long enough to wrap onto several lines so spacing, wrapping, and clipping behavior is easy to compare.";
export const longWord = "supercalifragilisticexpialidocious";
const cjkLineBreakText = "「約物」や、句読点。禁則処理を比較します。";

function supportForLabel(label: ReactNode) {
  if (typeof label !== "string") return null;
  const className = label.split(/\s+/)[0];
  const separator = className.indexOf(":");
  if (separator < 1) return null;
  const property = className.slice(0, separator);
  const row = typographyTable[property]?.find((candidate) => candidate.class === className);
  const declaration = row?.css.split(";").find((candidate) => candidate.startsWith(`${property}:`));
  if (!declaration) return null;
  return { property, value: declaration.slice(property.length + 1) };
}

function LabeledSample({ label, children, className, style }: { label: ReactNode; children: ReactNode; className?: string; style?: CSSProperties }) {
  const support = supportForLabel(label);
  return (
    <BaseLabeledSample label={typeof label === "string" ? <TokenLabel>{label}</TokenLabel> : label} className={className} style={style}>
      {support ? (
        <span data-typography-sample-support={label} className="d:flex flex-wrap:wrap gap:1x">
          <CssSupportStatus property={support.property} value={support.value} />
        </span>
      ) : null}
      {children}
    </BaseLabeledSample>
  );
}

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): TypographyRow[] {
  return rowsForGeneratedGuidance(typographyTable, property, (value, className) => supportedValueGuidance(property, value) || guidance(value, className));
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
  if (value === "discard") return "Removes the authored whitespace instead of preserving or collapsing it.";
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
  if (/^-?\d+(\.\d+)?[a-z]+$/i.test(value)) return `Sets each tab to an explicit ${value} length in preformatted text.`;
  return `Renders each tab as ${value} character column${value === "1" ? "" : "s"} in preformatted text.`;
}

function letterSpacingGuidance(value: string) {
  if (value === "normal") return "Uses the font's natural letter spacing.";
  if (/^\d+x$/.test(value)) return `Uses TeaCSS letter-spacing theme token ${value}; the theme decides whether it is loose, neutral, or tight.`;
  if (/^-?\d+(\.\d+)?$/.test(value)) return `Multiplies TeaCSS's base spacing value by ${value} for letter spacing.`;
  return `Sets the additional space between letters to the explicit CSS value ${value}.`;
}

function wordSpacingGuidance(value: string) {
  if (value === "normal") return "Uses the font's normal word spacing.";
  if (/^\d+x$/.test(value)) return `Uses TeaCSS word-spacing theme token ${value}; the theme decides whether it tightens or loosens the text.`;
  if (/^-?\d+(\.\d+)?$/.test(value)) return `Multiplies TeaCSS's base spacing value by ${value} for word spacing.`;
  return `Sets the additional space between words to the explicit CSS value ${value}.`;
}

function lineHeightGuidance(value: string) {
  if (value === "none") return "Uses a tight line-height of 1 for compact single-line UI text.";
  if (value === "normal") return "Uses the browser and font's normal line height.";
  if (/^\d+x$/.test(value)) return `Uses TeaCSS line-height theme token ${value} to control leading between wrapped lines.`;
  if (/^-?\d+(\.\d+)?$/.test(value)) return `Uses the unitless CSS line-height ${value}, relative to the element's font size.`;
  return `Sets line height to the explicit CSS value ${value}.`;
}

function lineClampGuidance(value: string, className: string) {
  if (className === "text-overflow:truncate") return "Single-line truncation: nowrap, hidden overflow, and an ellipsis together.";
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
  if (value === "0") return "Uses a valid zero length, so there is no positive step interval for block-height rounding.";
  if (value.startsWith("[")) return "Uses an exact CSS length expression as the block rhythm step.";
  if (/^\d+(\.\d+)?$/.test(value)) return `block-step-size:${value} rounds the outer height to a ${Number(value) / 4}rem rhythm step.`;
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
  if (value === "block-step") return "Applies the TeaCSS project default 1lh block rhythm step, matching one computed line height.";
  return supportedValueGuidance("block-step", value);
}

function lineHeightStepGuidance(value: string) {
  if (value === "0") return "Disables line-height stepping so lines use their normal line-height.";
  if (value.startsWith("[")) return "Uses an exact CSS length expression as the line box step.";
  if (/^\d+(\.\d+)?$/.test(value)) return `line-height-step:${value} rounds each line box to a ${Number(value) / 4}rem rhythm step.`;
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
  if (/^-?\d+(\.\d+)?(?:[a-z]+|%)$/i.test(value)) return `Offsets the inline box from its baseline by the explicit CSS value ${value}.`;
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
  if (value === "horizontal-tb") return "Uses horizontal lines flowing from top to bottom.";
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

function TypographyTokenReference({ rows, title }: { rows: readonly TypographyRow[]; title: string }) {
  const canonicalRows = rows.filter((row) => row.role !== "alias");
  const aliasRows = rows.filter((row) => row.role === "alias");
  const themeRows = canonicalRows.filter((row) => isThemeTypographyRow(row));
  const supportedRows = canonicalRows.filter((row) => isSupportedTypographyForm(row));
  const globalRows = canonicalRows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = canonicalRows.filter((row) => !isThemeTypographyRow(row) && !isSupportedTypographyForm(row) && !isGlobalKeywordValue(row.value));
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

  if (aliasRows.length) {
    groups.push({
      title: "Compatibility aliases",
      dataValue: "compatibility-aliases",
      rows: referenceRows(
        aliasRows.map((row) => {
          const canonical = canonicalRows.find((candidate) => candidate.css === row.css);
          return {
            ...row,
            guidance: canonical == null ? "Compatibility spelling; prefer the canonical value for new code." : `Prefer ${canonical.className}.`,
          };
        }),
      ),
    });
  }

  return <TokenReferenceGroups anchorPrefix={`typography-${title}`} groups={groups} />;
}

function TypographyExamplesSection({ note, rows, children }: { note: ReactNode; rows: readonly TypographyRow[]; children: ReactNode }) {
  const groups = completeTypographyExampleGroups({ children, note, rows: rows.filter((row) => row.role !== "alias") });

  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-typography-example-list"
      renderSamples={(group) => (
        <div className="d:grid gap:3x">
          {group.samples.map((sample) => (
            <div key={sample.key} className="min-w:0 max-w:full">
              {sample.node}
            </div>
          ))}
        </div>
      )}
      rowAttribute="data-typography-example-row"
      sourceHint={typographyExampleSourceHint}
    />
  );
}

function GuidedTypographyDemo({ title, intro, note, rows, children }: { title: string; intro: ReactNode; note: ReactNode; rows: readonly TypographyRow[]; children: ReactNode }) {
  const canonicalRows = rows.filter((row) => row.role !== "alias");
  const aliasesNote = rows.some((row) => row.role === "alias") ? ", and compatibility aliases" : "";
  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={canonicalRows.some((row) => isThemeTypographyRow(row)) ? "Every configured theme token is shown first, followed by every canonical CSS keyword and representative supported forms when available." : "Every canonical CSS keyword is shown, followed by representative supported forms when available."}
      reference={<TypographyTokenReference rows={rows} title={title} />}
      referenceNote={`Theme tokens when available, CSS keywords, TeaCSS-supported forms, global keywords${aliasesNote} for ${title}.`}
    >
      <TypographyExamplesSection note={note} rows={rows}>
        {children}
      </TypographyExamplesSection>
    </DemoCanvasWithReference>
  );
}

function TextSample({ label, className, children, layoutClassName, lang, target = "block", before, after }: { label: string; className: string; children: ReactNode; layoutClassName?: string; lang?: string; target?: "block" | "inline"; before?: ReactNode; after?: ReactNode }) {
  const resolvedLayoutClassName = layoutClassName ?? "";
  const widthClassName = resolvedLayoutClassName.split(/\s+/).some((token) => token.startsWith("w:")) ? "" : "w:[380px]";
  const responsiveMaxWidthClassName = resolvedLayoutClassName.includes("max-w:") ? "" : "max-w:full";
  const sampleLayoutClassName = [widthClassName, resolvedLayoutClassName, responsiveMaxWidthClassName].filter(Boolean).join(" ");

  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      {target === "inline" ? (
        <p data-inline-typography-context={label} className={`${sampleLayoutClassName} ${typographyFrameClassName}`}>
          {before}
          <span data-inline-typography-target={label} className={className} lang={lang}>
            {children}
          </span>
          {after}
        </p>
      ) : (
        <p className={`${className} ${sampleLayoutClassName} ${typographyFrameClassName}`} lang={lang}>
          {children}
        </p>
      )}
    </LabeledSample>
  );
}

function LineClampSample({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full">
      <p className={`${className} ${demoFrameClassName} box-sizing:border-box w:full max-w:[250px] m:0`} data-line-clamp-sample={label}>
        {children}
      </p>
    </LabeledSample>
  );
}

function GridRhythmSample({ label, className, children, layoutClassName }: { label: string; className: string; children: ReactNode; layoutClassName?: string }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <div className={`${className} ${layoutClassName ?? "w:[380px]"} ${gridRhythmClassName} max-w:full`}>{children}</div>
    </LabeledSample>
  );
}

function BlockStepSample({ label, className, children, style }: { label: string; className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <GridRhythmSample label={label} className="line-grid:create">
      <section data-block-step-target={label} className={`${className} ${rhythmBlockClassName}`} style={style}>
        {children}
      </section>
    </GridRhythmSample>
  );
}

function BaselineSourceSample({ label, className }: { label: string; className: string }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p data-baseline-source-context={label} className={`${typographyFrameClassName} w:[380px] max-w:full font-family:sans font-size:[18px] line-height:[24px]`}>
        baseline reference
        <span data-baseline-source-target={label} className={`${className} d:inline-block w:[140px] m-x:1x vertical-align:baseline bg-color:[color-mix(in_oklab,currentColor_8%,transparent)]`}>
          <span className="d:block">first line</span>
          <span className="d:block">last line</span>
        </span>
        baseline reference
      </p>
    </LabeledSample>
  );
}

function InlineMetricSample({ label, className }: { label: string; className: string }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p className={`${typographyFrameClassName} w:[380px] max-w:full font-family:sans font-size:[32px] line-height:[48px]`}>
        line
        <span data-inline-metric-target={label} className={`${className} d:inline bg-color:[color-mix(in_oklab,currentColor_10%,transparent)] outline outline-width:1 outline-color:current font-family:sans font-size:[32px] line-height:[48px]`}>
          Ágypq
        </span>
        line
      </p>
    </LabeledSample>
  );
}

function TextMetricBlockSample({ label, className }: { label: string; className: string }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <div data-text-metric-frame={label} className={`${typographyFrameClassName} w:[380px] max-w:full`}>
        <p data-text-metric-target={label} className={`${className} m:0 w:full max-w:full bg-color:[color-mix(in_oklab,currentColor_10%,transparent)] outline outline-width:1 outline-color:current font-family:sans font-size:[32px] line-height:[48px]`}>
          Ágypq typography metrics
        </p>
      </div>
    </LabeledSample>
  );
}

function InlineSizingSample({ label, className }: { label: string; className: string }) {
  return (
    <LabeledSample label={label} className="min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]">
      <p className={`${typographyFrameClassName} w:[380px] max-w:full font-family:sans font-size:[32px] line-height:[64px]`}>
        line
        <span data-inline-sizing-target={label} className={`${className} d:inline bg-color:[color-mix(in_oklab,currentColor_16%,transparent)] outline outline-width:1 outline-color:current font-family:sans font-size:[32px]`}>
          Ágypq
        </span>
        line
      </p>
    </LabeledSample>
  );
}

export function WhiteSpaceDemo() {
  const rows = rowsFor("white-space", whiteSpaceGuidance);
  return (
    <GuidedTypographyDemo title="white-space" intro="Controls how spaces, newlines, and wrapping work together." note="Use white-space when the authored text's spaces and line breaks should matter." rows={rows}>
      <div className={demoSampleGridClassName}>
        <TextSample label="white-space:normal" className="white-space:normal">
          {"normal    collapses   spaces\nand wraps as needed"}
        </TextSample>
        <TextSample label="white-space:nowrap" className="white-space:nowrap overflow:hidden" layoutClassName="w:[180px]">
          this single line will not wrap onto a second line
        </TextSample>
        <TextSample label="white-space:pre" className="white-space:pre overflow:auto">
          {"pre    keeps     spaces\nand explicit line breaks"}
        </TextSample>
        <TextSample label="white-space:pre-wrap" className="white-space:pre-wrap" layoutClassName="w:[180px]">
          {"pre-wrap    keeps     spaces\nbut still wraps long text"}
        </TextSample>
        <TextSample label="white-space:break-spaces" className="white-space:break-spaces" layoutClassName="w:[180px]">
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
      <div className={demoSampleGridClassName}>
        <TextSample label="white-space-collapse:collapse" className="white-space-collapse:collapse">
          {"spaces    and\nnewlines   collapse"}
        </TextSample>
        <TextSample label="white-space-collapse:preserve" className="white-space-collapse:preserve">
          {"spaces    and\nnewlines   preserved"}
        </TextSample>
        <TextSample label="white-space-collapse:preserve-breaks" className="white-space-collapse:preserve-breaks">
          {"breaks\nstay, spaces    collapse"}
        </TextSample>
        <TextSample label="white-space-collapse:break-spaces" className="white-space-collapse:break-spaces" layoutClassName="w:[180px]">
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
      <div className={demoSampleGridClassName}>
        <TextSample label="word-break:normal" className="word-break:normal" layoutClassName="w:[132px]" lang="en">
          {longWord}
        </TextSample>
        <TextSample label="word-break:break-all" className="word-break:break-all" layoutClassName="w:[132px]" lang="en">
          {longWord}
        </TextSample>
        <TextSample label="word-break:keep-all" className="word-break:keep-all" layoutClassName="w:[132px]" lang="ko">
          한국어 문장의 줄바꿈을 유지합니다
        </TextSample>
        <TextSample label="word-break:auto-phrase" className="word-break:auto-phrase" layoutClassName="w:[160px]" lang="ja">
          東京大学で国際交流を学びます
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineBreakDemo() {
  const rows = rowsFor("line-break", lineBreakGuidance);
  return (
    <GuidedTypographyDemo title="line-break" intro="Controls how strict line breaking is, especially around CJK punctuation." note="Line-break differences are easiest to see in narrow CJK text, punctuation-heavy text, and vertical writing modes." rows={rows}>
      <div className={demoSampleGridClassName}>
        <TextSample label="line-break:loose" className="line-break:loose" layoutClassName="w:[112px]" lang="ja">
          {cjkLineBreakText}
        </TextSample>
        <TextSample label="line-break:strict" className="line-break:strict" layoutClassName="w:[112px]" lang="ja">
          {cjkLineBreakText}
        </TextSample>
        <TextSample label="line-break:anywhere" className="line-break:anywhere" layoutClassName="w:[112px]" lang="ja">
          {cjkLineBreakText}
        </TextSample>
      </div>
      <p data-support="comparison-context" className={supportNoteClassName}>
        Comparison context: loose and strict use identical punctuation-heavy CJK copy in the same narrow box; similar line fragments can still happen depending on font metrics and browser line-breaking data.
      </p>
    </GuidedTypographyDemo>
  );
}

export function OverflowWrapDemo() {
  const rows = rowsFor("overflow-wrap", overflowWrapGuidance);
  return (
    <GuidedTypographyDemo title="overflow-wrap" intro="Lets long words break when they would otherwise overflow the box." note="This is usually the safest fix for long URLs, hashes, file names, and user-generated words." rows={rows}>
      <div className={demoSampleGridClassName}>
        <TextSample label="overflow-wrap:normal" className="overflow-wrap:normal" layoutClassName="w:[132px]">
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:break-word" className="overflow-wrap:break-word" layoutClassName="w:[132px]">
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:anywhere" className="overflow-wrap:anywhere" layoutClassName="w:[132px]">
          {longWord}
        </TextSample>
      </div>
      <div data-min-content-comparison="overflow-wrap" className="d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[480px] gap:3x align-items:start min-w:0 max-w:full">
        <TextSample label="overflow-wrap:break-word min-content" className="overflow-wrap:break-word" layoutClassName="w:min max-w:[160px]">
          {longWord}
        </TextSample>
        <TextSample label="overflow-wrap:anywhere min-content" className="overflow-wrap:anywhere" layoutClassName="w:min max-w:[160px]">
          {longWord}
        </TextSample>
      </div>
      <p data-support="comparison-context" className={supportNoteClassName}>
        Min-content reference: anywhere contributes emergency break opportunities to intrinsic sizing, while break-word only breaks after overflow would otherwise occur.
      </p>
    </GuidedTypographyDemo>
  );
}

export function HyphensDemo() {
  const rows = rowsFor("hyphens", hyphensGuidance);
  return (
    <GuidedTypographyDemo title="hyphens" intro="Controls whether the browser may insert hyphenation breaks." note="Hyphenation needs a language, so these samples set lang=en." rows={rows}>
      <div className={demoSampleGridClassName}>
        <TextSample label="hyphens:none" className="hyphens:none" layoutClassName="w:[110px] text-align:justify" lang="en">
          An incomprehensibly extraordinary demonstration.
        </TextSample>
        <TextSample label="hyphens:manual" className="hyphens:manual" layoutClassName="w:[110px] text-align:justify" lang="en">
          A manu&shy;ally hyphen&shy;ated example.
        </TextSample>
        <TextSample label="hyphens:auto" className="hyphens:auto" layoutClassName="w:[110px] text-align:justify" lang="en">
          An incomprehensibly extraordinary demonstration.
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function HyphenateCharacterDemo() {
  const rows = rowsFor("hyphenate-character", hyphenateCharacterGuidance);
  return (
    <GuidedTypographyDemo title="hyphenate-character" intro="Chooses the visible glyph used at a hyphenation break." note="Custom characters are best expressed through CSS variables so quotes and locale-specific glyphs remain in CSS." rows={rows}>
      <div className={demoSampleGridClassName}>
        <TextSample label="hyphenate-character:auto" className="hyphens:auto hyphenate-character:auto" layoutClassName="w:[110px] text-align:justify" lang="en">
          extraordinary hyphenation demonstration
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function TabSizeDemo() {
  const rows = rowsFor("tab-size", tabSizeGuidance);
  return (
    <GuidedTypographyDemo title="tab-size" intro="Sets how many character columns a tab occupies in preformatted text." note="Tab size only matters when tabs are preserved, usually inside preformatted code or data." rows={rows}>
      <div className={demoSampleGridClassName}>
        <LabeledSample label="tab-size:1">
          <pre className={`tab-size:1 ${typographyFrameClassName} w:[380px] max-w:full font-family:mono overflow-x:auto`}>{"name\tvalue\nfoo\tbar"}</pre>
        </LabeledSample>
        <LabeledSample label="tab-size:2">
          <pre className={`tab-size:2 ${typographyFrameClassName} w:[380px] max-w:full font-family:mono overflow-x:auto`}>{"name\tvalue\nfoo\tbar"}</pre>
        </LabeledSample>
        <LabeledSample label="tab-size:4">
          <pre className={`tab-size:4 ${typographyFrameClassName} w:[380px] max-w:full font-family:mono overflow-x:auto`}>{"name\tvalue\nfoo\tbar"}</pre>
        </LabeledSample>
        <LabeledSample label="tab-size:8">
          <pre className={`tab-size:8 ${typographyFrameClassName} w:[380px] max-w:full font-family:mono overflow-x:auto`}>{"name\tvalue\nfoo\tbar"}</pre>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LetterSpacingDemo() {
  const rows = rowsFor("letter-spacing", letterSpacingGuidance);
  return (
    <GuidedTypographyDemo title="letter-spacing" intro="Controls space between individual letters." note="Theme letter-spacing steps are explicit scale choices: some are neutral or tighter, not guaranteed extra tracking." rows={rows}>
      <div className={demoSampleGridClassName}>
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
    <GuidedTypographyDemo
      title="word-spacing"
      intro="Adjusts the additional space inserted between words. Use `word-spacing:*` to tighten or loosen copy without changing letter spacing or the font's own glyph metrics."
      note="Theme word-spacing steps can tighten, stay neutral, or loosen; use explicit arbitrary values when the direction must be guaranteed."
      rows={rows}
    >
      <div className={demoSampleGridClassName}>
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
      <div className={demoSampleGridClassName}>
        <TextSample label="line-height:none" className="line-height:none" layoutClassName="w:[240px]">
          {textBlock}
        </TextSample>
        <TextSample label="line-height:3x" className="line-height:3x" layoutClassName="w:[240px]">
          {textBlock}
        </TextSample>
        <TextSample label="line-height:6x" className="line-height:6x" layoutClassName="w:[240px]">
          {textBlock}
        </TextSample>
        <TextSample label="line-height:9x" className="line-height:9x" layoutClassName="w:[240px]">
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
        <div className={demoSampleGridClassName}>
          <LineClampSample label="line-clamp:none" className="line-clamp:none">
            {textBlock} {textBlock}
          </LineClampSample>
        </div>
      </DemoSection>

      <DemoSection label="Multi-line clamps" note="Numeric values keep a preview to a fixed number of visible lines.">
        <div className={demoSampleGridClassName}>
          <LineClampSample label="line-clamp:1" className="line-clamp:1">
            {textBlock} {textBlock}
          </LineClampSample>
          <LineClampSample label="line-clamp:3" className="line-clamp:3">
            {textBlock} {textBlock}
          </LineClampSample>
        </div>
      </DemoSection>

      <DemoSection label="Single-line shortcut" note="text-overflow:truncate is the one-line overflow shortcut; use it when the desired clamp is exactly one inline line.">
        <div className={demoSampleGridClassName}>
          <LineClampSample label="text-overflow:truncate" className="text-overflow:truncate">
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
      <div className={demoSampleGridClassName}>
        <div data-line-grid-source="create" className="line-grid:create">
          <GridRhythmSample label="line-grid:match-parent" className="line-grid:match-parent line-height:4x">
            <p>match-parent follows the surrounding baseline rhythm.</p>
            <p>Descendant lines stay on the inherited grid.</p>
          </GridRhythmSample>
        </div>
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
      <div className={demoSampleGridClassName}>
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
      <div className={demoSampleGridClassName}>
        <GridRhythmSample label="box-snap:none" className="line-grid:create line-height:3x">
          <section className={`box-snap:none ${rhythmBlockClassName}`}>no block snapping</section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:block-start" className="line-grid:create line-height:3x">
          <section className={`box-snap:block-start ${rhythmBlockClassName}`}>start edge snaps</section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:center" className="line-grid:create line-height:3x">
          <section className={`box-snap:center ${rhythmBlockClassName}`}>block is centered on rhythm</section>
        </GridRhythmSample>
        <GridRhythmSample label="box-snap:first-baseline" className="line-grid:create line-height:3x">
          <section className={`box-snap:first-baseline ${rhythmBlockClassName}`}>first baseline aligns</section>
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
      <div className={demoSampleGridClassName}>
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
      <div className={demoSampleGridClassName}>
        <BlockStepSample label="block-step-insert:margin-box" className="block-step-size:6 block-step-insert:margin-box">
          extra space outside the border
        </BlockStepSample>
        <BlockStepSample label="block-step-insert:padding-box" className="block-step-size:6 block-step-insert:padding-box">
          extra space inside the border
        </BlockStepSample>
        <BlockStepSample label="block-step-insert:content-box" className="block-step-size:6 block-step-insert:content-box">
          content box absorbs the step
        </BlockStepSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepAlignDemo() {
  const rows = rowsFor("block-step-align", blockStepAlignGuidance);
  return (
    <GuidedTypographyDemo title="block-step-align" intro="Chooses which side receives extra block rhythm space." note="Start and end are logical sides, so they follow the writing mode rather than fixed physical top or bottom." rows={rows}>
      <BrowserGatedCssNote property="block-step-align" value="center" effect="guaranteed live block-step alignment" />
      <div className={demoSampleGridClassName}>
        <BlockStepSample label="block-step-align:start" className="block-step-size:6 block-step-align:start">
          space lands after the block
        </BlockStepSample>
        <BlockStepSample label="block-step-align:center" className="block-step-size:6 block-step-align:center">
          space splits around the block
        </BlockStepSample>
        <BlockStepSample label="block-step-align:end" className="block-step-size:6 block-step-align:end">
          space lands before the block
        </BlockStepSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepRoundDemo() {
  const rows = rowsFor("block-step-round", blockStepRoundGuidance);
  return (
    <GuidedTypographyDemo title="block-step-round" intro="Chooses how a block rounds to the nearest rhythm step." note="Most layouts use up to avoid clipping; down and nearest are explicit when the design can tolerate shrinking." rows={rows}>
      <BrowserGatedCssNote property="block-step-round" value="nearest" effect="guaranteed live block-step rounding" />
      <div className={demoSampleGridClassName}>
        <BlockStepSample label="block-step-round:up" className="block-step-size:6 block-step-round:up">
          grow to the next step
        </BlockStepSample>
        <BlockStepSample label="block-step-round:down" className="block-step-size:6 block-step-round:down">
          shrink to a step
        </BlockStepSample>
        <BlockStepSample label="block-step-round:nearest" className="block-step-size:6 block-step-round:nearest">
          choose the closest step
        </BlockStepSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function BlockStepDemo() {
  const rows = rowsFor("block-step", blockStepGuidance);
  return (
    <GuidedTypographyDemo
      title="block-step"
      intro="Use the bare class for the project default, or pass a complete block-step shorthand through brackets or a CSS variable."
      note="The bare class emits block-step:1lh. Use `:[…]` or `:$value` for a complete shorthand, and focused longhands when one part needs to cascade independently."
      rows={rows}
    >
      <BrowserGatedCssNote property="block-step" value="1lh" effect="guaranteed live one-line-height block rhythm" />
      <div className={demoSampleGridClassName}>
        <BlockStepSample label="block-step" className="block-step">
          TeaCSS project default one-line-height rhythm step
        </BlockStepSample>
        <BlockStepSample label="block-step:[24px_padding-box_start_nearest]" className="block-step:[24px_padding-box_start_nearest]">
          explicit size, insertion box, alignment, and rounding
        </BlockStepSample>
        <BlockStepSample label="block-step:$value" className="block-step:$value" style={{ "--value": "24px padding-box start nearest" } as CSSProperties}>
          complete block rhythm shorthand from --value
        </BlockStepSample>
      </div>
    </GuidedTypographyDemo>
  );
}

export function LineHeightStepDemo() {
  const rows = rowsFor("line-height-step", lineHeightStepGuidance);
  return (
    <GuidedTypographyDemo title="line-height-step" intro="Rounds line boxes up to a fixed vertical rhythm step." note="This is the line-box side of CSS Rhythm; block-step handles block interruptions around the text." rows={rows}>
      <BrowserGatedCssNote property="line-height-step" value="24px" effect="guaranteed live line-box step rounding" />
      <div className={demoSampleGridClassName}>
        <GridRhythmSample label="line-height-step:0" className="line-height-step:0 line-height:3x" layoutClassName="w:[240px]">
          <p>{textBlock}</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-height-step:6" className="line-height-step:6 line-height:3x" layoutClassName="w:[240px]">
          <p>{textBlock}</p>
        </GridRhythmSample>
        <GridRhythmSample label="line-height-step:24px" className="line-height-step:24px line-height:3x" layoutClassName="w:[240px]">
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
      <BrowserGatedCssNote property="initial-letter" value="2" effect="identical drop-cap geometry across engines" />
      <div className={demoSampleGridClassName}>
        <TextSample label="initial-letter:normal" className="initial-letter:normal" layoutClassName="w:[280px]">
          This paragraph starts normally.
        </TextSample>
        <LabeledSample label="initial-letter:2">
          <p className={`${typographyFrameClassName} w:[280px] max-w:full`}>
            <span className={`initial-letter:2 ${initialLetterClassName}`}>T</span>
            his paragraph opens with a two-line drop cap.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter:[2_1]">
          <p className={`${typographyFrameClassName} w:[280px] max-w:full`}>
            <span className={`initial-letter:[2_1] ${initialLetterClassName}`}>O</span>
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
      <div className={demoSampleGridClassName}>
        <LabeledSample label="vertical-align:baseline">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:baseline ${inlineComparisonChipClassName}`}>baseline</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:sub">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:sub ${inlineComparisonChipClassName}`}>sub</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:super">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:super ${inlineComparisonChipClassName}`}>super</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:text-top">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:text-top ${inlineComparisonChipClassName}`}>text-top</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:text-bottom">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:text-bottom ${inlineComparisonChipClassName}`}>text-bottom</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:middle">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:middle ${inlineComparisonChipClassName}`}>middle</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:top">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:top ${inlineComparisonChipClassName}`}>top</span> base
          </p>
        </LabeledSample>
        <LabeledSample label="vertical-align:bottom">
          <p className={inlineComparisonClassName}>
            base <span className={`vertical-align:bottom ${inlineComparisonChipClassName}`}>bottom</span> base
          </p>
        </LabeledSample>
      </div>
    </GuidedTypographyDemo>
  );
}

function SvgBaselineSample({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <LabeledSample label={label}>
      <svg viewBox="0 0 260 86" role="img" aria-label={label} className={`${typographyFrameClassName} d:block w:[260px] h:[86px] max-w:full`}>
        <line x1="14" x2="246" y1="48" y2="48" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
        <text x="22" y="48" className="font-size:[12px] fill-color:current opacity:70">
          baseline
        </text>
        <text className={`${className} font-size:[28px] fill-color:current font-weight:7x`} x="118" y="48">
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
      <div className={demoSampleGridClassName}>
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
      <BrowserGatedCssNote property="baseline-source" value="first" effect="a guaranteed first-versus-last inline-block baseline difference" />
      <div className={demoSampleGridClassName}>
        <BaselineSourceSample label="baseline-source:auto" className="baseline-source:auto" />
        <BaselineSourceSample label="baseline-source:first" className="baseline-source:first" />
        <BaselineSourceSample label="baseline-source:last" className="baseline-source:last" />
      </div>
    </GuidedTypographyDemo>
  );
}

export function AlignmentBaselineDemo() {
  const rows = rowsFor("alignment-baseline", alignmentBaselineGuidance);
  return (
    <GuidedTypographyDemo title="alignment-baseline" intro="Chooses which baseline of this inline box aligns to its context." note="Use alignment-baseline when vertical-align's shorthand value needs to be split into explicit longhands." rows={rows}>
      <div className={demoSampleGridClassName}>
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
      <div className={demoSampleGridClassName}>
        <LabeledSample label="baseline-shift:sub">
          <p className={inlineComparisonClassName}>
            H<span className={`baseline-shift:sub ${inlineComparisonChipClassName}`}>2</span>O
          </p>
        </LabeledSample>
        <LabeledSample label="baseline-shift:super">
          <p className={inlineComparisonClassName}>
            x<span className={`baseline-shift:super ${inlineComparisonChipClassName}`}>2</span>
          </p>
        </LabeledSample>
        <LabeledSample label="baseline-shift:10px">
          <p className={inlineComparisonClassName}>
            base <span className={`baseline-shift:10px ${inlineComparisonChipClassName}`}>10px</span> base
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
      <div className={demoSampleGridClassName}>
        <InlineMetricSample label="line-fit-edge:leading" className="line-fit-edge:leading" />
        <InlineMetricSample label="line-fit-edge:text" className="line-fit-edge:text" />
        <InlineMetricSample label="line-fit-edge:[cap_alphabetic]" className="line-fit-edge:[cap_alphabetic]" />
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextBoxTrimDemo() {
  const rows = rowsFor("text-box-trim", textBoxTrimGuidance);
  return (
    <GuidedTypographyDemo title="text-box-trim" intro="Trims leading space from the start or end of a text box." note="Pair text-box-trim with text-box-edge when box edges need to hug the visible text metrics." rows={rows}>
      <BrowserGatedCssNote property="text-box-trim" value="trim-both" effect="identical live leading trimming in every engine" />
      <div className={demoSampleGridClassName}>
        <TextMetricBlockSample label="text-box-trim:none" className="text-box-trim:none" />
        <TextMetricBlockSample label="text-box-trim:trim-start" className="text-box-trim:trim-start" />
        <TextMetricBlockSample label="text-box-trim:trim-both" className="text-box-trim:trim-both" />
      </div>
    </GuidedTypographyDemo>
  );
}

export function TextBoxEdgeDemo() {
  const rows = rowsFor("text-box-edge", textBoxEdgeGuidance);
  return (
    <GuidedTypographyDemo title="text-box-edge" intro="Chooses the font metric used when text-box trimming runs." note="The current W3C grammar uses bracket values for two-part text-edge pairs such as cap alphabetic." rows={rows}>
      <BrowserGatedCssNote property="text-box-edge" value="cap alphabetic" effect="identical live metric-edge trimming in every engine" />
      <div className={demoSampleGridClassName}>
        <TextMetricBlockSample label="text-box-edge:auto" className="text-box-edge:auto text-box-trim:trim-both" />
        <TextMetricBlockSample label="text-box-edge:text" className="text-box-edge:text text-box-trim:trim-both" />
        <TextMetricBlockSample label="text-box-edge:[cap_alphabetic]" className="text-box-edge:[cap_alphabetic] text-box-trim:trim-both" />
      </div>
    </GuidedTypographyDemo>
  );
}

export function InlineSizingDemo() {
  const rows = rowsFor("inline-sizing", inlineSizingGuidance);
  return (
    <GuidedTypographyDemo title="inline-sizing" intro="Chooses how an inline box contributes to line height." note="Inline sizing is a draft control for whether the inline box keeps normal metrics or stretches to the line box." rows={rows}>
      <BrowserGatedCssNote property="inline-sizing" value="stretch" effect="a guaranteed live inline sizing effect" />
      <div className={demoSampleGridClassName}>
        <InlineSizingSample label="inline-sizing:normal" className="inline-sizing:normal" />
        <InlineSizingSample label="inline-sizing:stretch" className="inline-sizing:stretch" />
      </div>
    </GuidedTypographyDemo>
  );
}

export function InitialLetterAlignDemo() {
  const rows = rowsFor("initial-letter-align", initialLetterAlignGuidance);
  return (
    <GuidedTypographyDemo title="initial-letter-align" intro="Chooses the metrics used to align a CSS initial letter." note="Different scripts need different over and under alignment points, so this longhand keeps that decision explicit." rows={rows}>
      <BrowserGatedCssNote property="initial-letter-align" value="alphabetic" effect="guaranteed live initial-letter alignment" />
      <div className={demoSampleGridClassName}>
        <LabeledSample label="initial-letter-align:alphabetic">
          <p className={`${typographyFrameClassName} w:[280px] max-w:full`}>
            <span className={`initial-letter:2 initial-letter-align:alphabetic ${initialLetterClassName}`}>A</span>
            lphabetic alignment fits Latin drop caps.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-align:ideographic">
          <p className={`${typographyFrameClassName} w:[280px] max-w:full`} lang="ja">
            <span className={`initial-letter:2 initial-letter-align:ideographic ${initialLetterClassName}`}>字</span>
            形に合わせて和文の頭文字を配置します。
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-align:border-box">
          <p className={`${typographyFrameClassName} w:[280px] max-w:full`}>
            <span className={`initial-letter:2 initial-letter-align:border-box ${initialLetterClassName} border-width:1 border-style:solid border-color:current`}>B</span>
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
      <div className={demoSampleGridClassName}>
        <LabeledSample label="initial-letter-wrap:none">
          <p className={`${typographyFrameClassName} w:[290px] max-w:full`}>
            <span className={`initial-letter:3 initial-letter-wrap:none ${wrappedInitialLetterClassName}`}>A</span>
            rectangular exclusion keeps the following lines aligned to the margin edge.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-wrap:all">
          <p className={`${typographyFrameClassName} w:[290px] max-w:full`}>
            <span className={`initial-letter:3 initial-letter-wrap:all ${wrappedInitialLetterClassName}`}>A</span>
            contour wrapping lets every impacted line approach the glyph outline.
          </p>
        </LabeledSample>
        <LabeledSample label="initial-letter-wrap:-40%">
          <p className={`${typographyFrameClassName} w:[290px] max-w:full`}>
            <span className={`initial-letter:3 initial-letter-wrap:-40% ${wrappedInitialLetterClassName}`}>V</span>a percentage offset can tune the contour fallback around a particular glyph.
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
      <div className={demoSampleGridClassName}>
        <LabeledSample label="direction:ltr">
          <div className={`direction:ltr ${typographyFrameClassName} w:[380px] max-w:full`}>
            <span className={chipClassName}>1</span> <span className={chipClassName}>2</span> <span className={chipClassName}>3</span>
          </div>
        </LabeledSample>
        <LabeledSample label="direction:rtl">
          <div className={`direction:rtl ${typographyFrameClassName} w:[380px] max-w:full`}>
            <span className={chipClassName}>1</span> <span className={chipClassName}>2</span> <span className={chipClassName}>3</span>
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
      <div className={demoSampleGridClassName}>
        <TextSample label="writing-mode:horizontal-tb" className="writing-mode:horizontal-tb">
          horizontal text
        </TextSample>
        <TextSample label="writing-mode:vertical-rl" className="writing-mode:vertical-rl" layoutClassName="h:[140px]" lang="ja">
          縦書きは右から左へ進みます
        </TextSample>
        <TextSample label="writing-mode:vertical-lr" className="writing-mode:vertical-lr" layoutClassName="h:[140px]" lang="ja">
          縦書きは左から右へ進みます
        </TextSample>
        <TextSample label="writing-mode:sideways-rl" className="writing-mode:sideways-rl" layoutClassName="h:[140px]">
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
      <div className={demoSampleGridClassName}>
        <TextSample label="text-combine-upright:none" className="writing-mode:vertical-rl text-combine-upright:none" layoutClassName="h:[140px]" lang="ja">
          令和25年
        </TextSample>
        <TextSample label="text-combine-upright:all" className="writing-mode:vertical-rl" layoutClassName="h:[140px]" lang="ja">
          令和<span className="text-combine-upright:all">25</span>年
        </TextSample>
        <TextSample label="text-combine-upright:digits" className="writing-mode:vertical-rl" layoutClassName="h:[140px]" lang="ja">
          令和<span className="text-combine-upright:digits">25</span>年
        </TextSample>
      </div>
    </GuidedTypographyDemo>
  );
}

function genericTypographyGuidance(property: string, value: string) {
  const supportedValue = supportedValueGuidance(property, value);
  if (supportedValue) return supportedValue;
  return `Sets ${property} to ${value.replaceAll("-", " ")}.`;
}

type SimpleTypographySample = {
  label: string;
  className: string;
  children: ReactNode;
  layoutClassName?: string;
  lang?: string;
  target?: "block" | "inline";
  before?: ReactNode;
  after?: ReactNode;
};

export function SimpleTypographyDemo({ property, intro, note, samples, supportNote }: { property: string; intro: ReactNode; note: ReactNode; samples: readonly SimpleTypographySample[]; supportNote?: { value: string; effect?: ReactNode } }) {
  const rows = rowsFor(property, (value) => genericTypographyGuidance(property, value));
  return (
    <GuidedTypographyDemo title={property} intro={intro} note={note} rows={rows}>
      {supportNote ? <BrowserGatedCssNote property={property} value={supportNote.value} effect={supportNote.effect} /> : null}
      <div className={demoSampleGridClassName}>
        {samples.map((sample) => (
          <TextSample key={sample.label} label={sample.label} className={sample.className} layoutClassName={sample.layoutClassName} lang={sample.lang} target={sample.target} before={sample.before} after={sample.after}>
            {sample.children}
          </TextSample>
        ))}
      </div>
    </GuidedTypographyDemo>
  );
}
