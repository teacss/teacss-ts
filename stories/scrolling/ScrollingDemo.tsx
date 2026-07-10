import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, rulePreviewRow } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedNote } from "../_shared/SupportNotes";
import { globalKeywordValues, referenceRows, tokenValueFromClassName } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const scroller = { display: "flex", gap: 12, overflowX: "auto", padding: 8, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", width: "100%", maxWidth: 360, minWidth: 0, boxSizing: "border-box" } as const;
const card = { minWidth: 120, height: 80, display: "grid", placeItems: "center", color: "#fff", background: "#0f766e" } as const;
const box = { padding: 8, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)" } as const;
const scrollingTable = { ...tables.scrolling, ...tables.scrollbars } as GeneratedVocabTable;
const snapCard = { ...card, minWidth: 104, height: 64 } as const;
const scrollSample = { display: "grid", gap: 6, flex: "1 1 220px", minWidth: 0 } as const;
const scrollSampleLabel = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" } as const;
const verticalScroller = { ...scroller, display: "grid", height: 170, overflowX: "hidden", overflowY: "auto", alignItems: "start" } as const;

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
  if (property === "scroll-timeline-name" || property === "timeline-scope" || property === "scroll-timeline" || property === "view-timeline-name" || property === "view-timeline" || property === "view-timeline-inset") return timelineGuidance(property, value);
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

type PaletteSwatchRow = GeneratedGuidanceRow & {
  family: string;
  step: string;
};

type ScrollbarColorSample = {
  className: string;
  children?: ReactNode;
  sampleClassName?: string;
  style?: CSSProperties;
};

function parsePaletteSwatch(row: GeneratedGuidanceRow): PaletteSwatchRow | null {
  const dash = row.value.lastIndexOf("-");
  if (dash <= 0) return null;
  const family = row.value.slice(0, dash);
  const step = row.value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;
  return { ...row, family, step };
}

function colorPaletteGroups(rows: readonly GeneratedGuidanceRow[]) {
  const groups = new Map<string, PaletteSwatchRow[]>();
  const special: GeneratedGuidanceRow[] = [];

  for (const row of rows) {
    const swatchRow = parsePaletteSwatch(row);
    if (!swatchRow) {
      special.push(row);
      continue;
    }

    const familyRows = groups.get(swatchRow.family);
    if (familyRows) familyRows.push(swatchRow);
    else groups.set(swatchRow.family, [swatchRow]);
  }

  return {
    palettes: Array.from(groups, ([family, rows]) => ({ family, rows })),
    special,
  };
}

const scrollbarColorGuidanceRows = rowsForGeneratedGuidance(scrollingTable, "scrollbar-color", (value, className) => scrollingGuidance("scrollbar-color", value, className));
const scrollbarColorPaletteGroups = colorPaletteGroups(scrollbarColorGuidanceRows);
const scrollbarColorProperty = "scrollbar-color";
const scrollbarColorComposite = `${scrollbarColorProperty}: var(--T-scrollbar-thumb, transparent) var(--T-scrollbar-track, transparent);`;
const paletteRamp: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" };
const paletteRampSwatch: CSSProperties = { width: 11, height: 11, borderRadius: 2, outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", outlineOffset: -1 };
const scrollbarColorReferenceScope = "data-scrollbarcolor-token-reference";
const scrollbarColorReferenceCss = tokenReferenceNaturalColumnsCss(scrollbarColorReferenceScope, 6);
const scrollbarColorExamplesNote = "Each example focuses on one authoring form: theme palette colors, opacity, CSS variables, raw CSS colors, arbitrary complete values, two-color values, and special color behavior.";
const scrollbarColorReferenceNote = "Complete list of theme palette tokens, CSS color keywords, TeaCSS-supported input forms, complete scrollbar-color values, and global keywords. Open when you need the full generated surface.";

function scrollbarThumbCss(cssValue: string) {
  return `--T-scrollbar-thumb:${cssValue};${scrollbarColorComposite}`;
}

function scrollbarColorThumbReferenceRow(value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${scrollbarColorProperty}:${value}`,
    css: scrollbarThumbCss(cssValue),
    guidance,
    value,
  };
}

function scrollbarColorDirectReferenceRow(value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${scrollbarColorProperty}:${value}`,
    css: `${scrollbarColorProperty}: ${cssValue};`,
    guidance,
    value,
  };
}

const scrollbarColorCssKeywordRows: GeneratedGuidanceRow[] = [
  scrollbarColorDirectReferenceRow("auto", "auto", "Lets the browser choose scrollbar colors."),
  ...scrollbarColorPaletteGroups.special,
  ...Array.from(cssNamedColors)
    .filter((value) => !scrollbarColorPaletteGroups.special.some((row) => row.value === value))
    .map((value) => scrollbarColorThumbReferenceRow(value, value, `Passes the CSS ${value} color keyword through as the scrollbar thumb color.`)),
];

const scrollbarColorSupportedFormRows: GeneratedGuidanceRow[] = [
  scrollbarColorThumbReferenceRow("#fff", "#fff", "Passes a raw hex color through as the scrollbar thumb color."),
  scrollbarColorThumbReferenceRow("rgb(0,0,0)", "rgb(0,0,0)", "Passes a raw CSS color function through as the scrollbar thumb color."),
  scrollbarColorDirectReferenceRow("[lab(50%_40_59.5)_transparent]", "lab(50% 40 59.5) transparent", "Uses bracket syntax for a complete scrollbar-color value with an arbitrary thumb color."),
  scrollbarColorDirectReferenceRow("[red_blue]", "red blue", "Uses bracket syntax for a complete two-color scrollbar-color value."),
  scrollbarColorDirectReferenceRow("$value", "var(--value)", "Reads the complete scrollbar-color value from a value-side CSS variable."),
  scrollbarColorDirectReferenceRow("$value|auto", "var(--value, auto)", "Reads a CSS variable and falls back to auto when the variable is unset."),
  scrollbarColorDirectReferenceRow("$value|rgb(0,0,0)", "var(--value, rgb(0,0,0))", "Reads a CSS variable with a complete CSS color fallback."),
  scrollbarColorThumbReferenceRow("red-500/50", "color-mix(in oklab, var(--color-red-500) 50%, transparent)", "Applies TeaCSS opacity syntax to a palette scrollbar thumb color."),
  scrollbarColorThumbReferenceRow("current/50", "color-mix(in oklab, currentColor 50%, transparent)", "Applies TeaCSS opacity syntax to currentColor."),
  scrollbarColorThumbReferenceRow("$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", "Applies TeaCSS opacity syntax to a CSS variable thumb color."),
  scrollbarColorThumbReferenceRow("[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", "Applies TeaCSS opacity syntax to a bracketed arbitrary thumb color."),
];

const scrollbarColorGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => scrollbarColorDirectReferenceRow(value, value, cascadeGuidance("scrollbar-color", value)));

function scrollbarThumbColorValue(row: GeneratedGuidanceRow) {
  return row.css?.match(/--T-scrollbar-thumb:([^;]+);/)?.[1]?.trim();
}

function ColorRampPreview({ rows }: { rows: readonly PaletteSwatchRow[] }) {
  return (
    <div style={paletteRamp}>
      {rows.map((row) => (
        <span key={row.className} style={{ ...paletteRampSwatch, backgroundColor: scrollbarThumbColorValue(row) }} data-step={row.step} />
      ))}
    </div>
  );
}

function ScrollbarColorTokenReference() {
  const groups: RuleReferenceGroup[] = [
    ...scrollbarColorPaletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      preview: <ColorRampPreview rows={group.rows} />,
      tokenColumns: 6,
      rows: referenceRows(group.rows),
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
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

  return <TokenReferenceGroups anchorPrefix="scrollbar-color" css={scrollbarColorReferenceCss} groupDataAttribute="data-family" groups={groups} scopeAttribute={scrollbarColorReferenceScope} title={tokenReferenceTitles.themeTokens} />;
}

function scrollbarColorSample(className: string, children?: ReactNode, style?: CSSProperties): ScrollbarColorSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    style,
  };
}

function ScrollbarColorSamples({ samples }: { samples: readonly ScrollbarColorSample[] }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div data-example-mode="platform-dependent" className={sample.sampleClassName ?? sample.className} style={{ ...box, height: 92, width: 220, overflowY: "auto", ...sample.style }}>
            <div style={{ minHeight: 190, display: "grid", alignContent: "start", gap: 8 }}>
              <strong style={{ fontSize: 12.5 }}>{sample.children}</strong>
              <span style={{ color: "color-mix(in oklab, currentColor 58%, transparent)" }}>scrollable content</span>
              <span style={{ color: "color-mix(in oklab, currentColor 58%, transparent)" }}>thumb preview</span>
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
  current: scrollbarColorSample("scrollbar-color:current", "currentColor", { color: "#0f766e" }),
  functionColor: scrollbarColorSample("scrollbar-color:rgb(0,0,0)", "color fn"),
  named: scrollbarColorSample("scrollbar-color:red", "named color"),
  opacityArbitrary: scrollbarColorSample("scrollbar-color:[#abc]/30", "30% alpha"),
  opacityPalette: scrollbarColorSample("scrollbar-color:teal-500/50", "50% alpha"),
  paletteBlue: scrollbarColorSample("scrollbar-color:blue-500", "palette"),
  paletteTeal: scrollbarColorSample("scrollbar-color:teal-500", "palette"),
  transparent: scrollbarColorSample("scrollbar-color:transparent", "transparent"),
  variable: scrollbarColorSample("scrollbar-color:$scrollbar|auto", "var fallback", { "--scrollbar": "#0f766e #ccfbf1" } as CSSProperties),
} as const;

const scrollbarColorExampleGroups: readonly CoreExampleGroup<ScrollbarColorSample>[] = [
  {
    title: "Theme palette",
    note: "Use palette tokens for stable scrollbar thumb colors that follow TeaCSS theme variables. The track stays transparent unless a complete value or track utility supplies it.",
    samples: [scrollbarColorSamples.paletteBlue, scrollbarColorSamples.paletteTeal],
  },
  {
    title: "Opacity suffix",
    note: "Add /NN when the thumb color needs alpha. TeaCSS emits color-mix() for palette, currentColor, variable, and bracketed colors.",
    samples: [scrollbarColorSamples.opacityPalette, scrollbarColorSamples.opacityArbitrary],
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the complete scrollbar-color value is supplied at runtime but still needs a predictable CSS fallback.",
    samples: [scrollbarColorSamples.variable],
  },
  {
    title: "CSS color keywords and functions",
    note: "Raw CSS color keywords and color functions can be passed through as thumb colors when the value is not part of the TeaCSS palette.",
    samples: [scrollbarColorSamples.named, scrollbarColorSamples.functionColor],
  },
  {
    title: "Arbitrary color",
    note: "Bracket syntax passes a complete scrollbar-color value through, so arbitrary colors should include the track side when needed.",
    samples: [scrollbarColorSamples.arbitrary],
  },
  {
    title: "Complete scrollbar-color value",
    note: "Use a bracketed two-color value when the thumb and track should be authored together in the W3C property spelling.",
    samples: [scrollbarColorSamples.complete],
  },
  {
    title: "Special color behavior",
    note: "transparent clears the thumb color while preserving scroll behavior. current follows currentColor, which is useful for stateful UI.",
    samples: [scrollbarColorSamples.transparent, scrollbarColorSamples.current],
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
        <div style={rulePreviewRow}>
          <section className="scroll-snap-type:x" style={scroller} aria-label="scroll-snap-type:x horizontal scroller">
            {["one", "two", "three", "four", "five"].map((t) => (
              <div key={t} className="scroll-snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
          <section className="scroll-snap-type:y" style={{ ...scroller, display: "grid", height: 120, overflowX: "hidden", overflowY: "auto" }} aria-label="scroll-snap-type:y vertical scroller">
            {["top", "mid", "end"].map((t) => (
              <div key={t} className="scroll-snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </DemoSection>
      <DemoSection label="Strict snapping" note="Mandatory and proximity values combine the axis with how strongly the scroll should settle on snap points.">
        <div style={rulePreviewRow}>
          <section className="scroll-snap-type:x-mandatory" style={scroller} aria-label="scroll-snap-type:x-mandatory horizontal scroller">
            {["one", "two", "three", "four", "five"].map((t) => (
              <div key={t} className="scroll-snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
          <section className="scroll-snap-type:y-proximity" style={{ ...scroller, display: "grid", height: 120, overflowX: "hidden", overflowY: "auto" }} aria-label="scroll-snap-type:y-proximity vertical scroller">
            {["top", "mid", "end"].map((t) => (
              <div key={t} className="scroll-snap-align:start" style={card}>
                {t}
              </div>
            ))}
          </section>
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Bracket and variable forms pass through when the snap type needs to be composed outside the keyword set.">
        <div style={rulePreviewRow}>
          <section className="scroll-snap-type:[x_mandatory]" style={scroller} aria-label="scroll-snap-type arbitrary horizontal scroller">
            {["one", "two", "three"].map((t) => (
              <div key={t} className="scroll-snap-align:start" style={card}>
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
        <div className="scroll-snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="scroll-snap-align:start" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
      <DemoSection label="Center alignment" note="center pulls each snap child into the middle of the snap viewport.">
        <div className="scroll-snap-type:x-mandatory" style={scroller}>
          {["a", "b", "c", "d", "e"].map((t) => (
            <div key={t} className="scroll-snap-align:center" style={card}>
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
    <div style={scrollSample}>
      <p style={scrollSampleLabel}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section data-scroll-padding-sample={className} data-scroll-padding-target="" className={`${snapTypeClassName} ${className}`} style={vertical ? verticalScroller : scroller} aria-label={className}>
        {items.map((item) => (
          <div key={item} className="scroll-snap-align:start" style={snapCard}>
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
    <div style={scrollSample}>
      <p style={scrollSampleLabel}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section data-scroll-margin-sample={className} className={snapTypeClassName} style={vertical ? verticalScroller : scroller} aria-label={className}>
        {items.map((item, index) => (
          <div key={item} data-scroll-margin-target={index === 1 ? className : undefined} className={index === 1 ? `scroll-snap-align:start ${className}` : "scroll-snap-align:start"} style={snapCard}>
            {item}
          </div>
        ))}
      </section>
    </div>
  );
}

function ScrollMarkerGroupSample({ className, items = ["one", "two", "three"] }: { className: string; items?: readonly string[] }) {
  return (
    <div style={scrollSample}>
      <p style={scrollSampleLabel}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <section className={className} style={scroller} aria-label={className}>
        {items.map((item) => (
          <div key={item} style={card}>
            {item}
          </div>
        ))}
      </section>
    </div>
  );
}

function ScrollTargetGroupSample({ className, items = ["target a", "target b"] }: { className: string; items?: readonly string[] }) {
  return (
    <div style={scrollSample}>
      <p style={scrollSampleLabel}>
        <TokenLabel>{className}</TokenLabel>
      </p>
      <nav className={className} aria-label={className} style={{ ...box, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {items.map((item, index) => (
          <a key={item} href={`#target-${index}`} style={{ color: "#0f766e" }}>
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
        <div style={rulePreviewRow}>
          <ScrollPaddingSample className="scroll-p:4x" />
          <ScrollPaddingSample className="scroll-p:8x" />
        </div>
      </DemoSection>
      <DemoSection label="Axis pairs" note="scroll-p-x/y:* write physical left/right and top/bottom pairs; scroll-p-a/c:* write logical inline/block axes.">
        <div style={rulePreviewRow}>
          <ScrollPaddingSample className="scroll-p-x:4x" />
          <ScrollPaddingSample className="scroll-p-y:4x" vertical />
          <ScrollPaddingSample className="scroll-p-a:4x" />
          <ScrollPaddingSample className="scroll-p-c:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Logical edges" note="s/e target inline-start/end, and u/n target block-start/end.">
        <div style={rulePreviewRow}>
          <ScrollPaddingSample className="scroll-p-s:4x" />
          <ScrollPaddingSample className="scroll-p-u:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Physical edges" note="Physical sides stay explicit for top, right, bottom, and left.">
        <div style={rulePreviewRow}>
          <ScrollPaddingSample className="scroll-p-t:4x" vertical />
          <ScrollPaddingSample className="scroll-p-l:4x" />
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Numeric scale values, zero, and bracketed lengths all resolve through the spacing value handler.">
        <div style={rulePreviewRow}>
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
        <div style={rulePreviewRow}>
          <ScrollMarginSample className="scroll-m:4x" />
          <ScrollMarginSample className="scroll-m:8x" />
        </div>
      </DemoSection>
      <DemoSection label="Axis pairs" note="scroll-m-x/y:* write physical left/right and top/bottom pairs; scroll-m-a/c:* write logical inline/block axes.">
        <div style={rulePreviewRow}>
          <ScrollMarginSample className="scroll-m-x:4x" />
          <ScrollMarginSample className="scroll-m-y:4x" vertical />
          <ScrollMarginSample className="scroll-m-a:4x" />
          <ScrollMarginSample className="scroll-m-c:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Logical edges" note="s/e target inline-start/end, and u/n target block-start/end.">
        <div style={rulePreviewRow}>
          <ScrollMarginSample className="scroll-m-s:4x" />
          <ScrollMarginSample className="scroll-m-u:4x" vertical />
        </div>
      </DemoSection>
      <DemoSection label="Physical edges" note="Physical sides stay explicit for top, right, bottom, and left.">
        <div style={rulePreviewRow}>
          <ScrollMarginSample className="scroll-m-t:4x" vertical />
          <ScrollMarginSample className="scroll-m-l:4x" />
        </div>
      </DemoSection>
      <DemoSection label="Supported value forms" note="Numeric scale values, zero, negative values, auto, and bracketed lengths all resolve through the spacing value handler.">
        <div style={rulePreviewRow}>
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
      <div className="scroll:smooth" style={{ ...box, height: 100, overflowY: "auto" }}>
        <a href="#scroll-bottom" style={{ color: "#0f766e" }}>
          jump to bottom ↓
        </a>
        <div style={{ height: 220 }} />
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
      <DemoSection label="Both axes" note="overscroll:* writes the overscroll-behavior shorthand for both physical axes.">
        <div style={rulePreviewRow}>
          <div className="overscroll:contain" style={{ ...box, height: 100, overflowY: "auto", width: 220 }}>
            <div style={{ height: 260 }}>vertical chaining is contained at this edge</div>
          </div>
        </div>
      </DemoSection>
      <DemoSection label="Physical axes" note="overscroll-x/y:* target the physical horizontal and vertical overscroll properties.">
        <div style={rulePreviewRow}>
          <div className="overscroll-x:contain" style={{ ...box, height: 100, overflowX: "auto", width: 220, whiteSpace: "nowrap" }}>
            <div style={{ width: 520 }}>physical horizontal chaining is contained</div>
          </div>
          <div className="overscroll-y:none" style={{ ...box, height: 100, overflowY: "auto", width: 220 }}>
            <div style={{ height: 260 }}>physical vertical edge effects are blocked</div>
          </div>
        </div>
      </DemoSection>
      <DemoSection label="Logical axes" note="overscroll-a/c:* target the logical inline and block overscroll properties.">
        <div style={rulePreviewRow}>
          <div className="overscroll-a:contain" style={{ ...box, height: 100, overflowX: "auto", width: 220, whiteSpace: "nowrap" }}>
            <div style={{ width: 520 }}>logical inline chaining is contained</div>
          </div>
          <div className="overscroll-c:none" style={{ ...box, height: 100, overflowY: "auto", width: 220 }}>
            <div style={{ height: 260 }}>logical block edge effects are blocked</div>
          </div>
        </div>
      </DemoSection>
    </ScrollingCanvas>
  );
}

export function ScrollbarWidthDemo() {
  return (
    <ScrollingCanvas title="scrollbar-width" intro="Selects a thin scrollbar, hides it, or keeps the default width." property="scrollbar-width" label="scrollbar-width:" note="Scrollbar width utilities choose the default width, a thinner scrollbar, or a hidden scrollbar while preserving scrolling.">
      <div style={rulePreviewRow}>
        <div data-example-mode="platform-dependent" className="scrollbar-width:auto" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>auto scrollbar</div>
        </div>
        <div data-example-mode="platform-dependent" className="scrollbar-width:thin" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>thin scrollbar</div>
        </div>
        <div data-example-mode="platform-dependent" className="scrollbar-width:none" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>hidden scrollbar, still scrolls</div>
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
      <div style={{ display: "grid", gap: 8 }}>
        <div className="scrollbar-thumb:teal-500" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>teal thumb, transparent track</div>
        </div>
        <div className="scrollbar-thumb:teal-500 scrollbar-track:teal-100" style={{ ...box, height: 80, overflowY: "auto" }}>
          <div style={{ height: 200 }}>thumb + track together</div>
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
      <div className="scrollbar-thumb:jade-600 scrollbar-track:jade-100" style={{ ...box, height: 80, overflowY: "auto" }}>
        <div style={{ height: 200 }}>jade thumb on a pale track</div>
      </div>
    </ScrollingCanvas>
  );
}

export function ScrollbarGutterDemo() {
  return (
    <ScrollingCanvas title="scrollbar-gutter" intro="Reserves space for the scrollbar so content doesn't shift when it appears." property="scrollbar-gutter" label="scrollbar-gutter:" note="Use stable gutters when layout shift from appearing scrollbars would be distracting; both-edges emits stable both-edges.">
      <div style={rulePreviewRow}>
        <div data-example-mode="platform-dependent" className="scrollbar-gutter:auto" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>auto gutter</div>
        </div>
        <div data-example-mode="platform-dependent" className="scrollbar-gutter:stable" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>stable gutter</div>
        </div>
        <div data-example-mode="platform-dependent" className="scrollbar-gutter:both-edges" style={{ ...box, height: 80, overflowY: "auto", width: 220 }}>
          <div style={{ height: 200 }}>stable both-edges</div>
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
        <div className="scroll-snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="scroll-snap-align:start scroll-snap-stop:normal" style={card}>
              {t}
            </div>
          ))}
        </div>
      </DemoSection>
      <DemoSection label="Forced stop" note="always forces the scroll to land on that snap child before moving on.">
        <div className="scroll-snap-type:x-mandatory" style={scroller}>
          {["one", "two", "three", "four", "five"].map((t) => (
            <div key={t} className="scroll-snap-align:start scroll-snap-stop:always" style={card}>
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
        <div style={rulePreviewRow}>
          <ScrollMarkerGroupSample className="scroll-marker-group:none" />
        </div>
      </DemoSection>

      <DemoSection label="Generated marker groups" note="before and after choose placement; links and tabs request a marker presentation style where supported.">
        <div style={rulePreviewRow}>
          <ScrollMarkerGroupSample className="scroll-marker-group:before" items={["intro", "setup", "done"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:after" items={["start", "middle", "end"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:links" items={["docs", "api", "demo"]} />
          <ScrollMarkerGroupSample className="scroll-marker-group:tabs" items={["plan", "build", "ship"]} />
        </div>
      </DemoSection>

      <DemoSection label="Supported value forms" note="Bracket syntax keeps combined keywords in one token, and CSS variables pass through for component-level configuration.">
        <div style={rulePreviewRow}>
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
        <div style={rulePreviewRow}>
          <ScrollTargetGroupSample className="scroll-target-group:auto" />
        </div>
      </DemoSection>

      <DemoSection label="Opt out" note="none removes a subtree from scroll target grouping when descendants should not participate.">
        <div style={rulePreviewRow}>
          <ScrollTargetGroupSample className="scroll-target-group:none" items={["plain a", "plain b"]} />
        </div>
      </DemoSection>

      <DemoSection label="Supported value forms" note="CSS variables pass through for component-level configuration.">
        <div style={rulePreviewRow}>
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
      <p data-support="browser-gated" style={{ margin: 0, maxWidth: 620 }}>
        Browser-gated FPWD reference: CSS.supports(&quot;scroll-start-target&quot;, &quot;auto&quot;) may be false, so this static row verifies emitted classes and fallback behavior instead of claiming a guaranteed first-layout scroll offset.
      </p>
      <section className="scroll-snap-type:x-mandatory" style={scroller} aria-label="scroll-start-target:auto carousel">
        {["intro", "setup", "start", "details"].map((item) => (
          <div key={item} className={item === "start" ? "scroll-snap-align:start scroll-start-target:auto" : "scroll-snap-align:start scroll-start-target:none"} style={card}>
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
      <section className="scroll-snap-type:x-mandatory" style={scroller} aria-label="scroll-initial-target:nearest carousel">
        {["one", "two", "origin", "four"].map((item) => (
          <div key={item} className={item === "origin" ? "scroll-snap-align:start scroll-initial-target:nearest" : "scroll-snap-align:start scroll-initial-target:none"} style={card}>
            {item}
          </div>
        ))}
      </section>
    </ScrollingCanvas>
  );
}

export function ScrollTimelineAxisDemo() {
  return (
    <ScrollingCanvas title="scroll-timeline-axis" intro="Picks which scroll axis a named scroll-timeline tracks." property="scroll-timeline-axis" label="scroll-timeline-axis:" note="Timeline axis values decide which scroll direction drives the scroll-progress timeline.">
      <div className="scroll-timeline-axis:inline" style={{ ...box, height: 60, overflowX: "auto" }}>
        <div style={{ width: 600 }}>scroll-timeline tracks the inline axis</div>
      </div>
    </ScrollingCanvas>
  );
}

export function ViewTimelineAxisDemo() {
  return (
    <ScrollingCanvas title="view-timeline-axis" intro="Picks which scroll axis a named view-timeline tracks as the element enters the viewport." property="view-timeline-axis" label="view-timeline-axis:" note="View timeline axis values decide which scroll direction measures the element crossing the viewport.">
      <div className="view-timeline-axis:block" style={box}>
        view-timeline tracks the block axis
      </div>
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
      <div className="scroll-timeline-name:--reveal" style={{ ...box, height: 60, overflowY: "auto" }}>
        <div style={{ height: 200 }}>names a --reveal scroll-timeline</div>
      </div>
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
      <div className="timeline-scope:--reveal" style={{ ...box, display: "grid", gap: 8 }}>
        <div className="animation-timeline:--reveal" style={{ padding: 8, background: "color-mix(in oklab, currentColor 8%, transparent)" }}>
          animation can look up --reveal inside this scope
        </div>
        <div className="scroll-timeline-name:--reveal" style={{ height: 56, overflowY: "auto", padding: 8, background: "color-mix(in oklab, currentColor 6%, transparent)" }}>
          <div style={{ height: 140 }}>descendant declares the scroll timeline</div>
        </div>
      </div>
    </ScrollingCanvas>
  );
}

export function ScrollTimelineDemo() {
  return (
    <ScrollingCanvas title="scroll-timeline" intro="Shorthand that names a scroll-timeline and sets its axis at once." property="scroll-timeline" label="scroll-timeline:" note="The shorthand sets a scroll timeline name and can be paired with axis utilities when direction needs to be explicit.">
      <div className="scroll-timeline:--reveal" style={{ ...box, height: 60, overflowX: "auto" }}>
        <div style={{ width: 600 }}>scroll-timeline shorthand</div>
      </div>
    </ScrollingCanvas>
  );
}

export function ViewTimelineNameDemo() {
  return (
    <ScrollingCanvas title="view-timeline-name" intro="Names a view-progress timeline driven by the element crossing the viewport." property="view-timeline-name" label="view-timeline-name:" note="View timeline names let animations reference the progress of this element entering and leaving the viewport.">
      <div className="view-timeline-name:--reveal" style={box}>
        names a --reveal view-timeline
      </div>
    </ScrollingCanvas>
  );
}

export function ViewTimelineDemo() {
  return (
    <ScrollingCanvas title="view-timeline" intro="Shorthand that names a view-timeline and sets its axis at once." property="view-timeline" label="view-timeline:" note="The shorthand creates a view-progress timeline for the element and gives it a reusable name.">
      <div className="view-timeline:--reveal" style={box}>
        view-timeline shorthand
      </div>
    </ScrollingCanvas>
  );
}

export function ViewTimelineInsetDemo() {
  return (
    <ScrollingCanvas title="view-timeline-inset" intro="Insets the view-timeline's scrollport so the element's range starts/ends short of the edges." property="view-timeline-inset" label="view-timeline-inset:" note="View timeline inset adjusts where the element's progress range starts and ends inside the scrollport.">
      <div className="view-timeline-name:--reveal view-timeline-inset:[10%]" style={box}>
        view-timeline inset by 10%
      </div>
    </ScrollingCanvas>
  );
}
