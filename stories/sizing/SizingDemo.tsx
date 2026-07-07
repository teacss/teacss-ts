import { type CSSProperties, Fragment, type ReactNode } from "react";
import { type CssWideKeyword, cssWideKeywordGuidance, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { type RuleReferenceGroup, type RuleReferenceSubgroup, type RuleTokenGroup, type RuleTokenRow, ruleFrame, ruleMono } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { rowsByTokenValue, tokenGroupsByTokenValue, tokenValueFromClassName } from "../_shared/tokenReferenceRows";

const previewLabel: CSSProperties = { fontFamily: ruleMono, fontSize: 12.5, color: "#0f766e", whiteSpace: "nowrap" };
const sampleRow: CSSProperties = { display: "grid", gap: 10, alignItems: "center" };
const sampleColumn: CSSProperties = { display: "grid", gap: 6, justifyItems: "center" };
const horizontalRail: CSSProperties = { ...ruleFrame, minHeight: 38, padding: 6, display: "flex", alignItems: "center", overflow: "hidden", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const horizontalBar: CSSProperties = { display: "inline-grid", alignItems: "center", blockSize: 24, paddingInline: 4, background: "#0f766e", color: "#fff", fontFamily: ruleMono, fontSize: 10, lineHeight: 1, whiteSpace: "nowrap", boxSizing: "border-box", overflow: "hidden" };
const verticalRail: CSSProperties = { ...ruleFrame, inlineSize: 74, blockSize: 136, padding: 6, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const verticalBar: CSSProperties = { display: "block", inlineSize: 42, background: "#0f766e", boxSizing: "border-box", overflow: "hidden" };
const clippedFill: CSSProperties = { backgroundImage: "repeating-linear-gradient(180deg, #0f766e 0 10px, #0d9488 10px 20px)" };
const sizingReferencePreview: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3 };
const sizingReferencePreviewChip: CSSProperties = { fontFamily: ruleMono, fontSize: 10.5, lineHeight: 1.3, color: "#fff", background: "#0f766e", padding: "1px 5px" };
const sizingExamplesCss = `
[data-sizing-example-samples] {
  min-width: 0;
}

[data-sizing-example-samples][data-sizing-example-sample-layout="cards"] {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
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

type HorizontalSizeSampleProps = {
  baseStyle?: CSSProperties;
  className: string;
  label?: ReactNode;
};

function HorizontalSizeSample({ className, baseStyle, label = className }: HorizontalSizeSampleProps) {
  return (
    <div style={sampleRow}>
      <PreviewLabel>{className}</PreviewLabel>
      <div style={horizontalRail}>
        <span className={className} style={{ ...horizontalBar, ...baseStyle }}>
          {label}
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

type SizingExampleGroup = CoreExampleGroup<ReactNode> & {
  sampleLayout?: "cards";
};

function sizingExample(title: ReactNode, note: ReactNode, sample: ReactNode, sampleLayout?: "cards"): SizingExampleGroup {
  return { title, note, sampleLayout, samples: [sample] };
}

function SizingExamplesSection({ groups }: { groups: readonly SizingExampleGroup[] }) {
  return (
    <>
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-sizing-example-list"
        renderSamples={(group) => (
          <div data-sizing-example-samples="" {...(group.sampleLayout ? { "data-sizing-example-sample-layout": group.sampleLayout } : {})}>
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

const minIntrinsicSizingExampleCss = `
[data-min-intrinsic-sizing-example] {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

[data-min-intrinsic-sizing-support] {
  grid-column: 1 / -1;
  padding: 7px 9px;
  border: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  font-size: 12.5px;
  line-height: 1.4;
}

[data-min-intrinsic-sizing-support="supported"] {
  display: none;
}

@supports (min-intrinsic-sizing: zero-if-scroll) {
  [data-min-intrinsic-sizing-support="unsupported"] {
    display: none;
  }

  [data-min-intrinsic-sizing-support="supported"] {
    display: block;
  }
}

[data-min-intrinsic-sizing-case] {
  display: grid;
  gap: 7px;
  min-width: 0;
  overflow: hidden;
  padding: 12px;
  border: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  background: color-mix(in oklab, currentColor 3%, transparent);
}

[data-min-intrinsic-sizing-shell] {
  inline-size: min-content;
  max-inline-size: 100%;
  padding: 6px;
  border: 1px dashed color-mix(in oklab, currentColor 18%, transparent);
  background: color-mix(in oklab, currentColor 4%, transparent);
}

[data-min-intrinsic-sizing-scroll-case],
[data-min-intrinsic-sizing-extrinsic-case] {
  overflow: auto;
  padding: 7px 9px;
  background: #0f766e;
  color: #fff;
  font-family: ${ruleMono};
  font-size: 12px;
  line-height: 1.3;
  white-space: nowrap;
}

[data-min-intrinsic-sizing-extrinsic-case] {
  inline-size: 132px;
  max-inline-size: 132px;
}
`;
const interpolateSizeExampleCss = `
[data-interpolate-size-example] {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
}

[data-interpolate-size-case] {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  min-width: 0;
  padding: 12px;
  border: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  background: color-mix(in oklab, currentColor 3%, transparent);
}

[data-interpolate-size-toggle] {
  margin: 0;
  accent-color: #0f766e;
}

[data-interpolate-size-label] {
  font-family: ${ruleMono};
  font-size: 12.5px;
  color: #0f766e;
}

[data-interpolate-size-panel] {
  grid-column: 1 / -1;
  block-size: 2.5rem;
  overflow: clip;
  transition: block-size 280ms ease;
  border: 1px dashed color-mix(in oklab, currentColor 18%, transparent);
  background: color-mix(in oklab, currentColor 5%, transparent);
}

[data-interpolate-size-toggle]:checked ~ [data-interpolate-size-panel] {
  block-size: max-content;
}

[data-interpolate-size-content] {
  display: grid;
  gap: 6px;
  padding: 8px 10px;
  font-size: 12.5px;
  line-height: 1.45;
}
`;

function MinIntrinsicSizingCase({ className, title, variant }: { className: string; title: string; variant: "scroll" | "extrinsic" }) {
  const dataAttribute = variant === "scroll" ? "data-min-intrinsic-sizing-scroll-case" : "data-min-intrinsic-sizing-extrinsic-case";

  return (
    <div data-min-intrinsic-sizing-case="">
      <PreviewLabel>{title}</PreviewLabel>
      <div data-min-intrinsic-sizing-shell="">
        <div {...{ [dataAttribute]: "" }} className={className}>
          extraordinarily-long-unbreakable-content
        </div>
      </div>
    </div>
  );
}

function MinIntrinsicSizingSamples() {
  return (
    <>
      <style>{minIntrinsicSizingExampleCss}</style>
      <div data-min-intrinsic-sizing-example="">
        <div data-min-intrinsic-sizing-support="unsupported">This browser does not support min-intrinsic-sizing yet, so the demo shows the supported TeaCSS classes and the fallback layout.</div>
        <div data-min-intrinsic-sizing-support="supported">The parent uses inline-size: min-content. zero-if-scroll lets the scroll container stop expanding that min-content contribution.</div>
        <MinIntrinsicSizingCase className="min-intrinsic-sizing:legacy" title="legacy scroll container" variant="scroll" />
        <MinIntrinsicSizingCase className="min-intrinsic-sizing:zero-if-scroll" title="zero-if-scroll" variant="scroll" />
        <MinIntrinsicSizingCase className="min-intrinsic-sizing:zero-if-extrinsic" title="zero-if-extrinsic" variant="extrinsic" />
      </div>
    </>
  );
}

function InterpolateSizeCase({ className, id, title }: { className: string; id: string; title: string }) {
  return (
    <div data-interpolate-size-case="">
      <input id={id} data-interpolate-size-toggle="" type="checkbox" />
      <label htmlFor={id} data-interpolate-size-label="">
        {title}
      </label>
      <div className={className} data-interpolate-size-panel="">
        <div data-interpolate-size-content="">
          <strong>{className}</strong>
          <span>Collapsed block-size starts from a fixed length.</span>
          <span>The checked state changes block-size to max-content, so allow-keywords has an intrinsic size transition to animate.</span>
        </div>
      </div>
    </div>
  );
}

function InterpolateSizeSamples() {
  return (
    <>
      <style>{interpolateSizeExampleCss}</style>
      <div data-interpolate-size-example="">
        <InterpolateSizeCase id="interpolate-size-numeric-only" className="interpolate-size:numeric-only" title="numeric-only" />
        <InterpolateSizeCase id="interpolate-size-allow-keywords" className="interpolate-size:allow-keywords" title="allow-keywords" />
      </div>
    </>
  );
}

function WidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="w:1c" />
      <HorizontalSizeSample className="w:9x" />
      <HorizontalSizeSample className="w:1/2" />
      <HorizontalSizeSample className="w:full" />
    </>
  );
}

function MinWidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="min-w:6x" baseStyle={{ width: 12 }} />
      <HorizontalSizeSample className="min-w:9x" baseStyle={{ width: 12 }} />
    </>
  );
}

function MaxWidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="max-w:1c" baseStyle={{ width: "100%" }} />
      <HorizontalSizeSample className="max-w:2c" baseStyle={{ width: "100%" }} />
    </>
  );
}

function WidthValueFormsPreview() {
  return (
    <>
      <HorizontalSizeSample className="w:auto" label="auto" />
      <HorizontalSizeSample className="w:fit" label="fit-content" />
      <HorizontalSizeSample className="w:[120px]" label="120px" />
      <HorizontalSizeSample className="w:$value" baseStyle={{ "--value": "9rem" } as CSSProperties} label="var(--value)" />
    </>
  );
}

function HeightPreview() {
  return (
    <>
      <VerticalSizeSample className="h:4x" />
      <VerticalSizeSample className="h:6x" />
      <VerticalSizeSample className="h:9x" />
      <VerticalSizeSample className="h:1/2" />
    </>
  );
}

function MinHeightPreview() {
  return (
    <>
      <VerticalSizeSample className="min-h:6x" baseStyle={{ height: 12 }} />
      <VerticalSizeSample className="min-h:9x" baseStyle={{ height: 12 }} />
    </>
  );
}

function MaxHeightPreview() {
  return (
    <>
      <VerticalSizeSample className="max-h:4x overflow:hidden" baseStyle={{ height: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-h:8x overflow:hidden" baseStyle={{ height: 112, ...clippedFill }} />
    </>
  );
}

function HeightValueFormsPreview() {
  return (
    <>
      <VerticalSizeSample className="h:screen" />
      <VerticalSizeSample className="h:dvh" />
      <VerticalSizeSample className="h:[72px]" />
      <VerticalSizeSample className="h:$value" baseStyle={{ "--value": "5rem" } as CSSProperties} />
    </>
  );
}

function InlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="x-size:1c" />
      <HorizontalSizeSample className="x-size:9x" />
      <HorizontalSizeSample className="x-size:1/2" />
      <HorizontalSizeSample className="x-size:2c" />
    </>
  );
}

function BlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="y-size:4x" />
      <VerticalSizeSample className="y-size:6x" />
      <VerticalSizeSample className="y-size:8x" />
      <VerticalSizeSample className="y-size:1/2" />
    </>
  );
}

function MinInlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="min-x-size:6x" baseStyle={{ inlineSize: 12 }} />
      <HorizontalSizeSample className="min-x-size:9x" baseStyle={{ inlineSize: 12 }} />
    </>
  );
}

function MaxInlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="max-x-size:1c" baseStyle={{ inlineSize: "100%" }} />
      <HorizontalSizeSample className="max-x-size:2c" baseStyle={{ inlineSize: "100%" }} />
    </>
  );
}

function InlineSizeValueFormsPreview() {
  return (
    <>
      <HorizontalSizeSample className="x-size:auto" label="auto" />
      <HorizontalSizeSample className="x-size:fit" label="fit-content" />
      <HorizontalSizeSample className="x-size:[120px]" label="120px" />
      <HorizontalSizeSample className="x-size:$value" baseStyle={{ "--value": "9rem" } as CSSProperties} label="var(--value)" />
    </>
  );
}

function MinBlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="min-y-size:6x" baseStyle={{ blockSize: 12 }} />
      <VerticalSizeSample className="min-y-size:9x" baseStyle={{ blockSize: 12 }} />
    </>
  );
}

function MaxBlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="max-y-size:4x overflow:hidden" baseStyle={{ blockSize: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-y-size:8x overflow:hidden" baseStyle={{ blockSize: 112, ...clippedFill }} />
    </>
  );
}

function BlockSizeValueFormsPreview() {
  return (
    <>
      <VerticalSizeSample className="y-size:screen" />
      <VerticalSizeSample className="y-size:dvh" />
      <VerticalSizeSample className="y-size:[72px]" />
      <VerticalSizeSample className="y-size:$value" baseStyle={{ "--value": "5rem" } as CSSProperties} />
    </>
  );
}

const widthGroups = [sizeGroup("width", "w", [{ property: "width", axis: "w" }]), sizeGroup("min-width", "min-w", [{ property: "min-width", axis: "w" }]), sizeGroup("max-width", "max-w", [{ property: "max-width", axis: "w" }], true)];
const heightGroups = [sizeGroup("height", "h", [{ property: "height", axis: "h" }]), sizeGroup("min-height", "min-h", [{ property: "min-height", axis: "h" }]), sizeGroup("max-height", "max-h", [{ property: "max-height", axis: "h" }], true)];
const inlineSizeGroups = [sizeGroup("inline-size", "x-size", [{ property: "inline-size", axis: "w" }]), sizeGroup("min-inline-size", "min-x-size", [{ property: "min-inline-size", axis: "w" }]), sizeGroup("max-inline-size", "max-x-size", [{ property: "max-inline-size", axis: "w" }], true)];
const blockSizeGroups = [sizeGroup("block-size", "y-size", [{ property: "block-size", axis: "h" }]), sizeGroup("min-block-size", "min-y-size", [{ property: "min-block-size", axis: "h" }]), sizeGroup("max-block-size", "max-y-size", [{ property: "max-block-size", axis: "h" }], true)];

export function WidthDemo() {
  return (
    <SizingPage
      title="width"
      intro="Width groups the physical inline-size controls for horizontal writing modes: direct width, lower bound, and upper bound."
      groups={widthGroups}
      exampleGroups={[
        sizingExample("Preferred width", "w:* sets the element's preferred physical inline size. Use container tokens, spacing tokens, fractions, or full width when the box should choose its own target width.", <WidthPreview />, "cards"),
        sizingExample("Minimum width", "min-w:* protects content from collapsing below a readable floor while still allowing the element to grow wider.", <MinWidthPreview />, "cards"),
        sizingExample("Maximum width", "max-w:* caps growth for readable text lines, cards, and media that should not stretch across the whole container.", <MaxWidthPreview />, "cards"),
        sizingExample("Supported value forms", "Width accepts browser keywords, intrinsic sizing aliases, exact bracket values, and CSS variables in addition to theme scales.", <WidthValueFormsPreview />, "cards"),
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
        sizingExample("Preferred height", "h:* sets the element's preferred physical block size. Use spacing tokens, fractions, or viewport forms when the box needs a clear vertical target.", <HeightPreview />, "cards"),
        sizingExample("Minimum height", "min-h:* gives panels, empty states, and flexible regions a stable physical block-size floor while still allowing them to grow.", <MinHeightPreview />, "cards"),
        sizingExample("Maximum height", "max-h:* caps vertical growth for scroll regions, clipped previews, and content that should stop expanding after a limit.", <MaxHeightPreview />, "cards"),
        sizingExample("Supported value forms", "Height accepts viewport aliases, dynamic viewport units, exact bracket values, and CSS variables in addition to theme scales.", <HeightValueFormsPreview />, "cards"),
      ]}
    />
  );
}

export function InlineSizeDemo() {
  return (
    <SizingPage
      title="inline-size"
      intro="Inline-size groups the logical inline-size controls, following the element's writing mode."
      groups={inlineSizeGroups}
      exampleGroups={[
        sizingExample("Preferred inline size", "x-size:* sets the element's preferred logical inline size, so the same class follows writing mode instead of hard-coding a physical width.", <InlineSizePreview />, "cards"),
        sizingExample("Minimum inline size", "min-x-size:* keeps enough logical inline space for readable content while still allowing the element to grow.", <MinInlineSizePreview />, "cards"),
        sizingExample("Maximum inline size", "max-x-size:* caps logical inline growth for text, cards, and media without assuming horizontal writing.", <MaxInlineSizePreview />, "cards"),
        sizingExample("Supported value forms", "Inline-size accepts browser keywords, intrinsic sizing aliases, exact bracket values, and CSS variables in addition to theme scales.", <InlineSizeValueFormsPreview />, "cards"),
      ]}
    />
  );
}

export function BlockSizeDemo() {
  return (
    <SizingPage
      title="block-size"
      intro="Block-size groups the logical block-size controls, following the element's writing mode."
      groups={blockSizeGroups}
      exampleGroups={[
        sizingExample("Preferred block size", "y-size:* sets the element's preferred logical block size, keeping vertical and horizontal writing modes predictable.", <BlockSizePreview />, "cards"),
        sizingExample("Minimum block size", "min-y-size:* gives components a logical block-size floor when they need stable depth but can still expand.", <MinBlockSizePreview />, "cards"),
        sizingExample("Maximum block size", "max-y-size:* caps logical block growth when overflow, clipping, or scroll behavior should begin after a limit.", <MaxBlockSizePreview />, "cards"),
        sizingExample("Supported value forms", "Block-size accepts viewport aliases, dynamic viewport units, exact bracket values, and CSS variables in addition to theme scales.", <BlockSizeValueFormsPreview />, "cards"),
      ]}
    />
  );
}

export function MinIntrinsicSizingDemo() {
  const title = "min-intrinsic-sizing";
  const contributionNote = "The sample puts a scroll container inside a parent sized with inline-size: min-content. When supported, zero-if-scroll prevents the long scrollable content from inflating that parent contribution.";
  const groups = [sizingExample("min-content contribution", contributionNote, <MinIntrinsicSizingSamples />)];

  return (
    <DemoCanvasWithReference
      title={title}
      intro="Min-intrinsic-sizing controls how scroll containers and extrinsic sizing affect minimum intrinsic size."
      examplesNote="The example uses a min-content parent so scroll-container minimum intrinsic contributions can become visible where the browser supports the property."
      reference={<TokenReferenceGroups groups={keywordSizingReferenceGroups(title, minIntrinsicSizingRows, minIntrinsicSizingKeywordValues, minIntrinsicSizingSupportedFormValues)} anchorPrefix={title} groupDataAttribute="data-family" />}
      referenceNote={keywordSizingReferenceNote}
    >
      <SizingExamplesSection groups={groups} />
    </DemoCanvasWithReference>
  );
}

export function InterpolateSizeDemo() {
  const title = "interpolate-size";
  const transitionNote = "numeric-only keeps the conservative behavior. allow-keywords enables interpolation when a size transitions between a length and an intrinsic keyword such as max-content.";
  const groups = [sizingExample("intrinsic keyword transition", transitionNote, <InterpolateSizeSamples />)];

  return (
    <DemoCanvasWithReference
      title={title}
      intro="Interpolate-size controls whether intrinsic size keywords can participate in CSS interpolation and transitions."
      examplesNote="The example changes block-size from a fixed length to max-content so intrinsic keyword interpolation can be observed."
      reference={<TokenReferenceGroups groups={keywordSizingReferenceGroups(title, interpolateSizeRows, interpolateSizeKeywordValues, interpolateSizeSupportedFormValues)} anchorPrefix={title} groupDataAttribute="data-family" />}
      referenceNote={keywordSizingReferenceNote}
    >
      <SizingExamplesSection groups={groups} />
    </DemoCanvasWithReference>
  );
}
