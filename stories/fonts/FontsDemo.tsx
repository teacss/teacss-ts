import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 8, margin: 0 } as const;

export function FontsDemo() {
  return (
    <DemoCanvas title="Fonts" intro="font size, weight, family, style, stretch, numeric variants, smoothing, and feature-settings longhand utilities.">
      <DemoSection label="font-size:6" note="Font size from the type scale.">
        <p className="font-size:6" style={frame}>sized text</p>
      </DemoSection>

      <DemoSection label="font-weight:700" note="Heavier weight for emphasis.">
        <p className="font-weight:700" style={frame}>bold text</p>
      </DemoSection>

      <DemoSection label="font-weight:300" note="Lighter weight for subtle copy.">
        <p className="font-weight:300" style={frame}>light text</p>
      </DemoSection>

      <DemoSection label="font-family:mono" note="Switches to the monospace stack.">
        <p className="font-family:mono" style={frame}>monospaced text</p>
      </DemoSection>

      <DemoSection label="font-family:serif" note="Switches to the serif stack.">
        <p className="font-family:serif" style={frame}>serif text</p>
      </DemoSection>

      <DemoSection label="font-style:italic" note="Slants the glyphs.">
        <p className="font-style:italic" style={frame}>italic text</p>
      </DemoSection>

      <DemoSection label="font-stretch:expanded" note="Widens glyphs on variable/expanded faces.">
        <p className="font-stretch:expanded" style={frame}>expanded text</p>
      </DemoSection>

      <DemoSection label="font-variant-numeric:tabular-nums" note="Equal-width digits for aligned columns.">
        <p className="font-variant-numeric:tabular-nums" style={{ ...frame, fontFamily: "ui-monospace, monospace" }}>1234567890</p>
      </DemoSection>

      <DemoSection label="font-variant-numeric:slashed-zero" note="Renders the zero with a slash.">
        <p className="font-variant-numeric:slashed-zero" style={frame}>0 vs O</p>
      </DemoSection>

      <DemoSection label="font-smoothing:antialiased" note="Requests antialiased glyph rendering (WebKit/Firefox).">
        <p className="font-smoothing:antialiased" style={frame}>smoothed text</p>
      </DemoSection>

      <DemoSection label="font-feature-settings:[normal]" note="Low-level OpenType feature control.">
        <p className="font-feature-settings:[normal]" style={frame}>feature settings</p>
      </DemoSection>
    </DemoCanvas>
  );
}
