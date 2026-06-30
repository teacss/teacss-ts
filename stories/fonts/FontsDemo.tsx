import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, ruleFrame, ruleMono, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

type FontDemoRow = {
  className: string;
  guidance: ReactNode;
  sample: ReactNode;
  sampleClassName?: string;
  style?: CSSProperties;
};

const frame: CSSProperties = { ...ruleFrame, padding: 8, margin: 0 };
const sampleStyle: CSSProperties = { ...frame, minWidth: 180, boxSizing: "border-box" };
const exampleGrid: CSSProperties = { ...rulePreviewRow, gap: 12 };
const numericSample: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" };

function FontSample({ row }: { row: FontDemoRow }) {
  return (
    <p className={row.sampleClassName ?? row.className} style={{ ...sampleStyle, ...row.style }}>
      <code style={{ display: "block", marginBottom: 4, color: "#7c3aed", fontFamily: ruleMono, fontSize: 12 }}>{row.className}</code>
      {row.sample}
    </p>
  );
}

function FontGuidedDemo({ title, intro, label, note, rows }: { title: string; intro: ReactNode; label: string; note: ReactNode; rows: readonly FontDemoRow[] }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <DemoSection label={label} note={note}>
        <div style={ruleStack}>
          <RuleGuidanceTable rows={rows} anchorPrefix={`fonts-${title}`} />
          <div style={exampleGrid}>
            {rows.map((row) => (
              <FontSample key={row.className} row={row} />
            ))}
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function FontSizeDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-size:1x", guidance: "Use for tiny captions, dense metadata, and compact support labels.", sample: "tiny text", style: { fontSize: "var(--font-size-1x)" } },
    { className: "font-size:3x", guidance: "Use for default body copy or short UI labels that should read comfortably.", sample: "body text", style: { fontSize: "var(--font-size-3x)" } },
    { className: "font-size:6x", guidance: "Use for section headings and prominent labels inside a content surface.", sample: "heading text", style: { fontSize: "var(--font-size-6x)" } },
    { className: "font-size:9x", guidance: "Use sparingly for display text, empty states, or major page headings.", sample: "display", style: { fontSize: "var(--font-size-9x)" } },
  ];
  return <FontGuidedDemo title="font-size" intro="Font size steps through the type scale." label="font-size:" note="Pick a scale step that matches the text role, then let layout handle surrounding space." rows={rows} />;
}

export function FontWeightDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-weight:1x", guidance: "Use for delicate display treatments where low contrast is intentional.", sample: "thin text", style: { fontWeight: "var(--font-weight-1x)" } },
    { className: "font-weight:normal", guidance: "Use for normal reading text and most unaccented interface copy.", sample: "normal text", style: { fontWeight: "normal" } },
    { className: "font-weight:bold", guidance: "Use for emphasis, active navigation items, and strong labels.", sample: "bold text", style: { fontWeight: "bold" } },
    { className: "font-weight:9x", guidance: "Use for the strongest display emphasis when the typeface supports it.", sample: "black text", style: { fontWeight: "var(--font-weight-9x)" } },
  ];
  return <FontGuidedDemo title="font-weight" intro="Font weight controls glyph stroke weight." label="font-weight:" note="Use weight to establish hierarchy without changing the text size." rows={rows} />;
}

export function FontFamilyDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-family:sans", guidance: "Use for the default application UI and most interface copy.", sample: "sans-serif text", style: { fontFamily: "var(--font-family-sans)" } },
    { className: "font-family:serif", guidance: "Use when editorial or long-form content benefits from a serif voice.", sample: "serif text", style: { fontFamily: "serif" } },
    { className: "font-family:mono", guidance: "Use for code, tokens, tabular data, and values that need fixed-width glyphs.", sample: "monospaced text", style: { fontFamily: "var(--font-family-mono)" } },
  ];
  return <FontGuidedDemo title="font-family" intro="Font family switches between configured font stacks." label="font-family:" note="Choose the stack by content role, not decoration alone." rows={rows} />;
}

export function FontStyleDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-style:normal", guidance: "Use for ordinary upright text.", sample: "normal text", style: { fontStyle: "normal" } },
    { className: "font-style:italic", guidance: "Use for semantic emphasis, citations, or editorial voice shifts.", sample: "italic text", style: { fontStyle: "italic" } },
    { className: "font-style:oblique", guidance: "Use when a slanted style is needed and true italics are not required.", sample: "oblique text", style: { fontStyle: "oblique" } },
  ];
  return <FontGuidedDemo title="font-style" intro="Font style toggles upright and slanted glyphs." label="font-style:" note="Use style for semantic emphasis or a controlled typographic voice." rows={rows} />;
}

export function FontStretchDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-stretch:condensed", guidance: "Use on supporting variable or multi-width faces when text must fit tighter space.", sample: "condensed text", style: { fontStretch: "condensed" } },
    { className: "font-stretch:normal", guidance: "Use for the typeface's default glyph width.", sample: "normal width text", style: { fontStretch: "normal" } },
    { className: "font-stretch:expanded", guidance: "Use on supporting faces when headings or labels need a wider presence.", sample: "expanded text", style: { fontStretch: "expanded" } },
  ];
  return <FontGuidedDemo title="font-stretch" intro="Font stretch selects a wider or narrower face when the font supports it." label="font-stretch:" note="Use stretch only when the chosen font family actually exposes width variants." rows={rows} />;
}

export function FontVariantNumericDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-numeric:tabular-nums", guidance: "Use for prices, counts, times, and columns where digits must align.", sample: "1234567890", style: { ...numericSample, fontVariantNumeric: "tabular-nums" } },
    { className: "font-variant-numeric:oldstyle-nums", guidance: "Use for editorial text where numerals should blend into lowercase rhythm.", sample: "0123456789", style: { fontVariantNumeric: "oldstyle-nums" } },
    { className: "font-variant-numeric:slashed-zero", guidance: "Use when zero can be confused with O in codes or identifiers.", sample: "0 vs O", style: { fontVariantNumeric: "slashed-zero" } },
    { className: "font-variant-numeric:diagonal-fractions", guidance: "Use for compact fractions when the font provides fraction glyph behavior.", sample: "1/2 3/4", style: { fontVariantNumeric: "diagonal-fractions" } },
  ];
  return <FontGuidedDemo title="font-variant-numeric" intro="Font variant numeric controls number-specific OpenType features." label="font-variant-numeric:" note="Numeric variants are most useful for alignment, data readability, and editorial figure style." rows={rows} />;
}

export function FontVariantDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant:small-caps", guidance: "Use for compact headings or labels that should feel typographic without full uppercase.", sample: "Small Caps Heading", style: { fontVariant: "small-caps" } },
    { className: "font-variant:all-small-caps", guidance: "Use when both uppercase and lowercase text should normalize to small capitals.", sample: "All Small Caps", style: { fontVariant: "all-small-caps" } },
    { className: "font-variant:[small-caps_tabular-nums]", guidance: "Use bracketed combinations when caps and numeric behavior must be set together.", sample: "Total 1234567890", style: { ...numericSample, fontVariant: "small-caps tabular-nums" } },
  ];
  return <FontGuidedDemo title="font-variant" intro="Font variant is the shorthand for caps, ligatures, numeric variants, and more." label="font-variant:" note="Use the shorthand when multiple font variant behaviors should travel as one class." rows={rows} />;
}

export function FontSmoothingDemo() {
  const antialiased = { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" } as CSSProperties;
  const subpixel = { WebkitFontSmoothing: "auto", MozOsxFontSmoothing: "auto" } as CSSProperties;
  const rows: FontDemoRow[] = [
    { className: "font-smoothing:antialiased", guidance: "Use when the platform should render text with lighter grayscale smoothing.", sample: "antialiased text", style: antialiased },
    { className: "font-smoothing:subpixel-antialiased", guidance: "Use to request the platform default subpixel smoothing behavior where supported.", sample: "subpixel-smoothed text", style: subpixel },
  ];
  return <FontGuidedDemo title="font-smoothing" intro="Font smoothing hints platform glyph rendering." label="font-smoothing:" note="The effect is browser and operating-system dependent, so use it sparingly." rows={rows} />;
}

export function FontFeatureSettingsDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-feature:[liga_1]", guidance: "Use for low-level control when a named feature such as standard ligatures must be forced on.", sample: "office film ligatures", style: { fontFeatureSettings: '"liga" 1' } },
    { className: "font-feature:[smcp]", guidance: "Use a four-letter OpenType tag when no higher-level utility expresses the feature.", sample: "small caps feature", style: { fontFeatureSettings: '"smcp"' } },
    { className: "font-feature:[tnum]", guidance: "Use tabular-number feature tags for precise data alignment when needed.", sample: "1234567890", style: { ...numericSample, fontFeatureSettings: '"tnum"' } },
  ];
  return <FontGuidedDemo title="font-feature-settings" intro="Font feature settings exposes low-level OpenType feature tags." label="font-feature:" note="Prefer higher-level font-variant utilities when they exist; use feature tags for precise OpenType control." rows={rows} />;
}

export function FontSynthesisDemo() {
  const rows: FontDemoRow[] = [
    {
      className: "font-synthesis:none",
      sampleClassName: "font-synthesis:none font-weight:700",
      guidance: "Use when faux bold, italic, small-caps, subscript, or superscript would harm typographic quality.",
      sample: "no synthesized bold or italic",
      style: { fontSynthesis: "none", fontWeight: 700, fontStyle: "italic" },
    },
    { className: "font-synthesis:weight", sampleClassName: "font-synthesis:weight font-weight:700", guidance: "Use when synthesized weight is acceptable but other synthesized styles should stay off.", sample: "synthesized weight only", style: { fontSynthesis: "weight", fontWeight: 700, fontStyle: "italic" } },
  ];
  return <FontGuidedDemo title="font-synthesis" intro="Font synthesis controls whether the browser may fake missing font faces." label="font-synthesis:" note="Use it to prevent low-quality faux faces when type fidelity matters." rows={rows} />;
}

export function FontVariantCapsDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-caps:small-caps", guidance: "Use for typographic labels where lowercase should render as small capitals.", sample: "Small Caps Heading", style: { fontVariantCaps: "small-caps" } },
    { className: "font-variant-caps:all-small-caps", guidance: "Use when all letters, including existing capitals, should render as small capitals.", sample: "All Small Caps", style: { fontVariantCaps: "all-small-caps" } },
    { className: "font-variant-caps:titling-caps", guidance: "Use for all-caps display text when the font provides titling capitals.", sample: "TITLING CAPS", style: { fontVariantCaps: "titling-caps" } },
  ];
  return <FontGuidedDemo title="font-variant-caps" intro="Font variant caps controls capital glyph forms." label="font-variant-caps:" note="Caps variants depend on font support and should be chosen for text role." rows={rows} />;
}

export function FontVariantLigaturesDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-ligatures:none", guidance: "Use when exact character shapes matter and ligatures would obscure them.", sample: "office film waffle", style: { fontVariantLigatures: "none" } },
    { className: "font-variant-ligatures:common-ligatures", guidance: "Use for polished reading text where standard ligatures improve glyph rhythm.", sample: "office film waffle", style: { fontVariantLigatures: "common-ligatures" } },
    { className: "font-variant-ligatures:[common-ligatures_no-contextual]", guidance: "Use bracketed combinations when multiple ligature toggles need one class.", sample: "office film waffle", style: { fontVariantLigatures: "common-ligatures no-contextual" } },
  ];
  return <FontGuidedDemo title="font-variant-ligatures" intro="Font variant ligatures toggles common, discretionary, historical, and contextual ligatures." label="font-variant-ligatures:" note="Ligature controls are most useful for balancing readability with exact text recognition." rows={rows} />;
}

export function FontVariantEastAsianDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-east-asian:traditional", guidance: "Use for CJK content that should request traditional glyph forms from a supporting font.", sample: "traditional CJK glyph forms", style: { fontVariantEastAsian: "traditional" } },
    { className: "font-variant-east-asian:full-width", guidance: "Use when Latin glyphs should occupy full-width East Asian character cells.", sample: "ABC 123 full-width", style: { fontVariantEastAsian: "full-width" } },
  ];
  return <FontGuidedDemo title="font-variant-east-asian" intro="Font variant east Asian controls CJK glyph forms and widths." label="font-variant-east-asian:" note="These variants only show when the active font supports the requested glyph form." rows={rows} />;
}

export function FontVariantAlternatesDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-alternates:historical-forms", guidance: "Use when historical glyph forms are part of the typographic voice and the font provides them.", sample: "historical forms", style: { fontVariantAlternates: "historical-forms" } },
    { className: "font-variant-alternates:[styleset(my-set)]", guidance: "Use a bracketed functional value to select a named stylistic set.", sample: "styleset alternates", style: { fontVariantAlternates: "styleset(my-set)" } },
  ];
  return <FontGuidedDemo title="font-variant-alternates" intro="Font variant alternates selects alternate glyph forms and stylistic sets." label="font-variant-alternates:" note="Use alternates only when the chosen typeface exposes the requested glyph set." rows={rows} />;
}

export function FontVariantPositionDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variant-position:sub", guidance: "Use for real subscript glyphs when the font supports them, without baseline hacks.", sample: "H2O subscript", style: { fontVariantPosition: "sub" } },
    { className: "font-variant-position:super", guidance: "Use for real superscript glyphs when the font provides a designed form.", sample: "x2 superscript", style: { fontVariantPosition: "super" } },
  ];
  return <FontGuidedDemo title="font-variant-position" intro="Font variant position requests real subscript or superscript glyphs." label="font-variant-position:" note="Use this when semantic sub/superscript should be handled by the font itself." rows={rows} />;
}

export function FontVariationSettingsDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-variation:[wght_300]", guidance: "Use for low-level variable-font axis control when a higher-level utility is not enough.", sample: "variable weight 300", style: { fontVariationSettings: '"wght" 300' } },
    { className: "font-variation:[wght_700]", guidance: "Use a heavier variable-font axis setting for strong labels or headings.", sample: "variable weight 700", style: { fontVariationSettings: '"wght" 700' } },
  ];
  return <FontGuidedDemo title="font-variation-settings" intro="Font variation settings controls low-level variable-font axes." label="font-variation:" note="Prefer higher-level size, weight, or stretch classes when they express the same intent." rows={rows} />;
}

export function FontKerningDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-kerning:none", guidance: "Use when exact glyph spacing is needed and kerning pairs should be disabled.", sample: "AVATAR To Wave", style: { fontKerning: "none", fontSize: 28 } },
    { className: "font-kerning:normal", guidance: "Use for designed pair spacing in polished headings and reading text.", sample: "AVATAR To Wave", style: { fontKerning: "normal", fontSize: 28 } },
  ];
  return <FontGuidedDemo title="font-kerning" intro="Font kerning controls whether the font's kerning pairs are applied." label="font-kerning:" note="Kerning differences are easiest to see in large text with pairs such as AV or To." rows={rows} />;
}

export function FontOpticalSizingDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-optical-sizing:auto", guidance: "Use to let supporting variable fonts adapt their design to the rendered size.", sample: "Optical sizing auto", style: { fontOpticalSizing: "auto", fontSize: 32 } },
    { className: "font-optical-sizing:none", guidance: "Use when optical-size adaptation would make a comparison or layout inconsistent.", sample: "Optical sizing none", style: { fontOpticalSizing: "none", fontSize: 32 } },
  ];
  return <FontGuidedDemo title="font-optical-sizing" intro="Font optical sizing controls whether a variable font adapts to the rendered size." label="font-optical-sizing:" note="The effect depends on fonts with an optical-size axis." rows={rows} />;
}

export function FontSizeAdjustDemo() {
  const rows: FontDemoRow[] = [
    { className: "font-size-adjust:0.5", guidance: "Use to hold apparent x-height across fallback fonts when font families may change.", sample: "x-height held at 0.5", style: { fontFamily: "Times, serif", fontSizeAdjust: "0.5" } },
    { className: "font-size-adjust:none", guidance: "Use when fallback fonts should keep their natural proportions.", sample: "unadjusted fallback", style: { fontFamily: "Times, serif", fontSizeAdjust: "none" } },
  ];
  return <FontGuidedDemo title="font-size-adjust" intro="Font size adjust preserves apparent x-height across font fallbacks." label="font-size-adjust:" note="Use it when fallback font metrics need to stay visually closer to the intended face." rows={rows} />;
}
