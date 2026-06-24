import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating a few representative values side by side.

export function ListStyleTypeDemo() {
  return (
    <DemoCanvas title="list-style-type" intro="Sets the marker shown on list items — bullets or numbering systems.">
      <DemoSection label="list-style-type:disc" note="Filled round bullets.">
        <ul className="list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>
      <DemoSection label="list-style-type:circle" note="Hollow round bullets.">
        <ul className="list-style-type:circle" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>
      <DemoSection label="list-style-type:square" note="Square bullets.">
        <ul className="list-style-type:square" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>
      <DemoSection label="list-style-type:decimal" note="Arabic numerals.">
        <ol className="list-style-type:decimal" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ol>
      </DemoSection>
      <DemoSection label="list-style-type:lower-roman" note="Lowercase Roman numerals.">
        <ol className="list-style-type:lower-roman" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
          <li>three</li>
        </ol>
      </DemoSection>
      <DemoSection label="list-style-type:upper-alpha" note="Uppercase letters.">
        <ol className="list-style-type:upper-alpha" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ol>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <DemoCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box.">
      <DemoSection label="list-style-position:outside" note="Marker sits in the gutter, outside the text block (the default).">
        <ul className="list-style-position:outside list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>An item long enough to wrap so the hanging marker is clear.</li>
          <li>outside marker two</li>
        </ul>
      </DemoSection>
      <DemoSection label="list-style-position:inside" note="Marker flows inline with the first line of text.">
        <ul className="list-style-position:inside list-style-type:disc" style={{ ...frame, margin: 0 }}>
          <li>An item long enough to wrap so the inline marker is clear.</li>
          <li>inside marker two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentDemo() {
  return (
    <DemoCanvas title="content" intro="Sets generated content on a pseudo-element such as ::before or ::after.">
      <DemoSection label="before:content:['→_']" note="Prepends an arrow before the text via ::before.">
        <p className="before:content:['→_']" style={{ ...frame, margin: 0 }}>
          generated prefix
        </p>
      </DemoSection>
      <DemoSection label="after:content:['_↩']" note="Appends a glyph after the text via ::after.">
        <p className="after:content:['_↩']" style={{ ...frame, margin: 0 }}>
          generated suffix
        </p>
      </DemoSection>
      <DemoSection label="content:open-quote" note="On a bare block content:open-quote has no visible effect; it takes hold on a pseudo-element.">
        <p className="content:open-quote" style={{ ...frame, margin: 0 }}>
          generated content value
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterIncrementDemo() {
  return (
    <DemoCanvas title="counter-increment" intro="Advances a named CSS counter on each element. Paired with counter-reset and content:counter() it numbers items without an <ol>.">
      <DemoSection label="counter-increment:[item]" note="Each row advances 'item'; a ::before marker surfaces its value via content:counter().">
        <ul className="counter-reset:[item] list-style-type:none" style={{ ...frame, margin: 0, paddingLeft: 0 }}>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">first row</li>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">second row</li>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">third row</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <DemoCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element, establishing the scope its descendants count within.">
      <DemoSection label="counter-reset:[item]" note="The list resets 'item' to zero, so numbering restarts here independent of any outer counter.">
        <ul className="counter-reset:[item] list-style-type:none" style={{ ...frame, margin: 0, paddingLeft: 0 }}>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">restarts at one</li>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">then two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <DemoCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating a new nesting scope.">
      <DemoSection label="counter-set:[item_4]" note="Seeds 'item' at 4, so the following increment surfaces as 5.">
        <ul className="counter-set:[item_4] list-style-type:none" style={{ ...frame, margin: 0, paddingLeft: 0 }}>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">starts from five</li>
          <li className="counter-increment:[item] before:content:[counter(item)_'._']">then six</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListImageDemo() {
  return (
    <DemoCanvas title="list-style-image" intro="Sets an image marker for list items. `none` clears it; a real marker is supplied via an arbitrary bracket value holding an image URL (omitted here so no asset is bundled).">
      <DemoSection label="list-style-image:none" note="No image marker (the default); a custom marker takes an arbitrary image-URL value.">
        <ul className="list-style-image:none list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>item one</li>
          <li>item two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function QuotesDemo() {
  // Custom quote-pair strings are quoted CSS strings, so they come through a $var (--q).
  return (
    <DemoCanvas title="quotes" intro="Chooses the glyphs used by content:open-quote / close-quote. `none` suppresses them, `auto` uses locale defaults; a custom pair list (quoted strings) is passed via a $var.">
      <DemoSection label='quotes:$q  (--q: "«" "»")  with content:open-quote' note="The q element draws the var-supplied guillemets around its text.">
        <p className="quotes:$q" style={{ ...frame, ["--q" as string]: '"«" "»"' }}>
          <q>guillemet quotes</q>
        </p>
      </DemoSection>
      <DemoSection label="quotes:none  with content:open-quote" note="`none` makes open-quote/close-quote insert nothing.">
        <p className="quotes:none" style={frame}>
          <q>no quote glyphs</q>
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
