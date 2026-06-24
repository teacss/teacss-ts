import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8, margin: 0 } as const;

// Per-property demos: each renders above its property's reference table,
// illustrating a few representative values side by side.

export function FontSizeDemo() {
  return (
    <DemoCanvas title="font-size" intro="Font size stepped through the type scale (1x is smallest, 9x largest).">
      <DemoSection label="font-size:1x" note="The smallest step on the scale.">
        <p className="font-size:1x" style={frame}>
          tiny text
        </p>
      </DemoSection>
      <DemoSection label="font-size:3x" note="A body-copy step.">
        <p className="font-size:3x" style={frame}>
          body text
        </p>
      </DemoSection>
      <DemoSection label="font-size:6x" note="A heading-sized step.">
        <p className="font-size:6x" style={frame}>
          heading text
        </p>
      </DemoSection>
      <DemoSection label="font-size:9x" note="The largest step, for display type.">
        <p className="font-size:9x" style={frame}>
          display
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontWeightDemo() {
  return (
    <DemoCanvas title="font-weight" intro="Sets the glyph weight from thin to black.">
      <DemoSection label="font-weight:1x" note="Thin (100).">
        <p className="font-weight:1x" style={frame}>
          thin text
        </p>
      </DemoSection>
      <DemoSection label="font-weight:normal" note="Regular (400), the default.">
        <p className="font-weight:normal" style={frame}>
          normal text
        </p>
      </DemoSection>
      <DemoSection label="font-weight:bold" note="Bold (700) for emphasis.">
        <p className="font-weight:bold" style={frame}>
          bold text
        </p>
      </DemoSection>
      <DemoSection label="font-weight:9x" note="Black (900), the heaviest step.">
        <p className="font-weight:9x" style={frame}>
          black text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontFamilyDemo() {
  return (
    <DemoCanvas title="font-family" intro="Switches between the configured font stacks.">
      <DemoSection label="font-family:sans" note="The sans-serif stack (the default).">
        <p className="font-family:sans" style={frame}>
          sans-serif text
        </p>
      </DemoSection>
      <DemoSection label="font-family:serif" note="Switches to the serif stack.">
        <p className="font-family:serif" style={frame}>
          serif text
        </p>
      </DemoSection>
      <DemoSection label="font-family:mono" note="Switches to the monospace stack.">
        <p className="font-family:mono" style={frame}>
          monospaced text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontStyleDemo() {
  return (
    <DemoCanvas title="font-style" intro="Toggles between upright and slanted glyphs.">
      <DemoSection label="font-style:normal" note="Upright glyphs (the default).">
        <p className="font-style:normal" style={frame}>
          normal text
        </p>
      </DemoSection>
      <DemoSection label="font-style:italic" note="True italic glyphs where the font provides them.">
        <p className="font-style:italic" style={frame}>
          italic text
        </p>
      </DemoSection>
      <DemoSection label="font-style:oblique" note="Slanted glyphs, synthesized if no italic face exists.">
        <p className="font-style:oblique" style={frame}>
          oblique text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontStretchDemo() {
  return (
    <DemoCanvas title="font-stretch" intro="Selects a wider or narrower face on variable/multi-width fonts.">
      <DemoSection label="font-stretch:condensed" note="Narrows glyphs on supporting faces.">
        <p className="font-stretch:condensed" style={frame}>
          condensed text
        </p>
      </DemoSection>
      <DemoSection label="font-stretch:normal" note="The default width.">
        <p className="font-stretch:normal" style={frame}>
          normal width text
        </p>
      </DemoSection>
      <DemoSection label="font-stretch:expanded" note="Widens glyphs on supporting faces.">
        <p className="font-stretch:expanded" style={frame}>
          expanded text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantNumericDemo() {
  return (
    <DemoCanvas title="font-variant-numeric" intro="Controls numeric glyph variants (font support required).">
      <DemoSection label="font-variant-numeric:tabular-nums" note="Equal-width digits for aligned columns.">
        <p className="font-variant-numeric:tabular-nums" style={{ ...frame, fontFamily: "ui-monospace, monospace" }}>
          1234567890
        </p>
      </DemoSection>
      <DemoSection label="font-variant-numeric:oldstyle-nums" note="Text figures that vary in height and dip below the baseline.">
        <p className="font-variant-numeric:oldstyle-nums" style={frame}>
          0123456789
        </p>
      </DemoSection>
      <DemoSection label="font-variant-numeric:slashed-zero" note="Renders the zero with a slash.">
        <p className="font-variant-numeric:slashed-zero" style={frame}>
          0 vs O
        </p>
      </DemoSection>
      <DemoSection label="font-variant-numeric:diagonal-fractions" note="Renders number/number runs as diagonal fractions.">
        <p className="font-variant-numeric:diagonal-fractions" style={frame}>
          1/2 3/4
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
      <DemoSection label="font-variant:all-small-caps" note="Renders both upper- and lowercase as small capitals.">
        <p className="font-variant:all-small-caps" style={frame}>
          All Small Caps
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
    <DemoCanvas title="font-smoothing" intro="Hints the glyph rendering mode (WebKit/Firefox; effect varies by platform).">
      <DemoSection label="font-smoothing:antialiased" note="Requests lighter antialiased rendering.">
        <p className="font-smoothing:antialiased" style={frame}>
          antialiased text
        </p>
      </DemoSection>
      <DemoSection label="font-smoothing:subpixel-antialiased" note="Requests subpixel antialiasing.">
        <p className="font-smoothing:subpixel-antialiased" style={frame}>
          subpixel-smoothed text
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontFeatureSettingsDemo() {
  return (
    <DemoCanvas title="font-feature-settings" intro="Low-level OpenType feature control via four-letter feature tags.">
      <DemoSection label="font-feature:[liga_1]" note="Enables standard ligatures.">
        <p className="font-feature:[liga_1]" style={frame}>
          office film ligatures
        </p>
      </DemoSection>
      <DemoSection label="font-feature:[smcp]" note="Enables the small-caps feature.">
        <p className="font-feature:[smcp]" style={frame}>
          small caps feature
        </p>
      </DemoSection>
      <DemoSection label="font-feature:[tnum]" note="Enables tabular (equal-width) figures.">
        <p className="font-feature:[tnum]" style={{ ...frame, fontFamily: "ui-monospace, monospace" }}>
          1234567890
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontSynthesisDemo() {
  return (
    <DemoCanvas title="font-synthesis" intro="Controls whether the browser may fake bold, italic, small-caps, or sub/superscript when the font lacks a real face.">
      <DemoSection label="font-synthesis:none" note="Forbids all faux styling — bold/italic only render if the font ships those faces.">
        <p className="font-synthesis:none font-weight:700" style={{ ...frame, fontStyle: "italic" }}>
          no synthesized bold/italic
        </p>
      </DemoSection>
      <DemoSection label="font-synthesis:weight" note="Allows only synthesized weight; faux italic stays off.">
        <p className="font-synthesis:weight font-weight:700" style={{ ...frame, fontStyle: "italic" }}>
          synthesized weight only
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantCapsDemo() {
  return (
    <DemoCanvas title="font-variant-caps" intro="The capitals longhand of font-variant — small-caps, petite-caps, unicase, titling-caps (font support required).">
      <DemoSection label="font-variant-caps:small-caps" note="Lowercase letters render as small capitals.">
        <p className="font-variant-caps:small-caps" style={frame}>
          Small Caps Heading
        </p>
      </DemoSection>
      <DemoSection label="font-variant-caps:all-small-caps" note="Both upper- and lowercase render as small capitals.">
        <p className="font-variant-caps:all-small-caps" style={frame}>
          All Small Caps
        </p>
      </DemoSection>
      <DemoSection label="font-variant-caps:titling-caps" note="Capital forms designed for all-caps titling.">
        <p className="font-variant-caps:titling-caps" style={frame}>
          TITLING CAPS
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantLigaturesDemo() {
  return (
    <DemoCanvas title="font-variant-ligatures" intro="The ligatures longhand of font-variant — toggle common / discretionary / historical / contextual ligatures.">
      <DemoSection label="font-variant-ligatures:none" note="Disables all ligatures — fi / fl render as separate glyphs.">
        <p className="font-variant-ligatures:none" style={frame}>
          office film waffle
        </p>
      </DemoSection>
      <DemoSection label="font-variant-ligatures:common-ligatures" note="Enables the standard ligatures (fi, fl, ffi…).">
        <p className="font-variant-ligatures:common-ligatures" style={frame}>
          office film waffle
        </p>
      </DemoSection>
      <DemoSection label="font-variant-ligatures:[common-ligatures_no-contextual]" note="Combine toggles via [a_b].">
        <p className="font-variant-ligatures:[common-ligatures_no-contextual]" style={frame}>
          office film waffle
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantEastAsianDemo() {
  return (
    <DemoCanvas title="font-variant-east-asian" intro="The CJK longhand of font-variant — glyph forms (jis78…jis04, simplified, traditional) and widths (full-width, proportional-width). CJK font required.">
      <DemoSection label="font-variant-east-asian:traditional" note="Requests traditional CJK glyph forms.">
        <p className="font-variant-east-asian:traditional" style={frame}>
          化 国 図 — 伝統字形
        </p>
      </DemoSection>
      <DemoSection label="font-variant-east-asian:full-width" note="Requests full-width forms for Latin glyphs.">
        <p className="font-variant-east-asian:full-width" style={frame}>
          ABC 123 full-width
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantAlternatesDemo() {
  return (
    <DemoCanvas title="font-variant-alternates" intro="The alternates longhand of font-variant — historical-forms, plus functional values (stylistic(), styleset(), …) via [ ]. Font support required.">
      <DemoSection label="font-variant-alternates:historical-forms" note="Requests historical glyph forms where the font provides them.">
        <p className="font-variant-alternates:historical-forms" style={frame}>
          historical forms
        </p>
      </DemoSection>
      <DemoSection label="font-variant-alternates:[styleset(my-set)]" note="A functional value selecting a named stylistic set.">
        <p className="font-variant-alternates:[styleset(my-set)]" style={frame}>
          styleset alternates
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariantPositionDemo() {
  return (
    <DemoCanvas title="font-variant-position" intro="The position longhand of font-variant — sub / super render real subscript/superscript glyphs (no size or baseline hack).">
      <DemoSection label="font-variant-position:sub" note="Subscript glyphs from the font, kept on the line.">
        <p className="font-variant-position:sub" style={frame}>
          H2O (subscript)
        </p>
      </DemoSection>
      <DemoSection label="font-variant-position:super" note="Superscript glyphs from the font.">
        <p className="font-variant-position:super" style={frame}>
          x2 (superscript)
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontVariationSettingsDemo() {
  return (
    <DemoCanvas title="font-variation-settings" intro="Low-level variable-font axis control via four-letter axis tags. `font-variation:` → font-variation-settings (mirrors font-feature). Axis tags written unquoted in [ ], e.g. [wght_700].">
      <DemoSection label="font-variation:[wght_300]" note="Sets the weight axis low (thin) on a variable font.">
        <p className="font-variation:[wght_300]" style={frame}>
          variable weight 300
        </p>
      </DemoSection>
      <DemoSection label="font-variation:[wght_700]" note="Sets the weight axis high (bold) on a variable font.">
        <p className="font-variation:[wght_700]" style={frame}>
          variable weight 700
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontKerningDemo() {
  return (
    <DemoCanvas title="font-kerning" intro="Whether to apply the font's kerning pairs — auto (UA decides), normal (on), none (off).">
      <DemoSection label="font-kerning:none" note="Kerning pairs disabled — wider gaps between pairs like AV / To.">
        <p className="font-kerning:none" style={{ ...frame, fontSize: 28 }}>
          AVATAR To Wave
        </p>
      </DemoSection>
      <DemoSection label="font-kerning:normal" note="Kerning pairs applied — tighter, designed spacing.">
        <p className="font-kerning:normal" style={{ ...frame, fontSize: 28 }}>
          AVATAR To Wave
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontOpticalSizingDemo() {
  return (
    <DemoCanvas title="font-optical-sizing" intro="Whether a variable font with an `opsz` axis adjusts its design for the rendered size — auto (on) or none (off).">
      <DemoSection label="font-optical-sizing:auto" note="Lets the font adapt its optical design to the size (default).">
        <p className="font-optical-sizing:auto" style={{ ...frame, fontSize: 32 }}>
          Optical sizing auto
        </p>
      </DemoSection>
      <DemoSection label="font-optical-sizing:none" note="Disables optical-size adaptation.">
        <p className="font-optical-sizing:none" style={{ ...frame, fontSize: 32 }}>
          Optical sizing none
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontSizeAdjustDemo() {
  return (
    <DemoCanvas title="font-size-adjust" intro="Preserves the apparent x-height across font fallbacks: a bare number sets the aspect ratio; a metric pair via [ ] picks the metric. none disables it.">
      <DemoSection label="font-size-adjust:0.5" note="Holds the x-height to 0.5× the font-size even if the family falls back.">
        <p className="font-size-adjust:0.5" style={{ ...frame, fontFamily: "Times, serif" }}>
          x-height held at 0.5
        </p>
      </DemoSection>
      <DemoSection label="font-size-adjust:none" note="No adjustment — fallbacks keep their own x-height.">
        <p className="font-size-adjust:none" style={{ ...frame, fontFamily: "Times, serif" }}>
          unadjusted fallback
        </p>
      </DemoSection>
    </DemoCanvas>
  );
}
