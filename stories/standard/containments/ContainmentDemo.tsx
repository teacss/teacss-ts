import { cssWideGuidanceRows, cssWideKeywords } from "@teacss/storybooks/standard/cssWideKeywords";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoChipClassName as chipClassName, demoFrameClassName as frameClassName, LabeledSample as Sample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import { type RuleReferenceGroup, ruleFrameClassName, ruleMono, rulePreviewRowClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { referenceRows, rowsByValue, withAdditionalRows } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { CSSProperties, ReactNode } from "react";
import containmentsTable from "../_vocab/tables.generated/containments.json";

const containmentTable = containmentsTable as GeneratedVocabTable;
const paintBoxClassName = `${ruleFrameClassName} pos:relative w:[170px] h:[72px] p:0 overflow:visible bg-color:primary-200`;
const overflowingChipClassName = "pos:absolute i-l:[92px] i-t:[18px] w:[110px] p-y:[8px] p-x:[10px] text-color:primary-000 bg-color:primary-800";
const intrinsicSizeSampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[190px] min-w:0";
const intrinsicSizeStageClassName = `${ruleFrameClassName} box-sizing:border-box min-h:[96px] min-w:[168px] p:[10px] overflow:hidden bg-color:neutral-150`;
const intrinsicSizePlaceholderClassName = `${ruleFrameClassName} contain:size d:block max-w:[100%] bg-color:primary-300 vertical-align:top`;
const intrinsicSizePlaceholderMinHeightClassName = `${intrinsicSizePlaceholderClassName} min-h:[44px]`;
const intrinsicSizePlaceholderWidthClassName = `${intrinsicSizePlaceholderClassName} w:[180px]`;
const containSampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[158px] min-w:0";
const containCardClassName = `${ruleFrameClassName} min-h:[58px] min-w:[142px] p:[10px] bg-color:primary-200`;
const containKeywordChipClassName = `${chipClassName} text-color:primary-000 bg-color:primary-800`;
const contentVisibilitySampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[190px] min-w:0";
const contentVisibilityBoxClassName = `${frameClassName} min-h:[62px] min-w:[168px]`;
const containerTypeSampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[190px] min-w:0";
const containerTypeCardClassName = `${frameClassName} min-h:[62px] min-w:[168px]`;
const containerNameSampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[390px] min-w:0";
const containerNameCardClassName = `${frameClassName} box-sizing:border-box min-h:[62px] min-w:[168px] w:100%`;
const containmentLabelStyle: CSSProperties = { fontFamily: ruleMono, fontSize: 12.5, color: "var(--color-primary-900)", whiteSpace: "nowrap" };
type ContainmentExampleGroup = CoreExampleGroup<ReactNode>;
type ContainmentReferenceRow = {
  className: string;
  css: string;
  guidance: ReactNode;
  value: string;
};
type ContainIntrinsicAxis = "block-size" | "height" | "inline-size" | "width";
type ContainIntrinsicDemoConfig = {
  axis: ContainIntrinsicAxis;
  containerLabel: string;
  containerValue: string;
  examplesNote: string;
  hiddenLabel: string;
  intro: string;
  lengthValue: string;
  notes: {
    autoFallback: string;
    exactLength: string;
    globalKeywords: string;
    noPlaceholder: string;
    supportedForms: string;
    themeTokens: string;
    teacssShorthand: string;
  };
  placeholderClassName: string;
  prefix: string;
  property: string;
  sourceHint: string;
  spacingLabel: string;
  spacingValue: string;
  supportedFormGuidance: string;
};

const intrinsicSizePreviewCss = `
[data-contain-intrinsic-stage] {
  background-image:
    linear-gradient(90deg, color-mix(in oklab, var(--color-primary-900) 7%, transparent) 1px, transparent 1px),
    linear-gradient(0deg, color-mix(in oklab, var(--color-primary-900) 7%, transparent) 1px, transparent 1px);
  background-size: 16px 16px;
}

[data-contain-intrinsic-shell] {
  display: inline-block;
  position: relative;
  max-inline-size: 100%;
  vertical-align: top;
}

[data-contain-intrinsic-placeholder] {
  box-sizing: border-box;
  min-inline-size: 2px;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--color-primary-900) 48%, transparent);
}

[data-contain-intrinsic-axis="height"] [data-contain-intrinsic-placeholder],
[data-contain-intrinsic-axis="block-size"] [data-contain-intrinsic-placeholder] {
  min-block-size: 2px;
}

[data-contain-intrinsic-placeholder][data-contain-intrinsic-skipped="false"] {
  min-inline-size: 86px;
  min-block-size: 38px;
  padding: 7px 9px;
  color: var(--color-neutral-950);
  background: var(--color-neutral-100);
}

[data-contain-intrinsic-overlay] {
  position: absolute;
  inset-block-start: 6px;
  inset-inline-start: 6px;
  display: inline-block;
  inline-size: max-content;
  max-inline-size: calc(100% - 12px);
  padding: 3px 6px;
  border: 1px solid color-mix(in oklab, var(--color-primary-900) 40%, transparent);
  border-radius: 4px;
  background: var(--color-primary-150);
  color: var(--color-primary-900);
  font-family: ${ruleMono};
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  pointer-events: none;
  white-space: nowrap;
}

[data-contain-intrinsic-ghost] {
  display: block;
  inline-size: max-content;
  max-inline-size: 100%;
  margin-block-start: 8px;
  padding: 5px 8px;
  border: 1px dashed color-mix(in oklab, var(--color-neutral-900) 46%, transparent);
  background: color-mix(in oklab, var(--color-neutral-100) 78%, transparent);
  color: var(--color-neutral-900);
  font-family: ${ruleMono};
  font-size: 11px;
  line-height: 1.3;
}
`;

const containIntrinsicAxisLabels: Record<ContainIntrinsicAxis, string> = {
  "block-size": "reserved block size",
  height: "reserved height",
  "inline-size": "reserved inline size",
  width: "reserved width",
};
const containIntrinsicWidthConfig: ContainIntrinsicDemoConfig = {
  axis: "width",
  containerLabel: "container width",
  containerValue: "1c",
  examplesNote: "Core contain-intrinsic-width examples: no placeholder, theme tokens, explicit widths, px shorthand, auto fallback forms, dynamic values, and cascade keywords.",
  hiddenLabel: "hidden width",
  intro: "The physical width axis placeholder for skipped content.",
  lengthValue: "300",
  notes: {
    autoFallback: "auto plus a fallback length lets the browser reuse the last remembered width, then fall back to the authored length.",
    exactLength: "An explicit CSS length reserves that placeholder width while rendering is skipped.",
    globalKeywords: "Cascade keywords let contain-intrinsic-w inherit, reset, or roll back without changing the utility prefix.",
    noPlaceholder: "contain-intrinsic-w:none clears the skipped-content width placeholder, so hidden content contributes no reserved inline width.",
    supportedForms: "Value-side variables keep project-level placeholder widths inspectable in markup.",
    themeTokens: "Container tokens align skipped-content placeholders with query/container widths; spacing tokens keep small placeholders on the shared spacing scale.",
    teacssShorthand: "A bare number is normalized to px, so contain-intrinsic-w:300 emits a 300px placeholder width.",
  },
  placeholderClassName: intrinsicSizePlaceholderMinHeightClassName,
  prefix: "contain-intrinsic-w",
  property: "contain-intrinsic-width",
  sourceHint:
    "contain-intrinsic-w:none contain-intrinsic-w:1c contain-intrinsic-w:4x contain-intrinsic-w:300px contain-intrinsic-w:300 contain-intrinsic-w:[auto_300px] contain-intrinsic-w:$x contain-intrinsic-w:inherit contain-intrinsic-w:initial contain-intrinsic-w:revert contain-intrinsic-w:revert-layer contain-intrinsic-w:unset",
  spacingLabel: "spacing width",
  spacingValue: "4x",
  supportedFormGuidance: "Reads the skipped-content placeholder width from a value-side CSS variable.",
};

const containIntrinsicHeightConfig: ContainIntrinsicDemoConfig = {
  axis: "height",
  containerLabel: "container height",
  containerValue: "1c",
  examplesNote: "Core contain-intrinsic-height examples: no placeholder, theme tokens, explicit heights, px shorthand, auto fallback forms, dynamic values, and cascade keywords.",
  hiddenLabel: "hidden height",
  intro: "The physical height axis placeholder for skipped content.",
  lengthValue: "200",
  notes: {
    autoFallback: "auto plus a fallback length lets the browser reuse the last remembered height, then fall back to the authored length.",
    exactLength: "An explicit CSS length reserves that placeholder height while rendering is skipped.",
    globalKeywords: "Cascade keywords let contain-intrinsic-h inherit, reset, or roll back without changing the utility prefix.",
    noPlaceholder: "contain-intrinsic-h:none clears the skipped-content height placeholder, so hidden content contributes no reserved block height.",
    supportedForms: "Value-side variables keep project-level placeholder heights inspectable in markup.",
    themeTokens: "Container tokens can reserve large viewport-like heights; spacing tokens keep smaller skipped-content placeholders on the shared spacing scale.",
    teacssShorthand: "A bare number is normalized to px, so contain-intrinsic-h:200 emits a 200px placeholder height.",
  },
  placeholderClassName: intrinsicSizePlaceholderWidthClassName,
  prefix: "contain-intrinsic-h",
  property: "contain-intrinsic-height",
  sourceHint:
    "contain-intrinsic-h:none contain-intrinsic-h:1c contain-intrinsic-h:4x contain-intrinsic-h:200px contain-intrinsic-h:200 contain-intrinsic-h:[auto_200px] contain-intrinsic-h:$x contain-intrinsic-h:inherit contain-intrinsic-h:initial contain-intrinsic-h:revert contain-intrinsic-h:revert-layer contain-intrinsic-h:unset",
  spacingLabel: "spacing height",
  spacingValue: "4x",
  supportedFormGuidance: "Reads the skipped-content placeholder height from a value-side CSS variable.",
};

const containIntrinsicBlockSizeConfig: ContainIntrinsicDemoConfig = {
  axis: "block-size",
  containerLabel: "container block size",
  containerValue: "2c",
  examplesNote: "Core contain-intrinsic-block-size examples: no placeholder, theme tokens, explicit block sizes, px shorthand, auto fallback forms, dynamic values, and cascade keywords.",
  hiddenLabel: "hidden block size",
  intro: "Logical block-axis placeholder size for skipped content. In horizontal writing modes, this is height.",
  lengthValue: "100",
  notes: {
    autoFallback: "auto plus a fallback length lets the browser reuse the last remembered block size, then fall back to the authored length.",
    exactLength: "An explicit CSS length reserves that logical block size while rendering is skipped.",
    globalKeywords: "Cascade keywords let contain-intrinsic-block-size inherit, reset, or roll back without changing the utility prefix.",
    noPlaceholder: "contain-intrinsic-block-size:none clears the skipped-content logical block placeholder, so hidden content contributes no reserved block size.",
    supportedForms: "Value-side variables keep project-level logical block placeholders inspectable in markup.",
    themeTokens: "Container tokens reserve large logical block placeholders; spacing tokens keep smaller block placeholders aligned with the theme scale.",
    teacssShorthand: "A bare number is normalized to px, so contain-intrinsic-block-size:100 emits a 100px logical block placeholder.",
  },
  placeholderClassName: intrinsicSizePlaceholderWidthClassName,
  prefix: "contain-intrinsic-block-size",
  property: "contain-intrinsic-block-size",
  sourceHint:
    "contain-intrinsic-block-size:none contain-intrinsic-block-size:2c contain-intrinsic-block-size:3x contain-intrinsic-block-size:100px contain-intrinsic-block-size:100 contain-intrinsic-block-size:[auto_100px] contain-intrinsic-block-size:$x contain-intrinsic-block-size:inherit contain-intrinsic-block-size:initial contain-intrinsic-block-size:revert contain-intrinsic-block-size:revert-layer contain-intrinsic-block-size:unset",
  spacingLabel: "spacing block size",
  spacingValue: "3x",
  supportedFormGuidance: "Reads the skipped-content logical block placeholder size from a value-side CSS variable.",
};

const containIntrinsicInlineSizeConfig: ContainIntrinsicDemoConfig = {
  axis: "inline-size",
  containerLabel: "container inline size",
  containerValue: "2c",
  examplesNote: "Core contain-intrinsic-inline-size examples: no placeholder, theme tokens, explicit inline sizes, px shorthand, auto fallback forms, dynamic values, and cascade keywords.",
  hiddenLabel: "hidden inline size",
  intro: "Logical inline-axis placeholder size for skipped content. In horizontal writing modes, this is width.",
  lengthValue: "50",
  notes: {
    autoFallback: "auto plus a fallback length lets the browser reuse the last remembered inline size, then fall back to the authored length.",
    exactLength: "An explicit CSS length reserves that logical inline size while rendering is skipped.",
    globalKeywords: "Cascade keywords let contain-intrinsic-inline-size inherit, reset, or roll back without changing the utility prefix.",
    noPlaceholder: "contain-intrinsic-inline-size:none clears the skipped-content logical inline placeholder, so hidden content contributes no reserved inline size.",
    supportedForms: "Value-side variables keep project-level logical inline placeholders inspectable in markup.",
    themeTokens: "Container tokens reserve logical inline placeholders that match container-query scales; spacing tokens cover compact placeholder widths.",
    teacssShorthand: "A bare number is normalized to px, so contain-intrinsic-inline-size:50 emits a 50px logical inline placeholder.",
  },
  placeholderClassName: intrinsicSizePlaceholderMinHeightClassName,
  prefix: "contain-intrinsic-inline-size",
  property: "contain-intrinsic-inline-size",
  sourceHint:
    "contain-intrinsic-inline-size:none contain-intrinsic-inline-size:2c contain-intrinsic-inline-size:3x contain-intrinsic-inline-size:50px contain-intrinsic-inline-size:50 contain-intrinsic-inline-size:[auto_50px] contain-intrinsic-inline-size:$x contain-intrinsic-inline-size:inherit contain-intrinsic-inline-size:initial contain-intrinsic-inline-size:revert contain-intrinsic-inline-size:revert-layer contain-intrinsic-inline-size:unset",
  spacingLabel: "spacing inline size",
  spacingValue: "3x",
  supportedFormGuidance: "Reads the skipped-content logical inline placeholder size from a value-side CSS variable.",
};

function containmentRows(property: string) {
  return rowsForGeneratedGuidance(containmentTable, property, (value) => containmentGuidance(property, value));
}

function ContainmentCoreExamples({ groups, sourceHint }: { groups: readonly ContainmentExampleGroup[]; sourceHint?: string }) {
  return (
    <>
      <style>{intrinsicSizePreviewCss}</style>
      <CoreExampleGroups groups={groups} listAttribute="data-containment-example-list" renderSamples={(group) => <div className={rulePreviewRowClassName}>{group.samples}</div>} rowAttribute="data-containment-example-row" sourceHint={sourceHint} />
    </>
  );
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
const sizeContainBoxClassName = `${ruleFrameClassName} d:inline-block bg-color:primary-200 vertical-align:top`;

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
  background: var(--color-primary-900);
  color: var(--color-primary-100);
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
  accent-color: var(--color-primary-900);
}

[data-interpolate-size-label] {
  font-family: ${ruleMono};
  font-size: 12.5px;
  color: var(--color-primary-900);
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

function ContainIntrinsicBox({ axis, children, className, label, placeholderClassName, skipped = true, style }: { axis: ContainIntrinsicAxis; children: ReactNode; className: string; label: ReactNode; placeholderClassName: string; skipped?: boolean; style?: CSSProperties }) {
  return (
    <Sample label={label} className={intrinsicSizeSampleClassName}>
      <div className={intrinsicSizeStageClassName} data-contain-intrinsic-axis={axis} data-contain-intrinsic-stage="">
        <div data-contain-intrinsic-shell="">
          <div className={`${skipped ? "content-vis:hidden " : ""}${className} ${placeholderClassName}`} data-contain-intrinsic-placeholder="" data-contain-intrinsic-skipped={skipped ? "true" : "false"} style={style}>
            {children}
          </div>
          {skipped ? <div data-contain-intrinsic-overlay="">{containIntrinsicAxisLabels[axis]}</div> : null}
        </div>
        {skipped ? <div data-contain-intrinsic-ghost="">skipped content: {children}</div> : null}
      </div>
    </Sample>
  );
}

const containIntrinsicGlobalValues = ["inherit", "initial", "revert", "revert-layer", "unset"] as const;

function containIntrinsicClassName(config: ContainIntrinsicDemoConfig, value: string) {
  return `${config.prefix}:${value}`;
}

function containIntrinsicSupportedFormRows(config: ContainIntrinsicDemoConfig): readonly ContainmentReferenceRow[] {
  return [
    {
      className: containIntrinsicClassName(config, "$x"),
      css: `${config.property}:var(--x);`,
      guidance: config.supportedFormGuidance,
      value: "$x",
    },
  ];
}

function containIntrinsicGlobalRows(config: ContainIntrinsicDemoConfig): readonly ContainmentReferenceRow[] {
  return cssWideGuidanceRows(config.prefix, config.property).map((row) => ({
    className: row.className,
    css: row.css ?? `${config.property}:${row.className.slice(row.className.indexOf(":") + 1)};`,
    guidance: row.guidance,
    value: row.className.slice(row.className.indexOf(":") + 1),
  }));
}

function ContainIntrinsicSample({ children, config, skipped = true, style, value }: { children: ReactNode; config: ContainIntrinsicDemoConfig; skipped?: boolean; style?: CSSProperties; value: string }) {
  const className = containIntrinsicClassName(config, value);

  return (
    <ContainIntrinsicBox axis={config.axis} className={className} label={className} placeholderClassName={config.placeholderClassName} skipped={skipped} style={style}>
      {children}
    </ContainIntrinsicBox>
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
  if (value === "size") return "Use when outside layout should ignore the subtree's intrinsic size; pair it with contain-intrinsic-inline-size and contain-intrinsic-block-size when placeholders are needed.";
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
  if (value === "scroll-state") return "Use when descendants should query scroll-state features.";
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
  if (/^\d+c$/.test(value)) return `Uses the theme container token ${value} for a predictable skipped-content placeholder.`;
  if (/^\d+x$/.test(value)) return `Uses the theme spacing token ${value} for a predictable skipped-content placeholder.`;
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
      intro="Makes the element a query container so descendants can react to its size or scroll state."
      examplesNote="Core container-type examples: opt out, inline-size queries, two-axis size queries, dynamic values, and cascade keywords."
      reference={<ContainmentTokenReference property="container-type" cssKeywordValues={["normal", "inline-size", "size", "scroll-state"]} supportedFormValues={["[inline-size_scroll-state]", "$x"]} supportedFormRows={containerTypeSupportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported forms, and global keywords for container-type; scroll-state forms are experimental."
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
                  <div className="d:flex flex-direction:column flex-direction:row@container-sm gap:[10px]">
                    <span className={`${chipClassName} bg-color:primary-800 text-color:primary-000`}>item one</span>
                    <span className={`${chipClassName} bg-color:primary-800 text-color:primary-000`}>item two</span>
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
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/sidebar`}>stays muted</span>
              </ContainerNameBox>,
            ],
          },
          {
            title: "Named query containers",
            note: "Raw identifiers let descendant @container rules target the intended ancestor by name.",
            samples: [
              <ContainerNameBox key="named-sidebar" label="container-name:sidebar" className="container-name:sidebar container-type:inline-size">
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/sidebar`}>named query emphasizes text</span>
              </ContainerNameBox>,
              <ContainerNameBox key="main" label="container-name:main" className="container-name:main container-type:inline-size">
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/main`}>main query emphasizes text</span>
              </ContainerNameBox>,
              <ContainerNameBox key="card" label="container-name:card" className="container-name:card container-type:inline-size">
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/card`}>card query emphasizes text</span>
              </ContainerNameBox>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Bracket syntax preserves multi-name values, while variables let projects provide names from component state.",
            samples: [
              <ContainerNameBox key="bracket" label="container-name:[sidebar_card]" className="container-name:[sidebar_card] container-type:inline-size">
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/sidebar`}>sidebar or card target</span>
              </ContainerNameBox>,
              <ContainerNameBox key="variable" label="container-name:$x" className="container-name:$x container-type:inline-size" style={{ "--x": "sidebar" } as CSSProperties}>
                <span className={`${chipClassName} bg-color:neutral-100 text-color:neutral-900 text-color:primary-900@container-sm/sidebar`}>name from --x</span>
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
              <Sample key="size" label="contain:size + contain-intrinsic-inline-size:[140px] + contain-intrinsic-block-size:[56px]" className={containSampleClassName}>
                <div className={`contain:size contain-intrinsic-inline-size:[140px] contain-intrinsic-block-size:[56px] ${sizeContainBoxClassName}`}>
                  <span className={`${chipClassName} d:inline-block w:[220px]`}>child is wider than the placeholder</span>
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

function ContainIntrinsicDemo({ config }: { config: ContainIntrinsicDemoConfig }) {
  const lengthCssValue = `${config.lengthValue}px`;
  const autoFallbackValue = `[auto_${lengthCssValue}]`;
  const supportedFormValues = [config.containerValue, config.spacingValue, lengthCssValue, config.lengthValue, autoFallbackValue, "$x"];

  return (
    <DemoCanvasWithReference
      title={config.property}
      intro={config.intro}
      examplesNote={config.examplesNote}
      reference={<ContainmentTokenReference property={config.property} cssKeywordValues={["none"]} supportedFormValues={supportedFormValues} supportedFormRows={containIntrinsicSupportedFormRows(config)} globalKeywordRows={containIntrinsicGlobalRows(config)} />}
      referenceNote={`CSS keywords, TeaCSS-supported forms, and global keywords for ${config.property}.`}
    >
      <ContainmentCoreExamples
        sourceHint={config.sourceHint}
        groups={[
          {
            title: "No placeholder",
            note: config.notes.noPlaceholder,
            samples: [
              <ContainIntrinsicSample key="none" config={config} value="none">
                {config.hiddenLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "Theme tokens",
            note: config.notes.themeTokens,
            samples: [
              <ContainIntrinsicSample key="container" config={config} value={config.containerValue}>
                {config.containerLabel}
              </ContainIntrinsicSample>,
              <ContainIntrinsicSample key="spacing" config={config} value={config.spacingValue}>
                {config.spacingLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "Exact CSS length",
            note: config.notes.exactLength,
            samples: [
              <ContainIntrinsicSample key={lengthCssValue} config={config} value={lengthCssValue}>
                {config.hiddenLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "TeaCSS px shorthand",
            note: config.notes.teacssShorthand,
            samples: [
              <ContainIntrinsicSample key={config.lengthValue} config={config} value={config.lengthValue}>
                {config.hiddenLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "Auto fallback",
            note: config.notes.autoFallback,
            samples: [
              <ContainIntrinsicSample key="auto" config={config} value={autoFallbackValue}>
                {config.hiddenLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "Supported value forms",
            note: config.notes.supportedForms,
            samples: [
              <ContainIntrinsicSample key="variable" config={config} value="$x" style={{ "--x": `auto ${lengthCssValue}` } as CSSProperties}>
                {config.hiddenLabel}
              </ContainIntrinsicSample>,
            ],
          },
          {
            title: "Global keywords",
            note: config.notes.globalKeywords,
            samples: containIntrinsicGlobalValues.map((value) => (
              <ContainIntrinsicSample key={value} config={config} value={value} skipped={false}>
                {value}
              </ContainIntrinsicSample>
            )),
          },
        ]}
      />
    </DemoCanvasWithReference>
  );
}

export function ContainIntrinsicWidthDemo() {
  return <ContainIntrinsicDemo config={containIntrinsicWidthConfig} />;
}

export function ContainIntrinsicHeightDemo() {
  return <ContainIntrinsicDemo config={containIntrinsicHeightConfig} />;
}

export function ContainIntrinsicBlockSizeDemo() {
  return <ContainIntrinsicDemo config={containIntrinsicBlockSizeConfig} />;
}

export function ContainIntrinsicInlineSizeDemo() {
  return <ContainIntrinsicDemo config={containIntrinsicInlineSizeConfig} />;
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
