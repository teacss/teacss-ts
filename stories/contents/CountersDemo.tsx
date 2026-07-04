import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import type { GeneratedVocabTable } from "../_shared/generatedGuidance";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;
const listStyle: CSSProperties = { ...frame, margin: 0, paddingLeft: 24, minWidth: 170 };
const compactListStyle: CSSProperties = { ...listStyle, paddingLeft: 18 };
const counterListStyle: CSSProperties = { ...frame, margin: 0, paddingLeft: 0, listStyle: "none", minWidth: 180 };
const textSampleStyle: CSSProperties = { ...frame, margin: 0, minWidth: 180 };
const listStyleImageUrlToken = ["list-style-image", "[url(checkmark.png)]"].join(":");
const countersTable = tables.contents as GeneratedVocabTable;

function MarkerListSample({ className, extraClassName, ordered = false, children }: { className: string; extraClassName?: string; ordered?: boolean; children?: ReactNode }) {
  const Tag = ordered ? "ol" : "ul";
  const markerClassName = extraClassName ? `${className} ${extraClassName}` : className;
  return (
    <LabeledSample label={className}>
      <Tag className={markerClassName} style={compactListStyle}>
        <li>{children ?? "alpha"}</li>
        <li>beta</li>
        <li>gamma</li>
      </Tag>
    </LabeledSample>
  );
}

function BidiMarkerSideSample({ className }: { className: string }) {
  return (
    <LabeledSample label={className}>
      <ul className={`${className} list-style-position:outside list-style-type:disc`} dir="ltr" style={{ ...listStyle, paddingLeft: 26, paddingRight: 18 }}>
        <li>english marker</li>
        <li dir="rtl">RTL marker item</li>
        <li>shared gutter</li>
      </ul>
    </LabeledSample>
  );
}

function ContentValueSample({ className, mode, children }: { className: string; mode?: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p data-example-mode={mode} className={className} style={textSampleStyle}>
        {children}
      </p>
    </LabeledSample>
  );
}

function QuoteSample({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p className={className} style={{ ...textSampleStyle, ...style }}>
        <q>{children}</q>
      </p>
    </LabeledSample>
  );
}

function PagedMediaSample({ className, title, detail, style }: { className: string; title: string; detail: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-example-mode="paged-output-diagram" className={className} style={{ ...textSampleStyle, display: "grid", gap: 4, minHeight: 92, ...style }}>
        <strong>{title}</strong>
        <span>{detail}</span>
      </section>
    </LabeledSample>
  );
}

function counterGuidance(property: string, value: string) {
  if (property === "list-style-type") {
    if (value === "none") return "Removes the marker entirely; use this when custom content or layout replaces the list marker.";
    if (value === "disc") return "Uses the browser's solid bullet marker for unordered lists.";
    if (value === "circle") return "Uses a hollow bullet marker for unordered lists.";
    if (value === "square") return "Uses a square bullet marker for unordered lists.";
    if (value === "decimal") return "Uses normal 1, 2, 3 decimal numbering.";
    if (value === "decimal-leading-zero" || value === "zero") return "Uses zero-padded decimal numbering such as 01, 02, 03.";
    if (value === "lower-roman") return "Uses lowercase Roman numerals such as i, ii, iii.";
    if (value === "upper-roman") return "Uses uppercase Roman numerals such as I, II, III.";
    if (value === "lower-greek") return "Uses lowercase Greek letter markers where the browser supports them.";
    if (value === "upper-greek") return "Uses uppercase Greek letter markers where the browser supports them.";
    if (value === "lower-latin" || value === "lower-alpha") return "Uses lowercase Latin letter markers such as a, b, c.";
    if (value === "upper-latin" || value === "upper-alpha") return "Uses uppercase Latin letter markers such as A, B, C.";
    if (value === "armenian") return "Uses the Armenian numbering system where the browser supports it.";
    return "Uses the Georgian numbering system where the browser supports it.";
  }

  if (property === "list-style-position") {
    if (value === "inside") return "Places the marker inside the first line box, so wrapped text starts under the marker.";
    return "Places the marker outside the content box, keeping wrapped text aligned to a clean text edge.";
  }

  if (property === "marker-side") {
    if (value === "match-self") return "Positions each outside marker using that list item's own text direction.";
    if (value === "match-parent") return "Positions outside markers using the parent list direction so mixed-direction items share one gutter.";
    return `Uses ${value} as the marker-side direction source.`;
  }

  if (property === "list-style-image") {
    if (value === "none") return "Clears the image marker so the list can fall back to list-style-type.";
    return "Uses an explicit image URL as the marker; keep a normal marker fallback for loading failures.";
  }

  if (property === "counter-increment") {
    if (value === "none") return "Leaves the current counter value unchanged on this element.";
    if (value === "[section_2]") return "Increments the section counter by 2 on this element.";
    return "Increments the named section counter by 1 on this element.";
  }

  if (property === "counter-reset") {
    if (value === "none") return "Does not create or reset a counter scope on this element.";
    if (value === "[section_0]") return "Creates or resets the section counter to an explicit starting value of 0.";
    return "Creates or resets the section counter to the default starting value.";
  }

  if (property === "counter-set") {
    if (value === "none") return "Leaves the existing counter value alone.";
    if (value === "[section_1]") return "Sets the section counter to 1 without creating a new counter scope.";
    return "Sets the section counter to the default value without creating a new counter scope.";
  }

  if (property === "content") {
    if (value === "normal") return "Leaves generated content at its normal browser behavior.";
    if (value === "none") return "Suppresses generated content, so the pseudo-element produces nothing.";
    if (value === "open-quote") return "Draws the current opening quote glyph and increases quote nesting.";
    if (value === "close-quote") return "Draws the current closing quote glyph and decreases quote nesting.";
    if (value === "no-open-quote") return "Changes quote nesting without drawing an opening glyph.";
    return "Changes quote nesting without drawing a closing glyph.";
  }

  if (property === "quotes") {
    if (value === "none") return "Suppresses quote glyphs produced by q elements and quote content values.";
    if (value === "auto") return "Uses the browser's locale-appropriate quote glyphs.";
    return "Reads quote pairs from a CSS variable so a theme can provide custom glyphs.";
  }

  if (property === "string-set") {
    if (value === "none") return "Clears named string capture on this element.";
    if (value === "[heading_content(text)]") return "Captures this element's text into a named string called heading for page headers or footers.";
    if (value === "[chapter_'_'counter(chapter)]") return "Builds a named string from a chapter label and the current chapter counter.";
    return "Reads the named string capture recipe from a CSS variable.";
  }

  return `Sets ${property} to ${value}.`;
}

function GuidedCounterSection({ property, label, note, children }: { property: string; label: string; note: ReactNode; children: ReactNode }) {
  return (
    <GeneratedRuleGuidanceSection table={countersTable} property={property} label={label} note={note} guidance={(value) => counterGuidance(property, value)} anchorPrefix={`counters-${property}`}>
      {children}
    </GeneratedRuleGuidanceSection>
  );
}

function PagedFormatterSupportNote({ property, value }: { property: string; value: string }) {
  return <BrowserGatedCssNote property={property} value={value} effect="live in-browser paged-output rendering" />;
}

// Per-property demos: each renders above its property's reference list,
// illustrating values as real class examples.

export function ListStyleTypeDemo() {
  return (
    <DemoCanvas title="list-style-type" intro="Sets the marker shown on list items: bullets, numbers, alphabets, or named numbering systems.">
      <GuidedCounterSection property="list-style-type" label="list-style-type:" note="Use bullets for unordered lists, numbering systems for ordered steps, and none when the marker is decorative or replaced by custom content.">
        <div style={demoSampleGrid}>
          <MarkerListSample className="list-style-type:none">no marker</MarkerListSample>
          <MarkerListSample className="list-style-type:disc" />
          <MarkerListSample className="list-style-type:circle" />
          <MarkerListSample className="list-style-type:square" />
          <MarkerListSample className="list-style-type:decimal" ordered />
          <MarkerListSample className="list-style-type:decimal-leading-zero" ordered />
          <MarkerListSample className="list-style-type:lower-roman" ordered />
          <MarkerListSample className="list-style-type:upper-roman" ordered />
          <MarkerListSample className="list-style-type:lower-greek" ordered />
          <MarkerListSample className="list-style-type:lower-latin" ordered />
          <MarkerListSample className="list-style-type:upper-latin" ordered />
          <MarkerListSample className="list-style-type:armenian" ordered />
          <MarkerListSample className="list-style-type:georgian" ordered />
          <MarkerListSample className="list-style-type:lower-alpha" ordered />
          <MarkerListSample className="list-style-type:upper-alpha" ordered />
          <MarkerListSample className="list-style-type:upper-greek" ordered />
          <MarkerListSample className="list-style-type:zero" ordered />
        </div>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <DemoCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box.">
      <GuidedCounterSection property="list-style-position" label="list-style-position:" note="outside keeps a clean text edge; inside makes the marker part of the first text line, which is useful for compact inline lists.">
        <div style={demoSampleGrid}>
          <LabeledSample label="list-style-position:outside">
            <ul className="list-style-position:outside list-style-type:disc" style={listStyle}>
              <li>An item long enough to wrap so the hanging marker is clear.</li>
              <li>outside marker two</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="list-style-position:inside">
            <ul className="list-style-position:inside list-style-type:disc" style={{ ...listStyle, paddingLeft: 8 }}>
              <li>An item long enough to wrap so the inline marker is clear.</li>
              <li>inside marker two</li>
            </ul>
          </LabeledSample>
        </div>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}

export function MarkerSideDemo() {
  return (
    <DemoCanvas title="marker-side" intro="Chooses whether outside list markers follow each item direction or the parent list direction.">
      <GuidedCounterSection property="marker-side" label="list-marker-side:" note="Use marker-side with outside markers in mixed-direction lists: match-self lets each item decide its side, while match-parent keeps one shared gutter.">
        <div style={demoSampleGrid}>
          <BidiMarkerSideSample className="list-marker-side:match-self" />
          <BidiMarkerSideSample className="list-marker-side:match-parent" />
          <BidiMarkerSideSample className="list-marker-side:inherit" />
          <BidiMarkerSideSample className="list-marker-side:initial" />
          <BidiMarkerSideSample className="list-marker-side:revert" />
          <BidiMarkerSideSample className="list-marker-side:revert-layer" />
          <BidiMarkerSideSample className="list-marker-side:unset" />
        </div>
      </GuidedCounterSection>
      <BrowserGatedCssNote property="marker-side" value="match-self" effect="a visible marker-side comparison" />
    </DemoCanvas>
  );
}

export function ContentDemo() {
  return (
    <DemoCanvas title="content" intro="Sets generated content, most often on ::before or ::after. Quote values cooperate with the quotes property; normal and none reset generated content.">
      <GuidedCounterSection property="content" label="content:" note="The direct content:* samples document the generated values; the before/after samples show the common pseudo-element pattern where content becomes visible.">
        <div style={demoSampleGrid}>
          <ContentValueSample className="content:normal">normal keeps the default generated content behavior</ContentValueSample>
          <ContentValueSample className="content:none" mode="pseudo-element-reference">
            none suppresses generated content on ::before or ::after; direct element computed values can fall back in browsers
          </ContentValueSample>
          <ContentValueSample className="content:open-quote">open-quote inserts the current opening quote on pseudo-elements</ContentValueSample>
          <ContentValueSample className="content:close-quote">close-quote inserts the current closing quote on pseudo-elements</ContentValueSample>
          <ContentValueSample className="content:no-open-quote">no-open-quote changes quote nesting without drawing a glyph</ContentValueSample>
          <ContentValueSample className="content:no-close-quote">no-close-quote closes nesting without drawing a glyph</ContentValueSample>
        </div>
      </GuidedCounterSection>
      <DemoSection label="before:content:['+_'] / after:content:['_ok']" note="In day-to-day UI code, content is usually attached to a pseudo-element so the generated glyph has a place to render.">
        <div style={demoSampleGrid}>
          <p className="before:content:['+_']" style={textSampleStyle}>
            generated prefix
          </p>
          <p className="after:content:['_ok']" style={textSampleStyle}>
            generated suffix
          </p>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterIncrementDemo() {
  return (
    <DemoCanvas title="counter-increment" intro="Advances a named CSS counter on each element. Paired with counter-reset and content:counter(), it can number items without an ordered list.">
      <GuidedCounterSection property="counter-increment" label="counter-increment:" note="A plain name increments by 1, a name plus number increments by that amount, and none leaves the counter unchanged.">
        <ul className="counter-reset:[section] list-style-type:none" style={counterListStyle}>
          <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">increments section by one</li>
          <li className="counter-increment:[section_2] before:content:[counter(section)_'.'_]">increments section by two</li>
          <li className="counter-increment:none before:content:[counter(section)_'.'_]">does not advance the counter</li>
        </ul>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <DemoCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element, establishing the scope its descendants count within.">
      <GuidedCounterSection property="counter-reset" label="counter-reset:" note="Use reset on the container that owns the numbering scope; none opts out of creating a reset at that point.">
        <div style={demoSampleGrid}>
          <LabeledSample label="counter-reset:[section]">
            <ul className="counter-reset:[section] list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">starts at one</li>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">then two</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="counter-reset:[section_0]">
            <ul className="counter-reset:[section_0] list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">explicit zero start</li>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">then two</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="counter-reset:none">
            <ul className="counter-reset:none list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">does not create a reset scope</li>
            </ul>
          </LabeledSample>
        </div>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <DemoCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating a new nesting scope.">
      <GuidedCounterSection property="counter-set" label="counter-set:" note="Use set when a sequence needs to jump to a known value; none leaves the current counter value alone.">
        <div style={demoSampleGrid}>
          <LabeledSample label="counter-set:[section]">
            <ul className="counter-set:[section] list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">sets section, then increments</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="counter-set:[section_1]">
            <ul className="counter-set:[section_1] list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">starts from two after increment</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="counter-set:none">
            <ul className="counter-set:none list-style-type:none" style={counterListStyle}>
              <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">does not set the counter</li>
            </ul>
          </LabeledSample>
        </div>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}

export function ListImageDemo() {
  return (
    <DemoCanvas title="list-style-image" intro="Sets an image marker for list items. none clears the image marker; an arbitrary bracket value can hold a real image URL.">
      <GuidedCounterSection property="list-style-image" label="list-style-image:" note="Use an image marker only when the asset is meaningful and still readable if it fails to load; keep a regular list-style-type as a fallback.">
        <div style={demoSampleGrid}>
          <MarkerListSample className="list-style-image:none" extraClassName="list-style-type:disc">
            regular fallback marker
          </MarkerListSample>
          <LabeledSample label={listStyleImageUrlToken}>
            <ul data-example-mode="asset-placeholder" className="list-style-image:none list-style-type:disc" style={compactListStyle}>
              <li>replace checkmark.png with a real asset path</li>
              <li>keep list-style-type as the fallback marker</li>
            </ul>
          </LabeledSample>
        </div>
      </GuidedCounterSection>
      <BrowserGatedNote>Asset placeholder reference: {listStyleImageUrlToken} is documented for emitted CSS, while the visible list keeps list-style-image:none until a project supplies a real asset path.</BrowserGatedNote>
    </DemoCanvas>
  );
}

export function StringSetDemo() {
  return (
    <DemoCanvas title="string-set" intro="Captures text into named strings that paged media can reuse in running headers and footers.">
      <GuidedCounterSection property="string-set" label="string-set:" note="Named strings are for paged output: a chapter heading can be captured once, then reused in a print header on later pages.">
        <div style={demoSampleGrid}>
          <PagedMediaSample className="string-set:none" title="No named string" detail="This heading is not captured for page furniture." />
          <PagedMediaSample className="string-set:[heading_content(text)]" title="Chapter title" detail="Captures the text content into the heading string." />
          <PagedMediaSample className="string-set:[chapter_'_'counter(chapter)]" title="Chapter counter" detail="Combines literal text and counter(chapter) for running headers." />
          <PagedMediaSample className="string-set:$strings" title="Theme string recipe" detail="A variable can hold the capture recipe for a publishing system." style={{ ["--strings" as string]: "heading content(text)" }} />
        </div>
      </GuidedCounterSection>
      <PagedFormatterSupportNote property="string-set" value="heading content(text)" />
    </DemoCanvas>
  );
}

export function QuotesDemo() {
  return (
    <DemoCanvas title="quotes" intro="Chooses the glyphs used by content:open-quote and content:close-quote. none suppresses them, auto uses locale defaults, and a custom pair list comes through a CSS variable.">
      <GuidedCounterSection property="quotes" label="quotes:" note="The q element uses open/close quote content internally, so it is a compact way to compare quote glyph choices.">
        <div style={demoSampleGrid}>
          <QuoteSample className="quotes:auto">locale default quotes</QuoteSample>
          <QuoteSample className="quotes:none">no quote glyphs</QuoteSample>
          <QuoteSample className="quotes:$q" style={{ ["--q" as string]: '"[" "]"' }}>
            custom bracket quotes
          </QuoteSample>
        </div>
      </GuidedCounterSection>
    </DemoCanvas>
  );
}
