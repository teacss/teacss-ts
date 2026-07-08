import type { CSSProperties, ReactNode } from "react";
import { cssWideGuidanceRows, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoChipClassName as chipClassName, demoFrameClassName as frameClassName, LabeledSample as Sample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrameClassName, ruleMono, rulePreviewRowClassName } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { referenceRows, rowsByValue, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const containmentTable = tables.containments as GeneratedVocabTable;
const paintBoxClassName = `${ruleFrameClassName} position:relative w:[170px] h:[72px] p:0 overflow:visible bg-color:[rgb(245_243_255)]`;
const overflowingChipClassName = "position:absolute left:[92px] top:[18px] w:[110px] p-y:[8px] p-x:[10px] text-color:white bg-color:teal-700";
const intrinsicSizeSampleClassName = "flex:[1_1_190px] min-w:0";
const intrinsicSizeStageClassName = `${ruleFrameClassName} box-sizing:border-box min-h:[86px] min-w:[168px] p:[8px]`;
const intrinsicSizePlaceholderClassName = `${ruleFrameClassName} display:inline-block max-w:[100%] text-color:transparent bg-color:[rgb(245_243_255)] vertical-align:top`;
const intrinsicSizePlaceholderMinHeightClassName = `${intrinsicSizePlaceholderClassName} min-h:[44px]`;
const intrinsicSizePlaceholderWidthClassName = `${intrinsicSizePlaceholderClassName} w:[180px]`;
const containSampleClassName = "flex:[1_1_158px] min-w:0";
const containCardClassName = `${ruleFrameClassName} min-h:[58px] min-w:[142px] p:[10px] bg-color:[rgb(245_243_255)]`;
const containKeywordChipClassName = `${chipClassName} text-color:white bg-color:teal-700`;
const contentVisibilitySampleClassName = "flex:[1_1_190px] min-w:0";
const contentVisibilityBoxClassName = `${frameClassName} min-h:[62px] min-w:[168px]`;
const containerTypeSampleClassName = "flex:[1_1_190px] min-w:0";
const containerTypeCardClassName = `${frameClassName} min-h:[62px] min-w:[168px]`;
const containerNameSampleClassName = "flex:[1_1_390px] min-w:0";
const containerNameCardClassName = `${frameClassName} box-sizing:border-box min-h:[62px] min-w:[168px] w:full`;
const containmentLabelStyle: CSSProperties = { fontFamily: ruleMono, fontSize: 12.5, color: "#0f766e", whiteSpace: "nowrap" };
type ContainmentExampleGroup = CoreExampleGroup<ReactNode>;
type ContainmentReferenceRow = {
  className: string;
  css: string;
  guidance: ReactNode;
  value: string;
};

function containmentRows(property: string) {
  return rowsForGeneratedGuidance(containmentTable, property, (value) => containmentGuidance(property, value));
}

function ContainmentCoreExamples({ groups }: { groups: readonly ContainmentExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-containment-example-list" renderSamples={(group) => <div className={rulePreviewRowClassName}>{group.samples}</div>} rowAttribute="data-containment-example-row" />;
}

function ContainmentTokenReference({
  property,
  cssKeywordValues,
  globalKeywordRows = [],
  supportedFormValues = [],
  supportedFormRows = [],
}: {
  property: string;
  cssKeywordValues: readonly string[];
  globalKeywordRows?: readonly ContainmentReferenceRow[];
  supportedFormRows?: readonly ContainmentReferenceRow[];
  supportedFormValues?: readonly string[];
}) {
  const rows = containmentRows(property);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const resolvedSupportedFormRows = withAdditionalRows(rowsByValue(rows, supportedFormValues), supportedFormRows);
  const resolvedGlobalKeywordRows = withAdditionalRows(
    rows.filter((row) => (cssWideKeywords as readonly string[]).includes(row.value)),
    globalKeywordRows,
  );
  const groups: RuleReferenceGroup[] = [];

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (resolvedSupportedFormRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(resolvedSupportedFormRows),
    });
  }

  if (resolvedGlobalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(resolvedGlobalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={property} groups={groups} />;
}
const sizeContainBoxClassName = `${ruleFrameClassName} display:inline-block bg-color:[rgb(245_243_255)] vertical-align:top`;

const containSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain:[layout_paint]",
    css: "contain:layout paint;",
    guidance: "Uses bracket syntax to combine multiple containment keywords in one authored value.",
    value: "[layout_paint]",
  },
  {
    className: "contain:$x",
    css: "contain:var(--x);",
    guidance: "Reads the containment mode from a value-side CSS variable.",
    value: "$x",
  },
];

const contentVisibilitySupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "content-vis:[auto]",
    css: "content-visibility:auto;",
    guidance: "Uses bracket syntax for an exact content-visibility keyword.",
    value: "[auto]",
  },
  {
    className: "content-vis:$x",
    css: "content-visibility:var(--x);",
    guidance: "Reads the content-visibility mode from a value-side CSS variable.",
    value: "$x",
  },
];

const contentVisibilityGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("content-vis", "content-visibility").map((row) => ({
  className: row.className,
  css: row.css ?? `content-visibility:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containerTypeSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "container-type:[size]",
    css: "container-type:size;",
    guidance: "Uses bracket syntax for an exact container-type keyword.",
    value: "[size]",
  },
  {
    className: "container-type:$x",
    css: "container-type:var(--x);",
    guidance: "Reads the query container mode from a value-side CSS variable.",
    value: "$x",
  },
];

const containerNameSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "container-name:[sidebar_card]",
    css: "container-name:sidebar card;",
    guidance: "Uses bracket syntax when an element should expose multiple container names.",
    value: "[sidebar_card]",
  },
  {
    className: "container-name:$x",
    css: "container-name:var(--x);",
    guidance: "Reads the query container name from a value-side CSS variable.",
    value: "$x",
  },
];

const containerNameGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("container-name", "container-name").map((row) => ({
  className: row.className,
  css: row.css ?? `container-name:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containIntrinsicSizeSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain-intrinsic-size:$x",
    css: "contain-intrinsic-size:var(--x);",
    guidance: "Reads the skipped-content placeholder size from a value-side CSS variable.",
    value: "$x",
  },
];

const containIntrinsicSizeGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("contain-intrinsic-size", "contain-intrinsic-size").map((row) => ({
  className: row.className,
  css: row.css ?? `contain-intrinsic-size:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containIntrinsicWidthSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain-intrinsic-w:$x",
    css: "contain-intrinsic-width:var(--x);",
    guidance: "Reads the skipped-content placeholder width from a value-side CSS variable.",
    value: "$x",
  },
];

const containIntrinsicWidthGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("contain-intrinsic-w", "contain-intrinsic-width").map((row) => ({
  className: row.className,
  css: row.css ?? `contain-intrinsic-width:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containIntrinsicHeightSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain-intrinsic-h:$x",
    css: "contain-intrinsic-height:var(--x);",
    guidance: "Reads the skipped-content placeholder height from a value-side CSS variable.",
    value: "$x",
  },
];

const containIntrinsicHeightGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("contain-intrinsic-h", "contain-intrinsic-height").map((row) => ({
  className: row.className,
  css: row.css ?? `contain-intrinsic-height:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containIntrinsicBlockSizeSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain-intrinsic-y-size:$x",
    css: "contain-intrinsic-block-size:var(--x);",
    guidance: "Reads the skipped-content logical block placeholder size from a value-side CSS variable.",
    value: "$x",
  },
];

const containIntrinsicBlockSizeGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("contain-intrinsic-y-size", "contain-intrinsic-block-size").map((row) => ({
  className: row.className,
  css: row.css ?? `contain-intrinsic-block-size:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const containIntrinsicInlineSizeSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "contain-intrinsic-x-size:$x",
    css: "contain-intrinsic-inline-size:var(--x);",
    guidance: "Reads the skipped-content logical inline placeholder size from a value-side CSS variable.",
    value: "$x",
  },
];

const containIntrinsicInlineSizeGlobalRows: ContainmentReferenceRow[] = cssWideGuidanceRows("contain-intrinsic-x-size", "contain-intrinsic-inline-size").map((row) => ({
  className: row.className,
  css: row.css ?? `contain-intrinsic-inline-size:${row.className.slice(row.className.indexOf(":") + 1)};`,
  guidance: row.guidance,
  value: row.className.slice(row.className.indexOf(":") + 1),
}));

const minIntrinsicSizingSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "min-intrinsic-sizing:$value",
    css: "min-intrinsic-sizing:var(--value);",
    guidance: "Reads the minimum intrinsic sizing mode from a value-side CSS variable.",
    value: "$value",
  },
];

const interpolateSizeSupportedFormRows: ContainmentReferenceRow[] = [
  {
    className: "interpolate-size:$value",
    css: "interpolate-size:var(--value);",
    guidance: "Reads the interpolation mode from a value-side CSS variable.",
    value: "$value",
  },
  {
    className: "interpolate-size:[allow-keywords]",
    css: "interpolate-size:allow-keywords;",
    guidance: "Uses bracket syntax for an exact interpolate-size keyword.",
    value: "[allow-keywords]",
  },
];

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

function ContainBox({ children, className, label, style }: { children: ReactNode; className: string; label: ReactNode; style?: CSSProperties }) {
  return (
    <Sample label={label} className={containSampleClassName}>
      <div className={`${className} ${containCardClassName}`} style={style}>
        {children}
      </div>
    </Sample>
  );
}

function ContainIntrinsicSizeBox({ children, className, label, skipped = true, style }: { children: ReactNode; className: string; label: ReactNode; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName}>
        <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${intrinsicSizePlaceholderClassName}`} style={style}>
          {children}
        </div>
      </div>
    </Sample>
  );
}

function ContainIntrinsicWidthBox({ children, className, label, skipped = true, style }: { children: ReactNode; className: string; label: ReactNode; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName}>
        <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${intrinsicSizePlaceholderMinHeightClassName}`} style={style}>
          {children}
        </div>
      </div>
    </Sample>
  );
}

function ContainIntrinsicHeightBox({ children, className, label, skipped = true, style }: { children: ReactNode; className: string; label: ReactNode; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName}>
        <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${intrinsicSizePlaceholderWidthClassName}`} style={style}>
          {children}
        </div>
      </div>
    </Sample>
  );
}

function ContainIntrinsicBlockSizeBox({ children, className, label, skipped = true, style }: { children: ReactNode; className: string; label: ReactNode; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName}>
        <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${intrinsicSizePlaceholderWidthClassName}`} style={style}>
          {children}
        </div>
      </div>
    </Sample>
  );
}

function ContainIntrinsicInlineSizeBox({ children, className, label, skipped = true, style }: { children: ReactNode; className: string; label: ReactNode; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName}>
        <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${intrinsicSizePlaceholderMinHeightClassName}`} style={style}>
          {children}
        </div>
      </div>
    </Sample>
  );
}

function MinIntrinsicSizingLabel({ children }: { children: string }) {
  return <code style={containmentLabelStyle}>{children}</code>;
}

function MinIntrinsicSizingCase({ className, title, variant }: { className: string; title: string; variant: "scroll" | "extrinsic" }) {
  const dataAttribute = variant === "scroll" ? "data-min-intrinsic-sizing-scroll-case" : "data-min-intrinsic-sizing-extrinsic-case";

  return (
    <div data-min-intrinsic-sizing-case="">
      <MinIntrinsicSizingLabel>{title}</MinIntrinsicSizingLabel>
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

function ContainerNameBox({ children, className, label, style }: { children: ReactNode; className: string; label: ReactNode; style?: CSSProperties }) {
  return (
    <Sample label={label} className={containerNameSampleClassName}>
      <div className={`${className} ${containerNameCardClassName}`} style={style}>
        {children}
      </div>
    </Sample>
  );
}

function ContainerTypeBox({ children, className, label, style }: { children: ReactNode; className: string; label: ReactNode; style?: CSSProperties }) {
  return (
    <Sample label={label} className={containerTypeSampleClassName}>
      <div className={`${className} ${containerTypeCardClassName}`} style={style}>
        {children}
      </div>
    </Sample>
  );
}

function ContentVisibilityBox({ children, className, label, style }: { children: ReactNode; className: string; label: ReactNode; style?: CSSProperties }) {
  return (
    <Sample label={label} className={contentVisibilitySampleClassName}>
      <div className={`${className} ${contentVisibilityBoxClassName}`} style={style}>
        {children}
      </div>
    </Sample>
  );
}

function containGuidance(value: string) {
  const cascade = cascadeGuidance("contain", value);
  if (cascade) return cascade;
  if (value === "none") return "Use to remove containment when the subtree should affect surrounding layout and paint normally.";
  if (value === "strict") return "Use for a fully isolated widget; strict combines size, layout, style, and paint containment.";
  if (value === "content") return "Use for an independent rendering boundary that combines layout, style, and paint without size containment.";
  if (value === "size") return "Use when outside layout should ignore the subtree's intrinsic size; pair it with contain-intrinsic-size when a placeholder is needed.";
  if (value === "inline-size") return "Use when only inline-axis intrinsic size should be isolated, often around container-query components.";
  if (value === "layout") return "Use when a subtree's layout should not affect outside layout calculations.";
  if (value === "style") return "Use when counters and similar style effects should not leak outside the subtree.";
  return "Use when descendants should not paint outside the element's box.";
}

function contentVisibilityGuidance(value: string) {
  const cascade = cascadeGuidance("content-visibility", value);
  if (cascade) return cascade;
  if (value === "visible") return "Use for normal rendering when content should always be painted.";
  if (value === "hidden") return "Use to keep the element's box while skipping its subtree.";
  if (value === "auto") return "Use for long off-screen regions that the browser may skip until near the viewport.";
  if (value.startsWith("[")) return "Use bracket syntax for an exact content-visibility value.";
  if (value.startsWith("$")) return "Read content-visibility from a value-side CSS variable.";
  return `Sets content-visibility to ${value}.`;
}

function containerTypeGuidance(value: string) {
  const cascade = cascadeGuidance("container-type", value);
  if (cascade) return cascade;
  if (value === "normal") return "Use to opt out of container query behavior.";
  if (value === "inline-size") return "Use for component containers whose descendants should respond to available inline width.";
  if (value === "size") return "Use when descendants may query both inline and block size.";
  if (value.startsWith("[")) return "Use bracket syntax for an exact container-type value.";
  if (value.startsWith("$")) return "Read container-type from a value-side CSS variable.";
  return `Sets container-type to ${value}.`;
}

function containerNameGuidance(value: string) {
  const cascade = cascadeGuidance("container-name", value);
  if (cascade) return cascade;
  if (value === "none") return "Use to clear a container name.";
  if (value === "sidebar") return "Use a stable name when a descendant query should target a sidebar-like ancestor container.";
  if (value === "main") return "Use different names when sibling layout regions expose different query contexts.";
  if (value.startsWith("[")) return "Use bracket syntax when one container should expose multiple query names.";
  if (value.startsWith("$")) return "Read the query container name from a value-side CSS variable.";
  return "Use a component-scoped name such as card when a descendant query should target repeated card containers.";
}

function intrinsicSizeGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value === "none") return `Use to clear an inherited ${property} placeholder.`;
  if (/^\d+$/.test(value)) return `TeaCSS px shorthand for ${value}px; use when skipped content should reserve that placeholder size.`;
  if (/^\d+px$/.test(value)) return `Uses an explicit ${value} placeholder for skipped content.`;
  if (value.startsWith("$")) return `Reads ${property} from a value-side CSS variable.`;
  return "Uses auto plus a fallback length so the browser may reuse the last rendered size, then fall back when no remembered size exists.";
}

function minIntrinsicSizingGuidance(value: string) {
  const cascade = cascadeGuidance("min-intrinsic-sizing", value);
  if (cascade) return cascade;
  if (value === "legacy") return "Uses the legacy minimum intrinsic sizing behavior.";
  if (value === "zero-if-scroll") return "Lets scroll-container conditions reduce minimum intrinsic sizing to zero.";
  if (value === "zero-if-extrinsic") return "Lets extrinsic sizing conditions reduce minimum intrinsic sizing to zero.";
  if (value.startsWith("[")) return "Combines minimum intrinsic sizing conditions with bracket syntax.";
  if (value.startsWith("$")) return "Reads the minimum intrinsic sizing mode from a value-side CSS variable.";
  return `Sets min-intrinsic-sizing to ${value}.`;
}

function interpolateSizeGuidance(value: string) {
  const cascade = cascadeGuidance("interpolate-size", value);
  if (cascade) return cascade;
  if (value === "numeric-only") return "Keeps interpolation numeric-only, so intrinsic size keywords do not animate.";
  if (value === "allow-keywords") return "Allows supported intrinsic size keywords to participate in interpolation.";
  if (value.startsWith("[")) return "Uses bracket syntax for an exact interpolate-size keyword.";
  if (value.startsWith("$")) return "Reads interpolate-size from a value-side CSS variable.";
  return `Sets interpolate-size to ${value}.`;
}

function containmentGuidance(property: string, value: string) {
  if (property === "contain") return containGuidance(value);
  if (property === "content-visibility") return contentVisibilityGuidance(value);
  if (property === "container-type") return containerTypeGuidance(value);
  if (property === "container-name") return containerNameGuidance(value);
  if (property === "min-intrinsic-sizing") return minIntrinsicSizingGuidance(value);
  if (property === "interpolate-size") return interpolateSizeGuidance(value);
  return intrinsicSizeGuidance(property, value);
}

export function ContainerTypeDemo() {
  return (
    <DemoCanvasWithReference
      title="container-type"
      intro="Makes the element a query container so descendants can react to its size."
      examplesNote="Core container-type examples: opt out, inline-size queries, two-axis size queries, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="container-type" cssKeywordValues={["normal", "inline-size", "size"]} supportedFormValues={["[size]", "$x"]} supportedFormRows={containerTypeSupportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for container-type."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No query container",
            note: "container-type:normal opts the element out of query container behavior.",
            samples: [
              <ContainerTypeBox key="normal" label="container-type:normal" className="container-type:normal">
                normal container
              </ContainerTypeBox>,
            ],
          },
          {
            title: "Inline-size query container",
            note: "container-type:inline-size lets descendants react to available inline width.",
            samples: [
              <Sample key="inline-size" label="container-type:inline-size">
                <div className={`container-type:inline-size ${frameClassName} resize:horizontal overflow:auto w:[420px] min-w:[220px] max-w:[100%]`}>
                  <div className="flex flex-direction:column flex-direction:row@container-sm gap:[10px]">
                    <span className={`${chipClassName} bg-color:teal-700 text-color:white`}>item one</span>
                    <span className={`${chipClassName} bg-color:teal-700 text-color:white`}>item two</span>
                  </div>
                </div>
              </Sample>,
            ],
          },
          {
            title: "Size query container",
            note: "container-type:size exposes both inline and block dimensions for descendants that need two-axis query context.",
            samples: [
              <ContainerTypeBox key="size" label="container-type:size" className="container-type:size min-h:[92px]">
                two-axis container
              </ContainerTypeBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Bracket syntax and value-side variables keep exact or project-level container modes inspectable.",
            samples: [
              <ContainerTypeBox key="bracket" label="container-type:[size]" className="container-type:[size] min-h:[92px]">
                bracket size
              </ContainerTypeBox>,
              <ContainerTypeBox key="variable" label="container-type:$x" className="container-type:$x" style={{ "--x": "inline-size" } as CSSProperties}>
                from --x
              </ContainerTypeBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let container-type inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainerTypeBox key="inherit" label="container-type:inherit" className="container-type:inherit">
                inherit
              </ContainerTypeBox>,
              <ContainerTypeBox key="initial" label="container-type:initial" className="container-type:initial">
                initial
              </ContainerTypeBox>,
              <ContainerTypeBox key="revert" label="container-type:revert" className="container-type:revert">
                revert
              </ContainerTypeBox>,
              <ContainerTypeBox key="revert-layer" label="container-type:revert-layer" className="container-type:revert-layer">
                revert-layer
              </ContainerTypeBox>,
              <ContainerTypeBox key="unset" label="container-type:unset" className="container-type:unset">
                unset
              </ContainerTypeBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvasWithReference
      title="container-name"
      intro="Names a query container so @container rules can target it specifically."
      examplesNote="Core container-name examples: unnamed containers, named query containers, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="container-name" cssKeywordValues={["none"]} supportedFormValues={["sidebar", "main", "card", "[sidebar_card]", "$x"]} supportedFormRows={containerNameSupportedFormRows} globalKeywordRows={containerNameGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for container-name."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No named container",
            note: "container-name:none keeps the container queryable by size, but not targetable by a name.",
            samples: [
              <ContainerNameBox key="none" label="container-name:none" className="container-name:none container-type:inline-size">
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/sidebar`}>stays green</span>
              </ContainerNameBox>,
            ],
          },
          {
            title: "Named query containers",
            note: "Raw identifiers let descendant @container rules target the intended ancestor by name.",
            samples: [
              <ContainerNameBox key="named-sidebar" label="container-name:sidebar" className="container-name:sidebar container-type:inline-size">
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/sidebar`}>named query turns pink</span>
              </ContainerNameBox>,
              <ContainerNameBox key="main" label="container-name:main" className="container-name:main container-type:inline-size">
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/main`}>main query turns pink</span>
              </ContainerNameBox>,
              <ContainerNameBox key="card" label="container-name:card" className="container-name:card container-type:inline-size">
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/card`}>card query turns pink</span>
              </ContainerNameBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Bracket syntax preserves multi-name values, while variables let projects provide names from component state.",
            samples: [
              <ContainerNameBox key="bracket" label="container-name:[sidebar_card]" className="container-name:[sidebar_card] container-type:inline-size">
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/sidebar`}>sidebar or card target</span>
              </ContainerNameBox>,
              <ContainerNameBox key="variable" label="container-name:$x" className="container-name:$x container-type:inline-size" style={{ "--x": "sidebar" } as CSSProperties}>
                <span className={`${chipClassName} bg-color:white text-color:green-700 text-color:pink-500@container-sm/sidebar`}>name from --x</span>
              </ContainerNameBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let container-name inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainerNameBox key="inherit" label="container-name:inherit" className="container-name:inherit">
                inherit
              </ContainerNameBox>,
              <ContainerNameBox key="initial" label="container-name:initial" className="container-name:initial">
                initial
              </ContainerNameBox>,
              <ContainerNameBox key="revert" label="container-name:revert" className="container-name:revert">
                revert
              </ContainerNameBox>,
              <ContainerNameBox key="revert-layer" label="container-name:revert-layer" className="container-name:revert-layer">
                revert-layer
              </ContainerNameBox>,
              <ContainerNameBox key="unset" label="container-name:unset" className="container-name:unset">
                unset
              </ContainerNameBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvasWithReference
      title="content-visibility"
      intro="Lets the browser skip rendering content until it is needed, while the element can still reserve layout space."
      examplesNote="Core content-visibility examples: visible rendering, hidden subtrees, automatic rendering skips, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="content-visibility" cssKeywordValues={["visible", "hidden", "auto"]} supportedFormValues={["[auto]", "$x"]} supportedFormRows={contentVisibilitySupportedFormRows} globalKeywordRows={contentVisibilityGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for content-visibility."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "Always rendered",
            note: "content-vis:visible keeps the subtree rendered and painted normally.",
            samples: [
              <ContentVisibilityBox key="visible" label="content-vis:visible" className="content-vis:visible">
                visible content
              </ContentVisibilityBox>,
            ],
          },
          {
            title: "Skipped subtree",
            note: "content-vis:hidden keeps the outer box available while the subtree itself is skipped.",
            samples: [
              <ContentVisibilityBox key="hidden" label="content-vis:hidden" className="content-vis:hidden">
                hidden content
              </ContentVisibilityBox>,
            ],
          },
          {
            title: "Automatic rendering",
            note: "content-vis:auto lets the browser skip off-screen rendering work and resume when the element nears the viewport.",
            samples: [
              <ContentVisibilityBox key="auto" label="content-vis:auto" className="content-vis:auto">
                auto content
              </ContentVisibilityBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Bracket syntax and value-side variables cover exact values or project-level runtime choices.",
            samples: [
              <ContentVisibilityBox key="bracket" label="content-vis:[auto]" className="content-vis:[auto]">
                bracket auto
              </ContentVisibilityBox>,
              <ContentVisibilityBox key="variable" label="content-vis:$x" className="content-vis:$x" style={{ "--x": "auto" } as CSSProperties}>
                from --x
              </ContentVisibilityBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let content-visibility inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContentVisibilityBox key="inherit" label="content-vis:inherit" className="content-vis:inherit">
                inherit
              </ContentVisibilityBox>,
              <ContentVisibilityBox key="initial" label="content-vis:initial" className="content-vis:initial">
                initial
              </ContentVisibilityBox>,
              <ContentVisibilityBox key="revert" label="content-vis:revert" className="content-vis:revert">
                revert
              </ContentVisibilityBox>,
              <ContentVisibilityBox key="revert-layer" label="content-vis:revert-layer" className="content-vis:revert-layer">
                revert-layer
              </ContentVisibilityBox>,
              <ContentVisibilityBox key="unset" label="content-vis:unset" className="content-vis:unset">
                unset
              </ContentVisibilityBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainDemo() {
  return (
    <DemoCanvasWithReference
      title="contain"
      intro="Promises a subtree is independent so the browser can isolate layout, paint, style, or size work."
      examplesNote="Core contain examples: CSS keywords, combined containment forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain" cssKeywordValues={["none", "strict", "content", "size", "inline-size", "layout", "style", "paint"]} supportedFormValues={["[layout_paint]", "$x"]} supportedFormRows={containSupportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No containment",
            note: "contain:none leaves the subtree connected to outside layout and lets descendants paint outside the box.",
            samples: [
              <Sample key="none" label="contain:none" className={containSampleClassName}>
                <div className={`contain:none ${paintBoxClassName}`}>
                  <span className={overflowingChipClassName}>overflow</span>
                </div>
              </Sample>,
            ],
          },
          {
            title: "Full isolation",
            note: "strict combines size, layout, style, and paint containment; content keeps layout, style, and paint isolation without size containment.",
            samples: [
              <ContainBox key="strict" label="contain:strict" className="contain:strict">
                <span className={containKeywordChipClassName}>strict widget</span>
              </ContainBox>,
              <ContainBox key="content" label="contain:content" className="contain:content">
                <span className={containKeywordChipClassName}>content boundary</span>
              </ContainBox>,
            ],
          },
          {
            title: "Size containment",
            note: "size removes the subtree's intrinsic contribution; inline-size isolates only the inline axis.",
            samples: [
              <Sample key="size" label="contain:size + contain-intrinsic-size:[140px_56px]" className={containSampleClassName}>
                <div className={`contain:size contain-intrinsic-size:[140px_56px] ${sizeContainBoxClassName}`}>
                  <span className={`${chipClassName} display:inline-block w:[220px]`}>child is wider than the placeholder</span>
                </div>
              </Sample>,
              <ContainBox key="inline-size" label="contain:inline-size" className="contain:inline-size">
                <span className={containKeywordChipClassName}>inline axis isolated</span>
              </ContainBox>,
            ],
          },
          {
            title: "Layout, style, and paint",
            note: "layout isolates outside layout calculations, style keeps counters and style effects local, and paint clips descendant painting.",
            samples: [
              <ContainBox key="layout" label="contain:layout" className="contain:layout">
                <span className={containKeywordChipClassName}>layout boundary</span>
              </ContainBox>,
              <ContainBox key="style" label="contain:style" className="contain:style">
                <span className={containKeywordChipClassName}>style boundary</span>
              </ContainBox>,
              <Sample key="paint" label="contain:paint" className={containSampleClassName}>
                <div className={`contain:paint ${paintBoxClassName}`}>
                  <span className={overflowingChipClassName}>clipped</span>
                </div>
              </Sample>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Bracket syntax can combine contain keywords, and value-side variables keep project tokens or runtime choices inspectable.",
            samples: [
              <ContainBox key="bracket" label="contain:[layout_paint]" className="contain:[layout_paint]">
                <span className={containKeywordChipClassName}>layout + paint</span>
              </ContainBox>,
              <ContainBox key="variable" label="contain:$x" className="contain:$x" style={{ "--x": "paint" } as CSSProperties}>
                <span className={containKeywordChipClassName}>from --x</span>
              </ContainBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain inherit, reset, or roll back without changing the authored property.",
            samples: [
              <ContainBox key="inherit" label="contain:inherit" className="contain:inherit">
                <span className={containKeywordChipClassName}>inherit</span>
              </ContainBox>,
              <ContainBox key="initial" label="contain:initial" className="contain:initial">
                <span className={containKeywordChipClassName}>initial</span>
              </ContainBox>,
              <ContainBox key="revert" label="contain:revert" className="contain:revert">
                <span className={containKeywordChipClassName}>revert</span>
              </ContainBox>,
              <ContainBox key="revert-layer" label="contain:revert-layer" className="contain:revert-layer">
                <span className={containKeywordChipClassName}>revert-layer</span>
              </ContainBox>,
              <ContainBox key="unset" label="contain:unset" className="contain:unset">
                <span className={containKeywordChipClassName}>unset</span>
              </ContainBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicSizeDemo() {
  return (
    <DemoCanvasWithReference
      title="contain-intrinsic-size"
      intro="Reserves a placeholder size for skipped content, keeping layout stable while rendering is skipped."
      examplesNote="Core contain-intrinsic-size examples: no placeholder, explicit lengths, px shorthand, auto fallback forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain-intrinsic-size" cssKeywordValues={["none"]} supportedFormValues={["300px", "300", "[auto_300px]", "$x"]} supportedFormRows={containIntrinsicSizeSupportedFormRows} globalKeywordRows={containIntrinsicSizeGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain-intrinsic-size."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No placeholder",
            note: "contain-intrinsic-size:none clears the skipped-content placeholder, so hidden content contributes no reserved size.",
            samples: [
              <ContainIntrinsicSizeBox key="none" label="contain-intrinsic-size:none" className="contain-intrinsic-size:none">
                hidden content
              </ContainIntrinsicSizeBox>,
            ],
          },
          {
            title: "Exact CSS length",
            note: "An explicit CSS length reserves that same placeholder width and height while rendering is skipped.",
            samples: [
              <ContainIntrinsicSizeBox key="300px" label="contain-intrinsic-size:300px" className="contain-intrinsic-size:300px">
                hidden content
              </ContainIntrinsicSizeBox>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: "A bare number is normalized to px, so contain-intrinsic-size:300 emits a 300px placeholder.",
            samples: [
              <ContainIntrinsicSizeBox key="300" label="contain-intrinsic-size:300" className="contain-intrinsic-size:300">
                hidden content
              </ContainIntrinsicSizeBox>,
            ],
          },
          {
            title: "Auto fallback",
            note: "auto plus a fallback length lets the browser reuse the last remembered size, then fall back to the authored length.",
            samples: [
              <ContainIntrinsicSizeBox key="auto" label="contain-intrinsic-size:[auto_300px]" className="contain-intrinsic-size:[auto_300px]">
                hidden content
              </ContainIntrinsicSizeBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Value-side variables keep project-level placeholder sizes inspectable in markup.",
            samples: [
              <ContainIntrinsicSizeBox key="variable" label="contain-intrinsic-size:$x" className="contain-intrinsic-size:$x" style={{ "--x": "auto 300px" } as CSSProperties}>
                hidden content
              </ContainIntrinsicSizeBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain-intrinsic-size inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainIntrinsicSizeBox key="inherit" label="contain-intrinsic-size:inherit" className="contain-intrinsic-size:inherit" skipped={false}>
                inherit
              </ContainIntrinsicSizeBox>,
              <ContainIntrinsicSizeBox key="initial" label="contain-intrinsic-size:initial" className="contain-intrinsic-size:initial" skipped={false}>
                initial
              </ContainIntrinsicSizeBox>,
              <ContainIntrinsicSizeBox key="revert" label="contain-intrinsic-size:revert" className="contain-intrinsic-size:revert" skipped={false}>
                revert
              </ContainIntrinsicSizeBox>,
              <ContainIntrinsicSizeBox key="revert-layer" label="contain-intrinsic-size:revert-layer" className="contain-intrinsic-size:revert-layer" skipped={false}>
                revert-layer
              </ContainIntrinsicSizeBox>,
              <ContainIntrinsicSizeBox key="unset" label="contain-intrinsic-size:unset" className="contain-intrinsic-size:unset" skipped={false}>
                unset
              </ContainIntrinsicSizeBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicWidthDemo() {
  return (
    <DemoCanvasWithReference
      title="contain-intrinsic-w"
      intro="The width axis of contain-intrinsic-size: placeholder width for skipped content."
      examplesNote="Core contain-intrinsic-w examples: no placeholder, explicit widths, px shorthand, auto fallback forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain-intrinsic-w" cssKeywordValues={["none"]} supportedFormValues={["300px", "300", "[auto_300px]", "$x"]} supportedFormRows={containIntrinsicWidthSupportedFormRows} globalKeywordRows={containIntrinsicWidthGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain-intrinsic-w."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No placeholder",
            note: "contain-intrinsic-w:none clears the skipped-content width placeholder, so hidden content contributes no reserved inline width.",
            samples: [
              <ContainIntrinsicWidthBox key="none" label="contain-intrinsic-w:none" className="contain-intrinsic-w:none">
                hidden width
              </ContainIntrinsicWidthBox>,
            ],
          },
          {
            title: "Exact CSS length",
            note: "An explicit CSS length reserves that placeholder width while rendering is skipped.",
            samples: [
              <ContainIntrinsicWidthBox key="300px" label="contain-intrinsic-w:300px" className="contain-intrinsic-w:300px">
                hidden width
              </ContainIntrinsicWidthBox>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: "A bare number is normalized to px, so contain-intrinsic-w:300 emits a 300px placeholder width.",
            samples: [
              <ContainIntrinsicWidthBox key="300" label="contain-intrinsic-w:300" className="contain-intrinsic-w:300">
                hidden width
              </ContainIntrinsicWidthBox>,
            ],
          },
          {
            title: "Auto fallback",
            note: "auto plus a fallback length lets the browser reuse the last remembered width, then fall back to the authored length.",
            samples: [
              <ContainIntrinsicWidthBox key="auto" label="contain-intrinsic-w:[auto_300px]" className="contain-intrinsic-w:[auto_300px]">
                hidden width
              </ContainIntrinsicWidthBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Value-side variables keep project-level placeholder widths inspectable in markup.",
            samples: [
              <ContainIntrinsicWidthBox key="variable" label="contain-intrinsic-w:$x" className="contain-intrinsic-w:$x" style={{ "--x": "auto 300px" } as CSSProperties}>
                hidden width
              </ContainIntrinsicWidthBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain-intrinsic-w inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainIntrinsicWidthBox key="inherit" label="contain-intrinsic-w:inherit" className="contain-intrinsic-w:inherit" skipped={false}>
                inherit
              </ContainIntrinsicWidthBox>,
              <ContainIntrinsicWidthBox key="initial" label="contain-intrinsic-w:initial" className="contain-intrinsic-w:initial" skipped={false}>
                initial
              </ContainIntrinsicWidthBox>,
              <ContainIntrinsicWidthBox key="revert" label="contain-intrinsic-w:revert" className="contain-intrinsic-w:revert" skipped={false}>
                revert
              </ContainIntrinsicWidthBox>,
              <ContainIntrinsicWidthBox key="revert-layer" label="contain-intrinsic-w:revert-layer" className="contain-intrinsic-w:revert-layer" skipped={false}>
                revert-layer
              </ContainIntrinsicWidthBox>,
              <ContainIntrinsicWidthBox key="unset" label="contain-intrinsic-w:unset" className="contain-intrinsic-w:unset" skipped={false}>
                unset
              </ContainIntrinsicWidthBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicHeightDemo() {
  return (
    <DemoCanvasWithReference
      title="contain-intrinsic-h"
      intro="The height axis of contain-intrinsic-size: placeholder height for skipped content."
      examplesNote="Core contain-intrinsic-h examples: no placeholder, explicit heights, px shorthand, auto fallback forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain-intrinsic-h" cssKeywordValues={["none"]} supportedFormValues={["200px", "200", "[auto_200px]", "$x"]} supportedFormRows={containIntrinsicHeightSupportedFormRows} globalKeywordRows={containIntrinsicHeightGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain-intrinsic-h."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No placeholder",
            note: "contain-intrinsic-h:none clears the skipped-content height placeholder, so hidden content contributes no reserved block height.",
            samples: [
              <ContainIntrinsicHeightBox key="none" label="contain-intrinsic-h:none" className="contain-intrinsic-h:none">
                hidden height
              </ContainIntrinsicHeightBox>,
            ],
          },
          {
            title: "Exact CSS length",
            note: "An explicit CSS length reserves that placeholder height while rendering is skipped.",
            samples: [
              <ContainIntrinsicHeightBox key="200px" label="contain-intrinsic-h:200px" className="contain-intrinsic-h:200px">
                hidden height
              </ContainIntrinsicHeightBox>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: "A bare number is normalized to px, so contain-intrinsic-h:200 emits a 200px placeholder height.",
            samples: [
              <ContainIntrinsicHeightBox key="200" label="contain-intrinsic-h:200" className="contain-intrinsic-h:200">
                hidden height
              </ContainIntrinsicHeightBox>,
            ],
          },
          {
            title: "Auto fallback",
            note: "auto plus a fallback length lets the browser reuse the last remembered height, then fall back to the authored length.",
            samples: [
              <ContainIntrinsicHeightBox key="auto" label="contain-intrinsic-h:[auto_200px]" className="contain-intrinsic-h:[auto_200px]">
                hidden height
              </ContainIntrinsicHeightBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Value-side variables keep project-level placeholder heights inspectable in markup.",
            samples: [
              <ContainIntrinsicHeightBox key="variable" label="contain-intrinsic-h:$x" className="contain-intrinsic-h:$x" style={{ "--x": "auto 200px" } as CSSProperties}>
                hidden height
              </ContainIntrinsicHeightBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain-intrinsic-h inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainIntrinsicHeightBox key="inherit" label="contain-intrinsic-h:inherit" className="contain-intrinsic-h:inherit" skipped={false}>
                inherit
              </ContainIntrinsicHeightBox>,
              <ContainIntrinsicHeightBox key="initial" label="contain-intrinsic-h:initial" className="contain-intrinsic-h:initial" skipped={false}>
                initial
              </ContainIntrinsicHeightBox>,
              <ContainIntrinsicHeightBox key="revert" label="contain-intrinsic-h:revert" className="contain-intrinsic-h:revert" skipped={false}>
                revert
              </ContainIntrinsicHeightBox>,
              <ContainIntrinsicHeightBox key="revert-layer" label="contain-intrinsic-h:revert-layer" className="contain-intrinsic-h:revert-layer" skipped={false}>
                revert-layer
              </ContainIntrinsicHeightBox>,
              <ContainIntrinsicHeightBox key="unset" label="contain-intrinsic-h:unset" className="contain-intrinsic-h:unset" skipped={false}>
                unset
              </ContainIntrinsicHeightBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicBlockSizeDemo() {
  return (
    <DemoCanvasWithReference
      title="contain-intrinsic-y-size"
      intro="Logical block-axis placeholder size for skipped content. In horizontal writing modes, this is height."
      examplesNote="Core contain-intrinsic-y-size examples: no placeholder, explicit block sizes, px shorthand, auto fallback forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain-intrinsic-y-size" cssKeywordValues={["none"]} supportedFormValues={["100px", "100", "[auto_100px]", "$x"]} supportedFormRows={containIntrinsicBlockSizeSupportedFormRows} globalKeywordRows={containIntrinsicBlockSizeGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain-intrinsic-y-size."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No placeholder",
            note: "contain-intrinsic-y-size:none clears the skipped-content logical block placeholder, so hidden content contributes no reserved block size.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="none" label="contain-intrinsic-y-size:none" className="contain-intrinsic-y-size:none">
                hidden block size
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
          {
            title: "Exact CSS length",
            note: "An explicit CSS length reserves that logical block size while rendering is skipped.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="100px" label="contain-intrinsic-y-size:100px" className="contain-intrinsic-y-size:100px">
                hidden block size
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: "A bare number is normalized to px, so contain-intrinsic-y-size:100 emits a 100px logical block placeholder.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="100" label="contain-intrinsic-y-size:100" className="contain-intrinsic-y-size:100">
                hidden block size
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
          {
            title: "Auto fallback",
            note: "auto plus a fallback length lets the browser reuse the last remembered block size, then fall back to the authored length.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="auto" label="contain-intrinsic-y-size:[auto_100px]" className="contain-intrinsic-y-size:[auto_100px]">
                hidden block size
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Value-side variables keep project-level logical block placeholders inspectable in markup.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="variable" label="contain-intrinsic-y-size:$x" className="contain-intrinsic-y-size:$x" style={{ "--x": "auto 100px" } as CSSProperties}>
                hidden block size
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain-intrinsic-y-size inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainIntrinsicBlockSizeBox key="inherit" label="contain-intrinsic-y-size:inherit" className="contain-intrinsic-y-size:inherit" skipped={false}>
                inherit
              </ContainIntrinsicBlockSizeBox>,
              <ContainIntrinsicBlockSizeBox key="initial" label="contain-intrinsic-y-size:initial" className="contain-intrinsic-y-size:initial" skipped={false}>
                initial
              </ContainIntrinsicBlockSizeBox>,
              <ContainIntrinsicBlockSizeBox key="revert" label="contain-intrinsic-y-size:revert" className="contain-intrinsic-y-size:revert" skipped={false}>
                revert
              </ContainIntrinsicBlockSizeBox>,
              <ContainIntrinsicBlockSizeBox key="revert-layer" label="contain-intrinsic-y-size:revert-layer" className="contain-intrinsic-y-size:revert-layer" skipped={false}>
                revert-layer
              </ContainIntrinsicBlockSizeBox>,
              <ContainIntrinsicBlockSizeBox key="unset" label="contain-intrinsic-y-size:unset" className="contain-intrinsic-y-size:unset" skipped={false}>
                unset
              </ContainIntrinsicBlockSizeBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicInlineSizeDemo() {
  return (
    <DemoCanvasWithReference
      title="contain-intrinsic-x-size"
      intro="Logical inline-axis placeholder size for skipped content. In horizontal writing modes, this is width."
      examplesNote="Core contain-intrinsic-x-size examples: no placeholder, explicit inline sizes, px shorthand, auto fallback forms, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="contain-intrinsic-x-size" cssKeywordValues={["none"]} supportedFormValues={["50px", "50", "[auto_50px]", "$x"]} supportedFormRows={containIntrinsicInlineSizeSupportedFormRows} globalKeywordRows={containIntrinsicInlineSizeGlobalRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for contain-intrinsic-x-size."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "No placeholder",
            note: "contain-intrinsic-x-size:none clears the skipped-content logical inline placeholder, so hidden content contributes no reserved inline size.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="none" label="contain-intrinsic-x-size:none" className="contain-intrinsic-x-size:none">
                hidden inline size
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
          {
            title: "Exact CSS length",
            note: "An explicit CSS length reserves that logical inline size while rendering is skipped.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="50px" label="contain-intrinsic-x-size:50px" className="contain-intrinsic-x-size:50px">
                hidden inline size
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: "A bare number is normalized to px, so contain-intrinsic-x-size:50 emits a 50px logical inline placeholder.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="50" label="contain-intrinsic-x-size:50" className="contain-intrinsic-x-size:50">
                hidden inline size
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
          {
            title: "Auto fallback",
            note: "auto plus a fallback length lets the browser reuse the last remembered inline size, then fall back to the authored length.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="auto" label="contain-intrinsic-x-size:[auto_50px]" className="contain-intrinsic-x-size:[auto_50px]">
                hidden inline size
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Value-side variables keep project-level logical inline placeholders inspectable in markup.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="variable" label="contain-intrinsic-x-size:$x" className="contain-intrinsic-x-size:$x" style={{ "--x": "auto 50px" } as CSSProperties}>
                hidden inline size
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords let contain-intrinsic-x-size inherit, reset, or roll back without changing the utility prefix.",
            samples: [
              <ContainIntrinsicInlineSizeBox key="inherit" label="contain-intrinsic-x-size:inherit" className="contain-intrinsic-x-size:inherit" skipped={false}>
                inherit
              </ContainIntrinsicInlineSizeBox>,
              <ContainIntrinsicInlineSizeBox key="initial" label="contain-intrinsic-x-size:initial" className="contain-intrinsic-x-size:initial" skipped={false}>
                initial
              </ContainIntrinsicInlineSizeBox>,
              <ContainIntrinsicInlineSizeBox key="revert" label="contain-intrinsic-x-size:revert" className="contain-intrinsic-x-size:revert" skipped={false}>
                revert
              </ContainIntrinsicInlineSizeBox>,
              <ContainIntrinsicInlineSizeBox key="revert-layer" label="contain-intrinsic-x-size:revert-layer" className="contain-intrinsic-x-size:revert-layer" skipped={false}>
                revert-layer
              </ContainIntrinsicInlineSizeBox>,
              <ContainIntrinsicInlineSizeBox key="unset" label="contain-intrinsic-x-size:unset" className="contain-intrinsic-x-size:unset" skipped={false}>
                unset
              </ContainIntrinsicInlineSizeBox>,
            ],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function MinIntrinsicSizingDemo() {
  return (
    <DemoCanvasWithReference
      title="min-intrinsic-sizing"
      intro="Controls how scroll containers and extrinsic sizing affect an element's minimum intrinsic size."
      examplesNote="The example uses a min-content parent so scroll-container minimum intrinsic contributions can become visible where the browser supports the property."
      reference={<ContainmentTokenReference property="min-intrinsic-sizing" cssKeywordValues={["legacy", "zero-if-scroll", "zero-if-extrinsic"]} supportedFormValues={["[zero-if-scroll_zero-if-extrinsic]", "$value"]} supportedFormRows={minIntrinsicSizingSupportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for min-intrinsic-sizing."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "Min-content contribution",
            note: "The sample puts a scroll container inside a parent sized with inline-size:min-content. When supported, zero-if-scroll prevents the long scrollable content from inflating that parent contribution.",
            samples: [<MinIntrinsicSizingSamples key="min-content-contribution" />],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function InterpolateSizeDemo() {
  return (
    <DemoCanvasWithReference
      title="interpolate-size"
      intro="Controls whether intrinsic size keywords can participate in CSS interpolation and transitions."
      examplesNote="The example changes block-size from a fixed length to max-content so intrinsic keyword interpolation can be observed."
      reference={<ContainmentTokenReference property="interpolate-size" cssKeywordValues={["numeric-only", "allow-keywords"]} supportedFormValues={["$value", "[allow-keywords]"]} supportedFormRows={interpolateSizeSupportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for interpolate-size."
    >
      <ContainmentCoreExamples
        groups={[
          {
            title: "Intrinsic keyword transition",
            note: "numeric-only keeps the conservative behavior. allow-keywords enables interpolation when a size transitions between a length and an intrinsic keyword such as max-content.",
            samples: [<InterpolateSizeSamples key="intrinsic-keyword-transition" />],
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}
