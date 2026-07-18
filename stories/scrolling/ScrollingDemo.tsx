import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrameClassName, rulePreviewRowClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
import { globalKeywordValues, referenceRows, tokenValueFromClassName } from "../_shared/tokenReferenceRows";
import scrollbarsTable from "../_vocab/tables.generated/scrollbars.json";
import scrollingGeneratedTable from "../_vocab/tables.generated/scrolling.json";

const scrollingTable = { ...scrollingGeneratedTable, ...scrollbarsTable } as GeneratedVocabTable;
const scrollFrameClassName = "gap:3x p:2x outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] w:full max-w:[360px] min-w:0 box-sizing:border-box";
const horizontalScrollerClassName = `d:flex overflow-x:auto ${scrollFrameClassName}`;
const verticalScrollerClassName = `d:grid h:[170px] overflow-x:hidden overflow-y:auto align-items:start ${scrollFrameClassName}`;
const compactVerticalScrollerClassName = `d:grid h:[120px] overflow-x:hidden overflow-y:auto align-items:start ${scrollFrameClassName}`;
const scrollCardClassName = "min-w:[120px] h:[80px] d:grid place-items:center text-color:#fff bg-color:#0f766e";
const snapCardClassName = "min-w:[104px] h:[64px] d:grid place-items:center text-color:#fff bg-color:#0f766e";
const scrollBoxClassName = "p:2x outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)]";
const scrollSampleClassName = "d:grid gap:[6px] flex-grow:1 flex-shrink:1 flex-basis:[220px] min-w:0";
const scrollSampleLabelClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const scrollbarSampleClassName = `${scrollBoxClassName} box-sizing:border-box max-w:full h:[80px] overflow-y:auto`;
const scrollablePlatformSampleClassName = `${scrollbarSampleClassName} w:[220px]`;
const scrollablePlatformContentClassName = "h:[200px]";
const scrollbarColorSampleClassName = `${scrollBoxClassName} box-sizing:border-box w:[220px] max-w:full h:[92px] overflow-y:auto`;
const scrollbarColorContentClassName = "min-h:[190px] d:grid align-content:start gap:2x";
const scrollbarMutedTextClassName = "text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
const scrollingLinkClassName = "text-color:#0f766e";
const localScrollerClassName = `${ruleFrameClassName} box-sizing:border-box w:full max-w:[360px] min-w:0 p:2x`;
const timelineAnimationTargetClassName =
  "animation:spin animation-name:spin animation-duration:1000 animation-timing:linear animation-fill:both animation-timeline:--reveal animation-play:paused@motion-reduce d:grid place-items:center w:[56px] h:[56px] flex-grow:0 flex-shrink:0 flex-basis:[56px] radius:full bg-color:teal-700 text-color:white font-family:mono font-size:[22px] font-weight:7x";
const timelineHintClassName = "m:0 text-color:[color-mix(in_oklab,currentColor_68%,transparent)] font-size:[12px] line-height:[1.45] overflow-wrap:anywhere";
const verticalTimelineScrollerClassName = `${localScrollerClassName} h:[190px] overflow-x:hidden overflow-y:auto`;
const overscrollAxisScrollerClassName = `${ruleFrameClassName} box-sizing:border-box w:full max-w:[220px] min-w:0 h:[100px] p:2x`;

// Per-property demos: each renders above its property's reference list.

function paletteColorGuidance(property: string, value: string) {
  if (value === "transparent") return `Leaves the ${property} side transparent.`;
  if (value === "current") return `Uses currentColor for ${property}, so it follows the element text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for ${property}.`;
  return `Uses the ${value} palette color for ${property}.`;
}

function snapTypeGuidance(value: string) {
  const cascade = cascadeGuidance("scroll-snap-type", value);
  if (cascade) return cascade;
  if (value === "none") return "Turn snapping off when normal free scrolling is more predictable.";
  const [axis, strictness] = value.split("-");
  const axisGuidance = axis === "x" ? "the physical horizontal axis" : axis === "y" ? "the physical vertical axis" : axis === "both" ? "both physical axes" : axis === "block" ? "the logical block axis" : "the logical inline axis";
  if (strictness === "mandatory") return `Snap along ${axisGuidance}; scrolling must finish on a snap point.`;
  if (strictness === "proximity") return `Snap along ${axisGuidance} only when the scroll lands near a snap point.`;
  return `Snap along ${axisGuidance}.`;
}

function scrollSpacingGuidance(kind: "margin" | "padding", className: string, value: string) {
  const propertyLabel = kind === "margin" ? "scroll margin" : "scroll padding";
  const target = kind === "margin" ? "target snap area" : "snap viewport";
  const prefix = className.slice(0, className.indexOf(":"));
  const directions: Record<string, string> = {
    [`scroll-${kind[0]}`]: `all sides of the ${target}`,
    [`scroll-${kind[0]}-x`]: `the physical left and right edges of the ${target}`,
    [`scroll-${kind[0]}-y`]: `the physical top and bottom edges of the ${target}`,
    [`scroll-${kind[0]}-a`]: `the logical inline axis of the ${target}`,
    [`scroll-${kind[0]}-c`]: `the logical block axis of the ${target}`,
    [`scroll-${kind[0]}-t`]: `the physical top edge of the ${target}`,
    [`scroll-${kind[0]}-r`]: `the physical right edge of the ${target}`,
    [`scroll-${kind[0]}-b`]: `the physical bottom edge of the ${target}`,
    [`scroll-${kind[0]}-l`]: `the physical left edge of the ${target}`,
    [`scroll-${kind[0]}-s`]: `the logical inline-start edge of the ${target}`,
    [`scroll-${kind[0]}-e`]: `the logical inline-end edge of the ${target}`,
    [`scroll-${kind[0]}-u`]: `the logical block-start edge of the ${target}`,
    [`scroll-${kind[0]}-n`]: `the logical block-end edge of the ${target}`,
  };
  return `Sets ${propertyLabel} on ${directions[prefix] ?? target} to spacing scale ${value}.`;
}

function timelineGuidance(property: string, value: string) {
  if (property === "timeline-scope") {
    if (value === "none") return "Does not extend any named timeline lookup from this element.";
    if (value === "--reveal") return "Makes a descendant --reveal timeline name available across this subtree.";
    if (value === "--page") return "Makes a descendant --page timeline name available across this subtree.";
    if (value.startsWith("[")) return "Declares multiple timeline names as scoped lookup names.";
    return `Uses ${value} as the timeline scope name.`;
  }
  if (value === "none") return `Removes the named ${property.replace("-", " ")}.`;
  if (value === "--reveal") return "Uses --reveal as a readable example timeline name for scroll-driven reveal effects.";
  if (value === "--page") return "Uses --page as a readable example timeline name for page-level scroll progress.";
  if (value === "auto") return "Lets the browser use the default inset behavior for the view timeline.";
  if (value === "0") return "Starts and ends the view timeline range at the scrollport edges.";
  if (value === "[10%]") return "Insets the view timeline range by 10% on both start and end.";
  if (value === "[auto_20%]") return "Keeps the start automatic and moves the end inset inward by 20%.";
  return `Uses ${value} for ${property}.`;
}

function scrollingGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "scrollbar-color" || property === "scrollbar-thumb" || property === "scrollbar-track") return paletteColorGuidance(property, value);
  if (property === "scrollbar-width") {
    if (value === "auto") return "Keep the browser's default scrollbar thickness.";
    if (value === "thin") return "Request a thinner scrollbar while keeping scrolling visible.";
    if (value === "none") return "Hide the scrollbar track and thumb, but keep the area scrollable.";
  }
  if (property === "scrollbar-gutter") {
    if (value === "auto") return "Use the browser default: no extra gutter is reserved until needed.";
    if (value === "stable") return "Reserve gutter space so text does not shift when scrolling appears.";
    if (value === "both-edges") return "Reserve stable gutters on both inline edges for centered layouts.";
  }
  if (property === "scroll-snap-type") return snapTypeGuidance(value);
  if (property === "scroll-snap-align") {
    if (value === "none") return "Do not align this element to a snap position.";
    if (value === "start") return "Align the element's start edge to the snap viewport.";
    if (value === "end") return "Align the element's end edge to the snap viewport.";
    if (value === "center") return "Center the element in the snap viewport.";
  }
  if (property === "scroll-snap-stop") {
    if (value === "normal") return "Allow fast scrolling to skip over snap points when momentum carries past them.";
    if (value === "always") return "Force scrolling to stop at this snap point before continuing.";
  }
  if (property === "scroll-marker-group") {
    if (value === "none") return "Does not create a generated marker group for this scroll container.";
    if (value === "before" || value === "after") return `Places the generated marker group ${value} the scroll container where supported.`;
    if (value === "links") return "Requests link-style markers for the scroll container's marker group.";
    if (value === "tabs") return "Requests tab-style markers for the scroll container's marker group.";
    if (value.startsWith("[")) return "Combines marker-group keywords in one explicit value.";
  }
  if (property === "scroll-target-group") {
    if (value === "auto") return "Lets the browser include this element in scroll target grouping where the feature is supported.";
    if (value === "none") return "Opt this element out of scroll target grouping.";
  }
  if (property === "scroll-behavior") {
    if (value === "auto") return "Use the browser's default instant scroll behavior.";
    if (value === "smooth") return "Animate anchor and programmatic scrolling smoothly.";
  }
  if (property === "overscroll-behavior") {
    const axis = className.startsWith("overscroll-x:") ? "physical horizontal" : className.startsWith("overscroll-y:") ? "physical vertical" : className.startsWith("overscroll-a:") ? "logical inline" : className.startsWith("overscroll-c:") ? "logical block" : "both-axis";
    if (value === "auto") return `Let ${axis} scroll gestures chain to a parent scroller at the edge.`;
    if (value === "contain") return `Contain ${axis} scroll chaining inside this scroller while preserving local bounce affordances.`;
    if (value === "none") return `Block ${axis} scroll chaining and browser edge effects.`;
  }
  if (property === "scroll-margin") return scrollSpacingGuidance("margin", className, value);
  if (property === "scroll-padding") return scrollSpacingGuidance("padding", className, value);
  if (property === "scroll-timeline-axis" || property === "view-timeline-axis") {
    if (value === "block") return "Track progress along the logical block axis.";
    if (value === "inline") return "Track progress along the logical inline axis.";
    if (value === "x") return "Track progress along the physical horizontal axis.";
    if (value === "y") return "Track progress along the physical vertical axis.";
  }
  if (property === "scroll-timeline-name" || property === "timeline-scope" || property === "view-timeline-name" || property === "view-timeline-inset") return timelineGuidance(property, value);
  if (property === "scroll-start-target") {
    if (value === "none") return "Leaves this element out of first-layout scroll target selection.";
    if (value === "auto") return "Marks this element as the scroll start target in the FPWD spelling.";
  }
  if (property === "scroll-initial-target") {
    if (value === "none") return "Leaves this element out of initial scroll target selection.";
    if (value === "nearest") return "Marks this element as a candidate for its nearest scroll container's initial scroll position.";
  }

  return `Uses ${className} to set ${property} to ${value}.`;
}

function ScrollingCanvas({ title, intro, property, label, note, children, groupReferenceRowsByCssProperty, splitDemoSections }: { title: string; intro: ReactNode; property: string; label: ReactNode; note: ReactNode; children: ReactNode; groupReferenceRowsByCssProperty?: boolean; splitDemoSections?: boolean }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`scrolling-${property}`}
      exampleTitleForSection={(sectionLabel) => sectionLabel}
      groupReferenceRowsByCssProperty={groupReferenceRowsByCssProperty}
      guidance={(value, className) => scrollingGuidance(property, value, className)}
      intro={intro}
      label={label}
      note={note}
      property={property}
      splitDemoSections={splitDemoSections}
      table={scrollingTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

function PlatformScrollbarNote({ property }: { property: string }) {
  return <BrowserGatedNote>Platform-dependent reference: {property} computes on the scroll containers, but overlay-scrollbar platforms can report matching box metrics and show little or no static geometry difference.</BrowserGatedNote>;
}

type ScrollbarColorSample = {
  className: string;
  children?: ReactNode;
  customProperties?: CSSProperties & { "--scrollbar": string };
  sampleClassName?: string;
};

const scrollbarColorProperty = "scrollbar-color";
const scrollbarColorReferenceScope = "data-scrollbarcolor-token-reference";
const scrollbarColorExamplesNote = "scrollbar-color accepts only complete W3C values: auto, a two-color bracket value, a full CSS variable, or a global keyword.";
const scrollbarColorReferenceNote = "Use scrollbar-thumb:* and scrollbar-track:* when the two colors should be composed independently.";

function scrollbarColorDirectReferenceRow(value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${scrollbarColorProperty}:${value}`,
    css: `${scrollbarColorProperty}: ${cssValue};`,
    guidance,
    value,
  };
}

const scrollbarColorCssKeywordRows: GeneratedGuidanceRow[] = [scrollbarColorDirectReferenceRow("auto", "auto", "Lets the browser choose scrollbar colors.")];

const scrollbarColorSupportedFormRows: GeneratedGuidanceRow[] = [
  scrollbarColorDirectReferenceRow("[lab(50%_40_59.5)_transparent]", "lab(50% 40 59.5) transparent", "Uses bracket syntax for a complete thumb-and-track value."),
  scrollbarColorDirectReferenceRow("[red_blue]", "red blue", "Uses bracket syntax for a complete two-color scrollbar-color value."),
  scrollbarColorDirectReferenceRow("$value", "var(--value)", "Reads the complete scrollbar-color value from a value-side CSS variable."),
  scrollbarColorDirectReferenceRow("$value|auto", "var(--value, auto)", "Reads a CSS variable and falls back to auto when the variable is unset."),
];

const scrollbarColorGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => scrollbarColorDirectReferenceRow(value, value, cascadeGuidance("scrollbar-color", value)));

function ScrollbarColorTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(scrollbarColorCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(scrollbarColorSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(scrollbarColorGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="scrollbar-color" groupDataAttribute="data-family" groups={groups} scopeAttribute={scrollbarColorReferenceScope} title="Token reference" />;
}

function scrollbarColorSample(className: string, children?: ReactNode, customProperties?: CSSProperties & { "--scrollbar": string }): ScrollbarColorSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    customProperties,
  };
}

function ScrollbarColorSamples({ samples }: { samples: readonly ScrollbarColorSample[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div data-example-mode="platform-dependent" data-inline-style-boundary={sample.customProperties ? "css-variable" : undefined} className={`${scrollbarColorSampleClassName} ${sample.sampleClassName ?? sample.className}`} style={sample.customProperties}>
            <div className={scrollbarColorContentClassName}>
              <strong className="font-size:[12.5px]">{sample.children}</strong>
              <span className={scrollbarMutedTextClassName}>scrollable content</span>
              <span className={scrollbarMutedTextClassName}>thumb preview</span>
            </div>
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

const scrollbarColorSamples = {
  arbitrary: scrollbarColorSample("scrollbar-color:[lab(50%_40_59.5)_transparent]", "arbitrary"),
  complete: scrollbarColorSample("scrollbar-color:[#0f766e_#ccfbf1]", "thumb + track"),
  variable: scrollbarColorSample("scrollbar-color:$scrollbar|auto", "var fallback", { "--scrollbar": "#0f766e #ccfbf1" }),
} as const;

const scrollbarColorExampleGroups: readonly CoreExampleGroup<ScrollbarColorSample>[] = [
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the complete scrollbar-color value is supplied at runtime but still needs a predictable CSS fallback.",
    samples: [scrollbarColorSamples.variable],
  },
  {
    title: "Arbitrary two-color value",
    note: "Bracket syntax keeps a complete thumb-and-track value together, including color functions that contain spaces.",
    samples: [scrollbarColorSamples.arbitrary],
  },
  {
    title: "Complete scrollbar-color value",
    note: "Use a bracketed two-color value when the thumb and track should be authored together in the W3C property spelling.",
    samples: [scrollbarColorSamples.complete],
  },
];

function ScrollbarColorExamplesSection() {
  return <CoreExampleGroups groups={scrollbarColorExampleGroups} listAttribute="data-scrollbarcolor-example-list" renderSamples={(group) => <ScrollbarColorSamples samples={group.samples} />} rowAttribute="data-scrollbarcolor-example-row" />;
}

export function ScrollSnapTypeDemo() {
  return (
    <ScrollingCanvas
      title="scroll-snap-type"
      intro="Turns a scroll container into a snap container and sets the snap axis and strictness."
      property="scroll-snap-type"
      label="scroll-snap-type:"
      note="Choose an axis first, then add mandatory or proximity strictness when the scroll should settle on snap points."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Axis keywords" note="Axis-only values define which scroll direction is eligible for snapping.">
        <div className={rulePreviewRowClassName}>
          <section className={`scroll-snap-type:x ${horizontalScrollerClassName}`} aria-label="scroll-snap-type:x horizontal scroller">
            {["one", "two", "three", "four", "five"].map((t) => (
              <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
                {t}
              </div>
            ))}
          </section>
          <section className={`scroll-snap-type:y ${compactVerticalScrollerClassName}`} aria-label="scroll-snap-type:y vertical scroller">
            {["top", "mid", "end"].map((t) => (
              <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </DemoSection>
      <DemoSection label="Strict snapping" note="Mandatory and proximity values combine the axis with how strongly the scroll should settle on snap points.">
        <div className={rulePreviewRowClassName}>
          <section className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`} aria-label="scroll-snap-type:x-mandatory horizontal scroller">
            {["one", "two", "three", "four", "five"].map((t) => (
              <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
                {t}
              </div>
            ))}
          </section>
          <section className={`scroll-snap-type:y-proximity ${compactVerticalScrollerClassName}`} aria-label="scroll-snap-type:y-proximity vertical scroller">
            {["top", "mid", "end"].map((t) => (
              <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Bracket and variable forms pass through when the snap type needs to be composed outside the keyword set.">
        <div className={rulePreviewRowClassName}>
          <section className={`scroll-snap-type:[x_mandatory] ${horizontalScrollerClassName}`} aria-label="scroll-snap-type arbitrary horizontal scroller">
            {["one", "two", "three"].map((t) => (
              <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollSnapAlignDemo() {
  return (
    <ScrollingCanvas
      title="scroll-snap-align"
      intro="Sets which edge of a snap child aligns to the snap viewport."
      property="scroll-snap-align"
      label="scroll-snap-align:"
      note="Scroll snap align belongs on each snapped child and chooses which child edge lines up with the snap viewport."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Start alignment" note="start aligns the snap child's start edge with the scroll container's snap viewport.">
        <div className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className={`scroll-snap-align:start ${scrollCardClassName}`}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
      <DemoSection label="Center alignment" note="center pulls each snap child into the middle of the snap viewport.">
        <div className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`}>
          {["a", "b", "c", "d", "e"].map((t) => (
            <div key={t} className={`scroll-snap-align:center ${scrollCardClassName}`}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

function ScrollPaddingSample({ className, vertical = false }: { className: string; vertical?: boolean }) {
  const items = vertical ? ["top", "mid", "end"] : ["one", "two", "three"];
  const snapTypeClassName = vertical ? "scroll-snap-type:y-mandatory" : "scroll-snap-type:x-mandatory";
  return (
    <div className={scrollSampleClassName}>
      <p className={scrollSampleLabelClassName}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section data-scroll-padding-sample={className} data-scroll-padding-target="" className={`${snapTypeClassName} ${className} ${vertical ? verticalScrollerClassName : horizontalScrollerClassName}`} aria-label={className}>
        {items.map((item) => (
          <div key={item} className={`scroll-snap-align:start ${snapCardClassName}`}>
            {item}
          </div>
        ))}
      </section>
    </div>
  );
}

function ScrollMarginSample({ className, vertical = false }: { className: string; vertical?: boolean }) {
  const items = vertical ? ["top", "target", "end"] : ["one", "target", "three"];
  const snapTypeClassName = vertical ? "scroll-snap-type:y-mandatory" : "scroll-snap-type:x-mandatory";
  return (
    <div className={scrollSampleClassName}>
      <p className={scrollSampleLabelClassName}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section data-scroll-margin-sample={className} className={`${snapTypeClassName} ${vertical ? verticalScrollerClassName : horizontalScrollerClassName}`} aria-label={className}>
        {items.map((item, index) => (
          <div key={item} data-scroll-margin-target={index === 1 ? className : undefined} className={`${index === 1 ? `scroll-snap-align:start ${className}` : "scroll-snap-align:start"} ${snapCardClassName}`}>
            {item}
          </div>
        ))}
      </section>
    </div>
  );
}

function ScrollMarkerGroupSample({ className, items = ["one", "two", "three"] }: { className: string; items?: readonly string[] }) {
  return (
    <div className={scrollSampleClassName}>
      <p className={scrollSampleLabelClassName}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section className={`${className} ${horizontalScrollerClassName}`} aria-label={className}>
        {items.map((item) => (
          <div key={item} className={scrollCardClassName}>
            {item}
          </div>
        ))}
      </section>
    </div>
  );
}

function ScrollTargetGroupSample({ className, items = ["target a", "target b"] }: { className: string; items?: readonly string[] }) {
  return (
    <div className={scrollSampleClassName}>
      <p className={scrollSampleLabelClassName}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <nav className={`${className} ${scrollBoxClassName} d:flex gap:2x flex-wrap:wrap`} aria-label={className}>
        {items.map((item, index) => (
          <a key={item} href={`#target-${index}`} className={scrollingLinkClassName}>
            {item}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function ScrollPaddingDemo() {
  return (
    <ScrollingCanvas
      title="scroll-padding"
      intro="Insets the snap viewport so snapped items stop short of the container edge."
      property="scroll-padding"
      label="scroll-p:"
      note="Scroll padding is directional padding for the snap viewport; it belongs on the scroll container."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="All sides" note="scroll-p:* moves every snap edge inward from the scroll container.">
        <div className={rulePreviewRowClassName}>
          <ScrollPaddingSample className="scroll-p:4x" />
          <ScrollPaddingSample className="scroll-p:8x" />
        </div>
      </DemoSection>
      <DemoSection label="Axis pairs" note="scroll-p-x/y:* write physical left/right and top/bottom pairs; scroll-p-a/c:* write logical inline/block axes.">
        <div className={rulePreviewRowClassName}>
          <ScrollPaddingSample className="scroll-p-x:4x" />
          <ScrollPaddingSample className="scroll-p-y:4x" vertical />
          <ScrollPaddingSample className="scroll-p-a:4x" />
          <ScrollPaddingSample className="scroll-p-c:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Logical edges" note="s/e target inline-start/end, and u/n target block-start/end.">
        <div className={rulePreviewRowClassName}>
          <ScrollPaddingSample className="scroll-p-s:4x" />
          <ScrollPaddingSample className="scroll-p-u:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Physical edges" note="Physical sides stay explicit for top, right, bottom, and left.">
        <div className={rulePreviewRowClassName}>
          <ScrollPaddingSample className="scroll-p-t:4x" vertical />
          <ScrollPaddingSample className="scroll-p-l:4x" />
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Numeric scale values, zero, and bracketed lengths all resolve through the spacing value handler.">
        <div className={rulePreviewRowClassName}>
          <ScrollPaddingSample className="scroll-p:0" />
          <ScrollPaddingSample className="scroll-p:[24px]" />
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollMarginDemo() {
  return (
    <ScrollingCanvas title="scroll-margin" intro="Offsets a snap child's snap area from the container start." property="scroll-margin" label="scroll-m:" note="Scroll margin is directional margin for the target's snap area; it belongs on the snapped child." groupReferenceRowsByCssProperty splitDemoSections>
      <DemoSection label="All sides" note="scroll-m:* expands the target snap area on every side.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarginSample className="scroll-m:4x" />
          <ScrollMarginSample className="scroll-m:8x" />
        </div>
      </DemoSection>
      <DemoSection label="Axis pairs" note="scroll-m-x/y:* write physical left/right and top/bottom pairs; scroll-m-a/c:* write logical inline/block axes.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarginSample className="scroll-m-x:4x" />
          <ScrollMarginSample className="scroll-m-y:4x" vertical />
          <ScrollMarginSample className="scroll-m-a:4x" />
          <ScrollMarginSample className="scroll-m-c:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Logical edges" note="s/e target inline-start/end, and u/n target block-start/end.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarginSample className="scroll-m-s:4x" />
          <ScrollMarginSample className="scroll-m-u:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Physical edges" note="Physical sides stay explicit for top, right, bottom, and left.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarginSample className="scroll-m-t:4x" vertical />
          <ScrollMarginSample className="scroll-m-l:4x" />
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Numeric scale values, zero, negative lengths, CSS variables, and bracketed lengths are supported; scroll margin does not accept auto or percentages.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarginSample className="scroll-m:0" />
          <ScrollMarginSample className="scroll-m:[24px]" />
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollBehaviorDemo() {
  return (
    <ScrollingCanvas title="scroll-behavior" intro="Makes programmatic and anchor scrolling animate smoothly instead of jumping." property="scroll-behavior" label="scroll:" note="Scroll behavior affects anchor jumps and scripted scrolling inside the element.">
      <div className={`scroll:smooth ${scrollBoxClassName} h:[100px] overflow-y:auto`}>
        <a href="#scroll-bottom" className={scrollingLinkClassName}>
          jump to bottom ↓
        </a>
        <div className="h:[220px]" />
        <div id="scroll-bottom">↑ smoothly scrolled here</div>
      </div>
    </ScrollingCanvas>
  );
}

export function OverscrollBehaviorDemo() {
  return (
    <ScrollingCanvas
      title="overscroll-behavior"
      intro="Controls scroll chaining when a scrollable area reaches its edge."
      property="overscroll-behavior"
      label="overscroll:"
      note="Use the shorthand for both axes, physical x/y axis utilities, or logical a/c axis utilities when only one scroll direction should stop chaining."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Both axes" note="overscroll:* writes the overscroll-behavior shorthand for both physical axes. This nested example gives the browser a real parent scroller to chain to.">
        <p className={timelineHintClassName}>Scroll the inner panel to its edge, then keep scrolling. overscroll:contain keeps that gesture from moving the outer scroller.</p>
        <section data-overscroll-outer="" className={`${localScrollerClassName} h:[220px] overflow-y:auto d:grid gap:3x`} aria-label="Outer scroll container">
          <div className="min-h:[120px] d:grid align-content:center p:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">Outer content before the nested panel</div>
          <section data-overscroll-inner="" className={`overscroll:contain ${ruleFrameClassName} box-sizing:border-box h:[120px] min-w:0 overflow-y:auto p:2x`} aria-label="Contained inner scroll container">
            <div className="min-h:[320px] d:grid grid-rows:[auto_1fr_auto] gap:3x">
              <strong>Inner scroll starts here</strong>
              <span className="align-self:center">Keep scrolling inside this panel.</span>
              <strong>Inner scroll ends here</strong>
            </div>
          </section>
          <div className="min-h:[120px] d:grid align-content:center p:2x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]">Outer content after the nested panel</div>
        </section>
      </DemoSection>
      <DemoSection label="Physical axes" note="overscroll-x/y:* target the physical horizontal and vertical overscroll properties.">
        <div className={rulePreviewRowClassName}>
          <section className={`overscroll-x:contain ${overscrollAxisScrollerClassName} overflow-x:auto white-space:nowrap`} aria-label="Physical horizontal overscroll example">
            <div className="w:[520px]">physical horizontal chaining is contained</div>
          </section>
          <section className={`overscroll-y:none ${overscrollAxisScrollerClassName} overflow-y:auto`} aria-label="Physical vertical overscroll example">
            <div className="min-h:[260px]">physical vertical edge effects are blocked</div>
          </section>
        </div>
      </DemoSection>
      <DemoSection label="Logical axes" note="overscroll-a/c:* target the logical inline and block overscroll properties.">
        <div className={rulePreviewRowClassName}>
          <section className={`overscroll-a:contain ${overscrollAxisScrollerClassName} overflow-x:auto white-space:nowrap`} aria-label="Logical inline overscroll example">
            <div className="w:[520px]">logical inline chaining is contained</div>
          </section>
          <section className={`overscroll-c:none ${overscrollAxisScrollerClassName} overflow-y:auto`} aria-label="Logical block overscroll example">
            <div className="min-h:[260px]">logical block edge effects are blocked</div>
          </section>
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollbarWidthDemo() {
  return (
    <ScrollingCanvas title="scrollbar-width" intro="Selects a thin scrollbar, hides it, or keeps the default width." property="scrollbar-width" label="scrollbar-width:" note="Scrollbar width utilities choose the default width, a thinner scrollbar, or a hidden scrollbar while preserving scrolling.">
      <div className={rulePreviewRowClassName}>
        <div data-example-mode="platform-dependent" className={`scrollbar-width:auto ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>auto scrollbar</div>
        </div>
        <div data-example-mode="platform-dependent" className={`scrollbar-width:thin ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>thin scrollbar</div>
        </div>
        <div data-example-mode="platform-dependent" className={`scrollbar-width:none ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>hidden scrollbar, still scrolls</div>
        </div>
      </div>
      <PlatformScrollbarNote property="scrollbar-width" />
    </ScrollingCanvas>
  );
}

export function ScrollbarColorDemo() {
  return (
    <DemoCanvasWithReference title="scrollbar-color" intro="Sets the scrollbar thumb (and track) color where supported." examplesNote={scrollbarColorExamplesNote} reference={<ScrollbarColorTokenReference />} referenceNote={scrollbarColorReferenceNote}>
      <ScrollbarColorExamplesSection />
      <BrowserGatedNote>Browser-gated reference: scrollbar-color rendering depends on browser support and platform scrollbar settings, so examples focus on authored tokens and value intent.</BrowserGatedNote>
    </DemoCanvasWithReference>
  );
}

export function ScrollbarThumbDemo() {
  return (
    <ScrollingCanvas
      title="scrollbar-thumb"
      intro="The thumb half of the two-value `scrollbar-color`. Composable: pair with `scrollbar-track:` to set both; the unused half stays transparent. Firefox / Chromium."
      property="scrollbar-thumb"
      label="scrollbar-thumb:"
      note="Thumb utilities set the moving scrollbar part; compose with scrollbar-track:* when the groove needs its own color."
    >
      <div className="d:grid gap:2x">
        <div className={`scrollbar-thumb:teal-500 ${scrollbarSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>teal thumb, transparent track</div>
        </div>
        <div className={`scrollbar-thumb:teal-500 scrollbar-track:teal-100 ${scrollbarSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>thumb + track together</div>
        </div>
      </div>
    </ScrollingCanvas>
  );
}

export function ScrollbarTrackDemo() {
  return (
    <ScrollingCanvas
      title="scrollbar-track"
      intro="The track half of the two-value `scrollbar-color`. Composable with `scrollbar-thumb:`; the unused half stays transparent. Firefox / Chromium."
      property="scrollbar-track"
      label="scrollbar-track:"
      note="Track utilities set the scrollbar groove behind the thumb; compose with scrollbar-thumb:* for a complete two-color scrollbar."
    >
      <div className={`scrollbar-thumb:jade-600 scrollbar-track:jade-100 ${scrollbarSampleClassName}`}>
        <div className={scrollablePlatformContentClassName}>jade thumb on a pale track</div>
      </div>
    </ScrollingCanvas>
  );
}

export function ScrollbarGutterDemo() {
  return (
    <ScrollingCanvas
      title="scrollbar-gutter"
      intro="Reserves space for the scrollbar so content doesn't shift when it appears."
      property="scrollbar-gutter"
      label="scrollbar-gutter:"
      note="Use stable gutters when layout shift from appearing scrollbars would be distracting; the complete two-keyword value uses bracket syntax."
    >
      <div className={rulePreviewRowClassName}>
        <div data-example-mode="platform-dependent" className={`scrollbar-gutter:auto ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>auto gutter</div>
        </div>
        <div data-example-mode="platform-dependent" className={`scrollbar-gutter:stable ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>stable gutter</div>
        </div>
        <div data-example-mode="platform-dependent" className={`scrollbar-gutter:[stable_both-edges] ${scrollablePlatformSampleClassName}`}>
          <div className={scrollablePlatformContentClassName}>stable both-edges</div>
        </div>
      </div>
      <PlatformScrollbarNote property="scrollbar-gutter" />
    </ScrollingCanvas>
  );
}

// Scroll/view-timeline properties and scroll-snap-stop wire up scroll-driven
// animations. They have no static visual effect on their own — the class just
// sets the property; the note explains what it does.

export function ScrollSnapStopDemo() {
  return (
    <ScrollingCanvas
      title="scroll-snap-stop"
      intro="Forces the scroll to stop at every snap point instead of skipping past them."
      property="scroll-snap-stop"
      label="scroll-snap-stop:"
      note="Snap stop belongs on snap children and decides whether momentum can skip over that child's snap point."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Normal stop" note="normal allows momentum scrolling to pass over snap points.">
        <div className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className={`scroll-snap-align:start scroll-snap-stop:normal ${scrollCardClassName}`}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
      <DemoSection label="Forced stop" note="always forces the scroll to land on that snap child before moving on.">
        <div className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className={`scroll-snap-align:start scroll-snap-stop:always ${scrollCardClassName}`}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollMarkerGroupDemo() {
  return (
    <ScrollingCanvas
      title="scroll-marker-group"
      intro="Controls generated scroll marker groups for scroll containers where the draft feature is supported."
      property="scroll-marker-group"
      label="scroll-marker-group:"
      note="Use these on the scroll container when a component wants generated marker controls such as before, after, links, or tabs."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Disabled marker group" note="Use none when the scroll container should not request generated marker controls.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarkerGroupSample className="scroll-marker-group:none" />
        </div>
      </DemoSection>

      <DemoSection label="Generated marker groups" note="before and after choose placement; links and tabs request a marker presentation style where supported.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarkerGroupSample className="scroll-marker-group:before" items={["intro", "setup", "done"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:after" items={["start", "middle", "end"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:links" items={["docs", "api", "demo"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:tabs" items={["plan", "build", "ship"]} />
        </div>
      </DemoSection>

      <DemoSection label="Supported value forms" note="Bracket syntax keeps combined keywords in one token, and CSS variables pass through for component-level configuration.">
        <div className={rulePreviewRowClassName}>
          <ScrollMarkerGroupSample className="scroll-marker-group:[before_tabs]" items={["plan", "build", "ship"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:$group" items={["var", "driven", "group"]} />
        </div>
      </DemoSection>
      <BrowserGatedNote>Browser-gated reference: generated scroll marker rendering depends on draft CSS support, so the examples focus on emitted classes and placement intent.</BrowserGatedNote>
    </ScrollingCanvas>
  );
}

export function ScrollTargetGroupDemo() {
  return (
    <ScrollingCanvas
      title="scroll-target-group"
      intro="Controls whether descendants participate in scroll target grouping where the draft feature is supported."
      property="scroll-target-group"
      label="scroll-target-group:"
      note="Use auto for the browser's grouping behavior, or none when a subtree should not participate."
      groupReferenceRowsByCssProperty
      splitDemoSections
    >
      <DemoSection label="Browser grouping" note="auto lets the browser include this subtree in scroll target grouping where the draft feature is supported.">
        <div className={rulePreviewRowClassName}>
          <ScrollTargetGroupSample className="scroll-target-group:auto" />
        </div>
      </DemoSection>

      <DemoSection label="Opt out" note="none removes a subtree from scroll target grouping when descendants should not participate.">
        <div className={rulePreviewRowClassName}>
          <ScrollTargetGroupSample className="scroll-target-group:none" items={["plain a", "plain b"]} />
        </div>
      </DemoSection>

      <DemoSection label="Supported value forms" note="CSS variables pass through for component-level configuration.">
        <div className={rulePreviewRowClassName}>
          <ScrollTargetGroupSample className="scroll-target-group:$group" items={["var a", "var b"]} />
        </div>
      </DemoSection>
      <BrowserGatedNote>Browser-gated reference: scroll target grouping is still draft behavior, so support can vary by browser.</BrowserGatedNote>
    </ScrollingCanvas>
  );
}

export function ScrollStartTargetDemo() {
  return (
    <ScrollingCanvas title="scroll-start-target" intro="Marks the child that a scroll container should start scrolled to on first layout." property="scroll-start-target" label="scroll-start-target:" note="The FPWD name uses auto to mark a starting target. Put it on the child, not the scroll container.">
      <p data-support="browser-gated" className="m:0 max-w:[620px]">
        Browser-gated FPWD reference: CSS.supports(&quot;scroll-start-target&quot;, &quot;auto&quot;) may be false, so this static row verifies emitted classes and fallback behavior instead of claiming a guaranteed first-layout scroll offset.
      </p>
      <section className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`} aria-label="scroll-start-target:auto carousel">
        {["intro", "setup", "start", "details"].map((item) => (
          <div key={item} className={`${item === "start" ? "scroll-snap-align:start scroll-start-target:auto" : "scroll-snap-align:start scroll-start-target:none"} ${scrollCardClassName}`}>
            {item}
          </div>
        ))}
      </section>
    </ScrollingCanvas>
  );
}

export function ScrollInitialTargetDemo() {
  return (
    <ScrollingCanvas title="scroll-initial-target" intro="Marks the child that the nearest scroll container should initially scroll to." property="scroll-initial-target" label="scroll-initial-target:" note="The current Editor's Draft name uses nearest to mark the initial target for its nearest scroll container.">
      <section className={`scroll-snap-type:x-mandatory ${horizontalScrollerClassName}`} aria-label="scroll-initial-target:nearest carousel">
        {["one", "two", "origin", "four"].map((item) => (
          <div key={item} className={`${item === "origin" ? "scroll-snap-align:start scroll-initial-target:nearest" : "scroll-snap-align:start scroll-initial-target:none"} ${scrollCardClassName}`}>
            {item}
          </div>
        ))}
      </section>
    </ScrollingCanvas>
  );
}

function NamedScrollTimelineScene() {
  return (
    <>
      <p className={timelineHintClassName}>Scroll this local panel. The circular arrow stays visible and rotates from the --reveal timeline&apos;s real scroll progress.</p>
      <section data-scroll-timeline-scroller="" className={`scroll-timeline-name:--reveal scroll-timeline-axis:block ${verticalTimelineScrollerClassName}`} aria-label="Named block-axis scroll timeline">
        <span data-scroll-timeline-target="" aria-hidden="true" className={`${timelineAnimationTargetClassName} position:sticky i-t:2x`}>
          ↻
        </span>
        <div className="min-h:[440px] d:grid grid-rows:3 gap:3x p-y:3x p-l:[72px]">
          <span className={timelineHintClassName}>Start · 0% scroll progress</span>
          <span className={timelineHintClassName}>Halfway · 50% scroll progress</span>
          <span className={timelineHintClassName}>End · 100% scroll progress</span>
        </div>
      </section>
      <BrowserGatedCssNote property="scroll-timeline-name" value="--reveal" effect="a guaranteed live named scroll-timeline animation" />
    </>
  );
}

function ViewTimelineScene({ subjectClassName, supportProperty, supportValue }: { subjectClassName: string; supportProperty: string; supportValue: string }) {
  return (
    <>
      <p className={timelineHintClassName}>Scroll this local panel. The arrow rotates as its subject crosses the scrollport, so the named view timeline is the animation&apos;s actual progress source.</p>
      <section data-view-timeline-scroller="" className={verticalTimelineScrollerClassName} aria-label="Local view-timeline scroller">
        <div className="min-h:[150px] d:grid align-content:center">
          <span className={timelineHintClassName}>Scroll down to bring the timeline subject into view ↓</span>
        </div>
        <div data-view-timeline-subject="" className={`${subjectClassName} ${ruleFrameClassName} d:flex flex-wrap:wrap align-items:center gap:3x min-w:0 p:3x bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)]`}>
          <span data-view-timeline-target="" aria-hidden="true" className={timelineAnimationTargetClassName}>
            ↻
          </span>
          <strong className="flex-grow:1 flex-shrink:1 flex-basis:[150px] min-w:0 overflow-wrap:anywhere">View-timeline subject and animated target</strong>
        </div>
        <div className="min-h:[200px] d:grid align-content:end p-b:3x">
          <span className={timelineHintClassName}>Keep scrolling to drive the subject through its full view range.</span>
        </div>
      </section>
      <BrowserGatedCssNote property={supportProperty} value={supportValue} effect="a guaranteed live named view-timeline animation" />
    </>
  );
}

export function ScrollTimelineAxisDemo() {
  return (
    <ScrollingCanvas title="scroll-timeline-axis" intro="Picks which scroll axis a named scroll-timeline tracks." property="scroll-timeline-axis" label="scroll-timeline-axis:" note="Timeline axis values decide which scroll direction drives the scroll-progress timeline.">
      <p className={timelineHintClassName}>Scroll sideways inside this panel. The sticky arrow rotates as inline-axis scroll progress changes.</p>
      <section data-scroll-timeline-axis-scroller="" className={`scroll-timeline-name:--reveal scroll-timeline-axis:inline ${localScrollerClassName} h:[120px] overflow-x:auto overflow-y:hidden`} aria-label="scroll-timeline-axis:inline local scroller">
        <div data-scroll-timeline-axis-content="" className="w:[600px] min-h:[96px] d:flex align-items:center gap:4x">
          <span data-scroll-timeline-axis-target="" aria-hidden="true" className={`${timelineAnimationTargetClassName} position:sticky i-l:2x`}>
            ↻
          </span>
          <span className={timelineHintClassName}>The --reveal timeline tracks this 600px inline range →</span>
        </div>
      </section>
      <BrowserGatedCssNote property="scroll-timeline-axis" value="inline" effect="a guaranteed live inline-axis scroll-timeline animation" />
    </ScrollingCanvas>
  );
}

export function ViewTimelineAxisDemo() {
  return (
    <ScrollingCanvas title="view-timeline-axis" intro="Picks which scroll axis a named view-timeline tracks as the element enters the viewport." property="view-timeline-axis" label="view-timeline-axis:" note="View timeline axis values decide which scroll direction measures the element crossing the viewport.">
      <ViewTimelineScene subjectClassName="view-timeline-name:--reveal view-timeline-axis:block" supportProperty="view-timeline-axis" supportValue="block" />
    </ScrollingCanvas>
  );
}

export function ScrollTimelineNameDemo() {
  return (
    <ScrollingCanvas
      title="scroll-timeline-name"
      intro="Names a scroll-progress timeline that animations can reference by name."
      property="scroll-timeline-name"
      label="scroll-timeline-name:"
      note="Timeline names are custom identifiers that animations can reference. The demo values use readable names instead of anonymous timelines."
    >
      <NamedScrollTimelineScene />
    </ScrollingCanvas>
  );
}

export function TimelineScopeDemo() {
  return (
    <ScrollingCanvas
      title="timeline-scope"
      intro="Extends where a named scroll or view timeline can be referenced."
      property="timeline-scope"
      label="timeline-scope:"
      note="Use timeline-scope on a shared ancestor when an animation needs to reference a timeline defined by a sibling, cousin, or descendant. Timeline names are dashed identifiers such as --reveal."
    >
      <section data-timeline-scope="" className={`timeline-scope:--reveal ${localScrollerClassName} d:grid gap:3x`}>
        <p className={timelineHintClassName}>The animated target and the scroller are siblings. timeline-scope:--reveal makes the descendant source available to the target.</p>
        <span data-timeline-scope-target="" aria-hidden="true" className={timelineAnimationTargetClassName}>
          ↻
        </span>
        <section data-timeline-scope-scroller="" className={`scroll-timeline-name:--reveal scroll-timeline-axis:block ${ruleFrameClassName} box-sizing:border-box h:[140px] min-w:0 overflow-y:auto p:2x`} aria-label="Scoped named timeline source">
          <div className="min-h:[360px] d:grid grid-rows:[auto_1fr_auto] gap:3x">
            <strong>Scroll source starts here</strong>
            <span className="align-self:center">Scroll this sibling panel to rotate the target above.</span>
            <strong>Scroll source ends here</strong>
          </div>
        </section>
      </section>
      <BrowserGatedCssNote property="timeline-scope" value="--reveal" effect="a guaranteed sibling lookup for a named scroll timeline" />
    </ScrollingCanvas>
  );
}

export function ViewTimelineNameDemo() {
  return (
    <ScrollingCanvas title="view-timeline-name" intro="Names a view-progress timeline driven by the element crossing the viewport." property="view-timeline-name" label="view-timeline-name:" note="View timeline names let animations reference the progress of this element entering and leaving the viewport.">
      <ViewTimelineScene subjectClassName="view-timeline-name:--reveal view-timeline-axis:block" supportProperty="view-timeline-name" supportValue="--reveal" />
    </ScrollingCanvas>
  );
}

export function ViewTimelineInsetDemo() {
  return (
    <ScrollingCanvas title="view-timeline-inset" intro="Insets the view-timeline's scrollport so the element's range starts/ends short of the edges." property="view-timeline-inset" label="view-timeline-inset:" note="View timeline inset adjusts where the element's progress range starts and ends inside the scrollport.">
      <ViewTimelineScene subjectClassName="view-timeline-name:--reveal view-timeline-axis:block view-timeline-inset:[10%]" supportProperty="view-timeline-inset" supportValue="10%" />
    </ScrollingCanvas>
  );
}
