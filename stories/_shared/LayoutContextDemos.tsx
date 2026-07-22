import type { CSSProperties, ReactNode } from "react";
import basesTable from "../_vocab/tables.generated/bases.json";
import graphicsTable from "../_vocab/tables.generated/graphics.json";
import overflowsTable from "../_vocab/tables.generated/overflows.json";
import publishingTable from "../_vocab/tables.generated/publishing.json";
import wrappingTable from "../_vocab/tables.generated/wrapping.json";
import { DemoSection } from "./DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "./DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "./generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup, type StandardGeneratedExampleGroupInput } from "./StandardGeneratedSections";
import { BrowserGatedCssNote, BrowserGatedNote } from "./SupportNotes";

type ContextRow = GeneratedGuidanceRow;

const contextTable = { ...basesTable, ...publishingTable, ...wrappingTable, ...graphicsTable, ...overflowsTable } as GeneratedVocabTable;
const alphaShapeMaskUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='black' fill-opacity='.12'/%3E%3Ccircle cx='56' cy='62' r='48' fill='black' fill-opacity='.52'/%3E%3Ccircle cx='76' cy='58' r='31' fill='black'/%3E%3C/svg%3E";
const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='120' viewBox='0 0 240 120'%3E%3Crect width='120' height='60' fill='%23f59e0b'/%3E%3Crect x='120' width='120' height='60' fill='%230ea5e9'/%3E%3Crect y='60' width='120' height='60' fill='%2314b8a6'/%3E%3Crect x='120' y='60' width='120' height='60' fill='%237c3aed'/%3E%3Ccircle cx='24' cy='24' r='13' fill='white'/%3E%3Cpath d='M216 96l-18-10v20z' fill='white'/%3E%3C/svg%3E";
const smallPhoto = photo.replace("width='240' height='120'", "width='48' height='24'");
const sampleText = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen";
const frameClassName = "outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] p:2x";
const boxClassName = "bg-color:[#0f766e] text-color:white p-y:[6px] p-x:[10px]";
const mutedTextClassName = "text-color:[#64748b] font-size:[12px] line-height:[1.35]";
const lineClassName = "d:block h:[9px] bg-color:[color-mix(in_oklab,currentColor_13%,transparent)]";

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): ContextRow[] {
  return rowsForGeneratedGuidance(contextTable, property, guidance);
}

function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property}.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} to the value from the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones.`;
  return "";
}

function columnsGuidance(value: string) {
  if (value === "auto") return "Lets the browser choose the column count from column width and available space.";
  if (/^\d$/.test(value)) return `Creates ${value} fixed column${value === "1" ? "" : "s"} for flowing text.`;
  return `Uses TeaCSS's container scale as the preferred column width, so the browser creates as many columns as fit.`;
}

function columnSpanGuidance(value: string) {
  if (value === "none") return "The element stays inside the current column.";
  if (value === "all") return "The element spans across every column, often for headings inside multi-column text.";
  return cascadeGuidance("column-span", value);
}

function breakGuidance(property: "break-before" | "break-after" | "break-inside", value: string) {
  const target = property.replace("break-", "");
  if (value === "auto") return `Allows the browser to decide whether a fragmentation break happens ${target}.`;
  if (value === "avoid") return `Avoids any page, column, or region break ${target} when possible.`;
  if (value === "always" || value === "all") return `Forces a fragmentation break ${target}.`;
  if (value === "page" || value === "avoid-page") return `${value.startsWith("avoid") ? "Avoids" : "Forces"} a page break ${target}.`;
  if (value === "left" || value === "right" || value === "recto" || value === "verso") return `Targets a named page side in paged media.`;
  if (value === "column" || value === "avoid-column") return `${value.startsWith("avoid") ? "Avoids" : "Forces"} a column break ${target}; easiest to see in multi-column layout.`;
  if (value === "region" || value === "avoid-region") return `${value.startsWith("avoid") ? "Avoids" : "Forces"} a CSS region break where regions are supported.`;
  return cascadeGuidance(property, value);
}

function pageGuidance(value: string) {
  if (value === "auto") return "Uses the nearest ancestor's named page, or the default page when no ancestor names one.";
  if (value.startsWith("[")) return "Uses an exact named page value for paged media.";
  if (value.startsWith("$")) return "Reads the named page from a CSS variable.";
  return cascadeGuidance("page", value) || `Assigns this element to the ${value} named page type.`;
}

function overflowGuidance(value: string, className: string) {
  const axis = className.startsWith("overflow-x") ? "inline axis" : className.startsWith("overflow-y") ? "block axis" : "both axes";
  if (value === "visible") return `Lets overflow paint outside the box on ${axis}.`;
  if (value === "hidden") return `Clips overflow on ${axis} and hides the scrollbar.`;
  if (value === "clip") return `Clips overflow on ${axis} and disables scrolling for the clipped area.`;
  if (value === "scroll") return `Shows scrolling behavior on ${axis} whether content currently overflows or not.`;
  if (value === "auto") return `Adds scrolling on ${axis} only when content needs it.`;
  if (value === "overlay") return `Legacy overlay scrollbar behavior; prefer auto unless you specifically need the old value.`;
  return cascadeGuidance("overflow", value);
}

function overflowAnchorGuidance(value: string) {
  if (value === "auto") return "Allows scroll anchoring, so the browser may keep the viewport stable when content above changes.";
  return "Opts this element out of scroll anchoring when automatic scroll stabilization would be surprising.";
}

function overflowClipMarginGuidance(value: string) {
  if (value === "0") return "Uses the clipped edge exactly.";
  if (value.startsWith("[")) return "Uses an exact CSS value, including a clip edge and distance when both are needed.";
  return `Allows clipped content to paint ${value} spacing units past the overflow clip edge.`;
}

function objectFitGuidance(value: string) {
  if (value === "cover") return "Fills the box while preserving aspect ratio; extra image area is cropped.";
  if (value === "contain") return "Fits the whole image inside the box while preserving aspect ratio.";
  if (value === "fill") return "Stretches the image to the box, even if that changes its aspect ratio.";
  if (value === "none") return "Keeps the image's intrinsic size inside the box.";
  if (value === "[cover_scale-down]") return "Uses cover sizing, then prevents the image from being enlarged beyond its natural size.";
  return "Chooses none or contain, whichever produces the smaller rendered image.";
}

function objectPositionGuidance(value: string) {
  if (value === "center") return "Centers the replaced content inside its box.";
  if (value === "[25%_75%]") return "Places the 25% point of the image at 25% horizontally and the 75% point at 75% vertically.";
  return `Anchors the replaced content to the ${value.replace("-", " ")} of the box.`;
}

function aspectRatioGuidance(value: string) {
  if (value === "auto") return "Uses the element's natural ratio, or no preferred ratio when it has none.";
  if (value === "square") return "Locks the box to a 1:1 ratio.";
  if (value === "[auto_16/9]") return "Uses the natural ratio for replaced content and a 16:9 preferred ratio until that ratio is available.";
  return "Locks the box to a 16:9 video ratio.";
}

function shapeOutsideGuidance(value: string) {
  if (value === "none") return "Uses the normal float rectangle; surrounding text does not follow a custom shape.";
  if (value.endsWith("box")) return `Wraps text around the float's ${value.replace("-", " ")}.`;
  if (value === "[circle(50%)]") return "Uses a circular basic shape; the element must be floated before text can wrap around it.";
  if (value === "[url(mask.png)]") return "Uses an image alpha shape; replace mask.png with a real asset path in an application.";
  return cascadeGuidance("shape-outside", value);
}

function shapeInsideGuidance(value: string) {
  if (value === "auto") return "Keeps the normal rectangular content area.";
  if (value === "outside-shape") return "Mirrors the outside shape so inside content uses the same contour.";
  if (value === "display") return "Uses the round display edge as the inside content shape where supported.";
  if (value.endsWith("box")) return `Uses the ${value.replace("-", " ")} as the inside reference box.`;
  if (value === "[circle(50%)]") return "Uses a circular inside shape for content layout.";
  if (value === "[circle(50%)_border-box]") return "Combines a circular basic shape with the border-box reference.";
  if (value === "[url(mask.png)]") return "Uses an image alpha shape; replace mask.png with a real asset path in an application.";
  return cascadeGuidance("shape-inside", value);
}

function shapeMarginGuidance(value: string) {
  if (value.startsWith("[")) return "Uses an exact CSS length for extra space around the shape contour.";
  return `Adds ${value} of distance between wrapped text and the shape contour.`;
}

function shapeImageThresholdGuidance(value: string) {
  if (value === "0") return "Any non-transparent pixel participates in the image shape.";
  if (value === "1") return "Only fully opaque pixels participate in the image shape.";
  return `Uses ${value} as the alpha cutoff for image-based shape wrapping.`;
}

function borderBoundaryGuidance(value: string) {
  if (value === "none") return "Draws borders without an extra round-display boundary constraint.";
  if (value === "parent") return "Constrains extra border drawing to the element's parent boundary.";
  if (value === "display") return "Constrains extra border drawing to the round display edge.";
  return cascadeGuidance("border-boundary", value);
}

function wrapFlowGuidance(value: string) {
  if (value === "auto") return "Keeps normal layout; the element does not become an exclusion.";
  if (value === "both") return "Allows inline content to flow on both sides of the exclusion area.";
  if (value === "start") return "Allows inline content on the start side and keeps the end side empty.";
  if (value === "end") return "Allows inline content on the end side and keeps the start side empty.";
  if (value === "minimum") return "Uses whichever inline side offers the smaller opening.";
  if (value === "maximum") return "Uses whichever inline side offers the larger opening.";
  if (value === "clear") return "Keeps inline content before and after the exclusion in the block direction.";
  return cascadeGuidance("wrap-flow", value);
}

function wrapThroughGuidance(value: string) {
  if (value === "wrap") return "Inherits the parent wrapping context, so outside exclusions still affect descendants.";
  if (value === "none") return "Starts a fresh wrapping context so outside exclusions do not affect descendants.";
  return cascadeGuidance("wrap-through", value);
}

function GuidedContextDemo({
  title,
  intro,
  label,
  note,
  rows,
  children,
  support,
  exampleGroups,
  exampleTitleForSection,
  groupReferenceRowsByCssProperty,
  referenceGroupDataAttribute,
}: {
  title: string;
  intro: ReactNode;
  label?: string;
  note: ReactNode;
  rows: readonly ContextRow[];
  children: ReactNode;
  support?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  exampleTitleForSection?: (label: string, index: number) => ReactNode;
  groupReferenceRowsByCssProperty?: boolean;
  referenceGroupDataAttribute?: `data-${string}`;
}) {
  const guidance = (value: string, className: string) => rows.find((row) => row.className === className)?.guidance ?? rows.find((row) => row.value === value)?.guidance ?? `Sets ${title} to ${value}.`;

  return (
    <StandardGeneratedDemo
      anchorPrefix={`context-${title}`}
      exampleGroups={exampleGroups}
      guidance={guidance}
      exampleTitleForSection={exampleTitleForSection}
      groupReferenceRowsByCssProperty={groupReferenceRowsByCssProperty}
      intro={intro}
      label={label ?? `${title}:`}
      note={note}
      property={title}
      referenceGroupDataAttribute={referenceGroupDataAttribute}
      splitDemoSections
      table={contextTable}
      title={title}
    >
      {children}
      {support}
    </StandardGeneratedDemo>
  );
}

function RoundDisplayShell({ className, children }: { className: string; children: ReactNode }) {
  const isBoundarySample = className.startsWith("border-boundary");
  const fallbackNote = isBoundarySample ? "Screen fallback keeps the border inside ordinary flow; a supporting round-display engine may clip it to the declared boundary." : "Screen fallback stays rectangular; a supporting round-display or Shapes engine may use the declared inside contour.";
  return (
    <LabeledSample label={className}>
      <div
        className={`${className} ${frameClassName} box-sizing:border-box max-w:full w:[260px] min-h:[176px] d:grid gap:2x align-content:start`}
        data-boundary-target={isBoundarySample ? className : undefined}
        data-inside-shape-target={isBoundarySample ? undefined : className}
        data-layout-fallback={className}
        data-example-mode="ordinary-flow-fallback"
      >
        <div className="d:grid gap:[5px] p:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_16%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
          <strong>{children}</strong>
          <span className="h:[7px] bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]" />
          <span className="h:[7px] w:[82%] bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]" />
          <span className="h:[7px] w:[62%] bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]" />
        </div>
        <p className="m:0 text-color:[#0f766e] font-size:[12px] line-height:[1.45]">{fallbackNote}</p>
      </div>
    </LabeledSample>
  );
}

function FigureImage({ className, caption, intrinsicFixture, src = photo }: { className: string; caption: string; intrinsicFixture?: string; src?: string }) {
  return (
    <figure className="m:0 text-align:center">
      <img className={`${className} d:block w:[108px] h:[72px] bg-color:[color-mix(in_oklab,currentColor_6%,transparent)]`} src={src} alt="" width="108" height="72" data-intrinsic-fixture={intrinsicFixture} />
      <figcaption className="font-size:[11px] m-t:[3px]">{caption}</figcaption>
    </figure>
  );
}

function ColumnArticle() {
  return (
    <>
      <p className="break-inside:avoid m:[0_0_10px] p-y:[7px] p-x:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:1x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">
        <strong className="d:block m-b:[2px] text-color:[#0f766e] font-size:[11px] font-weight:7x text-transform:uppercase">Lead</strong>
        Opening copy sets the topic and gives the formatter enough text to wrap.
      </p>
      <p className="break-inside:avoid m:[0_0_10px] p-y:[7px] p-x:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:1x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">
        <strong className="d:block m-b:[2px] text-color:[#0f766e] font-size:[11px] font-weight:7x text-transform:uppercase">Detail</strong>
        The next block continues in the following column when the class creates one.
      </p>
      <p className="break-inside:avoid m:[0_0_10px] p-y:[7px] p-x:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:1x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">
        <strong className="d:block m-b:[2px] text-color:[#0f766e] font-size:[11px] font-weight:7x text-transform:uppercase">Quote</strong>
        Short fragments make the column breaks easy to scan in a compact preview.
      </p>
      <p className="break-inside:avoid m:[0_0_10px] p-y:[7px] p-x:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:1x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">
        <strong className="d:block m-b:[2px] text-color:[#0f766e] font-size:[11px] font-weight:7x text-transform:uppercase">Note</strong>
        Width tokens behave as preferred column measures instead of fixed counts.
      </p>
    </>
  );
}

const columnSampleWidthClassNames = {
  standard: "w:[360px]",
  wide: "w:[520px]",
  large: "w:[540px]",
} as const;

function ColumnSample({ className, children, size = "standard", variables }: { className: string; children?: ReactNode; size?: keyof typeof columnSampleWidthClassNames; variables?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-columns-scroll="" className="min-w:0 max-w:full overflow-x:auto overscroll-x:contain scrollbar-width:thin" aria-label={`Local columns preview for ${className}; scroll horizontally if columns overflow`}>
        <div className={`${className} ${frameClassName} ${columnSampleWidthClassNames[size]} box-sizing:border-box max-w:full gap-column:[18px] rule-column:[1px_solid_color-mix(in_oklab,currentColor_16%,transparent)] line-height:[1.45]`} data-columns-sample={className} style={variables}>
          {children ?? <ColumnArticle />}
        </div>
      </section>
    </LabeledSample>
  );
}

function usesLiveColumnFragmentation(className: string) {
  const value = className.slice(className.indexOf(":") + 1);
  if (className.startsWith("break-inside")) return value === "auto" || value === "avoid" || value === "avoid-column";
  return value === "auto" || value === "avoid" || value === "always" || value === "all" || value === "column" || value === "avoid-column";
}

function FragmentationSample({ className, children }: { className: string; children: ReactNode }) {
  const breakMode = className.startsWith("break-before") ? "before" : className.startsWith("break-after") ? "after" : "inside";
  if (!usesLiveColumnFragmentation(className)) {
    return (
      <LabeledSample label={className}>
        <article className={`${className} ${frameClassName} box-sizing:border-box max-w:full w:[318px] min-h:[148px] d:grid gap:2x align-content:start`} data-fragmentation-fallback={className} data-break-mode={breakMode} data-example-mode="ordinary-flow-fallback">
          <strong className="text-color:[#0f766e]">Ordinary screen flow</strong>
          <p className="m:0 line-height:[1.45]">{children}</p>
          <p className={mutedTextClassName}>The class remains inspectable here, but this screen preview does not draw a page or region break that the browser did not create.</p>
        </article>
      </LabeledSample>
    );
  }
  return (
    <LabeledSample label={className}>
      <div className={`columns:2 column-fill:auto h:[190px] w:[318px] max-w:full box-sizing:border-box gap-column:2x ${frameClassName} line-height:[1.4]`} data-fragmentation-sample={className} data-break-mode={breakMode} data-fragmentation-context="columns">
        <p className="m:[0_0_8px]">Lead copy occupies the first column before the target.</p>
        <article className={`${className} ${boxClassName} break-inside:avoid m-b:2x min-h:[76px] d:grid gap:1x align-content:start`}>
          <strong>target</strong>
          <span>{children}</span>
        </article>
        <p className="m:0">Following copy shows where column flow resumes.</p>
      </div>
    </LabeledSample>
  );
}

function OverflowSample({ axis, children, className }: { axis: "both" | "inline" | "block"; children: ReactNode; className: string }) {
  const hasInlineOverflow = axis !== "block";
  const hasBlockOverflow = axis !== "inline";
  const sampleWidthClassName = axis === "inline" ? "w:[312px]" : "w:[260px]";
  const stageHeightClassName = hasBlockOverflow ? "h:[148px]" : "h:[94px]";
  const targetHeightClassName = hasBlockOverflow ? "h:[82px]" : "h:[64px]";
  const targetWidthClassName = axis === "inline" ? "w:[172px]" : "w:[154px]";
  const contentHeightClassName = hasBlockOverflow ? "min-h:[132px]" : "min-h:[48px]";
  const contentWidthClassName = hasInlineOverflow ? "w:[260px]" : "w:full";
  return (
    <LabeledSample label={className}>
      <div data-overflow-axis={axis} data-overflow-sample={className} className={`${frameClassName} ${sampleWidthClassName} max-w:full box-sizing:border-box d:grid gap:2x`}>
        <div className={`${stageHeightClassName} position:relative`}>
          <div className={`${className} ${targetHeightClassName} ${targetWidthClassName} position:relative bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)]`}>
            <div className={`${contentHeightClassName} ${contentWidthClassName} box-sizing:border-box d:grid gap:[6px] p:2x`}>
              <span className="d:block h:[10px] w:[92%] bg-color:[#14b8a6]" />
              <span className={`d:block h:[10px] ${hasInlineOverflow ? "w:[84%]" : "w:[72%]"} bg-color:[#14b8a6]`} />
              <span className={`d:block h:[10px] ${hasInlineOverflow ? "w:[96%]" : "w:[64%]"} bg-color:[#14b8a6]`} />
              {hasBlockOverflow ? (
                <>
                  <span className={`d:block h:[10px] ${hasInlineOverflow ? "w:[76%]" : "w:[82%]"} bg-color:[#14b8a6]`} />
                  <span className={`d:block h:[10px] ${hasInlineOverflow ? "w:[88%]" : "w:[70%]"} bg-color:[#14b8a6]`} />
                  <span className={`d:block h:[10px] ${hasInlineOverflow ? "w:[68%]" : "w:[78%]"} bg-color:[#14b8a6]`} />
                </>
              ) : null}
            </div>
          </div>
        </div>
        <span className={mutedTextClassName}>{children}</span>
      </div>
    </LabeledSample>
  );
}

function contextExampleGroups(titles: readonly ReactNode[], groups: readonly StandardGeneratedExampleGroupInput[]): readonly StandardGeneratedExampleGroup[] {
  return groups.map((group, index) => ({ ...group, title: titles[index] ?? "Examples" }));
}

const publishingReferenceProps = {
  groupReferenceRowsByCssProperty: true,
  referenceGroupDataAttribute: "data-family",
} as const;

const breakBeforeExampleGroups: readonly StandardGeneratedExampleGroup[] = contextExampleGroups(
  ["Automatic before behavior", "Forced before breaks", "Paged before breaks", "Column before breaks", "Region before breaks", "Cascade keywords"],
  [
    {
      note: "auto lets the formatter decide; avoid asks every fragmentation context to keep the element with previous content when possible.",
      samples: [
        {
          key: "break-before-neutral",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:auto">browser decides before this box</FragmentationSample>
              <FragmentationSample className="break-before:avoid">avoid a break before this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "always requests a break in the current fragmentation context; all forces every relevant fragmentation context.",
      samples: [
        {
          key: "break-before-forced",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:always">force a break before this box</FragmentationSample>
              <FragmentationSample className="break-before:all">force all breaks before this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "page-oriented values target printed or paged output, including left/right page sides and recto/verso book sides.",
      samples: [
        {
          key: "break-before-page",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-before:avoid-page">avoid a page break before this box</FragmentationSample>
                <FragmentationSample className="break-before:page">start a page before this box</FragmentationSample>
                <FragmentationSample className="break-before:left">start on a left page</FragmentationSample>
                <FragmentationSample className="break-before:right">start on a right page</FragmentationSample>
                <FragmentationSample className="break-before:recto">start on a recto page</FragmentationSample>
                <FragmentationSample className="break-before:verso">start on a verso page</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-before" value="page" effect="a visible page break in screen media" />
            </>
          ),
        },
      ],
    },
    {
      note: "column and avoid-column are the easiest values to inspect in the browser because they affect multi-column layout.",
      samples: [
        {
          key: "break-before-column",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:avoid-column">try to avoid a column break before this box</FragmentationSample>
              <FragmentationSample className="break-before:column">start a new column before this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "region values document CSS Region intent for engines or output targets that support region fragmentation.",
      samples: [
        {
          key: "break-before-region",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-before:avoid-region">avoid a region break before this box</FragmentationSample>
                <FragmentationSample className="break-before:region">start a region before this box</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-before" value="region" effect="a visible CSS Region break" />
            </>
          ),
        },
      ],
    },
    {
      note: "Global cascade keywords are available when a break decision needs to inherit, reset, or roll back through the cascade.",
      samples: [
        {
          key: "break-before-global",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:inherit">inherits the parent break behavior</FragmentationSample>
              <FragmentationSample className="break-before:initial">uses the initial break behavior</FragmentationSample>
              <FragmentationSample className="break-before:revert">reverts the break behavior</FragmentationSample>
              <FragmentationSample className="break-before:revert-layer">reverts the current cascade layer</FragmentationSample>
              <FragmentationSample className="break-before:unset">unsets the break behavior</FragmentationSample>
            </div>
          ),
        },
      ],
    },
  ],
);

const breakAfterExampleGroups: readonly StandardGeneratedExampleGroup[] = contextExampleGroups(
  ["Automatic after behavior", "Forced after breaks", "Paged after breaks", "Column after breaks", "Region after breaks", "Cascade keywords"],
  [
    {
      note: "auto lets the formatter decide; avoid asks every fragmentation context to keep following content with this element when possible.",
      samples: [
        {
          key: "break-after-neutral",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:auto">browser decides after this box</FragmentationSample>
              <FragmentationSample className="break-after:avoid">avoid a break after this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "always requests a break in the current fragmentation context; all forces every relevant fragmentation context.",
      samples: [
        {
          key: "break-after-forced",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:always">force a break after this box</FragmentationSample>
              <FragmentationSample className="break-after:all">force all breaks after this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "page-oriented values target printed or paged output, including left/right page sides and recto/verso book sides.",
      samples: [
        {
          key: "break-after-page",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-after:avoid-page">avoid a page break after this box</FragmentationSample>
                <FragmentationSample className="break-after:page">start a page after this box</FragmentationSample>
                <FragmentationSample className="break-after:left">continue after a left page break</FragmentationSample>
                <FragmentationSample className="break-after:right">continue after a right page break</FragmentationSample>
                <FragmentationSample className="break-after:recto">continue after a recto page break</FragmentationSample>
                <FragmentationSample className="break-after:verso">continue after a verso page break</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-after" value="page" effect="a visible page break in screen media" />
            </>
          ),
        },
      ],
    },
    {
      note: "column and avoid-column are the easiest values to inspect in the browser because they affect multi-column layout.",
      samples: [
        {
          key: "break-after-column",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:avoid-column">try to keep following content with this box</FragmentationSample>
              <FragmentationSample className="break-after:column">start a new column after this box</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "region values document CSS Region intent for engines or output targets that support region fragmentation.",
      samples: [
        {
          key: "break-after-region",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-after:avoid-region">avoid a region break after this box</FragmentationSample>
                <FragmentationSample className="break-after:region">start a region after this box</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-after" value="region" effect="a visible CSS Region break" />
            </>
          ),
        },
      ],
    },
    {
      note: "Global cascade keywords are available when a break decision needs to inherit, reset, or roll back through the cascade.",
      samples: [
        {
          key: "break-after-global",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:inherit">inherits the parent break behavior</FragmentationSample>
              <FragmentationSample className="break-after:initial">uses the initial break behavior</FragmentationSample>
              <FragmentationSample className="break-after:revert">reverts the break behavior</FragmentationSample>
              <FragmentationSample className="break-after:revert-layer">reverts the current cascade layer</FragmentationSample>
              <FragmentationSample className="break-after:unset">unsets the break behavior</FragmentationSample>
            </div>
          ),
        },
      ],
    },
  ],
);

const breakInsideExampleGroups: readonly StandardGeneratedExampleGroup[] = contextExampleGroups(
  ["Automatic split behavior", "Avoid splitting", "Avoid page splits", "Avoid column splits", "Avoid region splits", "Cascade keywords"],
  [
    {
      note: "auto leaves the split decision to the formatter when content crosses a page, column, or region boundary.",
      samples: [
        {
          key: "break-inside-neutral",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:auto">content may split when needed</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "avoid asks every fragmentation context to keep the element together when possible.",
      samples: [
        {
          key: "break-inside-avoid",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:avoid">keep this box together</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "avoid-page protects the element from being split across printed or paged output.",
      samples: [
        {
          key: "break-inside-page",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-inside:avoid-page">keep out of page splits</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-inside" value="avoid-page" effect="a visible page-fragmentation comparison in screen media" />
            </>
          ),
        },
      ],
    },
    {
      note: "avoid-column is the browser-visible value for multi-column layouts.",
      samples: [
        {
          key: "break-inside-column",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:avoid-column">keep out of column splits</FragmentationSample>
            </div>
          ),
        },
      ],
    },
    {
      note: "avoid-region documents CSS Region intent for engines or output targets that support region fragmentation.",
      samples: [
        {
          key: "break-inside-region",
          node: (
            <>
              <div className={demoSampleGridClassName}>
                <FragmentationSample className="break-inside:avoid-region">keep out of region splits</FragmentationSample>
              </div>
              <BrowserGatedCssNote property="break-inside" value="avoid-region" effect="a visible CSS Region split comparison" />
            </>
          ),
        },
      ],
    },
    {
      note: "Global cascade keywords are available when a split decision needs to inherit, reset, or roll back through the cascade.",
      samples: [
        {
          key: "break-inside-global",
          node: (
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:inherit">inherits the parent split behavior</FragmentationSample>
              <FragmentationSample className="break-inside:initial">uses the initial split behavior</FragmentationSample>
              <FragmentationSample className="break-inside:revert">reverts the split behavior</FragmentationSample>
              <FragmentationSample className="break-inside:revert-layer">reverts the current cascade layer</FragmentationSample>
              <FragmentationSample className="break-inside:unset">unsets the split behavior</FragmentationSample>
            </div>
          ),
        },
      ],
    },
  ],
);

function PageSheetSample({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <article className={`${className} ${frameClassName} box-sizing:border-box max-w:full w:[240px] min-h:[164px] d:grid gap:2x align-content:start`} data-page-fallback={className} data-example-mode="ordinary-flow-fallback">
        <div className="d:flex justify-content:space-between gap:2x p-b:[6px] border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_16%,transparent)] font-size:[11px] text-transform:uppercase">
          <span>{label}</span>
          <span>screen flow</span>
        </div>
        <div className="d:grid gap:2x font-size:[12px] line-height:[1.45]">{children}</div>
        <p className={`${mutedTextClassName} m:0`}>The page name is applied, but @page selection is observable only in paged or print output.</p>
      </article>
    </LabeledSample>
  );
}

function ShapeWrapSample({ className, children }: { className: string; children: ReactNode }) {
  const hasMargin = className.includes("shape-margin");
  const shapeKind = className.includes("[circle") ? "circle" : className.includes("border-box") ? "border-box" : "rectangle";
  const contourLabel = shapeKind === "circle" ? "circle float contour" : shapeKind === "border-box" ? "border-box float contour" : "rectangular float contour";
  const shapeClassName = shapeKind === "circle" ? "radius:full clip-path:[circle(50%)]" : "";
  const marginClassName = hasMargin ? "m-e:[28px] shadow:[0_0_0_14px_color-mix(in_oklab,#14b8a6_22%,transparent)]" : "m-e:4x";
  return (
    <LabeledSample label={className}>
      <div data-shape-wrap-sample={className} className={`${frameClassName} max-w:[372px] min-h:[160px] line-height:[1.45]`}>
        <div className="m-b:2x text-color:[#0f766e] font-size:[12px] font-weight:7x">
          float contour <span className="text-color:[#64748b] font-weight:normal">sets where wrap text bends</span>
        </div>
        <div
          className={`${className} ${shapeClassName} ${marginClassName} float:left box-sizing:border-box w:[92px] h:[92px] m-b:[10px] p:2x d:grid place-items:center bg-color:[#0f766e] border-width:2 border-style:solid border-color:[color-mix(in_oklab,#0f766e_85%,currentColor)] text-color:white font-size:[11px] font-weight:7x line-height:[1.15] text-align:center`}
          data-shape-kind={shapeKind}
          data-shape-margin={hasMargin ? "true" : undefined}
          data-shape-target={className}
        >
          {shapeKind === "circle" ? "circle" : "float"}
        </div>
        <p className="m:0">
          <strong>{contourLabel}</strong>
          <br />
          {hasMargin ? <span className="text-color:[#0f766e] font-weight:7x">margin ring </span> : null}
          {children}
        </p>
        <div className="clear:both" />
      </div>
    </LabeledSample>
  );
}

function ExclusionSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <article data-exclusion-sample={className} data-example-mode="ordinary-flow-fallback" className={`${frameClassName} box-sizing:border-box max-w:full w:[340px] min-h:[224px] d:grid gap:2x align-content:start`}>
        <strong className="text-color:[#0f766e] font-size:[12px]">Ordinary screen flow</strong>
        <div className={`${className} ${boxClassName} min-h:[58px] d:grid place-items:center text-align:center font-size:[11px] font-weight:7x`} data-wrap-flow-target={className}>
          declared exclusion target
        </div>
        <p className="m:0 max-w:[300px] line-height:[1.45]">{children}</p>
        <p className={`${mutedTextClassName} m:0`}>Screen fallback keeps this block in ordinary flow; the preview does not invent surrounding line-wrap changes.</p>
      </article>
    </LabeledSample>
  );
}

function WrapThroughSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <article data-wrap-through-sample={className} data-example-mode="ordinary-flow-fallback" className={`${frameClassName} box-sizing:border-box max-w:full w:[340px] min-h:[164px] d:grid gap:2x align-content:start`}>
        <strong className="text-color:[#0f766e] font-size:[12px]">Ordinary descendant flow</strong>
        <div className={`${className} d:grid gap:2x`} data-wrap-through-target={className}>
          <span className={`${boxClassName} d:block`}>declared wrapping context</span>
          <p className="m:0 line-height:[1.45]">{children}</p>
          <p className={`${mutedTextClassName} m:0`}>Screen fallback cannot expose an exclusion context to inherit or reset; the class remains inspectable.</p>
        </div>
      </article>
    </LabeledSample>
  );
}

function ShapeImageThresholdSample({ className }: { className: string }) {
  return (
    <LabeledSample label={className}>
      <div data-alpha-threshold-sample={className} className={`${frameClassName} line-height:[1.45] max-w:[388px] min-h:[190px]`}>
        <div className="m-b:2x text-color:[#0f766e] font-size:[12px] font-weight:7x">
          shape-outside image context <span className="text-color:[#64748b] font-weight:normal">threshold decides which alpha pixels form the contour</span>
        </div>
        <div
          className={`${className} float:left w:[96px] h:[96px] m-b:[10px] m-e:[18px] bg-color:[#14b8a6] bg-size:cover border-width:1 border-style:solid border-color:[color-mix(in_oklab,#0f766e_60%,currentColor)]`}
          data-alpha-shape-float={className}
          style={{
            backgroundImage: `url("${alphaShapeMaskUrl}")`,
            shapeOutside: `url("${alphaShapeMaskUrl}")`,
          }}
        />
        <p className="m:0">
          <strong>image alpha mask</strong>
          <br />
          Transparent pixels fall away; solid pixels push the wrap contour. Higher thresholds keep only stronger alpha areas.
        </p>
        <div className="clear:both h:2x" />
        <div className="d:flex justify-content:space-between text-color:[#64748b] font-size:[11px]">
          <span>transparent pixels</span>
          <span>solid pixels</span>
        </div>
        <p className={`${mutedTextClassName} m:[6px_0_0]`}>The browser computes the contour from the real image alpha mask; this card does not redraw or guess the selected pixels.</p>
      </div>
    </LabeledSample>
  );
}

export function ColumnsDemo() {
  const rows = rowsFor("columns", columnsGuidance);
  return (
    <GuidedContextDemo
      title="columns"
      intro="Flows text into multiple columns. A number chooses the column count; container-scale values act as preferred column widths."
      note="Use columns for article-like text, not for core app layout where grid or flexbox gives stronger control."
      rows={rows}
      exampleGroups={[
        {
          title: "Automatic and fixed counts",
          note: "auto keeps one normal reading flow here; numeric values request a fixed number of columns in the same preview width.",
          samples: [
            {
              key: "columns-counts",
              node: (
                <div className={demoSampleGridClassName}>
                  <ColumnSample className="columns:auto" />
                  <ColumnSample className="columns:2" />
                  <ColumnSample className="columns:4" />
                </div>
              ),
            },
          ],
        },
        {
          title: "Preferred column widths",
          note: "Container tokens write a preferred column width. The browser decides how many columns fit in the available inline size.",
          samples: [
            {
              key: "columns-widths",
              node: (
                <div className={demoSampleGridClassName}>
                  <ColumnSample className="columns:1c" size="large" />
                  <ColumnSample className="columns:3c" size="large" />
                </div>
              ),
            },
          ],
        },
        {
          title: "Complete and variable forms",
          note: "Bracket values can pass a full width/count list; value-side variables keep the runtime measure configurable.",
          samples: [
            {
              key: "columns-dynamic",
              node: (
                <div className={demoSampleGridClassName}>
                  <ColumnSample className="columns:[14rem_2]" size="wide" />
                  <ColumnSample className="columns:$measure" size="wide" variables={{ "--measure": "12rem 3" } as CSSProperties} />
                </div>
              ),
            },
          ],
        },
      ]}
      {...publishingReferenceProps}
    >
      {null}
    </GuidedContextDemo>
  );
}

export function ColumnSpanDemo() {
  const rows = rowsFor("column-span", columnSpanGuidance);
  return (
    <GuidedContextDemo title="column-span" intro="Lets an element inside multi-column text stay in one column or span across all columns." note="The useful value is usually all, for headings that should interrupt the full column set." rows={rows}>
      <div className={demoSampleGridClassName}>
        <LabeledSample label="column-span:all">
          <div className={`columns:3 ${frameClassName} gap-column:[12px] w:[300px] max-w:full box-sizing:border-box`} data-column-span-context="columns:3">
            <h3 className={`column-span:all ${boxClassName} m:[0_0_8px]`}>spans all columns</h3>
            {sampleText}
          </div>
        </LabeledSample>
        <LabeledSample label="column-span:none">
          <div className={`columns:3 ${frameClassName} gap-column:[12px] w:[300px] max-w:full box-sizing:border-box`} data-column-span-context="columns:3">
            <strong className={`column-span:none ${boxClassName}`}>stays in flow</strong> {sampleText}
          </div>
        </LabeledSample>
      </div>
    </GuidedContextDemo>
  );
}

export function BreakBeforeDemo() {
  const rows = rowsFor("break-before", (value) => breakGuidance("break-before", value));
  return (
    <GuidedContextDemo
      title="break-before"
      intro="Controls fragmentation before an element: column breaks, page breaks, and region breaks."
      note="Fragmentation values only become visible in multi-column or paged contexts; outside those contexts they still document print/column intent."
      rows={rows}
      exampleGroups={breakBeforeExampleGroups}
      {...publishingReferenceProps}
    >
      <div className={demoSampleGridClassName}>
        <FragmentationSample className="break-before:column">starts a new column before this box</FragmentationSample>
        <FragmentationSample className="break-before:avoid-column">tries to avoid a column break before this box</FragmentationSample>
      </div>
    </GuidedContextDemo>
  );
}

export function BreakAfterDemo() {
  const rows = rowsFor("break-after", (value) => breakGuidance("break-after", value));
  return (
    <GuidedContextDemo title="break-after" intro="Controls fragmentation after an element: column breaks, page breaks, and region breaks." note="Fragmentation values are most useful for print, generated documents, and multi-column text." rows={rows} exampleGroups={breakAfterExampleGroups} {...publishingReferenceProps}>
      <div className={demoSampleGridClassName}>
        <FragmentationSample className="break-after:column">starts a new column after this box</FragmentationSample>
        <FragmentationSample className="break-after:avoid-column">tries to keep following content with this box</FragmentationSample>
      </div>
    </GuidedContextDemo>
  );
}

export function BreakInsideDemo() {
  const rows = rowsFor("break-inside", (value) => breakGuidance("break-inside", value));
  return (
    <GuidedContextDemo
      title="break-inside"
      intro="Controls whether an element may be split across fragmentation boundaries."
      note="Use break-inside values when cards, figures, or code blocks should not be split across columns or printed pages."
      rows={rows}
      exampleGroups={breakInsideExampleGroups}
      {...publishingReferenceProps}
    >
      <div className={demoSampleGridClassName}>
        <FragmentationSample className="break-inside:avoid">kept together</FragmentationSample>
        <FragmentationSample className="break-inside:avoid-column">kept out of column splits</FragmentationSample>
      </div>
    </GuidedContextDemo>
  );
}

export function PageDemo() {
  const rows = rowsFor("page", pageGuidance);
  return (
    <GuidedContextDemo
      title="page"
      intro="Assigns an element to a named page type in paged media, so print-oriented CSS can choose a matching @page rule."
      note="The visual effect appears when printing or rendering paged output. Pair page:invoice with an @page invoice rule for page size, margins, headers, or footers."
      rows={rows}
      support={<BrowserGatedNote>Named @page selection appears only in paged or print output; this screen preview keeps each article in ordinary flow.</BrowserGatedNote>}
    >
      <div className={demoSampleGridClassName}>
        <PageSheetSample className="page:auto" label="default">
          <strong>auto page</strong>
          <span>Follows the surrounding paged-media context.</span>
        </PageSheetSample>
        <PageSheetSample className="page:invoice" label="invoice">
          <strong>named page</strong>
          <span>Targets @page invoice for print layout.</span>
        </PageSheetSample>
        <PageSheetSample className="page:appendix" label="appendix">
          <strong>named page</strong>
          <span>Starts content on the appendix page type when needed.</span>
        </PageSheetSample>
      </div>
    </GuidedContextDemo>
  );
}

export function OverflowDemo() {
  const rows = rowsFor("overflow", overflowGuidance);
  return (
    <GuidedContextDemo
      title="overflow"
      intro="Controls how content past the box edge is clipped, scrollable, or allowed to paint outside."
      note="Use overflow for both axes. Use overflow-x for horizontal overflow and overflow-y for vertical overflow when only one direction needs a different behavior."
      rows={rows}
      exampleGroups={[
        {
          title: "Both-axis overflow",
          note: "The overflow shorthand applies the same clipping or scrolling behavior to content that exceeds either axis.",
          samples: [
            {
              key: "overflow-both",
              node: (
                <div className={demoSampleGridClassName}>
                  <OverflowSample axis="both" className="overflow:visible">
                    paint past both edges
                  </OverflowSample>
                  <OverflowSample axis="both" className="overflow:hidden">
                    clip both axes
                  </OverflowSample>
                  <OverflowSample axis="both" className="overflow:clip">
                    hard clip without scrolling
                  </OverflowSample>
                  <OverflowSample axis="both" className="overflow:auto">
                    add scrollbars only when needed
                  </OverflowSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Horizontal overflow with overflow-x",
          note: "overflow-x targets horizontal overflow, so wide content can scroll, clip, or remain visible without changing vertical overflow.",
          samples: [
            {
              key: "overflow-inline",
              node: (
                <div className={demoSampleGridClassName}>
                  <OverflowSample axis="inline" className="overflow-x:auto">
                    scroll wide content only when needed
                  </OverflowSample>
                  <OverflowSample axis="inline" className="overflow-x:hidden">
                    hide extra inline content
                  </OverflowSample>
                  <OverflowSample axis="inline" className="overflow-x:scroll">
                    always expose inline scrolling
                  </OverflowSample>
                </div>
              ),
            },
          ],
        },
        {
          title: "Vertical overflow with overflow-y",
          note: "overflow-y targets vertical overflow, useful for panels, lists, and other boxes where height is constrained.",
          samples: [
            {
              key: "overflow-block",
              node: (
                <div className={demoSampleGridClassName}>
                  <OverflowSample axis="block" className="overflow-y:auto">
                    scroll tall content only when needed
                  </OverflowSample>
                  <OverflowSample axis="block" className="overflow-y:hidden">
                    hide extra block content
                  </OverflowSample>
                  <OverflowSample axis="block" className="overflow-y:scroll">
                    always expose block scrolling
                  </OverflowSample>
                </div>
              ),
            },
          ],
        },
      ]}
      groupReferenceRowsByCssProperty
      referenceGroupDataAttribute="data-family"
    >
      {null}
    </GuidedContextDemo>
  );
}

export function OverflowAnchorDemo() {
  const rows = rowsFor("overflow-anchor", overflowAnchorGuidance);
  return (
    <GuidedContextDemo
      title="overflow-anchor"
      intro="Controls scroll anchoring: whether the browser tries to keep the viewport stable when content above changes."
      note="This property matters in long scroll containers with dynamic content; the preview shows which element stays eligible for anchoring."
      rows={rows}
      exampleTitleForSection={(label) => label}
      groupReferenceRowsByCssProperty
      referenceGroupDataAttribute="data-family"
      support={<BrowserGatedNote>Static preview: overflow-anchor has no standalone visual effect. Observe it in a live scroll container while content above changes.</BrowserGatedNote>}
    >
      <DemoSection label="Scroll anchoring states" note="auto keeps this block eligible for browser scroll anchoring; none opts it out when automatic stabilization would be surprising.">
        <div className={demoSampleGridClassName}>
          <LabeledSample label="overflow-anchor:auto">
            <div className={`overflow-anchor:auto ${frameClassName} d:grid gap:[6px] w:[236px] max-w:full box-sizing:border-box`} data-overflow-anchor-sample="overflow-anchor:auto" data-overflow-anchor-state="auto">
              <span className={`${lineClassName} w:[74%]`} />
              <span className={`${boxClassName} d:block`}>anchoring candidate</span>
              <span className={`${lineClassName} w:[88%]`} />
            </div>
          </LabeledSample>
          <LabeledSample label="overflow-anchor:none">
            <div className={`overflow-anchor:none ${frameClassName} d:grid gap:[6px] w:[236px] max-w:full box-sizing:border-box`} data-overflow-anchor-sample="overflow-anchor:none" data-overflow-anchor-state="none">
              <span className={`${lineClassName} w:[74%]`} />
              <span className={`${boxClassName} d:block bg-color:[#64748b]`}>opted out</span>
              <span className={`${lineClassName} w:[88%]`} />
            </div>
          </LabeledSample>
        </div>
      </DemoSection>
    </GuidedContextDemo>
  );
}

function overflowClipMarginGuideClassNames(className: string): string[] {
  const direction = /^overflow-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:/.exec(className)?.[1] ?? "";
  const base = "position:absolute bg-color:[#f59e0b] radius:[2px] opacity:85 pointer-events:none";
  const leftSide = `${base} i-t:[6px] i-b:[6px] i-l:[5px] w:[4px]`;
  const rightSide = `${base} i-t:[6px] i-b:[6px] i-r:[5px] w:[4px]`;
  const topSide = `${base} i-t:[5px] i-l:[6px] i-r:[6px] h:[4px]`;
  const bottomSide = `${base} i-b:[5px] i-l:[6px] i-r:[6px] h:[4px]`;
  const inlineStart = leftSide;
  const inlineEnd = rightSide;
  const blockStart = topSide;
  const blockEnd = bottomSide;
  if (direction === "x") return [leftSide, rightSide];
  if (direction === "y") return [topSide, bottomSide];
  if (direction === "a") return [inlineStart, inlineEnd];
  if (direction === "c") return [blockStart, blockEnd];
  if (direction === "s") return [inlineStart];
  if (direction === "e") return [inlineEnd];
  if (direction === "u") return [blockStart];
  if (direction === "n") return [blockEnd];
  if (direction === "l") return [leftSide];
  if (direction === "r") return [rightSide];
  if (direction === "t") return [topSide];
  if (direction === "b") return [bottomSide];
  return [];
}

function OverflowClipMarginSample({ className, children = "clipped glow" }: { className: string; children?: ReactNode }) {
  const guides = overflowClipMarginGuideClassNames(className);
  return (
    <LabeledSample label={className}>
      <div className={`overflow:clip ${className} ${frameClassName} box-sizing:border-box w:[150px] h:[74px] d:grid place-items:center position:relative`} data-overflow-clip-margin-sample={className}>
        {guides.map((guideClassName, index) => (
          <span aria-hidden key={`${className}-${index}`} data-overflow-clip-margin-guide={className} className={guideClassName} />
        ))}
        <div className="w:[116px] h:[24px] d:grid place-items:center bg-color:[#14b8a6] shadow:[0_0_0_12px_color-mix(in_oklab,#14b8a6_35%,transparent)] text-color:white font-size:[11px] font-weight:7x">{children}</div>
      </div>
    </LabeledSample>
  );
}

export function OverflowClipMarginDemo() {
  const rows = rowsFor("overflow-clip-margin", overflowClipMarginGuidance);
  return (
    <GuidedContextDemo
      title="overflow-clip-margin"
      intro="Extends the paintable area past the overflow clip edge."
      note="Shorthand values are visible in current browsers; directional longhands are documented for the CSS Overflow 4 surface and remain grouped by the same direction model as spacing."
      rows={rows}
      exampleTitleForSection={(label) => label}
      referenceGroupDataAttribute="data-family"
    >
      <DemoSection label="Shorthand values" note="Use overflow-m when the same overflow clip margin applies to every side. It pairs with overflow:clip.">
        <div className={demoSampleGridClassName}>
          <OverflowClipMarginSample className="overflow-m:0" />
          <OverflowClipMarginSample className="overflow-m:4" />
          <OverflowClipMarginSample className="overflow-m:[1rem]" />
        </div>
      </DemoSection>
      <DemoSection label="Axis pairs" note="overflow-m-x/y write physical left/right and top/bottom pairs; overflow-m-a/c write logical inline/block axes.">
        <div className={demoSampleGridClassName}>
          <OverflowClipMarginSample className="overflow-m-x:4">physical x</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-y:4">physical y</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-a:4">logical inline</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-c:4">logical block</OverflowClipMarginSample>
        </div>
      </DemoSection>
      <DemoSection label="Logical edges" note="Logical edge prefixes match spacing: s/e are inline-start/end, and u/n are block-start/end.">
        <div className={demoSampleGridClassName}>
          <OverflowClipMarginSample className="overflow-m-s:4">inline start</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-e:4">inline end</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-u:4">block start</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-n:4">block end</OverflowClipMarginSample>
        </div>
      </DemoSection>
      <DemoSection label="Physical edges" note="Physical side prefixes stay explicit for top, right, bottom, and left.">
        <div className={demoSampleGridClassName}>
          <OverflowClipMarginSample className="overflow-m-t:4">top</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-r:4">right</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-b:4">bottom</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m-l:4">left</OverflowClipMarginSample>
        </div>
      </DemoSection>
      <DemoSection label="Complete values" note="Bracket values keep complete CSS clip-margin grammar available when a visual box and length belong together.">
        <div className={demoSampleGridClassName}>
          <OverflowClipMarginSample className="overflow-m:[content-box_2px]">content box</OverflowClipMarginSample>
          <OverflowClipMarginSample className="overflow-m:content-box">box keyword</OverflowClipMarginSample>
        </div>
      </DemoSection>
    </GuidedContextDemo>
  );
}

export function ObjectFitDemo() {
  const rows = rowsFor("object-fit", objectFitGuidance);
  return (
    <GuidedContextDemo title="object-fit" intro="Sizes replaced content, such as images or videos, inside a fixed box." note="Use cover for crop-to-fill thumbnails, contain when the whole image must stay visible, and add scale-down when the chosen mode must not enlarge the source." rows={rows}>
      <BrowserGatedCssNote property="object-fit" value="cover scale-down" effect="the current combined cover-without-upscaling behavior" />
      <div className={demoSampleGridClassName}>
        <LabeledSample label="object-fit:contain">
          <FigureImage className="object-fit:contain" caption="contain" />
        </LabeledSample>
        <LabeledSample label="object-fit:cover">
          <FigureImage className="object-fit:cover" caption="cover" />
        </LabeledSample>
        <LabeledSample label="object-fit:fill">
          <FigureImage className="object-fit:fill" caption="fill" />
        </LabeledSample>
        <LabeledSample label="object-fit:none">
          <FigureImage className="object-fit:none" caption="none" />
        </LabeledSample>
        <LabeledSample label="object-fit:scale-down">
          <FigureImage className="object-fit:scale-down" caption="scale-down" />
        </LabeledSample>
        <LabeledSample label="object-fit:[cover_scale-down]">
          <FigureImage className="object-fit:[cover_scale-down]" caption="cover + scale-down (48×24 source)" src={smallPhoto} intrinsicFixture="48x24" />
        </LabeledSample>
      </div>
    </GuidedContextDemo>
  );
}

export function ObjectPositionDemo() {
  const rows = rowsFor("object-position", objectPositionGuidance);
  return (
    <GuidedContextDemo title="object-position" intro="Moves replaced content inside its box after object-fit has sized it." note="These samples use an oversized local fixture with object-fit:none, so both axes crop and every position is visibly distinct without a network request." rows={rows}>
      <div className={demoSampleGridClassName}>
        <LabeledSample label="object-position:top">
          <FigureImage className="object-fit:none object-position:top" caption="top" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom">
          <FigureImage className="object-fit:none object-position:bottom" caption="bottom" />
        </LabeledSample>
        <LabeledSample label="object-position:left">
          <FigureImage className="object-fit:none object-position:left" caption="left" />
        </LabeledSample>
        <LabeledSample label="object-position:right">
          <FigureImage className="object-fit:none object-position:right" caption="right" />
        </LabeledSample>
        <LabeledSample label="object-position:center">
          <FigureImage className="object-fit:none object-position:center" caption="center" />
        </LabeledSample>
        <LabeledSample label="object-position:top-left">
          <FigureImage className="object-fit:none object-position:top-left" caption="top-left" />
        </LabeledSample>
        <LabeledSample label="object-position:top-right">
          <FigureImage className="object-fit:none object-position:top-right" caption="top-right" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom-left">
          <FigureImage className="object-fit:none object-position:bottom-left" caption="bottom-left" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom-right">
          <FigureImage className="object-fit:none object-position:bottom-right" caption="bottom-right" />
        </LabeledSample>
        <LabeledSample label="object-position:[25%_75%]">
          <FigureImage className="object-fit:none object-position:[25%_75%]" caption="25% / 75%" />
        </LabeledSample>
      </div>
    </GuidedContextDemo>
  );
}

export function AspectRatioDemo() {
  const rows = rowsFor("aspect-ratio", aspectRatioGuidance);
  return (
    <GuidedContextDemo title="aspect-ratio" intro="Gives an element a preferred width-to-height ratio even before content has loaded." note="Aspect ratio is excellent for reserving media space and preventing layout shift." rows={rows}>
      <div className={demoSampleGridClassName}>
        <LabeledSample label="aspect-ratio:auto">
          <div className={`aspect-ratio:auto ${boxClassName} w:[96px] d:grid place-items:center`}>auto</div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:square">
          <div className={`aspect-ratio:square ${boxClassName} w:[96px] d:grid place-items:center`}>1:1</div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:16/9">
          <div className={`aspect-ratio:16/9 ${boxClassName} box-sizing:border-box w:[160px] max-w:full d:grid place-items:center`} data-aspect-ratio-example="16/9">
            160 × 90
          </div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:video">
          <div className={`aspect-ratio:video ${boxClassName} w:[128px] d:grid place-items:center`}>16:9</div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:[auto_16/9]">
          <figure className="m:0 text-align:center">
            <img className="aspect-ratio:[auto_16/9] d:block w:[128px] h:auto object-fit:cover bg-color:[color-mix(in_oklab,currentColor_6%,transparent)]" src={photo} alt="" data-aspect-ratio-natural-source="240x120" />
            <figcaption className="font-size:[11px] m-t:[3px]">16:9 fallback; natural 2:1 after load</figcaption>
          </figure>
        </LabeledSample>
      </div>
    </GuidedContextDemo>
  );
}

export function ShapeOutsideDemo() {
  const rows = rowsFor("shape-outside", shapeOutsideGuidance);
  return (
    <GuidedContextDemo title="shape-outside" intro="Changes the shape that inline content wraps around a floated element." note="A shape only affects layout when the element is floated; otherwise it is just a declared shape value." rows={rows}>
      <div className={demoSampleGridClassName}>
        <ShapeWrapSample className="shape-outside:none">Without a custom shape, text wraps around the float's rectangle.</ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:border-box">Shape-box keywords follow the chosen box edge.</ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)]">A circular shape makes the wrapped lines curve around the floated element.</ShapeWrapSample>
      </div>
    </GuidedContextDemo>
  );
}

export function ShapeInsideDemo() {
  const rows = rowsFor("shape-inside", shapeInsideGuidance);
  return (
    <GuidedContextDemo
      title="shape-inside"
      intro="Shapes content inside a block. Round Display adds display, which asks supporting browsers to fit descendants inside the screen edge."
      note="This is a round-display and CSS Shapes teaching property; most desktop browsers still treat these examples as declared values."
      rows={rows}
      support={<BrowserGatedCssNote property="shape-inside" value="display" effect="a guaranteed inside-shape layout" />}
    >
      <div className={demoSampleGridClassName}>
        <RoundDisplayShell className="shape-inside:auto">
          <span>normal content box</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="shape-inside:display">
          <span>content follows the display edge</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="shape-inside:[circle(50%)]">
          <span>content follows a circular shape</span>
        </RoundDisplayShell>
      </div>
    </GuidedContextDemo>
  );
}

export function ShapeMarginDemo() {
  const rows = rowsFor("shape-margin", shapeMarginGuidance);
  return (
    <GuidedContextDemo title="shape-margin" intro="Adds space around a shape-outside contour before text wraps against it." note="Use shape-margin to keep wrapped text from crowding a custom floated shape." rows={rows}>
      <div className={demoSampleGridClassName}>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:8">The text keeps the declared shape-margin away from the circle.</ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:1rem">The text keeps the declared shape-margin away from the circle.</ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:10%">The text keeps the declared shape-margin away from the circle.</ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:[2px]">The text keeps the declared shape-margin away from the circle.</ShapeWrapSample>
      </div>
    </GuidedContextDemo>
  );
}

export function BorderBoundaryDemo() {
  const rows = rowsFor("border-boundary", borderBoundaryGuidance);
  return (
    <GuidedContextDemo
      title="border-boundary"
      intro="Constrains where extra borders are drawn when an element meets a parent or round display edge."
      note="Use parent for a containing boundary and display for a physical round screen boundary; none leaves borders unconstrained."
      rows={rows}
      support={<BrowserGatedCssNote property="border-boundary" value="parent" effect="a guaranteed boundary-clipped border" />}
    >
      <div className={demoSampleGridClassName}>
        <RoundDisplayShell className="border-boundary:none">
          <span className="border-width:3 border-style:solid border-color:[#0f766e] p:2x">none</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="border-boundary:parent">
          <span className="border-width:3 border-style:solid border-color:[#14b8a6] p:2x">parent</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="border-boundary:display">
          <span className="border-width:3 border-style:solid border-color:[#f59e0b] p:2x">display</span>
        </RoundDisplayShell>
      </div>
    </GuidedContextDemo>
  );
}

export function WrapFlowDemo() {
  const rows = rowsFor("wrap-flow", wrapFlowGuidance);
  return (
    <GuidedContextDemo
      title="wrap-flow"
      intro="Makes a block-level element contribute an exclusion area, so inline content in the same wrapping context can flow around it."
      note="CSS Exclusions are draft-era layout controls; the examples show the intended relationship between an exclusion box and surrounding inline content."
      rows={rows}
      support={<BrowserGatedCssNote property="wrap-flow" value="both" effect="a guaranteed exclusion flow comparison" />}
    >
      <div className={demoSampleGridClassName}>
        <ExclusionSample className="wrap-flow:auto">With auto, the teal box is just another positioned element and does not define an exclusion.</ExclusionSample>
        <ExclusionSample className="wrap-flow:both">With both, inline content may use available space on either side of the exclusion.</ExclusionSample>
        <ExclusionSample className="wrap-flow:clear">With clear, inline content is kept before and after the exclusion in the block direction.</ExclusionSample>
      </div>
    </GuidedContextDemo>
  );
}

export function WrapThroughDemo() {
  const rows = rowsFor("wrap-through", wrapThroughGuidance);
  return (
    <GuidedContextDemo
      title="wrap-through"
      intro="Controls whether an element's descendants inherit exclusion areas from the parent wrapping context."
      note="Use wrap to keep outside exclusions active for descendants; use none to stop outside exclusions and only honor exclusions inside the element."
      rows={rows}
      support={<BrowserGatedCssNote property="wrap-through" value="none" effect="a guaranteed descendant wrapping-context difference" />}
    >
      <div className={demoSampleGridClassName}>
        <WrapThroughSample className="wrap-through:wrap">Descendant text keeps an outside exclusion active where supported.</WrapThroughSample>
        <WrapThroughSample className="wrap-through:none">Descendant text starts a fresh context and ignores outside exclusions.</WrapThroughSample>
      </div>
    </GuidedContextDemo>
  );
}

export function ShapeImageThresholdDemo() {
  const rows = rowsFor("shape-image-threshold", shapeImageThresholdGuidance);
  return (
    <GuidedContextDemo
      title="shape-image-threshold"
      intro="Sets the alpha cutoff for image-based shape-outside wrapping."
      note="The value only affects an image shape. It decides which pixels are solid enough to count as the wrap contour."
      rows={rows}
      support={<BrowserGatedNote>Image-shape context reference: these rows keep the real TeaCSS classes inspectable, but a visible wrap-contour change requires pairing shape-image-threshold with an image-based shape-outside value.</BrowserGatedNote>}
    >
      <div className={demoSampleGridClassName}>
        <ShapeImageThresholdSample className="shape-image-threshold:0" />
        <ShapeImageThresholdSample className="shape-image-threshold:0.5" />
        <ShapeImageThresholdSample className="shape-image-threshold:1" />
        <ShapeImageThresholdSample className="shape-image-threshold:50%" />
      </div>
    </GuidedContextDemo>
  );
}
