import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGrid as exampleGrid } from "../_shared/DemoPrimitives";
import { GeneratedRuleGuidanceSection } from "../_shared/GeneratedRuleGuidanceSection";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { ruleFrame, ruleMono } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

type FontSampleRow = {
  className: string;
  sample: ReactNode;
  sampleClassName?: string;
  style?: CSSProperties;
};

const fontsTable = tables.fonts as GeneratedVocabTable;
const frame: CSSProperties = { ...ruleFrame, padding: 8, margin: 0 };
const sampleStyle: CSSProperties = { ...frame, minWidth: 180, boxSizing: "border-box" };
const numericSample: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" };

function fontSizeGuidance(value: string) {
  if (/^[1-9]x$/.test(value)) return `Uses TeaCSS type scale step ${value}; larger steps create stronger text hierarchy.`;
  if (value === "larger" || value === "smaller") return `Sizes text ${value} relative to the parent element.`;
  return `Uses the CSS absolute-size keyword ${value}.`;
}

function fontWeightGuidance(value: string) {
  if (/^[1-9]x$/.test(value)) return `Uses TeaCSS font-weight scale step ${value}.`;
  if (value === "normal") return "Uses normal reading weight, equivalent to CSS 400.";
  if (value === "bold") return "Uses strong text weight, equivalent to CSS 700.";
  return `Uses the relative CSS weight keyword ${value}.`;
}

function fontFamilyGuidance(value: string) {
  if (value === "sans" || value === "ui-sans-serif" || value === "system-ui") return "Use for application UI and ordinary interface copy.";
  if (value === "serif" || value === "ui-serif") return "Use when editorial text benefits from a serif voice.";
  if (value === "mono" || value === "monospace" || value === "ui-monospace") return "Use for code, tokens, tabular data, and aligned values.";
  if (value === "classic") return "Uses TeaCSS's configured classic text stack.";
  if (value === "sans-serif") return "Uses the browser's generic sans-serif fallback family.";
  return `Uses the CSS generic or UI font family ${value}.`;
}

function fontStyleGuidance(value: string) {
  if (value === "normal") return "Uses ordinary upright text.";
  if (value === "italic") return "Requests a true italic face for semantic emphasis or citations.";
  return "Requests an oblique slanted face when true italics are not required.";
}

function fontStretchGuidance(value: string) {
  if (value === "normal") return "Uses the typeface's default glyph width.";
  const cascade = cascadeGuidance("font-stretch", value);
  if (cascade) return cascade;
  if (value.includes("condensed")) return `Requests the ${value} width face when the font supports condensed widths.`;
  return `Requests the ${value} width face when the font supports expanded widths.`;
}

function fontVariantNumericGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-numeric", value);
  if (cascade) return cascade;
  if (value === "normal-nums") return "Uses the font's normal numeric glyph behavior.";
  if (value === "ordinal-nums") return "Requests ordinal markers, such as the small letters in 1st or 2nd.";
  if (value === "slashed-zero") return "Adds a slash to zero when the font supports it, helping distinguish 0 from O.";
  if (value === "lining-nums") return "Uses numbers aligned to capital-letter height.";
  if (value === "oldstyle-nums") return "Uses numbers with ascenders and descenders that blend into running text.";
  if (value === "proportional-nums") return "Lets each digit use its natural width.";
  if (value === "tabular-nums") return "Makes every digit the same width for aligned prices, counts, and times.";
  return `Requests ${value.replace("-", " ")} OpenType numeric behavior.`;
}

function fontVariantCapsGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-caps", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the font's normal capital and lowercase glyphs.";
  if (value === "small-caps") return "Renders lowercase letters as small capitals when the font supports them.";
  if (value === "all-small-caps") return "Renders both lowercase and uppercase letters as small capitals.";
  if (value === "petite-caps" || value === "all-petite-caps") return "Requests petite-cap glyphs, usually smaller than small caps.";
  if (value === "unicase") return "Requests a mixed single-case design where supported.";
  return "Requests titling capitals for display text when the font provides them.";
}

function fontVariantLigaturesGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-ligatures", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the browser and font defaults for ligatures.";
  if (value === "none") return "Disables ligatures when exact character shapes matter.";
  if (value.startsWith("no-")) return `Disables ${value.slice(3).replace("-", " ")}.`;
  return `Enables ${value.replace("-", " ")} when the font provides those OpenType ligatures.`;
}

function fontVariantEastAsianGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-east-asian", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the font's normal East Asian glyph behavior.";
  if (value.startsWith("jis")) return `Requests the ${value.toUpperCase()} Japanese glyph standard.`;
  if (value === "simplified" || value === "traditional") return `Requests ${value} CJK glyph forms when the font supports them.`;
  if (value === "full-width" || value === "proportional-width") return `Requests ${value.replace("-", " ")} glyph width behavior.`;
  return "Requests ruby glyph forms for small annotation text when supported.";
}

function fontVariantAlternatesGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-alternates", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the default glyph forms.";
  if (value === "historical-forms") return "Requests historical glyph forms when they are part of the typographic voice.";
  return "Uses a bracketed functional OpenType alternate such as a named stylistic set.";
}

function fontVariantPositionGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-position", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses normal baseline text.";
  if (value === "sub") return "Requests designed subscript glyphs instead of shrinking and moving text manually.";
  return "Requests designed superscript glyphs instead of shrinking and moving text manually.";
}

function fontSmoothingGuidance(value: string) {
  if (value === "antialiased") return "Requests lighter grayscale font smoothing on platforms that support it.";
  return "Requests the platform default subpixel antialiasing behavior where supported.";
}

function fontSynthesisGuidance(value: string) {
  const cascade = cascadeGuidance("font-synthesis", value);
  if (cascade) return cascade;
  if (value === "none") return "Prevents the browser from faking missing bold, italic, small-caps, subscript, or superscript faces.";
  return `Allows the browser to synthesize missing ${value} faces when the real font face is unavailable.`;
}

function fontFeatureGuidance(value: string) {
  if (value === "normal") return "Uses normal OpenType feature settings.";
  if (value === "[liga_1]") return "Forces the standard ligature OpenType feature on.";
  if (value === "[smcp]") return "Requests the small-caps OpenType feature by tag.";
  return "Requests tabular-number OpenType behavior by feature tag.";
}

function fontVariationGuidance(value: string) {
  if (value === "normal") return "Uses the font's normal variable-axis settings.";
  if (value === "[wght_300]") return "Sets the variable font weight axis to a lighter 300 value.";
  if (value === "[wght_700]") return "Sets the variable font weight axis to a strong 700 value.";
  return "Sets the optical-size variable font axis to 48 when the font exposes it.";
}

function fontKerningGuidance(value: string) {
  const cascade = cascadeGuidance("font-kerning", value);
  if (cascade) return cascade;
  if (value === "auto") return "Lets the browser decide whether kerning should be applied.";
  if (value === "normal") return "Uses designed kerning pairs for polished headings and reading text.";
  return "Disables font kerning pairs for exact glyph spacing.";
}

function fontOpticalSizingGuidance(value: string) {
  const cascade = cascadeGuidance("font-optical-sizing", value);
  if (cascade) return cascade;
  if (value === "auto") return "Lets supporting variable fonts adapt their design to the rendered size.";
  return "Disables automatic optical-size adaptation.";
}

function fontSizeAdjustGuidance(value: string) {
  if (value === "none") return "Lets fallback fonts keep their natural x-height and proportions.";
  if (value === "from-font") return "Uses the x-height metric from the selected font when available.";
  if (value.startsWith("[")) return "Uses an explicit metric name and ratio for fallback font matching.";
  return `Keeps apparent x-height closer to the intended font by using a ${value} ratio.`;
}

function FontSample({ row }: { row: FontSampleRow }) {
  return (
    <p className={row.sampleClassName ?? row.className} style={{ ...sampleStyle, ...row.style }}>
      <code style={{ display: "block", marginBottom: 4, color: "#7c3aed", fontFamily: ruleMono, fontSize: 12 }}>{row.className}</code>
      {row.sample}
    </p>
  );
}

function FontGuidedDemo({ title, intro, property, label, note, guidance, samples }: { title: string; intro: ReactNode; property: string; label: string; note: ReactNode; guidance: (value: string, className: string) => ReactNode; samples: readonly FontSampleRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <GeneratedRuleGuidanceSection table={fontsTable} property={property} label={label} note={note} guidance={guidance} anchorPrefix={`fonts-${title}`}>
        <div style={exampleGrid}>
          {samples.map((row) => (
            <FontSample key={row.className} row={row} />
          ))}
        </div>
      </GeneratedRuleGuidanceSection>
    </DemoCanvas>
  );
}

export function FontSizeDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-size:1x", sample: "tiny text", style: { fontSize: "var(--font-size-1x)" } },
    { className: "font-size:3x", sample: "body text", style: { fontSize: "var(--font-size-3x)" } },
    { className: "font-size:6x", sample: "heading text", style: { fontSize: "var(--font-size-6x)" } },
    { className: "font-size:9x", sample: "display", style: { fontSize: "var(--font-size-9x)" } },
  ];
  return <FontGuidedDemo title="font-size" intro="Font size steps through the type scale and CSS keyword sizes." property="font-size" label="font-size:" note="Pick a scale step or keyword that matches the text role, then let layout handle surrounding space." guidance={fontSizeGuidance} samples={samples} />;
}

export function FontWeightDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-weight:1x", sample: "thin text", style: { fontWeight: "var(--font-weight-1x)" } },
    { className: "font-weight:normal", sample: "normal text", style: { fontWeight: "normal" } },
    { className: "font-weight:bold", sample: "bold text", style: { fontWeight: "bold" } },
    { className: "font-weight:9x", sample: "black text", style: { fontWeight: "var(--font-weight-9x)" } },
  ];
  return <FontGuidedDemo title="font-weight" intro="Font weight controls glyph stroke weight." property="font-weight" label="font-weight:" note="Use weight to establish hierarchy without changing the text size." guidance={fontWeightGuidance} samples={samples} />;
}

export function FontFamilyDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-family:sans", sample: "sans-serif text", style: { fontFamily: "var(--font-family-sans)" } },
    { className: "font-family:serif", sample: "serif text", style: { fontFamily: "serif" } },
    { className: "font-family:mono", sample: "monospaced text", style: { fontFamily: "var(--font-family-mono)" } },
  ];
  return <FontGuidedDemo title="font-family" intro="Font family switches between configured stacks and CSS generic fallback families." property="font-family" label="font-family:" note="Choose the stack by content role, not decoration alone." guidance={fontFamilyGuidance} samples={samples} />;
}

export function FontStyleDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-style:normal", sample: "normal text", style: { fontStyle: "normal" } },
    { className: "font-style:italic", sample: "italic text", style: { fontStyle: "italic" } },
    { className: "font-style:oblique", sample: "oblique text", style: { fontStyle: "oblique" } },
  ];
  return <FontGuidedDemo title="font-style" intro="Font style toggles upright and slanted glyphs." property="font-style" label="font-style:" note="Use style for semantic emphasis or a controlled typographic voice." guidance={fontStyleGuidance} samples={samples} />;
}

export function FontStretchDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-stretch:condensed", sample: "condensed text", style: { fontStretch: "condensed" } },
    { className: "font-stretch:normal", sample: "normal width text", style: { fontStretch: "normal" } },
    { className: "font-stretch:expanded", sample: "expanded text", style: { fontStretch: "expanded" } },
  ];
  return <FontGuidedDemo title="font-stretch" intro="Font stretch selects a wider or narrower face when the font supports it." property="font-stretch" label="font-stretch:" note="Use stretch only when the chosen font family actually exposes width variants." guidance={fontStretchGuidance} samples={samples} />;
}

export function FontVariantNumericDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-numeric:tabular-nums", sample: "1234567890", style: { ...numericSample, fontVariantNumeric: "tabular-nums" } },
    { className: "font-variant-numeric:oldstyle-nums", sample: "0123456789", style: { fontVariantNumeric: "oldstyle-nums" } },
    { className: "font-variant-numeric:slashed-zero", sample: "0 vs O", style: { fontVariantNumeric: "slashed-zero" } },
    { className: "font-variant-numeric:diagonal-fractions", sample: "1/2 3/4", style: { fontVariantNumeric: "diagonal-fractions" } },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-numeric"
      intro="Font variant numeric controls number-specific OpenType features."
      property="font-variant-numeric"
      label="font-variant-numeric:"
      note="Numeric variants are most useful for alignment, data readability, and editorial figure style."
      guidance={fontVariantNumericGuidance}
      samples={samples}
    />
  );
}

export function FontSmoothingDemo() {
  const antialiased = { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" } as CSSProperties;
  const subpixel = { WebkitFontSmoothing: "auto", MozOsxFontSmoothing: "auto" } as CSSProperties;
  const samples: FontSampleRow[] = [
    { className: "font-smoothing:antialiased", sample: "antialiased text", style: antialiased },
    { className: "font-smoothing:subpixel-antialiased", sample: "subpixel-smoothed text", style: subpixel },
  ];
  return <FontGuidedDemo title="font-smoothing" intro="Font smoothing hints platform glyph rendering." property="font-smoothing" label="font-smoothing:" note="The effect is browser and operating-system dependent, so use it sparingly." guidance={fontSmoothingGuidance} samples={samples} />;
}

export function FontFeatureSettingsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-feature:[liga_1]", sample: "office film ligatures", style: { fontFeatureSettings: '"liga" 1' } },
    { className: "font-feature:[smcp]", sample: "small caps feature", style: { fontFeatureSettings: '"smcp"' } },
    { className: "font-feature:[tnum]", sample: "1234567890", style: { ...numericSample, fontFeatureSettings: '"tnum"' } },
  ];
  return (
    <FontGuidedDemo
      title="font-feature-settings"
      intro="Font feature settings exposes low-level OpenType feature tags."
      property="font-feature-settings"
      label="font-feature:"
      note="Prefer higher-level font-variant utilities when they exist; use feature tags for precise OpenType control."
      guidance={fontFeatureGuidance}
      samples={samples}
    />
  );
}

export function FontSynthesisDemo() {
  const samples: FontSampleRow[] = [
    {
      className: "font-synthesis:none",
      sampleClassName: "font-synthesis:none font-weight:700",
      sample: "no synthesized bold or italic",
      style: { fontSynthesis: "none", fontWeight: 700, fontStyle: "italic" },
    },
    {
      className: "font-synthesis:weight",
      sampleClassName: "font-synthesis:weight font-weight:700",
      sample: "synthesized weight only",
      style: { fontSynthesis: "weight", fontWeight: 700, fontStyle: "italic" },
    },
  ];
  return <FontGuidedDemo title="font-synthesis" intro="Font synthesis controls whether the browser may fake missing font faces." property="font-synthesis" label="font-synthesis:" note="Use it to prevent low-quality faux faces when type fidelity matters." guidance={fontSynthesisGuidance} samples={samples} />;
}

export function FontVariantCapsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-caps:small-caps", sample: "Small Caps Heading", style: { fontVariantCaps: "small-caps" } },
    { className: "font-variant-caps:all-small-caps", sample: "All Small Caps", style: { fontVariantCaps: "all-small-caps" } },
    { className: "font-variant-caps:titling-caps", sample: "TITLING CAPS", style: { fontVariantCaps: "titling-caps" } },
  ];
  return <FontGuidedDemo title="font-variant-caps" intro="Font variant caps controls capital glyph forms." property="font-variant-caps" label="font-variant-caps:" note="Caps variants depend on font support and should be chosen for text role." guidance={fontVariantCapsGuidance} samples={samples} />;
}

export function FontVariantLigaturesDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-ligatures:none", sample: "office film waffle", style: { fontVariantLigatures: "none" } },
    { className: "font-variant-ligatures:common-ligatures", sample: "office film waffle", style: { fontVariantLigatures: "common-ligatures" } },
    { className: "font-variant-ligatures:no-contextual", sample: "office film waffle", style: { fontVariantLigatures: "no-contextual" } },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-ligatures"
      intro="Font variant ligatures toggles common, discretionary, historical, and contextual ligatures."
      property="font-variant-ligatures"
      label="font-variant-ligatures:"
      note="Ligature controls are most useful for balancing readability with exact text recognition."
      guidance={fontVariantLigaturesGuidance}
      samples={samples}
    />
  );
}

export function FontVariantEastAsianDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-east-asian:traditional", sample: "traditional CJK glyph forms", style: { fontVariantEastAsian: "traditional" } },
    { className: "font-variant-east-asian:full-width", sample: "ABC 123 full-width", style: { fontVariantEastAsian: "full-width" } },
    { className: "font-variant-east-asian:ruby", sample: "ruby annotation forms", style: { fontVariantEastAsian: "ruby" } },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-east-asian"
      intro="Font variant east Asian controls CJK glyph forms and widths."
      property="font-variant-east-asian"
      label="font-variant-east-asian:"
      note="These variants only show when the active font supports the requested glyph form."
      guidance={fontVariantEastAsianGuidance}
      samples={samples}
    />
  );
}

export function FontVariantAlternatesDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-alternates:normal", sample: "default forms", style: { fontVariantAlternates: "normal" } },
    { className: "font-variant-alternates:historical-forms", sample: "historical forms", style: { fontVariantAlternates: "historical-forms" } },
    { className: "font-variant-alternates:[styleset(my-set)]", sample: "styleset alternates", style: { fontVariantAlternates: "styleset(my-set)" } },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-alternates"
      intro="Font variant alternates selects alternate glyph forms and stylistic sets."
      property="font-variant-alternates"
      label="font-variant-alternates:"
      note="Use alternates only when the chosen typeface exposes the requested glyph set."
      guidance={fontVariantAlternatesGuidance}
      samples={samples}
    />
  );
}

export function FontVariantPositionDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-position:normal", sample: "x2 normal baseline", style: { fontVariantPosition: "normal" } },
    { className: "font-variant-position:sub", sample: "H2O subscript", style: { fontVariantPosition: "sub" } },
    { className: "font-variant-position:super", sample: "x2 superscript", style: { fontVariantPosition: "super" } },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-position"
      intro="Font variant position requests real subscript or superscript glyphs."
      property="font-variant-position"
      label="font-variant-position:"
      note="Use this when semantic sub/superscript should be handled by the font itself."
      guidance={fontVariantPositionGuidance}
      samples={samples}
    />
  );
}

export function FontVariationSettingsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variation:normal", sample: "normal axes", style: { fontVariationSettings: "normal" } },
    { className: "font-variation:[wght_300]", sample: "variable weight 300", style: { fontVariationSettings: '"wght" 300' } },
    { className: "font-variation:[wght_700]", sample: "variable weight 700", style: { fontVariationSettings: '"wght" 700' } },
    { className: "font-variation:[opsz_48]", sample: "optical size 48", style: { fontVariationSettings: '"opsz" 48' } },
  ];
  return (
    <FontGuidedDemo
      title="font-variation-settings"
      intro="Font variation settings controls low-level variable-font axes."
      property="font-variation-settings"
      label="font-variation:"
      note="Prefer higher-level size, weight, or stretch classes when they express the same intent."
      guidance={fontVariationGuidance}
      samples={samples}
    />
  );
}

export function FontKerningDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-kerning:auto", sample: "AVATAR To Wave", style: { fontKerning: "auto", fontSize: 28 } },
    { className: "font-kerning:none", sample: "AVATAR To Wave", style: { fontKerning: "none", fontSize: 28 } },
    { className: "font-kerning:normal", sample: "AVATAR To Wave", style: { fontKerning: "normal", fontSize: 28 } },
  ];
  return <FontGuidedDemo title="font-kerning" intro="Font kerning controls whether the font's kerning pairs are applied." property="font-kerning" label="font-kerning:" note="Kerning differences are easiest to see in large text with pairs such as AV or To." guidance={fontKerningGuidance} samples={samples} />;
}

export function FontOpticalSizingDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-optical-sizing:auto", sample: "Optical sizing auto", style: { fontOpticalSizing: "auto", fontSize: 32 } },
    { className: "font-optical-sizing:none", sample: "Optical sizing none", style: { fontOpticalSizing: "none", fontSize: 32 } },
  ];
  return (
    <FontGuidedDemo title="font-optical-sizing" intro="Font optical sizing controls whether a variable font adapts to the rendered size." property="font-optical-sizing" label="font-optical-sizing:" note="The effect depends on fonts with an optical-size axis." guidance={fontOpticalSizingGuidance} samples={samples} />
  );
}

export function FontSizeAdjustDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-size-adjust:none", sample: "unadjusted fallback", style: { fontFamily: "Times, serif", fontSizeAdjust: "none" } },
    { className: "font-size-adjust:0.5", sample: "x-height held at 0.5", style: { fontFamily: "Times, serif", fontSizeAdjust: "0.5" } },
    { className: "font-size-adjust:from-font", sample: "metric from font", style: { fontFamily: "Times, serif", fontSizeAdjust: "from-font" } },
  ];
  return (
    <FontGuidedDemo
      title="font-size-adjust"
      intro="Font size adjust preserves apparent x-height across fallback fonts."
      property="font-size-adjust"
      label="font-size-adjust:"
      note="Use it when fallback font metrics need to stay visually closer to the intended face."
      guidance={fontSizeAdjustGuidance}
      samples={samples}
    />
  );
}
