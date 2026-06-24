import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, maxWidth: 360 } as const;

// Per-property demos: each renders above its property's reference table.

export function ListStyleTypeDemo() {
  return (
    <DemoCanvas title="list-style-type" intro="Sets the marker shown on list items.">
      <DemoSection label="list-style-type:disc" note="Shows bullet markers on list items.">
        <ul className="list-style-type:disc" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>one</li>
          <li>two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListStylePositionDemo() {
  return (
    <DemoCanvas title="list-style-position" intro="Places the marker inside or outside the list item's content box.">
      <DemoSection label="list-style-position:inside" note="Pulls the marker inside the content flow.">
        <ul className="list-style-position:inside" style={{ ...frame, margin: 0 }}>
          <li>inside marker one</li>
          <li>inside marker two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentDemo() {
  return (
    <DemoCanvas title="content" intro="Sets generated content; takes effect on pseudo-elements such as ::before and ::after.">
      <DemoSection label="content:open-quote" note="Generates an opening quotation mark on the matching pseudo-element (no visible change on a plain block).">
        <p className="content:open-quote" style={{ ...frame, margin: 0 }}>
          generated content value
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterIncrementDemo() {
  return (
    <DemoCanvas title="counter-increment" intro="Advances a named CSS counter, typically used with generated content.">
      <DemoSection label="counter-increment:[section]" note="Increments the 'section' counter; surfaces through a counter()-based marker.">
        <div className="counter-increment:[section]" style={frame}>
          increments section counter
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterResetDemo() {
  return (
    <DemoCanvas title="counter-reset" intro="Creates or resets a named CSS counter on the element.">
      <DemoSection label="counter-reset:[section]" note="Initializes the 'section' counter to zero for descendants.">
        <div className="counter-reset:[section]" style={frame}>
          resets section counter
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function CounterSetDemo() {
  return (
    <DemoCanvas title="counter-set" intro="Sets a named CSS counter to a specific value without creating nesting scope.">
      <DemoSection label="counter-set:[section]" note="Sets the 'section' counter to a fixed value.">
        <div className="counter-set:[section]" style={frame}>
          sets section counter
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ListImageDemo() {
  return (
    <DemoCanvas title="list-style-image" intro="Sets list-style-image — an image marker for list items. `none` clears it; a real image is supplied via an arbitrary bracket value (an image URL), omitted here so no asset is bundled.">
      <DemoSection label="list-style-image:none" note="No image marker (the default); a custom marker takes an arbitrary image-URL value.">
        <ul className="list-style-image:none" style={{ ...frame, margin: 0, paddingLeft: 24 }}>
          <li>item one</li>
          <li>item two</li>
        </ul>
      </DemoSection>
    </DemoCanvas>
  );
}
