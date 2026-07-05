import { globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid as exampleGrid } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrame, ruleMono } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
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

function fontWidthGuidance(value: string) {
  if (value === "normal") return "Uses the typeface's normal width face.";
  const cascade = cascadeGuidance("font-width", value);
  if (cascade) return cascade;
  if (value.startsWith("[")) return "Requests an explicit percentage width for variable fonts with a width axis.";
  if (value.includes("condensed")) return `Requests the ${value} width face using the CSS Fonts 4 standard property name.`;
  return `Requests the ${value} width face using the CSS Fonts 4 standard property name.`;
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

function fontVariantEmojiGuidance(value: string) {
  const cascade = cascadeGuidance("font-variant-emoji", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the browser and text defaults for emoji presentation.";
  if (value === "text") return "Prefers monochrome text presentation for emoji code points when available.";
  if (value === "emoji") return "Prefers colorful emoji presentation for emoji code points when available.";
  return "Uses Unicode variation rules instead of forcing text or emoji presentation.";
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

function fontSynthesisLonghandGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value === "none") return `Prevents synthetic ${property.replace("font-synthesis-", "").replace("-", " ")} faces.`;
  if (value === "oblique-only") return "Allows synthetic oblique faces but not synthetic italic faces.";
  return `Allows synthetic ${property.replace("font-synthesis-", "").replace("-", " ")} faces when needed.`;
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

function fontLanguageOverrideGuidance(value: string) {
  const cascade = cascadeGuidance("font-language-override", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the element language to choose OpenType language-specific glyph behavior.";
  if (value.startsWith("[")) return "Overrides the OpenType language system with a quoted four-character language tag.";
  return "Uses a CSS variable that should resolve to a quoted OpenType language-system tag.";
}

function fontPaletteGuidance(value: string) {
  const cascade = cascadeGuidance("font-palette", value);
  if (cascade) return cascade;
  if (value === "normal") return "Uses the color font's default palette.";
  if (value === "light" || value === "dark") return `Selects the first palette marked for a ${value} background when the font provides one.`;
  if (value.startsWith("[palette-mix")) return "Interpolates between two color-font palettes.";
  if (value.startsWith("[--")) return "Uses a named palette defined with @font-palette-values.";
  return "Uses a CSS variable for a palette keyword, named palette, or palette-mix() value.";
}

function FontSample({ row }: { row: FontSampleRow }) {
  return (
    <p data-font-sample={row.className} className={row.sampleClassName ?? row.className} style={{ ...sampleStyle, ...row.style }}>
      <code style={{ display: "block", marginBottom: 4, color: "#0f766e", fontFamily: ruleMono, fontSize: 12 }}>{row.className}</code>
      {row.sample}
    </p>
  );
}

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function isGlobalKeywordValue(value: string) {
  return (globalKeywords as readonly string[]).includes(value);
}

function isThemeFontRow(row: GeneratedGuidanceRow) {
  return !row.value.startsWith("$") && /var\(--font-(family|size|weight)-/.test(row.css ?? "");
}

function isSupportedFontForm(row: GeneratedGuidanceRow) {
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

function FontTokenReference({ property, guidance, title }: { property: string; guidance: (value: string, className: string) => ReactNode; title: string }) {
  const rows = rowsForGeneratedGuidance(fontsTable, property, guidance);
  const themeRows = rows.filter((row) => isThemeFontRow(row));
  const supportedRows = rows.filter((row) => isSupportedFontForm(row));
  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = rows.filter((row) => !isThemeFontRow(row) && !isSupportedFontForm(row) && !isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [];

  if (themeRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: referenceRows(themeRows),
    });
  }

  if (cssKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(cssKeywordRows),
    });
  }

  if (supportedRows.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedRows),
    });
  }

  if (globalRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={`fonts-${title}`} groups={groups} />;
}

function FontExamplesSection({ label, note, samples }: { label: string; note: ReactNode; samples: readonly FontSampleRow[] }) {
  const groups: readonly CoreExampleGroup<FontSampleRow>[] = [
    {
      title: label,
      note,
      samples,
    },
  ];

  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-fonts-example-list"
      renderSamples={(group) => (
        <div style={exampleGrid}>
          {group.samples.map((row) => (
            <FontSample key={row.className} row={row} />
          ))}
        </div>
      )}
      rowAttribute="data-fonts-example-row"
    />
  );
}

function FontGuidedDemo({ title, intro, property, label, note, guidance, samples, children }: { title: string; intro: ReactNode; property: string; label: string; note: ReactNode; guidance: (value: string, className: string) => ReactNode; samples: readonly FontSampleRow[]; children?: ReactNode }) {
  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote="Representative authored examples for the main TeaCSS forms on this page. Each sample applies the real class being taught."
      reference={<FontTokenReference property={property} guidance={guidance} title={title} />}
      referenceNote={`Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${title}.`}
    >
      <FontExamplesSection label={label} note={note} samples={samples} />
      {children}
    </DemoCanvasWithReference>
  );
}

export function FontSizeDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-size:1x", sample: "tiny text" },
    { className: "font-size:3x", sample: "body text" },
    { className: "font-size:6x", sample: "heading text" },
    { className: "font-size:9x", sample: "display" },
  ];
  return <FontGuidedDemo title="font-size" intro="Font size steps through the type scale and CSS keyword sizes." property="font-size" label="font-size:" note="Pick a scale step or keyword that matches the text role, then let layout handle surrounding space." guidance={fontSizeGuidance} samples={samples} />;
}

export function FontWeightDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-weight:1x", sample: "thin text" },
    { className: "font-weight:normal", sample: "normal text" },
    { className: "font-weight:bold", sample: "bold text" },
    { className: "font-weight:9x", sample: "black text" },
  ];
  return <FontGuidedDemo title="font-weight" intro="Font weight controls glyph stroke weight." property="font-weight" label="font-weight:" note="Use weight to establish hierarchy without changing the text size." guidance={fontWeightGuidance} samples={samples} />;
}

export function FontFamilyDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-family:sans", sample: "sans-serif text" },
    { className: "font-family:serif", sample: "serif text" },
    { className: "font-family:mono", sample: "monospaced text" },
  ];
  return <FontGuidedDemo title="font-family" intro="Font family switches between configured stacks and CSS generic fallback families." property="font-family" label="font-family:" note="Choose the stack by content role, not decoration alone." guidance={fontFamilyGuidance} samples={samples} />;
}

export function FontStyleDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-style:normal", sample: "normal text" },
    { className: "font-style:italic", sample: "italic text" },
    { className: "font-style:oblique", sample: "oblique text" },
  ];
  return <FontGuidedDemo title="font-style" intro="Font style toggles upright and slanted glyphs." property="font-style" label="font-style:" note="Use style for semantic emphasis or a controlled typographic voice." guidance={fontStyleGuidance} samples={samples} />;
}

export function FontStretchDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-stretch:condensed", sample: "condensed text" },
    { className: "font-stretch:normal", sample: "normal width text" },
    { className: "font-stretch:expanded", sample: "expanded text" },
  ];
  return <FontGuidedDemo title="font-stretch" intro="Font stretch selects a wider or narrower face when the font supports it." property="font-stretch" label="font-stretch:" note="Use stretch only when the chosen font family actually exposes width variants." guidance={fontStretchGuidance} samples={samples} />;
}

export function FontWidthDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-width:condensed", sample: "condensed width request" },
    { className: "font-width:normal", sample: "normal width request" },
    { className: "font-width:expanded", sample: "expanded width request" },
  ];
  return (
    <FontGuidedDemo title="font-width" intro="Font width is the CSS Fonts 4 standard name for selecting condensed or expanded faces." property="font-width" label="font-width:" note="Use font-width for new code; font-stretch remains a legacy alias for the same concept." guidance={fontWidthGuidance} samples={samples}>
      <BrowserGatedCssNote property="font-width" value="normal" effect="a visible width change" />
    </FontGuidedDemo>
  );
}

export function FontVariantNumericDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-numeric:tabular-nums", sample: "1234567890", style: numericSample },
    { className: "font-variant-numeric:oldstyle-nums", sample: "0123456789" },
    { className: "font-variant-numeric:slashed-zero", sample: "0 vs O" },
    { className: "font-variant-numeric:diagonal-fractions", sample: "1/2 3/4" },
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
  const samples: FontSampleRow[] = [
    { className: "font-smoothing:antialiased", sample: "antialiased text" },
    { className: "font-smoothing:subpixel-antialiased", sample: "subpixel-smoothed text" },
  ];
  return <FontGuidedDemo title="font-smoothing" intro="Font smoothing hints platform glyph rendering." property="font-smoothing" label="font-smoothing:" note="The effect is browser and operating-system dependent, so use it sparingly." guidance={fontSmoothingGuidance} samples={samples} />;
}

export function FontFeatureSettingsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-feature:[liga_1]", sample: "office film ligatures" },
    { className: "font-feature:[smcp]", sample: "small caps feature" },
    { className: "font-feature:[tnum]", sample: "1234567890", style: numericSample },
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
      sampleClassName: "font-synthesis:none font-weight:700 font-style:italic",
      sample: "no synthesized bold or italic",
    },
    {
      className: "font-synthesis:weight",
      sampleClassName: "font-synthesis:weight font-weight:700 font-style:italic",
      sample: "synthesized weight only",
    },
  ];
  return <FontGuidedDemo title="font-synthesis" intro="Font synthesis controls whether the browser may fake missing font faces." property="font-synthesis" label="font-synthesis:" note="Use it to prevent low-quality faux faces when type fidelity matters." guidance={fontSynthesisGuidance} samples={samples} />;
}

export function FontSynthesisWeightDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-synthesis-weight:auto", sample: "synthetic bold may be used", sampleClassName: "font-synthesis-weight:auto font-weight:700" },
    { className: "font-synthesis-weight:none", sample: "synthetic bold is blocked", sampleClassName: "font-synthesis-weight:none font-weight:700" },
  ];
  return (
    <FontGuidedDemo
      title="font-synthesis-weight"
      intro="Font synthesis weight controls only synthetic bold face creation."
      property="font-synthesis-weight"
      label="font-synthesis-weight:"
      note="Use the longhand when bold synthesis should differ from italic or small-caps synthesis."
      guidance={(value) => fontSynthesisLonghandGuidance("font-synthesis-weight", value)}
      samples={samples}
    />
  );
}

export function FontSynthesisStyleDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-synthesis-style:auto", sample: "synthetic italic or oblique may be used", sampleClassName: "font-synthesis-style:auto font-style:italic" },
    { className: "font-synthesis-style:oblique-only", sample: "only synthetic oblique may be used", sampleClassName: "font-synthesis-style:oblique-only font-style:oblique" },
    { className: "font-synthesis-style:none", sample: "synthetic slanting is blocked", sampleClassName: "font-synthesis-style:none font-style:italic" },
  ];
  return (
    <FontGuidedDemo
      title="font-synthesis-style"
      intro="Font synthesis style controls whether the browser may fake italic or oblique faces."
      property="font-synthesis-style"
      label="font-synthesis-style:"
      note="Use oblique-only when fake oblique is acceptable but fake italic is not."
      guidance={(value) => fontSynthesisLonghandGuidance("font-synthesis-style", value)}
      samples={samples}
    >
      <BrowserGatedCssNote property="font-synthesis-style" value="oblique-only" effect="a guaranteed synthetic-style distinction" />
    </FontGuidedDemo>
  );
}

export function FontSynthesisSmallCapsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-synthesis-small-caps:auto", sample: "small caps may be synthesized", sampleClassName: "font-synthesis-small-caps:auto font-variant-caps:small-caps" },
    { className: "font-synthesis-small-caps:none", sample: "synthetic small caps are blocked", sampleClassName: "font-synthesis-small-caps:none font-variant-caps:small-caps" },
  ];
  return (
    <FontGuidedDemo
      title="font-synthesis-small-caps"
      intro="Font synthesis small caps controls whether missing small-cap glyphs may be faked."
      property="font-synthesis-small-caps"
      label="font-synthesis-small-caps:"
      note="Use it when true small-cap typography matters."
      guidance={(value) => fontSynthesisLonghandGuidance("font-synthesis-small-caps", value)}
      samples={samples}
    />
  );
}

export function FontSynthesisPositionDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-synthesis-position:auto", sample: "x2 may synthesize superscript", sampleClassName: "font-synthesis-position:auto font-variant-position:super" },
    { className: "font-synthesis-position:none", sample: "x2 avoids synthetic superscript", sampleClassName: "font-synthesis-position:none font-variant-position:super" },
  ];
  return (
    <FontGuidedDemo
      title="font-synthesis-position"
      intro="Font synthesis position controls whether subscript and superscript glyphs may be faked."
      property="font-synthesis-position"
      label="font-synthesis-position:"
      note="Use it when chemical formulas, math, or references need real designed glyphs."
      guidance={(value) => fontSynthesisLonghandGuidance("font-synthesis-position", value)}
      samples={samples}
    >
      <BrowserGatedCssNote property="font-synthesis-position" value="auto" effect="a guaranteed subscript or superscript synthesis difference" />
    </FontGuidedDemo>
  );
}

export function FontVariantCapsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-caps:small-caps", sample: "Small Caps Heading" },
    { className: "font-variant-caps:all-small-caps", sample: "All Small Caps" },
    { className: "font-variant-caps:titling-caps", sample: "TITLING CAPS" },
  ];
  return <FontGuidedDemo title="font-variant-caps" intro="Font variant caps controls capital glyph forms." property="font-variant-caps" label="font-variant-caps:" note="Caps variants depend on font support and should be chosen for text role." guidance={fontVariantCapsGuidance} samples={samples} />;
}

export function FontVariantLigaturesDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-ligatures:none", sample: "office film waffle" },
    { className: "font-variant-ligatures:common-ligatures", sample: "office film waffle" },
    { className: "font-variant-ligatures:no-contextual", sample: "office film waffle" },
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
    { className: "font-variant-east-asian:traditional", sample: "traditional CJK glyph forms" },
    { className: "font-variant-east-asian:full-width", sample: "ABC 123 full-width" },
    { className: "font-variant-east-asian:ruby", sample: "ruby annotation forms" },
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
    { className: "font-variant-alternates:normal", sample: "default forms" },
    { className: "font-variant-alternates:historical-forms", sample: "historical forms" },
    { className: "font-variant-alternates:[styleset(my-set)]", sample: "styleset alternates" },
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
    { className: "font-variant-position:normal", sample: "x2 normal baseline" },
    { className: "font-variant-position:sub", sample: "H2O subscript" },
    { className: "font-variant-position:super", sample: "x2 superscript" },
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

export function FontVariantEmojiDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-emoji:text", sample: "text presentation: * # 0 1" },
    { className: "font-variant-emoji:emoji", sample: "emoji presentation: * # 0 1" },
    { className: "font-variant-emoji:unicode", sample: "unicode presentation defaults" },
  ];
  return (
    <FontGuidedDemo
      title="font-variant-emoji"
      intro="Font variant emoji chooses text, emoji, or Unicode-default presentation for emoji-capable code points."
      property="font-variant-emoji"
      label="font-variant-emoji:"
      note="Use it when symbols should stay monochrome text or become colorful emoji consistently."
      guidance={fontVariantEmojiGuidance}
      samples={samples}
    />
  );
}

export function FontVariationSettingsDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variation:normal", sample: "normal axes" },
    { className: "font-variation:[wght_300]", sample: "variable weight 300" },
    { className: "font-variation:[wght_700]", sample: "variable weight 700" },
    { className: "font-variation:[opsz_48]", sample: "optical size 48" },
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
    { className: "font-kerning:auto", sample: "AVATAR To Wave", style: { fontSize: 28 } },
    { className: "font-kerning:none", sample: "AVATAR To Wave", style: { fontSize: 28 } },
    { className: "font-kerning:normal", sample: "AVATAR To Wave", style: { fontSize: 28 } },
  ];
  return <FontGuidedDemo title="font-kerning" intro="Font kerning controls whether the font's kerning pairs are applied." property="font-kerning" label="font-kerning:" note="Kerning differences are easiest to see in large text with pairs such as AV or To." guidance={fontKerningGuidance} samples={samples} />;
}

export function FontOpticalSizingDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-optical-sizing:auto", sample: "Optical sizing auto", style: { fontSize: 32 } },
    { className: "font-optical-sizing:none", sample: "Optical sizing none", style: { fontSize: 32 } },
  ];
  return (
    <FontGuidedDemo title="font-optical-sizing" intro="Font optical sizing controls whether a variable font adapts to the rendered size." property="font-optical-sizing" label="font-optical-sizing:" note="The effect depends on fonts with an optical-size axis." guidance={fontOpticalSizingGuidance} samples={samples} />
  );
}

export function FontSizeAdjustDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-size-adjust:none", sample: "unadjusted fallback", style: { fontFamily: "Times, serif" } },
    { className: "font-size-adjust:0.5", sample: "x-height held at 0.5", style: { fontFamily: "Times, serif" } },
    { className: "font-size-adjust:from-font", sample: "metric from font", style: { fontFamily: "Times, serif" } },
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

export function FontLanguageOverrideDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-language-override:normal", sample: "language follows the element" },
    { className: 'font-language-override:["SRB"]', sample: "OpenType language system SRB" },
  ];
  return (
    <FontGuidedDemo
      title="font-language-override"
      intro="Font language override changes which OpenType language system a font uses for glyph substitution."
      property="font-language-override"
      label="font-language-override:"
      note="Use it only when the document language is correct but the chosen font needs a different supported language-system tag."
      guidance={fontLanguageOverrideGuidance}
      samples={samples}
    />
  );
}

export function FontPaletteDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-palette:normal", sample: "default color-font palette" },
    { className: "font-palette:light", sample: "palette for light backgrounds" },
    { className: "font-palette:dark", sample: "palette for dark backgrounds" },
    { className: "font-palette:[--brand]", sample: "named brand palette" },
  ];
  return <FontGuidedDemo title="font-palette" intro="Font palette selects a color palette from a color font." property="font-palette" label="font-palette:" note="The visible result depends on using a color font that exposes palettes." guidance={fontPaletteGuidance} samples={samples} />;
}
