import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import contentsTable from "../_vocab/tables.generated/contents.json";

const frameClassName = `${ruleFrameClassName} box-sizing:border-box max-w:[360px] p:2x`;
const listBaseClassName = `${frameClassName} m:0 min-w:[170px]`;
const compactListClassName = `${listBaseClassName} p-l:[18px]`;
const counterListClassName = `${frameClassName} m:0 p-l:0 list-style-type:none min-w:[180px]`;
const textSampleClassName = `${frameClassName} m:0 min-w:[180px]`;
const pagedMediaClassName = `${textSampleClassName} d:grid gap:1x min-h:[92px]`;
const markerImageSource = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#0f766e"/><path d="m5.5 10 3 3 6-7" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>')}`;
const markerImageStyle = { ["--markerImage" as string]: `url("${markerImageSource}")` };
const countersTable = contentsTable as GeneratedVocabTable;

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

function ContentValueSample({ className, dataLabel, children }: { className: string; dataLabel?: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p className={`${className} ${textSampleClassName}`} data-label={dataLabel}>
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

function isContentsSupportedForm(property: string, row: GeneratedGuidanceRow) {
  if (row.value.startsWith("$") || row.value.startsWith("[") || /^-?\d/.test(row.value) || row.value.startsWith("url(")) return true;
  if (property === "content" && row.value === "empty") return true;
  if (property === "list-style-type" && row.value === "zero") return true;
  return property.startsWith("counter-") && row.value === "section";
}

function CounterCanvas({ title, intro, property, note, children }: { title: string; intro: ReactNode; property: string; note: ReactNode; children: ReactNode }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`counters-${property}`}
      examplesNote="Every CSS keyword is shown, followed by representative TeaCSS-supported forms."
      exampleTitleForSection={(sectionLabel) => sectionLabel}
      guidance={(value) => counterGuidance(property, value)}
      intro={intro}
      isSupportedForm={(row) => isContentsSupportedForm(property, row)}
      note={note}
      property={property}
      referenceNote={`CSS content/list/counter keywords, TeaCSS-supported forms, and global keywords for ${property}.`}
      splitDemoSections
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
    <CounterCanvas title="list-style-type" intro="Sets the marker shown on list items: bullets, numbers, alphabets, or named numbering systems." property="list-style-type" note="Use bullets for unordered lists, numbering systems for ordered steps, and none when the marker is decorative or replaced by custom content.">
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="Every built-in marker keyword is shown on a real unordered or ordered list.">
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
        </div>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="The TeaCSS zero alias and an arbitrary counter-style name demonstrate non-keyword authoring forms.">
        <div className={demoSampleGridClassName}>
          <MarkerListSample className="list-style-type:decimal-leading-zero" ordered />
          <MarkerListSample className="list-style-type:[katakana]" ordered />
        </div>
      </DemoSection>
    </CounterCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <CounterCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box." property="list-style-position" note="outside keeps a clean text edge; inside makes the marker part of the first text line, which is useful for compact inline lists.">
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="The two CSS positions are compared with wrapping list-item text.">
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
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="Bracket syntax preserves an explicit CSS list-style-position value.">
        <MarkerListSample className="list-style-position:[inside]" extraClassName="list-style-type:disc" />
      </DemoSection>
    </CounterCanvas>
  );
}

export function MarkerSideDemo() {
  return (
    <CounterCanvas
      title="marker-side"
      intro="Chooses whether outside list markers follow each item direction or the parent list direction."
      property="marker-side"
      note="Use marker-side with outside markers in mixed-direction lists: match-self lets each item decide its side, while match-parent keeps one shared gutter."
    >
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="The two marker-side keywords are applied to mixed-direction list items.">
        <div className={demoSampleGridClassName}>
          <BidiMarkerSideSample className="list-marker-side:match-self" />
          <BidiMarkerSideSample className="list-marker-side:match-parent" />
        </div>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="Bracket syntax preserves an explicit marker-side value; variables and global keywords remain in Token reference.">
        <BidiMarkerSideSample className="list-marker-side:[match-parent]" />
        <BrowserGatedCssNote property="marker-side" value="match-self" effect="a visible marker-side comparison" />
      </DemoSection>
    </CounterCanvas>
  );
}

export function ContentDemo() {
  return (
    <CounterCanvas
      title="content"
      intro="Sets generated content, most often on ::before or ::after. Quote values cooperate with the quotes property; normal and none reset generated content."
      property="content"
      note="Each value is attached to ::before or ::after so the example uses the generated-content context the property is designed for."
    >
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="All CSS content keywords are applied on generated pseudo-elements; paired quote samples make nesting behavior visible where possible.">
        <div className={demoSampleGridClassName}>
          <ContentValueSample className="content:normal@::before">normal leaves ::before at its default generated-content behavior</ContentValueSample>
          <ContentValueSample className="content:none@::before">none suppresses the ::before generated box</ContentValueSample>
          <ContentValueSample className="content:open-quote@::before">open-quote draws the current opening glyph</ContentValueSample>
          <ContentValueSample className="content:open-quote@::before content:close-quote@::after">close-quote draws the paired closing glyph</ContentValueSample>
          <ContentValueSample className="content:no-open-quote@::before content:close-quote@::after">no-open-quote advances nesting without drawing the opening glyph</ContentValueSample>
          <ContentValueSample className="content:open-quote@::before content:no-close-quote@::after">no-close-quote closes nesting without drawing the closing glyph</ContentValueSample>
        </div>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="TeaCSS supports the empty alias and bracketed strings or functions for generated pseudo-element content.">
        <div className={demoSampleGridClassName}>
          <ContentValueSample className="content:empty@::before">empty creates an empty ::before box</ContentValueSample>
          <ContentValueSample className="content:['+_']@::before">generated prefix</ContentValueSample>
          <ContentValueSample className="content:[attr(data-label)]@::before" dataLabel="attribute prefix · ">
            generated from data-label
          </ContentValueSample>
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
      note="A plain name increments by 1, a name plus number increments by that amount, and none leaves the counter unchanged."
    >
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="none is shown after a normal increment so the unchanged counter value is visible.">
        <LabeledSample label="counter-increment:none">
          <ul className={`counter-reset:section ${counterListClassName}`}>
            <li className="counter-increment:section content:[counter(section)_'.'_]@::before">baseline increment</li>
            <li className="counter-increment:none content:[counter(section)_'.'_]@::before">keeps the current value</li>
          </ul>
        </LabeledSample>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="A bare counter name uses the default increment of 1; bracket syntax carries an explicit increment amount.">
        <ul className={`counter-reset:section ${counterListClassName}`}>
          <li className="counter-increment:section content:[counter(section)_'.'_]@::before">increments section by one</li>
          <li className="counter-increment:[section_2] content:[counter(section)_'.'_]@::before">increments section by two</li>
        </ul>
      </DemoSection>
    </CounterCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <CounterCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element, establishing the scope its descendants count within." property="counter-reset" note="Use reset on the container that owns the numbering scope; none opts out of creating a reset at that point.">
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="none is nested inside an existing counter scope so continuing from the parent value is observable.">
        <LabeledSample label="counter-reset:none">
          <div className="counter-reset:[section_4]">
            <ul className={`counter-reset:none ${counterListClassName}`}>
              <li className="counter-increment:section content:[counter(section)_'.'_]@::before">continues the parent scope at five</li>
            </ul>
          </div>
        </LabeledSample>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="A bare counter name starts at zero; bracket syntax provides a distinct non-zero starting value.">
        <div className={demoSampleGridClassName}>
          <LabeledSample label="counter-reset:section">
            <ul className={`counter-reset:section ${counterListClassName}`}>
              <li className="counter-increment:section content:[counter(section)_'.'_]@::before">starts at one</li>
              <li className="counter-increment:section content:[counter(section)_'.'_]@::before">then two</li>
            </ul>
          </LabeledSample>
          <LabeledSample label="counter-reset:[section_4]">
            <ul className={`counter-reset:[section_4] ${counterListClassName}`}>
              <li className="counter-increment:section content:[counter(section)_'.'_]@::before">starts at five</li>
              <li className="counter-increment:section content:[counter(section)_'.'_]@::before">then six</li>
            </ul>
          </LabeledSample>
        </div>
      </DemoSection>
    </CounterCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <CounterCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating a new nesting scope." property="counter-set" note="Use set when a sequence needs to jump to a known value; none leaves the current counter value alone.">
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="none is applied midway through an existing sequence so it visibly preserves the current counter before the next increment.">
        <LabeledSample label="counter-set:none">
          <ul className={`counter-reset:[section_4] ${counterListClassName}`} data-counter-set-scope="none">
            <li className="counter-increment:section content:[counter(section)_'.'_]@::before">existing counter reaches five</li>
            <li className="counter-set:none counter-increment:section content:[counter(section)_'.'_]@::before">none preserves five, then increment displays six</li>
          </ul>
        </LabeledSample>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="Both examples modify an ancestor-owned counter: the bare form sets zero, while bracket syntax jumps to nine.">
        <div className={demoSampleGridClassName}>
          <LabeledSample label="counter-set:section">
            <div className="counter-reset:[section_4]" data-counter-set-scope="section">
              <ul className={counterListClassName}>
                <li className="counter-set:section counter-increment:section content:[counter(section)_'.'_]@::before">sets zero, then increment displays one</li>
              </ul>
            </div>
          </LabeledSample>
          <LabeledSample label="counter-set:[section_9]">
            <div className="counter-reset:[section_4]" data-counter-set-scope="section-9">
              <ul className={counterListClassName}>
                <li className="counter-set:[section_9] counter-increment:section content:[counter(section)_'.'_]@::before">sets nine, then increment displays ten</li>
              </ul>
            </div>
          </LabeledSample>
        </div>
      </DemoSection>
    </CounterCanvas>
  );
}

export function ListImageDemo() {
  return (
    <CounterCanvas
      title="list-style-image"
      intro="Sets an image marker for list items. none clears the image marker; an arbitrary bracket value can hold a real image URL."
      property="list-style-image"
      note="Use an image marker only when the asset is meaningful and still readable if it fails to load; keep a regular list-style-type as a fallback."
    >
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="none clears the image marker and exposes the ordinary list-style-type fallback.">
        <MarkerListSample className="list-style-image:none" extraClassName="list-style-type:disc">
          regular fallback marker
        </MarkerListSample>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="A CSS variable supplies a real embedded SVG marker while list-style-type remains the loading fallback.">
        <LabeledSample label="list-style-image:$markerImage">
          <ul data-list-style-image-sample="list-style-image:$markerImage" className={`list-style-image:$markerImage list-style-type:disc ${compactListClassName}`} style={markerImageStyle}>
            <li>real checkmark image marker</li>
            <li>disc remains the fallback marker</li>
          </ul>
        </LabeledSample>
      </DemoSection>
    </CounterCanvas>
  );
}

export function StringSetDemo() {
  return (
    <CounterCanvas title="string-set" intro="Captures text into named strings that paged media can reuse in running headers and footers." property="string-set" note="Named strings are for paged output: a chapter heading can be captured once, then reused in a print header on later pages.">
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="none disables named-string capture for the element.">
        <PagedMediaSample className="string-set:none" title="No named string" detail="This heading is not captured for page furniture." />
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="Bracketed content lists and a CSS variable carry the named-string capture recipe used by paged formatters.">
        <div className={demoSampleGridClassName}>
          <PagedMediaSample className="string-set:[heading_content(text)]" title="Chapter title" detail="Captures the text content into the heading string." />
          <PagedMediaSample className="string-set:[chapter_'_'counter(chapter)]" title="Chapter counter" detail="Combines literal text and counter(chapter) for running headers." />
          <PagedMediaSample className="string-set:$strings" title="Theme string recipe" detail="A variable can hold the capture recipe for a publishing system." style={{ ["--strings" as string]: "heading content(text)" }} />
        </div>
        <PagedFormatterSupportNote property="string-set" value="heading content(text)" />
      </DemoSection>
    </CounterCanvas>
  );
}

export function QuotesDemo() {
  return (
    <CounterCanvas
      title="quotes"
      intro="Chooses the glyphs used by content:open-quote and content:close-quote. none suppresses them, auto uses locale defaults, and a custom pair list comes through a CSS variable."
      property="quotes"
      note="The q element uses open/close quote content internally, so it is a compact way to compare quote glyph choices."
    >
      <DemoSection label={tokenReferenceTitles.cssKeywords} note="auto and none are compared on real q elements so the quote glyph difference is visible.">
        <div className={demoSampleGridClassName}>
          <QuoteSample className="quotes:auto">locale default quotes</QuoteSample>
          <QuoteSample className="quotes:none">no quote glyphs</QuoteSample>
        </div>
      </DemoSection>
      <DemoSection label={tokenReferenceTitles.supportedForms} note="A CSS variable provides the quoted string pair that TeaCSS bracket syntax cannot encode directly.">
        <QuoteSample className="quotes:$q" style={{ ["--q" as string]: '"[" "]"' }}>
          custom bracket quotes
        </QuoteSample>
      </DemoSection>
    </CounterCanvas>
  );
}
