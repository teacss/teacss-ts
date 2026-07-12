import type { CSSProperties, ReactNode } from "react";
import tables from "../_vocab/tables.generated.json";
import { DemoSection } from "./DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "./DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "./generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup, type StandardGeneratedExampleGroupInput } from "./StandardGeneratedSections";
import { BrowserGatedCssNote, BrowserGatedNote } from "./SupportNotes";

type ContextRow = GeneratedGuidanceRow;

const contextTable = { ...tables.bases, ...tables.publishing, ...tables.wrapping, ...tables.graphics, ...tables.overflows } as GeneratedVocabTable;
const box = { background: "#0f766e", color: "#fff", padding: "6px 10px" } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;
const alphaShapeMaskUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='black' fill-opacity='.12'/%3E%3Ccircle cx='56' cy='62' r='48' fill='black' fill-opacity='.52'/%3E%3Ccircle cx='76' cy='58' r='31' fill='black'/%3E%3C/svg%3E";
const photo = "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=320&q=70";
const thumb: CSSProperties = { width: 108, height: 72, display: "block", background: "color-mix(in oklab, currentColor 6%, transparent)" };
const sampleText = "one two three four five six seven eight nine ten eleven twelve thirteen fourteen";
const columnCardStyle: CSSProperties = {
  breakInside: "avoid",
  margin: "0 0 10px",
  padding: "7px 8px",
  border: "1px solid color-mix(in oklab, currentColor 12%, transparent)",
  borderRadius: 4,
  background: "color-mix(in oklab, currentColor 5%, transparent)",
};
const columnKickerStyle: CSSProperties = {
  display: "block",
  marginBottom: 2,
  color: "#0f766e",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: 0,
  textTransform: "uppercase",
};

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
  return "Chooses none or contain, whichever produces the smaller rendered image.";
}

function objectPositionGuidance(value: string) {
  if (value === "center") return "Centers the replaced content inside its box.";
  return `Anchors the replaced content to the ${value.replace("-", " ")} of the box.`;
}

function aspectRatioGuidance(value: string) {
  if (value === "auto") return "Uses the element's natural ratio, or no preferred ratio when it has none.";
  if (value === "square") return "Locks the box to a 1:1 ratio.";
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
  if (value === "minimum") return "Uses the side with the smallest available inline space.";
  if (value === "maximum") return "Uses the side with the largest available inline space.";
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
  const guideLabel = isBoundarySample ? (className.endsWith(":parent") ? "parent boundary" : className.endsWith(":display") ? "display boundary" : "unconstrained border") : className.endsWith(":display") ? "round display edge" : className.includes("[circle") ? "inside shape guide" : "normal content area";
  return (
    <LabeledSample label={className}>
      <div
        className={className}
        data-boundary-sample={isBoundarySample ? className : undefined}
        data-boundary-target={isBoundarySample ? className : undefined}
        data-inside-shape-target={isBoundarySample ? undefined : className}
        data-round-display-sample={isBoundarySample ? undefined : className}
        style={{
          ...frame,
          width: 232,
          minHeight: 204,
          display: "grid",
          gap: 10,
          justifyItems: "center",
          padding: 14,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 156,
            height: 156,
            borderRadius: "50%",
            border: "2px solid color-mix(in oklab, #14b8a6 70%, currentColor)",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
            padding: 18,
            textAlign: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: isBoundarySample && className.endsWith(":parent") ? 12 : 22,
              border: isBoundarySample ? "2px dashed color-mix(in oklab, #f59e0b 80%, currentColor)" : "1px dashed color-mix(in oklab, #0f766e 80%, currentColor)",
              borderRadius: className.includes("[circle") || className.endsWith(":display") ? "50%" : 6,
            }}
          />
          <div style={{ display: "grid", gap: 5, justifyItems: "stretch", width: "100%", zIndex: 1 }}>
            <span style={{ fontWeight: 700 }}>{children}</span>
            <span style={{ height: 7, background: "color-mix(in oklab, currentColor 12%, transparent)" }} />
            <span style={{ height: 7, width: "82%", justifySelf: "center", background: "color-mix(in oklab, currentColor 12%, transparent)" }} />
            <span style={{ height: 7, width: "62%", justifySelf: "center", background: "color-mix(in oklab, currentColor 12%, transparent)" }} />
          </div>
        </div>
        <span style={{ color: "#0f766e", fontSize: 12, fontWeight: 700 }}>{guideLabel}</span>
      </div>
    </LabeledSample>
  );
}

function FigureImage({ className, caption }: { className: string; caption: string }) {
  return (
    <figure style={{ margin: 0, textAlign: "center" }}>
      <img className={className} src={photo} alt="" style={thumb} />
      <figcaption style={{ fontSize: 11, marginTop: 3 }}>{caption}</figcaption>
    </figure>
  );
}

function ColumnArticle() {
  return (
    <>
      <p style={columnCardStyle}>
        <strong style={columnKickerStyle}>Lead</strong>
        Opening copy sets the topic and gives the formatter enough text to wrap.
      </p>
      <p style={columnCardStyle}>
        <strong style={columnKickerStyle}>Detail</strong>
        The next block continues in the following column when the class creates one.
      </p>
      <p style={columnCardStyle}>
        <strong style={columnKickerStyle}>Quote</strong>
        Short fragments make the column breaks easy to scan in a compact preview.
      </p>
      <p style={columnCardStyle}>
        <strong style={columnKickerStyle}>Note</strong>
        Width tokens behave as preferred column measures instead of fixed counts.
      </p>
    </>
  );
}

function ColumnSample({ className, children, width = 420, style }: { className: string; children?: ReactNode; width?: number; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div data-columns-scroll="" className="min-w:0 max-w:full overflow-x:auto">
        <div
          className={`${className} box-sizing:border-box max-w:full`}
          data-columns-sample={className}
          style={{
            ...frame,
            columnGap: 18,
            columnRule: "1px solid color-mix(in oklab, currentColor 16%, transparent)",
            lineHeight: 1.45,
            width,
            ...style,
          }}
        >
          {children ?? <ColumnArticle />}
        </div>
      </div>
    </LabeledSample>
  );
}

function FragmentationSample({ className, children }: { className: string; children: ReactNode }) {
  const breakMode = className.startsWith("break-before") ? "before" : className.startsWith("break-after") ? "after" : "inside";
  return (
    <LabeledSample label={className}>
      <div data-fragmentation-sample={className} data-break-mode={breakMode} style={{ ...frame, width: 318, display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 8, alignItems: "stretch" }}>
        <div style={{ display: "grid", gap: 5, alignContent: "start", border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", padding: 8 }}>
          <strong style={{ fontSize: 12 }}>before</strong>
          <span style={{ height: 7, background: "color-mix(in oklab, currentColor 14%, transparent)" }} />
          <span style={{ height: 7, width: "78%", background: "color-mix(in oklab, currentColor 14%, transparent)" }} />
        </div>
        <div style={{ display: "grid", placeItems: "center", borderInline: "1px dashed #94a3b8", padding: "0 4px", color: "#64748b", fontSize: 11, writingMode: "vertical-rl" }}>{breakMode} break</div>
        <div className={className} style={{ ...box, display: "grid", gap: 5, alignContent: "start", minHeight: 88 }}>
          <strong style={{ fontSize: 12 }}>target</strong>
          <span>{children}</span>
        </div>
      </div>
    </LabeledSample>
  );
}

function OverflowSample({ axis, children, className }: { axis: "both" | "inline" | "block"; children: ReactNode; className: string }) {
  const hasInlineOverflow = axis !== "block";
  const hasBlockOverflow = axis !== "inline";
  return (
    <LabeledSample label={className}>
      <div data-overflow-axis={axis} data-overflow-sample={className} style={{ ...frame, display: "grid", gap: 8, width: axis === "inline" ? 312 : 260 }}>
        <div style={{ height: hasBlockOverflow ? 148 : 94, position: "relative" }}>
          <div
            className={className}
            style={{
              background: "color-mix(in oklab, currentColor 4%, transparent)",
              border: "1px solid color-mix(in oklab, currentColor 18%, transparent)",
              height: hasBlockOverflow ? 82 : 64,
              position: "relative",
              width: axis === "inline" ? 172 : 154,
            }}
          >
            <div
              style={{
                boxSizing: "border-box",
                display: "grid",
                gap: 6,
                minHeight: hasBlockOverflow ? 132 : 48,
                padding: 8,
                width: hasInlineOverflow ? 260 : "100%",
              }}
            >
              <span style={{ height: 10, width: "92%", background: "#14b8a6" }} />
              <span style={{ height: 10, width: hasInlineOverflow ? "84%" : "72%", background: "#14b8a6" }} />
              <span style={{ height: 10, width: hasInlineOverflow ? "96%" : "64%", background: "#14b8a6" }} />
              {hasBlockOverflow ? (
                <>
                  <span style={{ height: 10, width: hasInlineOverflow ? "76%" : "82%", background: "#14b8a6" }} />
                  <span style={{ height: 10, width: hasInlineOverflow ? "88%" : "70%", background: "#14b8a6" }} />
                  <span style={{ height: 10, width: hasInlineOverflow ? "68%" : "78%", background: "#14b8a6" }} />
                </>
              ) : null}
            </div>
          </div>
        </div>
        <span style={{ color: "#64748b", fontSize: 12, lineHeight: 1.35 }}>{children}</span>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:avoid-page">avoid a page break before this box</FragmentationSample>
              <FragmentationSample className="break-before:page">start a page before this box</FragmentationSample>
              <FragmentationSample className="break-before:left">start on a left page</FragmentationSample>
              <FragmentationSample className="break-before:right">start on a right page</FragmentationSample>
              <FragmentationSample className="break-before:recto">start on a recto page</FragmentationSample>
              <FragmentationSample className="break-before:verso">start on a verso page</FragmentationSample>
            </div>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-before:avoid-region">avoid a region break before this box</FragmentationSample>
              <FragmentationSample className="break-before:region">start a region before this box</FragmentationSample>
            </div>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:avoid-page">avoid a page break after this box</FragmentationSample>
              <FragmentationSample className="break-after:page">start a page after this box</FragmentationSample>
              <FragmentationSample className="break-after:left">continue after a left page break</FragmentationSample>
              <FragmentationSample className="break-after:right">continue after a right page break</FragmentationSample>
              <FragmentationSample className="break-after:recto">continue after a recto page break</FragmentationSample>
              <FragmentationSample className="break-after:verso">continue after a verso page break</FragmentationSample>
            </div>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-after:avoid-region">avoid a region break after this box</FragmentationSample>
              <FragmentationSample className="break-after:region">start a region after this box</FragmentationSample>
            </div>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:avoid-page">keep out of page splits</FragmentationSample>
            </div>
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
            <div className={demoSampleGridClassName}>
              <FragmentationSample className="break-inside:avoid-region">keep out of region splits</FragmentationSample>
            </div>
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
      <div className={className} style={{ ...frame, width: 168, minHeight: 196, padding: 12, background: "#fff", color: "#111827", boxShadow: "0 0 0 1px color-mix(in oklab, currentColor 15%, transparent), 0 12px 30px rgb(15 23 42 / 0.12)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #d1d5db", paddingBottom: 6, marginBottom: 10, fontSize: 11, textTransform: "uppercase" }}>
          <span>{label}</span>
          <span>@page</span>
        </div>
        <div style={{ display: "grid", gap: 8, fontSize: 12, lineHeight: 1.35 }}>
          {children}
          <div style={{ height: 54, border: "1px dashed #9ca3af", background: "repeating-linear-gradient(0deg, #f3f4f6 0 5px, #fff 5px 10px)" }} />
        </div>
      </div>
    </LabeledSample>
  );
}

function ShapeWrapSample({ className, shapeStyle, children }: { className: string; shapeStyle: CSSProperties; children: ReactNode }) {
  const hasMargin = className.includes("shape-margin");
  const shapeKind = className.includes("[circle") ? "circle" : className.includes("border-box") ? "border-box" : "rectangle";
  const contourLabel = shapeKind === "circle" ? "circle float contour" : shapeKind === "border-box" ? "border-box float contour" : "rectangular float contour";
  return (
    <LabeledSample label={className}>
      <div data-shape-wrap-sample={className} style={{ ...frame, maxWidth: 372, minHeight: 160, lineHeight: 1.45 }}>
        <div style={{ marginBottom: 8, color: "#0f766e", fontSize: 12, fontWeight: 700 }}>
          float contour <span style={{ color: "#64748b", fontWeight: 400 }}>sets where wrap text bends</span>
        </div>
        <div
          className={className}
          data-shape-kind={shapeKind}
          data-shape-margin={hasMargin ? "true" : undefined}
          data-shape-target={className}
          style={{
            float: "left",
            width: 92,
            height: 92,
            background: "#0f766e",
            border: "2px solid color-mix(in oklab, #0f766e 85%, currentColor)",
            boxShadow: hasMargin ? "0 0 0 14px color-mix(in oklab, #14b8a6 22%, transparent)" : "none",
            color: "#fff",
            display: "grid",
            fontSize: 11,
            fontWeight: 700,
            lineHeight: 1.15,
            marginBlockEnd: 10,
            marginInlineEnd: hasMargin ? 28 : 16,
            padding: 8,
            placeItems: "center",
            textAlign: "center",
            ...shapeStyle,
          }}
        >
          {shapeKind === "circle" ? "circle" : "float"}
        </div>
        <p style={{ margin: 0 }}>
          <strong>{contourLabel}</strong>
          <br />
          {hasMargin ? <span style={{ color: "#0f766e", fontWeight: 700 }}>margin ring </span> : null}
          {children}
        </p>
        <div style={{ clear: "both" }} />
      </div>
    </LabeledSample>
  );
}

function ExclusionSample({ className, children }: { className: string; children: ReactNode }) {
  const isClear = className.endsWith(":clear");
  return (
    <LabeledSample label={className}>
      <div data-exclusion-sample={className} style={{ ...frame, position: "relative", width: 340, minHeight: 172, padding: 14, overflow: "hidden" }}>
        <div style={{ color: "#0f766e", fontSize: 12, fontWeight: 700, marginBottom: 8 }}>available inline space</div>
        <div
          className={className}
          data-wrap-flow-target={className}
          style={{ position: "absolute", insetBlockStart: isClear ? 72 : 58, insetInlineStart: 134, width: 78, height: 58, background: "#14b8a6", borderRadius: 4, color: "#fff", display: "grid", fontSize: 11, fontWeight: 700, lineHeight: 1.15, placeItems: "center", textAlign: "center" }}
        >
          exclusion area
        </div>
        <div style={{ display: "grid", gap: 7, maxWidth: 308 }}>
          <span style={{ height: 9, width: "42%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <span style={{ height: 9, width: className.endsWith(":auto") ? "86%" : isClear ? "62%" : "36%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <span style={{ height: 9, width: className.endsWith(":auto") ? "76%" : isClear ? "48%" : "92%", justifySelf: className.endsWith(":both") ? "end" : "start", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <span style={{ height: 9, width: isClear ? "94%" : "58%", marginTop: isClear ? 60 : 14, background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
        </div>
        <p style={{ margin: "10px 0 0", maxWidth: 300, lineHeight: 1.45 }}>{children}</p>
      </div>
    </LabeledSample>
  );
}

function WrapThroughSample({ className, children }: { className: string; children: ReactNode }) {
  const startsFreshContext = className.endsWith(":none");
  return (
    <LabeledSample label={className}>
      <div data-wrap-through-sample={className} style={{ ...frame, position: "relative", width: 340, minHeight: 164, padding: 14 }}>
        <div className="wrap-flow:both" style={{ position: "absolute", insetBlockStart: 50, insetInlineStart: 128, width: 82, height: 58, background: "#14b8a6", borderRadius: 4, color: "#fff", display: "grid", fontSize: 11, fontWeight: 700, lineHeight: 1.15, placeItems: "center", textAlign: "center" }}>
          parent exclusion
        </div>
        <div className={className} data-wrap-through-target={className} style={{ position: "relative", zIndex: 1, display: "grid", gap: 8 }}>
          <strong style={{ color: startsFreshContext ? "#b45309" : "#0f766e", fontSize: 12 }}>{startsFreshContext ? "fresh context" : "parent context"}</strong>
          <span style={{ height: 9, width: startsFreshContext ? "88%" : "40%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <span style={{ height: 9, width: startsFreshContext ? "76%" : "34%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <span style={{ height: 9, width: startsFreshContext ? "82%" : "42%", marginTop: startsFreshContext ? 34 : 0, background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
          <p style={{ margin: "8px 0 0", lineHeight: 1.45 }}>{children}</p>
        </div>
      </div>
    </LabeledSample>
  );
}

function ShapeImageThresholdSample({ className, activePixels }: { className: string; activePixels: number }) {
  return (
    <LabeledSample label={className}>
      <div data-alpha-threshold-sample={className} style={{ ...frame, lineHeight: 1.45, maxWidth: 388, minHeight: 190 }}>
        <div style={{ marginBottom: 8, color: "#0f766e", fontSize: 12, fontWeight: 700 }}>
          shape-outside image context <span style={{ color: "#64748b", fontWeight: 400 }}>threshold decides which alpha pixels form the contour</span>
        </div>
        <div
          className={className}
          data-alpha-shape-float={className}
          style={{
            backgroundColor: "#14b8a6",
            backgroundImage: `url("${alphaShapeMaskUrl}")`,
            backgroundSize: "cover",
            border: "1px solid color-mix(in oklab, #0f766e 60%, currentColor)",
            float: "left",
            height: 96,
            marginBlockEnd: 10,
            marginInlineEnd: 18,
            shapeOutside: `url("${alphaShapeMaskUrl}")`,
            width: 96,
          }}
        />
        <p style={{ margin: 0 }}>
          <strong>image alpha mask</strong>
          <br />
          Transparent pixels fall away; solid pixels push the wrap contour. Higher thresholds keep only stronger alpha areas.
        </p>
        <div style={{ clear: "both", height: 8 }} />
        <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b", fontSize: 11 }}>
          <span>transparent pixels</span>
          <span>solid pixels</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
          <span style={{ height: 38, background: "rgb(20 184 166 / 0.12)", border: activePixels >= 5 ? "2px solid #0f766e" : "1px solid color-mix(in oklab, currentColor 12%, transparent)" }} />
          <span style={{ height: 38, background: "rgb(20 184 166 / 0.28)", border: activePixels >= 4 ? "2px solid #0f766e" : "1px solid color-mix(in oklab, currentColor 12%, transparent)" }} />
          <span style={{ height: 38, background: "rgb(20 184 166 / 0.5)", border: activePixels >= 3 ? "2px solid #0f766e" : "1px solid color-mix(in oklab, currentColor 12%, transparent)" }} />
          <span style={{ height: 38, background: "rgb(20 184 166 / 0.74)", border: activePixels >= 2 ? "2px solid #0f766e" : "1px solid color-mix(in oklab, currentColor 12%, transparent)" }} />
          <span style={{ height: 38, background: "rgb(20 184 166 / 1)", border: activePixels >= 1 ? "2px solid #0f766e" : "1px solid color-mix(in oklab, currentColor 12%, transparent)" }} />
        </div>
        <span style={{ color: "#0f766e", fontSize: 12, fontWeight: 700 }}>outlined pixels join the image shape</span>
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
                  <ColumnSample className="columns:auto" width={360} />
                  <ColumnSample className="columns:2" width={360} />
                  <ColumnSample className="columns:4" width={360} />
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
                  <ColumnSample className="columns:1c" width={540} />
                  <ColumnSample className="columns:3c" width={540} />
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
                  <ColumnSample className="columns:[14rem_2]" width={520} />
                  <ColumnSample className="columns:$measure" width={520} style={{ "--measure": "12rem 3" } as CSSProperties} />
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
          <div className="columns:3" style={{ ...frame, columnGap: 12, width: 300 }}>
            <h3 className="column-span:all" style={{ ...box, margin: "0 0 8px" }}>
              spans all columns
            </h3>
            {sampleText}
          </div>
        </LabeledSample>
        <LabeledSample label="column-span:none">
          <div className="columns:3" style={{ ...frame, columnGap: 12, width: 300 }}>
            <strong className="column-span:none" style={box}>
              stays in flow
            </strong>{" "}
            {sampleText}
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
    >
      <DemoSection label="Scroll anchoring states" note="auto keeps this block eligible for browser scroll anchoring; none opts it out when automatic stabilization would be surprising.">
        <div className={demoSampleGridClassName}>
          <LabeledSample label="overflow-anchor:auto">
            <div className="overflow-anchor:auto" data-overflow-anchor-sample="overflow-anchor:auto" data-overflow-anchor-state="auto" style={{ ...frame, display: "grid", gap: 6, width: 236 }}>
              <span style={{ height: 9, width: "74%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
              <span style={{ ...box, display: "block" }}>anchoring candidate</span>
              <span style={{ height: 9, width: "88%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
            </div>
          </LabeledSample>
          <LabeledSample label="overflow-anchor:none">
            <div className="overflow-anchor:none" data-overflow-anchor-sample="overflow-anchor:none" data-overflow-anchor-state="none" style={{ ...frame, display: "grid", gap: 6, width: 236 }}>
              <span style={{ height: 9, width: "74%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
              <span style={{ ...box, display: "block", background: "#64748b" }}>opted out</span>
              <span style={{ height: 9, width: "88%", background: "color-mix(in oklab, currentColor 13%, transparent)" }} />
            </div>
          </LabeledSample>
        </div>
      </DemoSection>
    </GuidedContextDemo>
  );
}

function overflowClipMarginGuideStyles(className: string): CSSProperties[] {
  const direction = /^overflow-m(?:-(x|y|a|c|s|e|u|n|t|r|b|l))?:/.exec(className)?.[1] ?? "";
  const base: CSSProperties = { position: "absolute", background: "#f59e0b", borderRadius: 2, opacity: 0.85, pointerEvents: "none" };
  const leftSide = { ...base, top: 6, bottom: 6, left: 5, width: 4 };
  const rightSide = { ...base, top: 6, bottom: 6, right: 5, width: 4 };
  const topSide = { ...base, top: 5, left: 6, right: 6, height: 4 };
  const bottomSide = { ...base, bottom: 5, left: 6, right: 6, height: 4 };
  const inlineStart = { ...base, insetBlock: 6, insetInlineStart: 5, width: 4 };
  const inlineEnd = { ...base, insetBlock: 6, insetInlineEnd: 5, width: 4 };
  const blockStart = { ...base, insetBlockStart: 5, insetInline: 6, height: 4 };
  const blockEnd = { ...base, insetBlockEnd: 5, insetInline: 6, height: 4 };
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
  const guides = overflowClipMarginGuideStyles(className);
  return (
    <LabeledSample label={className}>
      <div
        className={`overflow:clip ${className}`}
        data-overflow-clip-margin-sample={className}
        style={{
          ...frame,
          width: 150,
          height: 54,
          padding: 10,
          display: "grid",
          placeItems: "center",
          position: "relative",
        }}
      >
        {guides.map((style, index) => (
          <span aria-hidden key={`${className}-${index}`} data-overflow-clip-margin-guide={className} style={style} />
        ))}
        <div
          style={{
            width: 116,
            height: 24,
            display: "grid",
            placeItems: "center",
            background: "#14b8a6",
            boxShadow: "0 0 0 12px color-mix(in oklab, #14b8a6 35%, transparent)",
            color: "#fff",
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          {children}
        </div>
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
    <GuidedContextDemo title="object-fit" intro="Sizes replaced content, such as images or videos, inside a fixed box." note="Use cover for crop-to-fill thumbnails, contain when the whole image must stay visible, and fill only when distortion is acceptable." rows={rows}>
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
      </div>
    </GuidedContextDemo>
  );
}

export function ObjectPositionDemo() {
  const rows = rowsFor("object-position", objectPositionGuidance);
  return (
    <GuidedContextDemo title="object-position" intro="Moves replaced content inside its box after object-fit has sized it." note="Most useful with object-fit:cover, where part of the image is cropped and the focal area matters." rows={rows}>
      <div className={demoSampleGridClassName}>
        <LabeledSample label="object-position:top">
          <FigureImage className="object-fit:cover object-position:top" caption="top" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom">
          <FigureImage className="object-fit:cover object-position:bottom" caption="bottom" />
        </LabeledSample>
        <LabeledSample label="object-position:left">
          <FigureImage className="object-fit:cover object-position:left" caption="left" />
        </LabeledSample>
        <LabeledSample label="object-position:right">
          <FigureImage className="object-fit:cover object-position:right" caption="right" />
        </LabeledSample>
        <LabeledSample label="object-position:center">
          <FigureImage className="object-fit:cover object-position:center" caption="center" />
        </LabeledSample>
        <LabeledSample label="object-position:top-left">
          <FigureImage className="object-fit:cover object-position:top-left" caption="top-left" />
        </LabeledSample>
        <LabeledSample label="object-position:top-right">
          <FigureImage className="object-fit:cover object-position:top-right" caption="top-right" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom-left">
          <FigureImage className="object-fit:cover object-position:bottom-left" caption="bottom-left" />
        </LabeledSample>
        <LabeledSample label="object-position:bottom-right">
          <FigureImage className="object-fit:cover object-position:bottom-right" caption="bottom-right" />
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
          <div className="aspect-ratio:auto" style={{ ...box, width: 96, display: "grid", placeItems: "center" }}>
            auto
          </div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:square">
          <div className="aspect-ratio:square" style={{ ...box, width: 96, display: "grid", placeItems: "center" }}>
            1:1
          </div>
        </LabeledSample>
        <LabeledSample label="aspect-ratio:video">
          <div className="aspect-ratio:video" style={{ ...box, width: 128, display: "grid", placeItems: "center" }}>
            16:9
          </div>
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
        <ShapeWrapSample className="shape-outside:none" shapeStyle={{ width: 72, height: 72 }}>
          Without a custom shape, text wraps around the float's rectangle.
        </ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:border-box" shapeStyle={{ width: 72, height: 72 }}>
          Shape-box keywords follow the chosen box edge.
        </ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)]" shapeStyle={{ borderRadius: "50%", clipPath: "circle(50%)", shapeMargin: 8 }}>
          A circular shape makes the wrapped lines curve around the floated element.
        </ShapeWrapSample>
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
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:8" shapeStyle={{ borderRadius: "50%", clipPath: "circle(50%)" }}>
          The text keeps the declared shape-margin away from the circle.
        </ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:1rem" shapeStyle={{ borderRadius: "50%", clipPath: "circle(50%)" }}>
          The text keeps the declared shape-margin away from the circle.
        </ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:10%" shapeStyle={{ borderRadius: "50%", clipPath: "circle(50%)" }}>
          The text keeps the declared shape-margin away from the circle.
        </ShapeWrapSample>
        <ShapeWrapSample className="shape-outside:[circle(50%)] shape-margin:[2px]" shapeStyle={{ borderRadius: "50%", clipPath: "circle(50%)" }}>
          The text keeps the declared shape-margin away from the circle.
        </ShapeWrapSample>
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
          <span style={{ border: "3px solid #0f766e", padding: 8 }}>none</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="border-boundary:parent">
          <span style={{ border: "3px solid #14b8a6", padding: 8 }}>parent</span>
        </RoundDisplayShell>
        <RoundDisplayShell className="border-boundary:display">
          <span style={{ border: "3px solid #f59e0b", padding: 8 }}>display</span>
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
        <WrapThroughSample className="wrap-through:wrap">Descendant text keeps the parent exclusion active.</WrapThroughSample>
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
        <ShapeImageThresholdSample className="shape-image-threshold:0" activePixels={5} />
        <ShapeImageThresholdSample className="shape-image-threshold:0.5" activePixels={3} />
        <ShapeImageThresholdSample className="shape-image-threshold:1" activePixels={1} />
        <ShapeImageThresholdSample className="shape-image-threshold:50%" activePixels={3} />
      </div>
    </GuidedContextDemo>
  );
}
