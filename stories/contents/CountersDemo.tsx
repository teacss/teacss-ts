import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const frameClassName = `${ruleFrameClassName} box-sizing:border max-w:[360px] p:2x`;
const listBaseClassName = `${frameClassName} m:0 min-w:[170px]`;
const compactListClassName = `${listBaseClassName} p-l:[18px]`;
const counterListClassName = `${frameClassName} m:0 p-l:0 list-style-type:none min-w:[180px]`;
const textSampleClassName = `${frameClassName} m:0 min-w:[180px]`;
const pagedMediaClassName = `${textSampleClassName} d:grid gap:1x min-h:[92px]`;
const listStyleImageUrlToken = ["list-style-image", "[url(checkmark.png)]"].join(":");
const countersTable = tables.contents as GeneratedVocabTable;

function MarkerListSample({ className, extraClassName, ordered = false, children }: { className: string; extraClassName?: string; ordered?: boolean; children?: ReactNode }) {
  const Tag = ordered ? "ol" : "ul";
  const markerClassName = extraClassName ? `${className} ${extraClassName}` : className;
  return (
    <LabeledSample label={className}>
      <Tag className={`${markerClassName} ${compactListClassName}`}>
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
      <ul className={`${className} list-style-position:outside list-style-type:disc ${listBaseClassName} p-l:[26px] p-r:[18px]`} dir="ltr">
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
      <p data-example-mode={mode} className={`${className} ${textSampleClassName}`}>
        {children}
      </p>
    </LabeledSample>
  );
}

function QuoteSample({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p className={`${className} ${textSampleClassName}`} style={style}>
        <q>{children}</q>
      </p>
    </LabeledSample>
  );
}

function PagedMediaSample({ className, title, detail, style }: { className: string; title: string; detail: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-example-mode="paged-output-fallback" className={`${className} ${pagedMediaClassName}`} style={style}>
        <strong>{title}</strong>
        <span>{detail}</span>
      </section>
    </LabeledSample>
  );
}

function counterGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$")) return `Reads ${property} from a CSS variable.`;

  if (property === "list-style-type") {
    if (value === "[katakana]") return "Uses bracket syntax for the katakana counter style.";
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
    if (value === "georgian") return "Uses the Georgian numbering system where the browser supports it.";
    return `Uses the explicit ${value} counter style.`;
  }

  if (property === "list-style-position") {
    if (value === "[inside]") return "Uses bracket syntax for an explicit inside marker position.";
    if (value === "inside") return "Places the marker inside the first line box, so wrapped text starts under the marker.";
    return "Places the marker outside the content box, keeping wrapped text aligned to a clean text edge.";
  }

  if (property === "marker-side") {
    if (value === "[match-parent]") return "Uses bracket syntax for an explicit match-parent marker-side value.";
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
    if (value === "[section_4]") return "Creates or resets the section counter to 4, so the next ordinary increment displays 5.";
    return "Creates or resets the section counter to the default starting value.";
  }

  if (property === "counter-set") {
    if (value === "none") return "Leaves the existing counter value alone.";
    if (value === "[section_9]") return "Sets the section counter to 9, so the next ordinary increment displays 10.";
    return "Sets the section counter to the default value without creating a new counter scope.";
  }

  if (property === "content") {
    if (value === "empty") return "Creates an empty generated-content box on a pseudo-element.";
    if (value === "[attr(data-label)]") return "Reads generated content from the element's data-label attribute.";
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

function CounterCanvas({ title, intro, property, label, note, children }: { title: string; intro: ReactNode; property: string; label: string; note: ReactNode; children: ReactNode }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`counters-${property}`}
      guidance={(value) => counterGuidance(property, value)}
      intro={intro}
      label={label}
      note={note}
      property={property}
      referenceNote={`CSS content/list/counter keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
      table={countersTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

function PagedFormatterSupportNote({ property, value }: { property: string; value: string }) {
  return <BrowserGatedCssNote property={property} value={value} effect="live in-browser paged-output rendering" />;
}

// Per-property demos: each renders above its property's reference list,
// illustrating values as real class examples.

export function ListStyleTypeDemo() {
  return (
    <CounterCanvas
      title="list-style-type"
      intro="Sets the marker shown on list items: bullets, numbers, alphabets, or named numbering systems."
      property="list-style-type"
      label="list-style-type:"
      note="Use bullets for unordered lists, numbering systems for ordered steps, and none when the marker is decorative or replaced by custom content."
    >
      <div className={demoSampleGridClassName}>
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
    </CounterCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <CounterCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box." property="list-style-position" label="list-style-position:" note="outside keeps a clean text edge; inside makes the marker part of the first text line, which is useful for compact inline lists.">
      <div className={demoSampleGridClassName}>
        <LabeledSample label="list-style-position:outside">
          <ul className={`list-style-position:outside list-style-type:disc ${listBaseClassName} p-l:6x`}>
            <li>An item long enough to wrap so the hanging marker is clear.</li>
            <li>outside marker two</li>
          </ul>
        </LabeledSample>
        <LabeledSample label="list-style-position:inside">
          <ul className={`list-style-position:inside list-style-type:disc ${listBaseClassName} p-l:2x`}>
            <li>An item long enough to wrap so the inline marker is clear.</li>
            <li>inside marker two</li>
          </ul>
        </LabeledSample>
      </div>
    </CounterCanvas>
  );
}

export function MarkerSideDemo() {
  return (
    <CounterCanvas
      title="marker-side"
      intro="Chooses whether outside list markers follow each item direction or the parent list direction."
      property="marker-side"
      label="list-marker-side:"
      note="Use marker-side with outside markers in mixed-direction lists: match-self lets each item decide its side, while match-parent keeps one shared gutter."
    >
      <div className={demoSampleGridClassName}>
        <BidiMarkerSideSample className="list-marker-side:match-self" />
        <BidiMarkerSideSample className="list-marker-side:match-parent" />
        <BidiMarkerSideSample className="list-marker-side:inherit" />
        <BidiMarkerSideSample className="list-marker-side:initial" />
        <BidiMarkerSideSample className="list-marker-side:revert" />
        <BidiMarkerSideSample className="list-marker-side:revert-layer" />
        <BidiMarkerSideSample className="list-marker-side:unset" />
      </div>
      <BrowserGatedCssNote property="marker-side" value="match-self" effect="a visible marker-side comparison" />
    </CounterCanvas>
  );
}

export function ContentDemo() {
  return (
    <CounterCanvas
      title="content"
      intro="Sets generated content, most often on ::before or ::after. Quote values cooperate with the quotes property; normal and none reset generated content."
      property="content"
      label="content:"
      note="The direct content:* samples document the generated values; the before/after samples show the common pseudo-element pattern where content becomes visible."
    >
      <div className={demoSampleGridClassName}>
        <ContentValueSample className="content:normal">normal keeps the default generated content behavior</ContentValueSample>
        <ContentValueSample className="content:none" mode="pseudo-element-reference">
          none suppresses generated content on ::before or ::after; direct element computed values can fall back in browsers
        </ContentValueSample>
        <ContentValueSample className="content:open-quote">open-quote inserts the current opening quote on pseudo-elements</ContentValueSample>
        <ContentValueSample className="content:close-quote">close-quote inserts the current closing quote on pseudo-elements</ContentValueSample>
        <ContentValueSample className="content:no-open-quote">no-open-quote changes quote nesting without drawing a glyph</ContentValueSample>
        <ContentValueSample className="content:no-close-quote">no-close-quote closes nesting without drawing a glyph</ContentValueSample>
      </div>
      <DemoSection label="before:content:['+_'] / after:content:['_ok']" note="In day-to-day UI code, content is usually attached to a pseudo-element so the generated glyph has a place to render.">
        <div className={demoSampleGridClassName}>
          <p className={`before:content:['+_'] ${textSampleClassName}`}>generated prefix</p>
          <p className={`after:content:['_ok'] ${textSampleClassName}`}>generated suffix</p>
        </div>
      </DemoSection>
    </CounterCanvas>
  );
}

export function CounterIncrementDemo() {
  return (
    <CounterCanvas
      title="counter-increment"
      intro="Advances a named CSS counter on each element. Paired with counter-reset and content:counter(), it can number items without an ordered list."
      property="counter-increment"
      label="counter-increment:"
      note="A plain name increments by 1, a name plus number increments by that amount, and none leaves the counter unchanged."
    >
      <ul className={`counter-reset:[section] ${counterListClassName}`}>
        <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">increments section by one</li>
        <li className="counter-increment:[section_2] before:content:[counter(section)_'.'_]">increments section by two</li>
        <li className="counter-increment:none before:content:[counter(section)_'.'_]">does not advance the counter</li>
      </ul>
    </CounterCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <CounterCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element, establishing the scope its descendants count within." property="counter-reset" label="counter-reset:" note="Use reset on the container that owns the numbering scope; none opts out of creating a reset at that point.">
      <div className={demoSampleGridClassName}>
        <LabeledSample label="counter-reset:[section]">
          <ul className={`counter-reset:[section] ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">starts at one</li>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">then two</li>
          </ul>
        </LabeledSample>
        <LabeledSample label="counter-reset:[section_0]">
          <ul className={`counter-reset:[section_0] ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">explicit zero start</li>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">then two</li>
          </ul>
        </LabeledSample>
        <LabeledSample label="counter-reset:none">
          <ul className={`counter-reset:none ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">does not create a reset scope</li>
          </ul>
        </LabeledSample>
      </div>
    </CounterCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <CounterCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating a new nesting scope." property="counter-set" label="counter-set:" note="Use set when a sequence needs to jump to a known value; none leaves the current counter value alone.">
      <div className={demoSampleGridClassName}>
        <LabeledSample label="counter-set:[section]">
          <ul className={`counter-set:[section] ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">sets section, then increments</li>
          </ul>
        </LabeledSample>
        <LabeledSample label="counter-set:[section_1]">
          <ul className={`counter-set:[section_1] ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">starts from two after increment</li>
          </ul>
        </LabeledSample>
        <LabeledSample label="counter-set:none">
          <ul className={`counter-set:none ${counterListClassName}`}>
            <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">does not set the counter</li>
          </ul>
        </LabeledSample>
      </div>
    </CounterCanvas>
  );
}

export function ListImageDemo() {
  return (
    <CounterCanvas
      title="list-style-image"
      intro="Sets an image marker for list items. none clears the image marker; an arbitrary bracket value can hold a real image URL."
      property="list-style-image"
      label="list-style-image:"
      note="Use an image marker only when the asset is meaningful and still readable if it fails to load; keep a regular list-style-type as a fallback."
    >
      <div className={demoSampleGridClassName}>
        <MarkerListSample className="list-style-image:none" extraClassName="list-style-type:disc">
          regular fallback marker
        </MarkerListSample>
        <LabeledSample label={listStyleImageUrlToken}>
          <ul data-example-mode="asset-placeholder" className={`list-style-image:none list-style-type:disc ${compactListClassName}`}>
            <li>replace checkmark.png with a real asset path</li>
            <li>keep list-style-type as the fallback marker</li>
          </ul>
        </LabeledSample>
      </div>
      <BrowserGatedNote>Asset placeholder reference: {listStyleImageUrlToken} is documented for emitted CSS, while the visible list keeps list-style-image:none until a project supplies a real asset path.</BrowserGatedNote>
    </CounterCanvas>
  );
}

export function StringSetDemo() {
  return (
    <CounterCanvas title="string-set" intro="Captures text into named strings that paged media can reuse in running headers and footers." property="string-set" label="string-set:" note="Named strings are for paged output: a chapter heading can be captured once, then reused in a print header on later pages.">
      <div className={demoSampleGridClassName}>
        <PagedMediaSample className="string-set:none" title="No named string" detail="This heading is not captured for page furniture." />
        <PagedMediaSample className="string-set:[heading_content(text)]" title="Chapter title" detail="Captures the text content into the heading string." />
        <PagedMediaSample className="string-set:[chapter_'_'counter(chapter)]" title="Chapter counter" detail="Combines literal text and counter(chapter) for running headers." />
        <PagedMediaSample className="string-set:$strings" title="Theme string recipe" detail="A variable can hold the capture recipe for a publishing system." style={{ ["--strings" as string]: "heading content(text)" }} />
      </div>
      <PagedFormatterSupportNote property="string-set" value="heading content(text)" />
    </CounterCanvas>
  );
}

export function QuotesDemo() {
  return (
    <CounterCanvas
      title="quotes"
      intro="Chooses the glyphs used by content:open-quote and content:close-quote. none suppresses them, auto uses locale defaults, and a custom pair list comes through a CSS variable."
      property="quotes"
      label="quotes:"
      note="The q element uses open/close quote content internally, so it is a compact way to compare quote glyph choices."
    >
      <div className={demoSampleGridClassName}>
        <QuoteSample className="quotes:auto">locale default quotes</QuoteSample>
        <QuoteSample className="quotes:none">no quote glyphs</QuoteSample>
        <QuoteSample className="quotes:$q" style={{ ["--q" as string]: '"[" "]"' }}>
          custom bracket quotes
        </QuoteSample>
      </div>
    </CounterCanvas>
  );
}
