import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;
const listStyle: CSSProperties = { ...frame, margin: 0, paddingLeft: 24, minWidth: 170 };
const compactListStyle: CSSProperties = { ...listStyle, paddingLeft: 18 };
const counterListStyle: CSSProperties = { ...frame, margin: 0, paddingLeft: 0, listStyle: "none", minWidth: 180 };
const textSampleStyle: CSSProperties = { ...frame, margin: 0, minWidth: 180 };
const listStyleImageUrlToken = ["list-style-image", "[url(checkmark.png)]"].join(":");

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

function ContentValueSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <p className={className} style={textSampleStyle}>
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

// Per-property demos: each renders above its property's reference list,
// illustrating values as real class examples.

export function ListStyleTypeDemo() {
  return (
    <DemoCanvas title="list-style-type" intro="Sets the marker shown on list items: bullets, numbers, alphabets, or named numbering systems.">
      <DemoSection label="list-style-type:" note="Use bullets for unordered lists, numbering systems for ordered steps, and none when the marker is decorative or replaced by custom content.">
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
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <DemoCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box.">
      <DemoSection label="list-style-position:" note="outside keeps a clean text edge; inside makes the marker part of the first text line, which is useful for compact inline lists.">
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
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentDemo() {
  return (
    <DemoCanvas title="content" intro="Sets generated content, most often on ::before or ::after. Quote values cooperate with the quotes property; normal and none reset generated content.">
      <DemoSection label="content:" note="The direct content:* samples document the generated values; the before/after samples show the common pseudo-element pattern where content becomes visible.">
        <div style={demoSampleGrid}>
          <ContentValueSample className="content:normal">normal keeps the default generated content behavior</ContentValueSample>
          <ContentValueSample className="content:none">none suppresses generated content</ContentValueSample>
          <ContentValueSample className="content:open-quote">open-quote inserts the current opening quote on pseudo-elements</ContentValueSample>
          <ContentValueSample className="content:close-quote">close-quote inserts the current closing quote on pseudo-elements</ContentValueSample>
          <ContentValueSample className="content:no-open-quote">no-open-quote changes quote nesting without drawing a glyph</ContentValueSample>
          <ContentValueSample className="content:no-close-quote">no-close-quote closes nesting without drawing a glyph</ContentValueSample>
        </div>
      </DemoSection>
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
      <DemoSection label="counter-increment:" note="A plain name increments by 1, a name plus number increments by that amount, and none leaves the counter unchanged.">
        <ul className="counter-reset:[section] list-style-type:none" style={counterListStyle}>
          <li className="counter-increment:[section] before:content:[counter(section)_'.'_]">increments section by one</li>
          <li className="counter-increment:[section_2] before:content:[counter(section)_'.'_]">increments section by two</li>
          <li className="counter-increment:none before:content:[counter(section)_'.'_]">does not advance the counter</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <DemoCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element, establishing the scope its descendants count within.">
      <DemoSection label="counter-reset:" note="Use reset on the container that owns the numbering scope; none opts out of creating a reset at that point.">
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
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <DemoCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating a new nesting scope.">
      <DemoSection label="counter-set:" note="Use set when a sequence needs to jump to a known value; none leaves the current counter value alone.">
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
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListImageDemo() {
  return (
    <DemoCanvas title="list-style-image" intro="Sets an image marker for list items. none clears the image marker; an arbitrary bracket value can hold a real image URL.">
      <DemoSection label="list-style-image:" note="Use an image marker only when the asset is meaningful and still readable if it fails to load; keep a regular list-style-type as a fallback.">
        <div style={demoSampleGrid}>
          <MarkerListSample className="list-style-image:none" extraClassName="list-style-type:disc">
            regular fallback marker
          </MarkerListSample>
          <LabeledSample label={listStyleImageUrlToken}>
            <ul className="list-style-image:none list-style-type:disc" style={compactListStyle}>
              <li>replace checkmark.png with a real asset path</li>
              <li>keep list-style-type as the fallback marker</li>
            </ul>
          </LabeledSample>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function QuotesDemo() {
  return (
    <DemoCanvas title="quotes" intro="Chooses the glyphs used by content:open-quote and content:close-quote. none suppresses them, auto uses locale defaults, and a custom pair list comes through a CSS variable.">
      <DemoSection label="quotes:" note="The q element uses open/close quote content internally, so it is a compact way to compare quote glyph choices.">
        <div style={demoSampleGrid}>
          <QuoteSample className="quotes:auto">locale default quotes</QuoteSample>
          <QuoteSample className="quotes:none">no quote glyphs</QuoteSample>
          <QuoteSample className="quotes:$q" style={{ ["--q" as string]: '"[" "]"' }}>
            custom bracket quotes
          </QuoteSample>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
