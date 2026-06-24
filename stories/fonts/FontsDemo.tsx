import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;

// Per-property demos: each renders above its property's reference table.

export function FontSizeDemo() {
  return (
    <DemoCanvas title="font-size" intro="Font size from the type scale.">
      <DemoSection label="font-size:6" note="Font size from the type scale.">
        <p className="font-size:6" style={frame}>
          sized text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontWeightDemo() {
  return (
    <DemoCanvas title="font-weight" intro="Sets the glyph weight.">
      <DemoSection label="font-weight:700" note="Heavier weight for emphasis.">
        <p className="font-weight:700" style={frame}>
          bold text
        </p>
      </DemoSection>

      <DemoSection label="font-weight:300" note="Lighter weight for subtle copy.">
        <p className="font-weight:300" style={frame}>
          light text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontFamilyDemo() {
  return (
    <DemoCanvas title="font-family" intro="Switches between the configured font stacks.">
      <DemoSection label="font-family:mono" note="Switches to the monospace stack.">
        <p className="font-family:mono" style={frame}>
          monospaced text
        </p>
      </DemoSection>

      <DemoSection label="font-family:serif" note="Switches to the serif stack.">
        <p className="font-family:serif" style={frame}>
          serif text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontStyleDemo() {
  return (
    <DemoCanvas title="font-style" intro="Toggles italic / oblique glyphs.">
      <DemoSection label="font-style:italic" note="Slants the glyphs.">
        <p className="font-style:italic" style={frame}>
          italic text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontStretchDemo() {
  return (
    <DemoCanvas title="font-stretch" intro="Selects a wider or narrower face.">
      <DemoSection label="font-stretch:expanded" note="Widens glyphs on variable/expanded faces.">
        <p className="font-stretch:expanded" style={frame}>
          expanded text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantNumericDemo() {
  return (
    <DemoCanvas title="font-variant-numeric" intro="Controls numeric glyph variants.">
      <DemoSection label="font-variant-numeric:tabular-nums" note="Equal-width digits for aligned columns.">
        <p className="font-variant-numeric:tabular-nums" style={{ ...frame, fontFamily: "ui-monospace, monospace" }}>
          1234567890
        </p>
      </DemoSection>

      <DemoSection label="font-variant-numeric:slashed-zero" note="Renders the zero with a slash.">
        <p className="font-variant-numeric:slashed-zero" style={frame}>
          0 vs O
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantDemo() {
  return (
    <DemoCanvas title="font-variant" intro="The font-variant shorthand — caps, ligatures, numeric and more in one prefix. Combine values via [a_b].">
      <DemoSection label="font-variant:small-caps" note="Renders lowercase letters as small capitals.">
        <p className="font-variant:small-caps" style={frame}>
          Small Caps Heading
        </p>
      </DemoSection>

      <DemoSection label="font-variant:[small-caps_tabular-nums]" note="Combines small-caps with tabular figures.">
        <p className="font-variant:[small-caps_tabular-nums]" style={{ ...frame, fontFamily: "ui-monospace, monospace" }}>
          Total 1234567890
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontSmoothingDemo() {
  return (
    <DemoCanvas title="font-smoothing" intro="Hints the glyph rendering mode.">
      <DemoSection label="font-smoothing:antialiased" note="Requests antialiased glyph rendering (WebKit/Firefox).">
        <p className="font-smoothing:antialiased" style={frame}>
          smoothed text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontFeatureSettingsDemo() {
  return (
    <DemoCanvas title="font-feature-settings" intro="Low-level OpenType feature control.">
      <DemoSection label="font-feature:[normal]" note="Low-level OpenType feature control.">
        <p className="font-feature:[normal]" style={frame}>
          feature settings
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontSynthesisDemo() {
  return (
    <DemoCanvas title="font-synthesis" intro="Controls whether the browser may fake bold, italic, small-caps, or subscript/superscript when the font lacks a real face.">
      <DemoSection label="font-synthesis:none" note="font-synthesis:none forbids faux styling — bold/italic only render if the font ships those faces. No change when a real face exists.">
        <p className="font-synthesis:none font-weight:700" style={{ ...frame, fontStyle: "italic" }}>
          no synthesized bold/italic
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
