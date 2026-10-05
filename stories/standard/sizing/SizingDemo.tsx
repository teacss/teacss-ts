import { type CssWideKeyword, cssWideKeywordGuidance, cssWideKeywords } from "@teacss/storybooks/standard/cssWideKeywords";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { type GeneratedVocabTable } from "@teacss/storybooks/standard/generatedGuidance";
import { type RuleReferenceGroup, type RuleReferenceSubgroup, type RuleTokenGroup, ruleFrameClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { tokenGroupsByTokenValue, tokenValueFromClassName } from "@teacss/storybooks/standard/tokenReferenceRows";
import { Fragment, type ReactNode } from "react";
import sizingGeneratedTable from "../_vocab/tables.generated/sizing.json";

const sizingTable = sizingGeneratedTable as GeneratedVocabTable;
const previewLabelClassName = "max-w:100% min-w:0 font-family:mono font-size:[12.5px] text-color:primary-900 text-align:center white-space:normal overflow-wrap:anywhere";
const sampleRowClassName = "d:grid gap:[10px] align-items:center min-w:0";
const sampleColumnClassName = "d:grid gap:[6px] justify-items:center min-w:0";
const horizontalRailClassName = `${ruleFrameClassName} min-h:[38px] p:[6px] d:flex align-items:center overflow:hidden bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const horizontalBarClassName = "d:inline-grid align-items:center block-size:[24px] p-inline:[4px] bg-color:primary-900 text-color:primary-100 font-family:mono font-size:[10px] line-height:1 white-space:nowrap box-sizing:border-box overflow:hidden";
const verticalRailClassName = `${ruleFrameClassName} inline-size:[74px] block-size:[136px] p:[6px] d:flex align-items:end justify-content:center overflow:hidden bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const verticalBarClassName = "d:block inline-size:[42px] bg-color:primary-900 box-sizing:border-box overflow:hidden";
const clippedFillClassName = "bg-image:[repeating-linear-gradient(180deg,var(--color-primary-900)_0_10px,var(--color-neutral-900)_10px_20px)]";
const sizingCardsClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,170px),1fr))] gap:[8px] min-w:0";
const logicalAxisSurfaceClassName = `${ruleFrameClassName} min-h:[118px] p:[12px] d:grid place-items:center overflow:hidden box-sizing:border-box`;
const logicalAxisTargetClassName = "bg-color:primary-900 text-color:primary-100 d:grid place-items:center font-family:mono font-size:[10px] box-sizing:border-box";

const sizeContainerScaleValues = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
const sizeSpacingScaleValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const sizeThemeValues = [...sizeContainerScaleValues, ...sizeSpacingScaleValues] as const;
const sizeNumericLengthValues = ["0", "0.5", "4", "1/2", "px", "10px", "50%", "100%"] as const;
const sizeBaseCssKeywordValues = ["auto", "stretch", "contain"] as const;
const sizeMaxOnlyCssKeywordValues = ["none"] as const;
const sizeCssKeywordValues = [...sizeBaseCssKeywordValues, ...sizeMaxOnlyCssKeywordValues] as const;
const sizeAliasValues = ["min", "max", "fit"] as const;
const sizeViewportValues = ["screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh"] as const;
const sizeVariableAndArbitraryValues = ["[calc(100%_-_2rem)]", "$size", "$size|2px"] as const;
const sizeSupportedFormValues = [...sizeNumericLengthValues, ...sizeAliasValues, ...sizeViewportValues, ...sizeVariableAndArbitraryValues] as const;
function isCssWideKeyword(value: string): value is CssWideKeyword {
  return (cssWideKeywords as readonly string[]).includes(value);
}

function sizeGroups(family: "width" | "height" | "inline-size" | "block-size" | "dimensions" | "size", definitions: readonly { title: string; prefix: string }[]): RuleTokenGroup[] {
  const rows = sizingTable[family] ?? [];
  return definitions.map((definition) => ({
    title: definition.title,
    rows: rows.filter((row) => row.class.startsWith(`${definition.prefix}:`)).map((row) => ({ className: row.class, css: row.css })),
  }));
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
  if (value === "1/2" || value === "50%") return `Sets ${target} to 50% of the corresponding containing-block dimension.`;
  if (/^\d+$/.test(value)) return `Sets ${target} to ${value} times the base spacing unit.`;
  if (value === "px") return `Sets ${target} to the fixed pixel length 1px.`;
  if (/^\d+px$/.test(value)) return `Sets ${target} to the fixed pixel length ${value}.`;
  if (value === "auto") return `Lets the browser calculate ${target}.`;
  if (value === "screen") return `Sets ${target} to the corresponding full viewport axis: vw/vh for physical width/height and vi/vb for logical inline/block size.`;
  if (value === "dvw" || value === "dvh") return `Uses the dynamic viewport ${value.endsWith("w") ? "width" : "height"} unit, which follows browser UI changes.`;
  if (value === "lvw" || value === "lvh") return `Uses the large viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "svw" || value === "svh") return `Uses the small viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "min") return `Fits ${target} to the smallest content-based size.`;
  if (value === "max") return `Fits ${target} to the preferred unwrapped content size.`;
  if (value === "fit") return `Fits ${target} to content while respecting available space.`;
  if (value === "stretch") return `Stretches ${target} across the available space where supported.`;
  if (value === "contain") return `Uses the CSS contain sizing keyword for ${target} where supported.`;
  if (value === "$size") return `Reads ${target} from the CSS variable --size.`;
  if (value === "$size|2px") return `Reads ${target} from --size and falls back to 2px when the variable is unset.`;
  if (value.startsWith("[")) return `Uses an arbitrary exact ${target} value.`;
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

function sizingReferenceGroups(groups: readonly RuleTokenGroup[]): RuleReferenceGroup[] {
  if (groups.length === 0) return [];

  const definitions: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeThemeValues),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeCssKeywordValues),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, sizeSupportedFormValues),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: sizingReferenceSectionsForValues(groups, cssWideKeywords),
    },
  ];

  return definitions.filter((definition) => definition.sections?.some((section) => section.rows.length > 0));
}

function PreviewLabel({ children }: { children: string }) {
  return <code className={previewLabelClassName}>{children}</code>;
}

type HorizontalSizeSampleProps = {
  baseClassName?: string;
  className: string;
  label?: ReactNode;
};

function HorizontalSizeSample({ className, baseClassName, label = className }: HorizontalSizeSampleProps) {
  return (
    <div className={sampleRowClassName}>
      <PreviewLabel>{className}</PreviewLabel>
      <div className={horizontalRailClassName}>
        <span className={`${className} ${horizontalBarClassName}${baseClassName ? ` ${baseClassName}` : ""}`}>{label}</span>
      </div>
    </div>
  );
}

function VerticalSizeSample({ className, baseClassName }: { className: string; baseClassName?: string }) {
  return (
    <div className={sampleColumnClassName}>
      <PreviewLabel>{className}</PreviewLabel>
      <div className={verticalRailClassName}>
        <span className={`${className} ${verticalBarClassName}${baseClassName ? ` ${baseClassName}` : ""}`} />
      </div>
    </div>
  );
}

function LogicalAxisSample({ axis, className, vertical = false }: { axis: "block" | "inline"; className: string; vertical?: boolean }) {
  const context = vertical ? "vertical" : "horizontal";
  const crossSizeClassName = axis === "inline" ? "block-size:[44px]" : "inline-size:[44px]";
  return (
    <div className={sampleColumnClassName}>
      <PreviewLabel>{`${className} / ${vertical ? "vertical-rl" : "horizontal-tb"}`}</PreviewLabel>
      <div className={`${logicalAxisSurfaceClassName}${vertical ? " writing-mode:vertical-rl" : ""}`} data-logical-axis={`${axis}-${context}`}>
        <span className={`${className} ${crossSizeClassName} ${logicalAxisTargetClassName}`}>
          <span className="writing-mode:horizontal-tb">{axis}</span>
        </span>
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
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-sizing-example-list"
      renderSamples={(group) => (
        <div className={group.sampleLayout === "cards" ? sizingCardsClassName : "min-w:0"} data-sizing-example-samples="" {...(group.sampleLayout ? { "data-sizing-example-sample-layout": group.sampleLayout } : {})}>
          {group.samples.map((sample, index) => (
            <Fragment key={index}>{sample}</Fragment>
          ))}
        </div>
      )}
      rowAttribute="data-sizing-example-row"
    />
  );
}

const sizingReferenceNote = "Complete list of theme size tokens, CSS sizing keywords, supported TeaCSS forms, and global keywords. Open when you need the full generated surface.";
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

function WidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="w:1c" />
      <HorizontalSizeSample className="w:9x" />
      <HorizontalSizeSample className="w:1/2" />
      <HorizontalSizeSample className="w:100%" />
    </>
  );
}

function MinWidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="min-w:6x" baseClassName="w:[12px]" />
      <HorizontalSizeSample className="min-w:9x" baseClassName="w:[12px]" />
    </>
  );
}

function MaxWidthPreview() {
  return (
    <>
      <HorizontalSizeSample className="max-w:1c" baseClassName="w:100%" />
      <HorizontalSizeSample className="max-w:2c" baseClassName="w:100%" />
    </>
  );
}

function WidthValueFormsPreview() {
  return (
    <>
      <HorizontalSizeSample className="w:auto" label="auto" />
      <HorizontalSizeSample className="w:fit" label="fit-content" />
      <HorizontalSizeSample className="w:[120px]" label="120px" />
      <HorizontalSizeSample className="w:$size" baseClassName="$size:9rem" label="var(--size)" />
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
      <VerticalSizeSample className="min-h:6x" baseClassName="h:[12px]" />
      <VerticalSizeSample className="min-h:9x" baseClassName="h:[12px]" />
    </>
  );
}

function MaxHeightPreview() {
  return (
    <>
      <VerticalSizeSample className="max-h:4x overflow:hidden" baseClassName={`h:[112px] ${clippedFillClassName}`} />
      <VerticalSizeSample className="max-h:8x overflow:hidden" baseClassName={`h:[112px] ${clippedFillClassName}`} />
    </>
  );
}

function HeightValueFormsPreview() {
  return (
    <>
      <VerticalSizeSample className="h:screen" />
      <VerticalSizeSample className="h:dvh" />
      <VerticalSizeSample className="h:[72px]" />
      <VerticalSizeSample className="h:$size" baseClassName="$size:5rem" />
    </>
  );
}

function InlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="inline-size:1c" />
      <HorizontalSizeSample className="inline-size:9x" />
      <HorizontalSizeSample className="inline-size:1/2" />
      <HorizontalSizeSample className="inline-size:2c" />
      <LogicalAxisSample axis="inline" className="inline-size:[72px]" />
      <LogicalAxisSample axis="inline" className="inline-size:[72px]" vertical />
    </>
  );
}

function BlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="block-size:4x" />
      <VerticalSizeSample className="block-size:6x" />
      <VerticalSizeSample className="block-size:8x" />
      <VerticalSizeSample className="block-size:1/2" />
      <LogicalAxisSample axis="block" className="block-size:[72px]" />
      <LogicalAxisSample axis="block" className="block-size:[72px]" vertical />
    </>
  );
}

function MinInlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="min-inline-size:6x" baseClassName="inline-size:[12px]" />
      <HorizontalSizeSample className="min-inline-size:9x" baseClassName="inline-size:[12px]" />
    </>
  );
}

function MaxInlineSizePreview() {
  return (
    <>
      <HorizontalSizeSample className="max-inline-size:1c" baseClassName="inline-size:100%" />
      <HorizontalSizeSample className="max-inline-size:2c" baseClassName="inline-size:100%" />
    </>
  );
}

function InlineSizeValueFormsPreview() {
  return (
    <>
      <HorizontalSizeSample className="inline-size:auto" label="auto" />
      <HorizontalSizeSample className="inline-size:fit" label="fit-content" />
      <HorizontalSizeSample className="inline-size:[120px]" label="120px" />
      <HorizontalSizeSample className="inline-size:$size" baseClassName="$size:9rem" label="var(--size)" />
    </>
  );
}

function MinBlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="min-block-size:6x" baseClassName="block-size:[12px]" />
      <VerticalSizeSample className="min-block-size:9x" baseClassName="block-size:[12px]" />
    </>
  );
}

function MaxBlockSizePreview() {
  return (
    <>
      <VerticalSizeSample className="max-block-size:4x overflow:hidden" baseClassName={`block-size:[112px] ${clippedFillClassName}`} />
      <VerticalSizeSample className="max-block-size:8x overflow:hidden" baseClassName={`block-size:[112px] ${clippedFillClassName}`} />
    </>
  );
}

function BlockSizeValueFormsPreview() {
  return (
    <>
      <VerticalSizeSample className="block-size:screen" />
      <VerticalSizeSample className="block-size:dvh" />
      <VerticalSizeSample className="block-size:[72px]" />
      <VerticalSizeSample className="block-size:$size" baseClassName="$size:5rem" />
    </>
  );
}

const widthGroups = sizeGroups("width", [
  { title: "width", prefix: "w" },
  { title: "min-width", prefix: "min-w" },
  { title: "max-width", prefix: "max-w" },
]);
const heightGroups = sizeGroups("height", [
  { title: "height", prefix: "h" },
  { title: "min-height", prefix: "min-h" },
  { title: "max-height", prefix: "max-h" },
]);
const inlineSizeGroups = sizeGroups("inline-size", [
  { title: "inline-size", prefix: "inline-size" },
  { title: "min-inline-size", prefix: "min-inline-size" },
  { title: "max-inline-size", prefix: "max-inline-size" },
]);
const blockSizeGroups = sizeGroups("block-size", [
  { title: "block-size", prefix: "block-size" },
  { title: "min-block-size", prefix: "min-block-size" },
  { title: "max-block-size", prefix: "max-block-size" },
]);
const dimensionsGroups = sizeGroups("dimensions", [
  { title: "dimensions", prefix: "dimensions" },
  { title: "min-dimensions", prefix: "min-dimensions" },
  { title: "max-dimensions", prefix: "max-dimensions" },
]);
const pairedSizeGroups = sizeGroups("size", [
  { title: "size", prefix: "size" },
  { title: "min-size", prefix: "min-size" },
  { title: "max-size", prefix: "max-size" },
]);

export function DimensionsDemo() {
  return (
    <SizingPage
      title="dimensions"
      intro="Dimensions sets width and height to the same input. Its min and max forms constrain both physical axes together."
      groups={dimensionsGroups}
      exampleGroups={[sizingExample("Equal physical dimensions", "dimensions:8x sets both width and height. The two axes may still compute differently for relative values.", <div className="dimensions:8x border-width:1 border-color:neutral-500" />, "cards")]}
    />
  );
}

export function PairedSizeDemo() {
  return (
    <SizingPage
      title="size"
      intro="Size sets inline-size and block-size together, following writing mode. Its min and max forms constrain both logical axes."
      groups={pairedSizeGroups}
      exampleGroups={[sizingExample("Equal logical sizes", "size:8x sets both logical axes. In vertical writing modes inline and block map to different physical sides.", <div className="size:8x border-width:1 border-color:neutral-500" />, "cards")]}
    />
  );
}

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
        sizingExample("Preferred inline size", "inline-size:* sets the element's preferred logical inline size, so the same class follows writing mode instead of hard-coding a physical width.", <InlineSizePreview />, "cards"),
        sizingExample("Minimum inline size", "min-inline-size:* keeps enough logical inline space for readable content while still allowing the element to grow.", <MinInlineSizePreview />, "cards"),
        sizingExample("Maximum inline size", "max-inline-size:* caps logical inline growth for text, cards, and media without assuming horizontal writing.", <MaxInlineSizePreview />, "cards"),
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
        sizingExample("Preferred block size", "block-size:* sets the element's preferred logical block size, keeping vertical and horizontal writing modes predictable.", <BlockSizePreview />, "cards"),
        sizingExample("Minimum block size", "min-block-size:* gives components a logical block-size floor when they need stable depth but can still expand.", <MinBlockSizePreview />, "cards"),
        sizingExample("Maximum block size", "max-block-size:* caps logical block growth when overflow, clipping, or scroll behavior should begin after a limit.", <MaxBlockSizePreview />, "cards"),
        sizingExample("Supported value forms", "Block-size accepts viewport aliases, dynamic viewport units, exact bracket values, and CSS variables in addition to theme scales.", <BlockSizeValueFormsPreview />, "cards"),
      ]}
    />
  );
}
