import { type CSSProperties, Fragment, type ReactNode } from "react";
import { type CssWideKeyword, cssWideKeywordGuidance, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { type RuleReferenceGroup, type RuleReferenceSubgroup, type RuleTokenGroup, type RuleTokenRow, ruleFrame, ruleMono, rulePreviewRow } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { rowsByTokenValue, tokenGroupsByTokenValue, tokenValueFromClassName } from "../_shared/tokenReferenceRows";

const track: CSSProperties = { ...ruleFrame, padding: 8, overflow: "hidden" };
const previewGrid: CSSProperties = { display: "grid", gap: 8 };
const previewColumns: CSSProperties = { ...rulePreviewRow, alignItems: "flex-start" };
const previewLabel: CSSProperties = { fontFamily: ruleMono, fontSize: 12.5, color: "#0f766e", whiteSpace: "nowrap" };
const sampleRow: CSSProperties = { display: "grid", gap: 10, alignItems: "center" };
const sampleColumn: CSSProperties = { display: "grid", gap: 6, justifyItems: "center" };
const horizontalRail: CSSProperties = { ...ruleFrame, minHeight: 38, padding: 6, display: "flex", alignItems: "center", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const horizontalBar: CSSProperties = { display: "inline-grid", alignItems: "center", blockSize: 24, paddingInline: 4, background: "#0f766e", color: "#fff", fontFamily: ruleMono, fontSize: 10, lineHeight: 1, whiteSpace: "nowrap", boxSizing: "border-box", overflow: "hidden" };
const verticalRail: CSSProperties = { ...ruleFrame, inlineSize: 74, blockSize: 136, padding: 6, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const verticalBar: CSSProperties = { display: "block", inlineSize: 42, background: "#0f766e", boxSizing: "border-box", overflow: "hidden" };
const clippedFill: CSSProperties = { backgroundImage: "repeating-linear-gradient(180deg, #0f766e 0 10px, #0d9488 10px 20px)" };
const sizingReferencePreview: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3 };
const sizingReferencePreviewChip: CSSProperties = { fontFamily: ruleMono, fontSize: 10.5, lineHeight: 1.3, color: "#fff", background: "#0f766e", padding: "1px 5px" };
const sizingExamplesCss = `
[data-sizing-example-samples] {
  min-width: 0;
}
`;

const sizeContainerScaleValues = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
const sizeSpacingScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const sizeThemeValues = [...sizeContainerScaleValues, ...sizeSpacingScaleValues] as const;
const sizeNumericLengthValues = ["0", "0.5", "1/2", "10", "10px"] as const;
const sizeBaseCssKeywordValues = ["auto", "stretch"] as const;
const sizeMaxOnlyCssKeywordValues = ["none"] as const;
const sizeCssKeywordValues = [...sizeBaseCssKeywordValues, ...sizeMaxOnlyCssKeywordValues] as const;
const sizeAliasValues = ["full", "min", "max", "fit"] as const;
const sizeViewportValues = ["screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh"] as const;
const sizeVariableAndArbitraryValues = ["$value", "[2px]", "$x|2px"] as const;
const sizeSupportedFormValues = [...sizeNumericLengthValues, ...sizeAliasValues, ...sizeViewportValues, ...sizeVariableAndArbitraryValues] as const;
const sizeOtherValues = [...sizeNumericLengthValues, ...sizeBaseCssKeywordValues, ...sizeAliasValues, ...sizeViewportValues, ...sizeVariableAndArbitraryValues] as const;
const minIntrinsicSizingRows: RuleTokenRow[] = [
  { className: "min-intrinsic-sizing:legacy", css: "min-intrinsic-sizing:legacy;" },
  { className: "min-intrinsic-sizing:zero-if-scroll", css: "min-intrinsic-sizing:zero-if-scroll;" },
  { className: "min-intrinsic-sizing:zero-if-extrinsic", css: "min-intrinsic-sizing:zero-if-extrinsic;" },
  { className: "min-intrinsic-sizing:$value", css: "min-intrinsic-sizing:var(--value);" },
  { className: "min-intrinsic-sizing:inherit", css: "min-intrinsic-sizing:inherit;" },
  { className: "min-intrinsic-sizing:initial", css: "min-intrinsic-sizing:initial;" },
  { className: "min-intrinsic-sizing:revert", css: "min-intrinsic-sizing:revert;" },
  { className: "min-intrinsic-sizing:revert-layer", css: "min-intrinsic-sizing:revert-layer;" },
  { className: "min-intrinsic-sizing:unset", css: "min-intrinsic-sizing:unset;" },
  { className: "min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]", css: "min-intrinsic-sizing:zero-if-scroll zero-if-extrinsic;" },
];
const interpolateSizeRows: RuleTokenRow[] = [
  { className: "interpolate-size:numeric-only", css: "interpolate-size:numeric-only;" },
  { className: "interpolate-size:allow-keywords", css: "interpolate-size:allow-keywords;" },
  { className: "interpolate-size:$value", css: "interpolate-size:var(--value);" },
  { className: "interpolate-size:[allow-keywords]", css: "interpolate-size:allow-keywords;" },
  { className: "interpolate-size:inherit", css: "interpolate-size:inherit;" },
  { className: "interpolate-size:initial", css: "interpolate-size:initial;" },
  { className: "interpolate-size:revert", css: "interpolate-size:revert;" },
  { className: "interpolate-size:revert-layer", css: "interpolate-size:revert-layer;" },
  { className: "interpolate-size:unset", css: "interpolate-size:unset;" },
];
const minIntrinsicSizingKeywordValues = ["legacy", "zero-if-scroll", "zero-if-extrinsic"] as const;
const minIntrinsicSizingSupportedFormValues = ["$value", "[zero-if-scroll_zero-if-extrinsic]"] as const;
const interpolateSizeKeywordValues = ["numeric-only", "allow-keywords"] as const;
const interpolateSizeSupportedFormValues = ["$value", "[allow-keywords]"] as const;

type SizeAxis = "w" | "h";
type SizeValue = (typeof sizeThemeValues)[number] | (typeof sizeOtherValues)[number] | (typeof sizeMaxOnlyCssKeywordValues)[number] | CssWideKeyword;
type SizeDeclaration = { property: string; axis: SizeAxis };

function isCssWideKeyword(value: string): value is CssWideKeyword {
  return (cssWideKeywords as readonly string[]).includes(value);
}

function sizeValueCss(value: SizeValue, axis: SizeAxis) {
  if (isCssWideKeyword(value)) return value;
  if (/^\d+c$/.test(value)) return `var(--container-${value})`;
  if (/^\d+x$/.test(value)) return `var(--spacing-${value})`;
  if (value === "0" || value === "0.5" || value === "10") return `calc(var(--spacing) * ${value})`;
  if (value === "1/2") return "50%";
  if (value === "10px") return "10px";
  if (value === "auto" || value === "stretch" || value === "none") return value;
  if (value === "full") return "100%";
  if (value === "screen") return axis === "w" ? "100vw" : "100vh";
  if (value === "min" || value === "max" || value === "fit") return `${value}-content`;
  if (value === "$value") return "var(--value)";
  if (value === "$x|2px") return "var(--x, 2px)";
  if (value === "[2px]") return "2px";
  return `100${value}`;
}

function sizeRow(prefix: string, declarations: readonly SizeDeclaration[], value: SizeValue): RuleTokenRow {
  return {
    className: `${prefix}:${value}`,
    css: declarations.map((declaration) => declaration.property + ":" + sizeValueCss(value, declaration.axis) + ";").join(""),
  };
}

function sizeGroup(title: string, prefix: string, declarations: readonly SizeDeclaration[], allowNone = false): RuleTokenGroup {
  const values: SizeValue[] = [...sizeThemeValues, ...sizeOtherValues, ...cssWideKeywords];
  if (allowNone) values.push("none");
  return { title, rows: values.map((value) => sizeRow(prefix, declarations, value)) };
}

function readableTarget(title: string) {
  return title.replaceAll("-", " ");
}

function sizeValueGuidance(value: string, target: string) {
  if (isCssWideKeyword(value)) return cssWideKeywordGuidance(target, value);
  if (/^\d+c$/.test(value)) return `Sets ${target} from the container size scale ${value}.`;
  if (/^\d+x$/.test(value)) return `Sets ${target} from the spacing scale ${value}.`;
  if (value === "0") return `Sets ${target} to zero.`;
  if (value === "0.5") return `Sets ${target} to half of the base spacing unit.`;
  if (value === "1/2") return `Sets ${target} to half of the containing block.`;
  if (/^\d+$/.test(value)) return `Sets ${target} to ${value} times the base spacing unit.`;
  if (/^\d+px$/.test(value)) return `Sets ${target} to the fixed pixel length ${value}.`;
  if (value === "auto") return `Lets the browser calculate ${target}.`;
  if (value === "full") return `Sets ${target} to 100% of the available parent size.`;
  if (value === "screen") return `Sets ${target} to the corresponding full viewport size.`;
  if (value === "dvw" || value === "dvh") return `Uses the dynamic viewport ${value.endsWith("w") ? "width" : "height"} unit, which follows browser UI changes.`;
  if (value === "lvw" || value === "lvh") return `Uses the large viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "svw" || value === "svh") return `Uses the small viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "min") return `Fits ${target} to the smallest content-based size.`;
  if (value === "max") return `Fits ${target} to the preferred unwrapped content size.`;
  if (value === "fit") return `Fits ${target} to content while respecting available space.`;
  if (value === "stretch") return `Stretches ${target} across the available space where supported.`;
  if (value === "$value") return `Reads ${target} from the CSS variable --value.`;
  if (value === "$x|2px") return `Reads ${target} from --x and falls back to 2px when the variable is unset.`;
  if (value === "[2px]") return `Uses an arbitrary exact ${target} value of 2px.`;
  if (value === "none") return `Removes the ${target} limit.`;
  return `Sets ${target} to ${value}.`;
}

function sizingReferenceSectionsForValues(groups: readonly RuleTokenGroup[], values: readonly string[]): RuleReferenceSubgroup[] {
  return tokenGroupsByTokenValue(groups, values).map((group) => {
    const target = readableTarget(group.title);
    return {
      title: group.title,
      dataValue: group.title,
      rows: group.rows.map((row) => ({
        className: row.className,
        css: row.css,
        guidance: sizeValueGuidance(tokenValueFromClassName(row.className), target),
      })),
    };
  });
}

function SizingReferencePreview({ labels }: { labels: readonly string[] }) {
  return (
    <div style={sizingReferencePreview}>
      {labels.map((label, index) => (
        <code key={`${label}-${index}`} style={sizingReferencePreviewChip}>
          {label}
        </code>
      ))}
    </div>
  );
}

function sizingReferenceGroups(groups: readonly RuleTokenGroup[]): RuleReferenceGroup[] {
  if (groups.length === 0) return [];

  const definitions: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      preview: <SizingReferencePreview labels={["1c", "...", "9c", "1x", "...", "9x"]} />,
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeThemeValues),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      preview: <SizingReferencePreview labels={["auto", "stretch", "none"]} />,
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeCssKeywordValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      preview: <SizingReferencePreview labels={["0", "full", "screen", "$value", "[2px]"]} />,
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeSupportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      preview: <SizingReferencePreview labels={["inherit", "initial", "unset"]} />,
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, cssWideKeywords),
    },
  ];

  return definitions.filter((definition) => definition.sections?.some((section) => section.rows.length > 0));
}

function keywordSizingGuidance(property: string, value: string) {
  if (isCssWideKeyword(value)) return cssWideKeywordGuidance(property, value);
  if (value === "$value") return `Reads ${property} from the CSS variable --value.`;
  if (value.startsWith("[") && value.endsWith("]")) return `Uses an arbitrary ${property} value; underscores inside brackets become spaces.`;
  if (property === "interpolate-size" && value === "numeric-only") return "Keeps interpolation numeric-only, so intrinsic size keywords do not animate.";
  if (property === "interpolate-size" && value === "allow-keywords") return "Allows supported intrinsic size keywords to participate in interpolation.";
  if (property === "min-intrinsic-sizing" && value === "legacy") return "Uses the legacy minimum intrinsic sizing behavior.";
  if (property === "min-intrinsic-sizing" && value === "zero-if-scroll") return "Lets scroll-container conditions reduce minimum intrinsic sizing to zero.";
  if (property === "min-intrinsic-sizing" && value === "zero-if-extrinsic") return "Lets extrinsic sizing conditions reduce minimum intrinsic sizing to zero.";
  return `Sets ${property} to ${value}.`;
}

function keywordReferenceRowsForValues(property: string, rows: readonly RuleTokenRow[], values: readonly string[]) {
  return rowsByTokenValue(rows, values).map((row) => ({
    className: row.className,
    css: row.css,
    guidance: keywordSizingGuidance(property, tokenValueFromClassName(row.className)),
  }));
}

function keywordSizingReferenceGroups(property: string, rows: readonly RuleTokenRow[], keywordValues: readonly string[], supportedFormValues: readonly string[] = []): RuleReferenceGroup[] {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      preview: <SizingReferencePreview labels={keywordValues.slice(0, 3)} />,
      rows: keywordReferenceRowsForValues(property, rows, keywordValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      preview: <SizingReferencePreview labels={supportedFormValues} />,
      rows: keywordReferenceRowsForValues(property, rows, supportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      preview: <SizingReferencePreview labels={["inherit", "initial", "unset"]} />,
      rows: keywordReferenceRowsForValues(property, rows, cssWideKeywords),
    },
  ];

  return groups.filter((group) => group.rows.length > 0);
}

function PreviewLabel({ children }: { children: string }) {
  return <code style={previewLabel}>{children}</code>;
}

function HorizontalSizeSample({ className, baseStyle }: { className: string; baseStyle?: CSSProperties }) {
  return (
    <div style={sampleRow}>
      <div style={horizontalRail}>
        <span className={className} style={{ ...horizontalBar, ...baseStyle }}>
          {className}
        </span>
      </div>
    </div>
  );
}

function VerticalSizeSample({ className, baseStyle }: { className: string; baseStyle?: CSSProperties }) {
  return (
    <div style={sampleColumn}>
      <PreviewLabel>{className}</PreviewLabel>
      <div style={verticalRail}>
        <span className={className} style={{ ...verticalBar, ...baseStyle }} />
      </div>
    </div>
  );
}

type SizingExampleGroup = CoreExampleGroup<ReactNode>;

function sizingExample(title: ReactNode, note: ReactNode, sample: ReactNode): SizingExampleGroup {
  return { title, note, samples: [sample] };
}

function sizingExampleTitle(label: string, title: ReactNode = "representative values") {
  if (!title) return label;
  return (
    <>
      {label} {title}
    </>
  );
}

function SizingExamplesSection({ groups }: { groups: readonly SizingExampleGroup[] }) {
  return (
    <>
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-sizing-example-list"
        renderSamples={(group) => (
          <div data-sizing-example-samples="">
            {group.samples.map((sample, index) => (
              <Fragment key={index}>{sample}</Fragment>
            ))}
          </div>
        )}
        rowAttribute="data-sizing-example-row"
      />
      <style>{sizingExamplesCss}</style>
    </>
  );
}

const sizingReferenceNote = "Complete list of theme size tokens, CSS sizing keywords, supported TeaCSS forms, and global keywords. Open when you need the full generated surface.";
const keywordSizingReferenceNote = "Complete list of CSS sizing keywords, supported TeaCSS forms, and global keywords. Open when you need the full generated surface.";

function SizingPage({ title, intro, groups, exampleGroups }: { title: string; intro: ReactNode; groups: readonly RuleTokenGroup[]; exampleGroups: readonly SizingExampleGroup[] }) {
  const anchorPrefix = title.replace(/[^a-z0-9]+/g, "-");
  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={`Each example focuses on representative ${title} authoring forms, with the complete token surface grouped below.`}
      reference={<TokenReferenceGroups groups={sizingReferenceGroups(groups)} anchorPrefix={anchorPrefix} groupDataAttribute="data-family" />}
      referenceNote={sizingReferenceNote}
    >
      <SizingExamplesSection groups={exampleGroups} />
    </DemoCanvasWithReference>
  );
}

const keywordSampleGrid: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "stretch" };
const keywordSampleCard: CSSProperties = { ...ruleFrame, display: "grid", alignContent: "center", gap: 8, minHeight: 76, minWidth: 176, padding: 12, background: "color-mix(in oklab, currentColor 3%, transparent)" };
const keywordSampleSubject: CSSProperties = { display: "inline-grid", placeItems: "center", minHeight: 32, padding: "5px 9px", background: "#0f766e", color: "#fff", fontFamily: ruleMono, fontSize: 12, lineHeight: 1.2, textAlign: "center" };

function KeywordSizingSamples({ rows }: { rows: readonly RuleTokenRow[] }) {
  return (
    <div style={keywordSampleGrid}>
      {rows.map((row) => (
        <div key={row.className} style={keywordSampleCard}>
          <code style={previewLabel}>{row.className}</code>
          <span className={row.className} style={keywordSampleSubject}>
            {tokenValueFromClassName(row.className)}
          </span>
        </div>
      ))}
    </div>
  );
}

function KeywordSizingPage({
  title,
  intro,
  label,
  note,
  rows,
  keywordValues,
  supportedFormValues = [],
  sampleRows,
}: {
  title: string;
  intro: ReactNode;
  label: string;
  note: ReactNode;
  rows: readonly RuleTokenRow[];
  keywordValues: readonly string[];
  supportedFormValues?: readonly string[];
  sampleRows: readonly RuleTokenRow[];
}) {
  const anchorPrefix = title.replace(/[^a-z0-9]+/g, "-");
  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={`Each example focuses on representative ${title} keyword forms, with the complete token surface grouped below.`}
      reference={<TokenReferenceGroups groups={keywordSizingReferenceGroups(title, rows, keywordValues, supportedFormValues)} anchorPrefix={anchorPrefix} groupDataAttribute="data-family" />}
      referenceNote={keywordSizingReferenceNote}
    >
      <SizingExamplesSection groups={[sizingExample(sizingExampleTitle(label), note, <KeywordSizingSamples rows={sampleRows} />)]} />
    </DemoCanvasWithReference>
  );
}

function widthValueExample(className: string, note: ReactNode): SizingExampleGroup {
  return sizingExample(
    className,
    note,
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className={className} />
    </div>,
  );
}

function MinWidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="min-w:6x" baseStyle={{ width: 12 }} />
      <HorizontalSizeSample className="min-w:9x" baseStyle={{ width: 12 }} />
    </div>
  );
}

function MaxWidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="max-w:1c" baseStyle={{ width: "100%" }} />
      <HorizontalSizeSample className="max-w:2c" baseStyle={{ width: "100%" }} />
    </div>
  );
}

function HeightPreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="h:4x" />
      <VerticalSizeSample className="h:6x" />
      <VerticalSizeSample className="h:9x" />
    </div>
  );
}

function MinHeightPreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="min-h:6x" baseStyle={{ height: 12 }} />
      <VerticalSizeSample className="min-h:9x" baseStyle={{ height: 12 }} />
    </div>
  );
}

function MaxHeightPreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="max-h:4x overflow:hidden" baseStyle={{ height: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-h:8x overflow:hidden" baseStyle={{ height: 112, ...clippedFill }} />
    </div>
  );
}

function XSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="x-size:1c" />
      <HorizontalSizeSample className="x-size:2c" />
    </div>
  );
}

function YSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="y-size:4x" />
      <VerticalSizeSample className="y-size:8x" />
    </div>
  );
}

function MinXSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="min-x-size:6x" baseStyle={{ inlineSize: 12 }} />
      <HorizontalSizeSample className="min-x-size:9x" baseStyle={{ inlineSize: 12 }} />
    </div>
  );
}

function MaxXSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="max-x-size:1c" baseStyle={{ inlineSize: "100%" }} />
      <HorizontalSizeSample className="max-x-size:2c" baseStyle={{ inlineSize: "100%" }} />
    </div>
  );
}

function MinYSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="min-y-size:6x" baseStyle={{ blockSize: 12 }} />
      <VerticalSizeSample className="min-y-size:9x" baseStyle={{ blockSize: 12 }} />
    </div>
  );
}

function MaxYSizePreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="max-y-size:4x overflow:hidden" baseStyle={{ blockSize: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-y-size:8x overflow:hidden" baseStyle={{ blockSize: 112, ...clippedFill }} />
    </div>
  );
}

const widthGroups = [sizeGroup("width", "w", [{ property: "width", axis: "w" }]), sizeGroup("min-width", "min-w", [{ property: "min-width", axis: "w" }]), sizeGroup("max-width", "max-w", [{ property: "max-width", axis: "w" }], true)];
const heightGroups = [sizeGroup("height", "h", [{ property: "height", axis: "h" }]), sizeGroup("min-height", "min-h", [{ property: "min-height", axis: "h" }]), sizeGroup("max-height", "max-h", [{ property: "max-height", axis: "h" }], true)];
const xSizeGroups = [sizeGroup("inline-size", "x-size", [{ property: "inline-size", axis: "w" }]), sizeGroup("min-inline-size", "min-x-size", [{ property: "min-inline-size", axis: "w" }]), sizeGroup("max-inline-size", "max-x-size", [{ property: "max-inline-size", axis: "w" }], true)];
const ySizeGroups = [sizeGroup("block-size", "y-size", [{ property: "block-size", axis: "h" }]), sizeGroup("min-block-size", "min-y-size", [{ property: "min-block-size", axis: "h" }]), sizeGroup("max-block-size", "max-y-size", [{ property: "max-block-size", axis: "h" }], true)];

export function WidthDemo() {
  return (
    <SizingPage
      title="width"
      intro="Width groups the physical inline-size controls for horizontal writing modes: direct width, lower bound, and upper bound."
      groups={widthGroups}
      exampleGroups={[
        widthValueExample("w:1c", "Sets the actual width from the container size scale before min/max constraints are applied."),
        widthValueExample("w:9x", "Sets the actual width from the spacing scale, useful for fixed rails and compact UI pieces."),
        widthValueExample("w:1/2", "Sets the actual width to half of the available parent size."),
        widthValueExample("w:full", "Sets the actual width to the full available parent size."),
        widthValueExample("w:fit", "Lets the content decide the actual width while still respecting the available space."),
        sizingExample(sizingExampleTitle("min-w:", "sets the minimum width"), "Protects content from becoming too narrow. The element may grow wider, but flex, grid, or viewport changes cannot shrink it below this floor.", <MinWidthPreview />),
        sizingExample(sizingExampleTitle("max-w:", "sets the maximum width"), "Caps growth after the normal width is resolved. Use it for readable text lines, cards, and media that should not stretch across the whole container.", <MaxWidthPreview />),
      ]}
    />
  );
}

export function HeightDemo() {
  return (
    <SizingPage
      title="height"
      intro="Height groups the physical block-size controls for horizontal writing modes: direct height, lower bound, and upper bound."
      groups={heightGroups}
      exampleGroups={[
        sizingExample(sizingExampleTitle("h:"), "Use h: for an explicit physical block size when a region needs a fixed height.", <HeightPreview />),
        sizingExample(sizingExampleTitle("min-h:"), "Use min-h: for stable panels, empty states, and layouts that need a minimum height.", <MinHeightPreview />),
        sizingExample(sizingExampleTitle("max-h:"), "Use max-h: for bounded scroll regions, clipped previews, and content that should stop growing vertically.", <MaxHeightPreview />),
      ]}
    />
  );
}

export function InlineSizeDemo() {
  return (
    <SizingPage
      title="inline-size"
      intro="Inline-size groups the logical inline-size controls, following the element's writing mode."
      groups={xSizeGroups}
      exampleGroups={[
        sizingExample(sizingExampleTitle("x-size:"), "Use x-size: for the element's logical inline size, so the axis follows the writing mode.", <XSizePreview />),
        sizingExample(sizingExampleTitle("min-x-size:"), "Use min-x-size: for a logical inline floor when content must keep enough readable space.", <MinXSizePreview />),
        sizingExample(sizingExampleTitle("max-x-size:"), "Use max-x-size: for a logical inline ceiling when the element should stop expanding.", <MaxXSizePreview />),
      ]}
    />
  );
}

export function BlockSizeDemo() {
  return (
    <SizingPage
      title="block-size"
      intro="Block-size groups the logical block-size controls, following the element's writing mode."
      groups={ySizeGroups}
      exampleGroups={[
        sizingExample(sizingExampleTitle("y-size:"), "Use y-size: for the element's logical block size, so vertical and horizontal writing modes stay predictable.", <YSizePreview />),
        sizingExample(sizingExampleTitle("min-y-size:"), "Use min-y-size: for a logical block floor when a component needs stable depth.", <MinYSizePreview />),
        sizingExample(sizingExampleTitle("max-y-size:"), "Use max-y-size: for a logical block ceiling when overflow or clipping should begin after a limit.", <MaxYSizePreview />),
      ]}
    />
  );
}

export function MinIntrinsicSizingDemo() {
  return (
    <KeywordSizingPage
      title="min-intrinsic-sizing"
      intro="Min-intrinsic-sizing controls how scroll containers and extrinsic sizing affect minimum intrinsic size."
      label="min-intrinsic-sizing:"
      note="Use these keywords when minimum intrinsic sizing needs explicit scroll-container or extrinsic-size behavior."
      rows={minIntrinsicSizingRows}
      keywordValues={minIntrinsicSizingKeywordValues}
      supportedFormValues={minIntrinsicSizingSupportedFormValues}
      sampleRows={minIntrinsicSizingRows.slice(0, 3)}
    />
  );
}

export function InterpolateSizeDemo() {
  return (
    <KeywordSizingPage
      title="interpolate-size"
      intro="Interpolate-size controls whether intrinsic size keywords can participate in CSS interpolation and transitions."
      label="interpolate-size:"
      note="Use numeric-only for the conservative default, or allow-keywords when intrinsic size keywords should animate where supported."
      rows={interpolateSizeRows}
      keywordValues={interpolateSizeKeywordValues}
      supportedFormValues={interpolateSizeSupportedFormValues}
      sampleRows={interpolateSizeRows.slice(0, 2)}
    />
  );
}
