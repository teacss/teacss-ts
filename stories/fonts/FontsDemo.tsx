import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup, ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

type FontSampleRow = {
  className: string;
  sample: ReactNode;
  sampleClassName?: string;
};

const fontsTable = tables.fonts as GeneratedVocabTable;
const fontSampleClassName = `${ruleFrameClassName} box-sizing:border min-w:[180px] max-w:full m:0 p:2x`;
const fontSampleTokenClassName = "d:block m-b:1x text-color:teal-700 font-family:mono font-size:[12px] overflow-wrap:anywhere word-break:break-word";
const fontCapabilityNoteClassName = "m-t:2x m-x:0 m-b:0 max-w:[680px] font-size:[13px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_72%,transparent)]";
const numericComparisonClassName = "d:inline-grid gap:[2px] min-w:[8ch] text-align:right font-family:serif font-size:[22px] line-height:[1.15]";
const generatedFontCssKeywordSourceHint =
  "font-feature:normal font-stretch:ultra-condensed font-stretch:extra-condensed font-stretch:semi-condensed font-stretch:semi-expanded font-stretch:extra-expanded font-stretch:ultra-expanded font-synthesis:style font-synthesis:small-caps font-synthesis:position font-variant-caps:normal font-variant-caps:petite-caps font-variant-caps:all-petite-caps font-variant-caps:unicase font-variant-east-asian:normal font-variant-east-asian:jis78 font-variant-east-asian:jis90 font-variant-east-asian:jis04 font-variant-east-asian:simplified font-variant-east-asian:proportional-width font-variant-emoji:normal font-variant-ligatures:normal font-variant-ligatures:no-common-ligatures font-variant-ligatures:discretionary-ligatures font-variant-ligatures:no-discretionary-ligatures font-variant-ligatures:historical-ligatures font-variant-ligatures:no-historical-ligatures font-variant-ligatures:contextual font-variant-numeric:normal-nums font-variant-numeric:ordinal-nums font-variant-numeric:proportional-nums font-variant-numeric:stacked-fractions";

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
  if (value === '["liga"_1]') return "Forces the standard ligature OpenType feature on.";
  if (value === '["smcp"]') return "Requests the small-caps OpenType feature by tag.";
  return "Requests tabular-number OpenType behavior by feature tag.";
}

function fontVariationGuidance(value: string) {
  if (value === "normal") return "Uses the font's normal variable-axis settings.";
  if (value === '["wght"_300]') return "Sets the variable font weight axis to a lighter 300 value.";
  if (value === '["wght"_700]') return "Sets the variable font weight axis to a strong 700 value.";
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

function FontCapabilityNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="font-gated" className={fontCapabilityNoteClassName}>
      Font-gated result: {children} A valid computed value can still leave the glyphs unchanged.
    </p>
  );
}

function NumericComparison() {
  return (
    <span data-numeric-comparison="" className={numericComparisonClassName}>
      <span>1,111.11</span>
      <span>8,888.88</span>
    </span>
  );
}

function FontSample({ row }: { row: FontSampleRow }) {
  return (
    <p data-font-sample={row.className} className={`${row.sampleClassName ?? row.className} ${fontSampleClassName}`}>
      <code className={fontSampleTokenClassName}>{row.className}</code>
      {row.sample}
    </p>
  );
}

function isThemeFontRow(row: GeneratedGuidanceRow) {
  return !row.value.startsWith("$") && /var\(--font-(family|size|weight)-/.test(row.css ?? "");
}

function themeFontSamples(property: string, sample: (row: GeneratedGuidanceRow) => ReactNode): readonly FontSampleRow[] {
  return rowsForGeneratedGuidance(fontsTable, property, () => null)
    .filter((row) => isThemeFontRow(row))
    .map((row) => ({ className: row.className, sample: sample(row) }));
}

function supportedFontRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className,
    css,
    guidance,
    value: tokenValueFromClassName(className),
  };
}

const additionalFontSupportedRows: Record<string, readonly GeneratedGuidanceRow[]> = {
  "font-family": [supportedFontRow("font-family:[Inter]", "font-family:Inter;", "Uses bracket syntax for an exact font family name."), supportedFontRow("font-family:$family", "font-family:var(--family);", "Reads the font family from a CSS variable.")],
  "font-size": [
    supportedFontRow("font-size:20px", "font-size:20px;", "Uses a direct pixel font size."),
    supportedFontRow("font-size:2rem", "font-size:2rem;", "Uses a root-relative font size."),
    supportedFontRow("font-size:1.5em", "font-size:1.5em;", "Uses a parent-relative font size."),
    supportedFontRow("font-size:50%", "font-size:50%;", "Uses a percentage of the parent font size."),
    supportedFontRow("font-size:[20px]", "font-size:20px;", "Uses bracket syntax for an exact font-size value."),
    supportedFontRow("font-size:$size", "font-size:var(--size);", "Reads font size from a CSS variable."),
  ],
  "font-weight": [
    supportedFontRow("font-weight:600", "font-weight:600;", "Uses a direct numeric font weight."),
    supportedFontRow("font-weight:[350]", "font-weight:350;", "Uses bracket syntax for an exact variable-font weight."),
    supportedFontRow("font-weight:$weight", "font-weight:var(--weight);", "Reads font weight from a CSS variable."),
  ],
  "font-style": [supportedFontRow("font-style:[oblique_14deg]", "font-style:oblique 14deg;", "Uses an exact oblique angle."), supportedFontRow("font-style:$style", "font-style:var(--style);", "Reads font style from a CSS variable.")],
  "font-stretch": [supportedFontRow("font-stretch:[75%]", "font-stretch:75%;", "Uses an exact percentage width face."), supportedFontRow("font-stretch:$stretch", "font-stretch:var(--stretch);", "Reads font stretch from a CSS variable.")],
  "font-kerning": [supportedFontRow("font-kerning:[auto]", "font-kerning:auto;", "Uses bracket syntax for an exact kerning value."), supportedFontRow("font-kerning:$kerning", "font-kerning:var(--kerning);", "Reads kerning behavior from a CSS variable.")],
  "font-optical-sizing": [supportedFontRow("font-optical-sizing:[none]", "font-optical-sizing:none;", "Uses bracket syntax for an exact optical-sizing value."), supportedFontRow("font-optical-sizing:$opticalSizing", "font-optical-sizing:var(--opticalSizing);", "Reads optical sizing from a CSS variable.")],
  "font-feature-settings": [supportedFontRow("font-feature:$features", "font-feature-settings:var(--features);", "Reads the OpenType feature list from a CSS variable.")],
  "font-variation-settings": [supportedFontRow("font-variation:$axes", "font-variation-settings:var(--axes);", "Reads variable-font axis settings from a CSS variable.")],
  "font-variant-numeric": [
    supportedFontRow("font-variant-numeric:[lining-nums_tabular-nums]", "font-variant-numeric:lining-nums tabular-nums;", "Combines multiple numeric OpenType features."),
    supportedFontRow("font-variant-numeric:$numeric", "font-variant-numeric:var(--numeric);", "Reads numeric variant features from a CSS variable."),
  ],
  "font-variant-caps": [supportedFontRow("font-variant-caps:[all-small-caps]", "font-variant-caps:all-small-caps;", "Uses bracket syntax for an exact caps variant."), supportedFontRow("font-variant-caps:$caps", "font-variant-caps:var(--caps);", "Reads the caps variant from a CSS variable.")],
  "font-variant-ligatures": [
    supportedFontRow("font-variant-ligatures:[common-ligatures_no-contextual]", "font-variant-ligatures:common-ligatures no-contextual;", "Combines multiple ligature controls."),
    supportedFontRow("font-variant-ligatures:$ligatures", "font-variant-ligatures:var(--ligatures);", "Reads ligature controls from a CSS variable."),
  ],
  "font-variant-east-asian": [
    supportedFontRow("font-variant-east-asian:[jis83_full-width]", "font-variant-east-asian:jis83 full-width;", "Combines an East Asian glyph standard and width form."),
    supportedFontRow("font-variant-east-asian:$eastAsian", "font-variant-east-asian:var(--eastAsian);", "Reads East Asian font variants from a CSS variable."),
  ],
  "font-variant-alternates": [supportedFontRow("font-variant-alternates:$alternates", "font-variant-alternates:var(--alternates);", "Reads alternate glyph functions from a CSS variable.")],
  "font-variant-position": [supportedFontRow("font-variant-position:[sub]", "font-variant-position:sub;", "Uses bracket syntax for an exact position variant."), supportedFontRow("font-variant-position:$position", "font-variant-position:var(--position);", "Reads the position variant from a CSS variable.")],
  "font-variant-emoji": [supportedFontRow("font-variant-emoji:$emoji", "font-variant-emoji:var(--emoji);", "Reads emoji presentation from a CSS variable.")],
  "font-synthesis": [supportedFontRow("font-synthesis:[weight_style]", "font-synthesis:weight style;", "Combines multiple allowed font synthesis modes."), supportedFontRow("font-synthesis:$synthesis", "font-synthesis:var(--synthesis);", "Reads synthesis modes from a CSS variable.")],
  "font-synthesis-weight": [supportedFontRow("font-synthesis-weight:$synthesisWeight", "font-synthesis-weight:var(--synthesisWeight);", "Reads weight synthesis behavior from a CSS variable.")],
  "font-synthesis-style": [supportedFontRow("font-synthesis-style:$synthesisStyle", "font-synthesis-style:var(--synthesisStyle);", "Reads style synthesis behavior from a CSS variable.")],
  "font-synthesis-small-caps": [supportedFontRow("font-synthesis-small-caps:$synthesisSmallCaps", "font-synthesis-small-caps:var(--synthesisSmallCaps);", "Reads small-caps synthesis behavior from a CSS variable.")],
  "font-size-adjust": [supportedFontRow("font-size-adjust:$adjust", "font-size-adjust:var(--adjust);", "Reads font-size adjustment from a CSS variable.")],
};

function isSupportedFontValue(value: string) {
  if (value.startsWith("$") || value.startsWith("[")) return true;
  if (/^-?\d/.test(value) && !/^\d+x$/.test(value)) return true;
  return false;
}

function isSupportedFontForm(row: GeneratedGuidanceRow) {
  return isSupportedFontValue(row.value);
}

function cssKeywordFontSamples(property: string, sample: (row: GeneratedGuidanceRow) => ReactNode): readonly FontSampleRow[] {
  return rowsForGeneratedGuidance(fontsTable, property, () => null)
    .filter((row) => !isThemeFontRow(row) && !isSupportedFontForm(row) && !isGlobalKeywordValue(row.value))
    .map((row) => ({ className: row.className, sample: sample(row) }));
}

function completeFontExampleGroups(property: string, note: ReactNode, samples: readonly FontSampleRow[]): readonly CoreExampleGroup<FontSampleRow>[] {
  const authoredSamples = new Map(samples.map((sample) => [sample.className, sample]));
  const cssKeywordSamples = cssKeywordFontSamples(property, (row) => `${row.value.replaceAll("-", " ")} text`).map((sample) => authoredSamples.get(sample.className) ?? sample);
  const supportedSamples = samples.filter((sample) => isSupportedFontValue(tokenValueFromClassName(sample.className)));
  const groups: CoreExampleGroup<FontSampleRow>[] = [];

  if (cssKeywordSamples.length) {
    groups.push({
      title: tokenReferenceTitles.cssKeywords,
      note,
      samples: cssKeywordSamples,
    });
  }

  if (supportedSamples.length) {
    groups.push({
      title: tokenReferenceTitles.supportedForms,
      note: "Representative arbitrary, numeric, or variable forms authored for this page.",
      samples: supportedSamples,
    });
  }

  return groups;
}

function FontTokenReference({ property, guidance, title }: { property: string; guidance: (value: string, className: string) => ReactNode; title: string }) {
  const rows = withAdditionalRows(rowsForGeneratedGuidance(fontsTable, property, guidance), additionalFontSupportedRows[property]);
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

function FontExamplesSection({ label, note, samples = [], groups, sourceHint }: { label: string; note: ReactNode; samples?: readonly FontSampleRow[]; groups?: readonly CoreExampleGroup<FontSampleRow>[]; sourceHint?: string }) {
  const exampleGroups: readonly CoreExampleGroup<FontSampleRow>[] = groups ?? [
    {
      title: label,
      note,
      samples,
    },
  ];

  return (
    <CoreExampleGroups
      groups={exampleGroups}
      listAttribute="data-fonts-example-list"
      renderSamples={(group) => (
        <div className={demoSampleGridClassName}>
          {group.samples.map((row) => (
            <FontSample key={row.className} row={row} />
          ))}
        </div>
      )}
      rowAttribute="data-fonts-example-row"
      sourceHint={sourceHint}
    />
  );
}

function FontGuidedDemo({
  title,
  intro,
  property,
  label,
  note,
  guidance,
  samples,
  groups,
  sourceHint,
  children,
}: {
  title: string;
  intro: ReactNode;
  property: string;
  label: string;
  note: ReactNode;
  guidance: (value: string, className: string) => ReactNode;
  samples?: readonly FontSampleRow[];
  groups?: readonly CoreExampleGroup<FontSampleRow>[];
  sourceHint?: string;
  children?: ReactNode;
}) {
  const resolvedGroups = groups ?? completeFontExampleGroups(property, note, samples ?? []);

  return (
    <DemoCanvasWithReference
      title={title}
      intro={intro}
      examplesNote={groups ? "Every configured theme token is shown first, followed by every CSS keyword form." : "Every CSS keyword is shown, followed by representative supported forms when available."}
      reference={<FontTokenReference property={property} guidance={guidance} title={title} />}
      referenceNote={`Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${title}.`}
    >
      <FontExamplesSection label={label} note={note} samples={samples} groups={resolvedGroups} sourceHint={sourceHint ?? generatedFontCssKeywordSourceHint} />
      {children}
    </DemoCanvasWithReference>
  );
}

export function FontSizeDemo() {
  const groups: readonly CoreExampleGroup<FontSampleRow>[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      note: "All configured TeaCSS type-scale tokens, shown in ascending order.",
      samples: themeFontSamples("font-size", (row) => `Type scale ${row.value}`),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      note: "All absolute-size and parent-relative CSS font-size keywords.",
      samples: cssKeywordFontSamples("font-size", (row) => `${row.value} keyword`),
    },
  ];
  return (
    <FontGuidedDemo
      title="font-size"
      intro="Font size steps through the type scale and CSS keyword sizes."
      property="font-size"
      label="font-size:"
      note="Pick a scale step or keyword that matches the text role, then let layout handle surrounding space."
      guidance={fontSizeGuidance}
      groups={groups}
      sourceHint="font-size:1x font-size:2x font-size:3x font-size:4x font-size:5x font-size:6x font-size:7x font-size:8x font-size:9x font-size:xx-small font-size:x-small font-size:small font-size:medium font-size:large font-size:x-large font-size:xx-large font-size:xxx-large font-size:larger font-size:smaller"
    />
  );
}

export function FontWeightDemo() {
  const groups: readonly CoreExampleGroup<FontSampleRow>[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      note: "All configured TeaCSS weight tokens, from the lightest step to the strongest.",
      samples: themeFontSamples("font-weight", (row) => `Weight scale ${row.value}`),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      note: "All absolute and parent-relative CSS font-weight keywords.",
      samples: cssKeywordFontSamples("font-weight", (row) => `${row.value} text`),
    },
  ];
  return (
    <FontGuidedDemo
      title="font-weight"
      intro="Font weight controls glyph stroke weight."
      property="font-weight"
      label="font-weight:"
      note="Use weight to establish hierarchy without changing the text size."
      guidance={fontWeightGuidance}
      groups={groups}
      sourceHint="font-weight:1x font-weight:2x font-weight:3x font-weight:4x font-weight:5x font-weight:6x font-weight:7x font-weight:8x font-weight:9x font-weight:normal font-weight:bold font-weight:bolder font-weight:lighter"
    />
  );
}

export function FontFamilyDemo() {
  const groups: readonly CoreExampleGroup<FontSampleRow>[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      note: "All configured TeaCSS font-family stacks.",
      samples: themeFontSamples("font-family", (row) => `${row.value} theme stack`),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      note: "All CSS generic and UI font-family keywords.",
      samples: cssKeywordFontSamples("font-family", (row) => `${row.value} family`),
    },
  ];
  return (
    <FontGuidedDemo
      title="font-family"
      intro="Font family switches between configured stacks and CSS generic fallback families."
      property="font-family"
      label="font-family:"
      note="Choose the stack by content role, not decoration alone."
      guidance={fontFamilyGuidance}
      groups={groups}
      sourceHint="font-family:sans font-family:classic font-family:mono font-family:serif font-family:sans-serif font-family:monospace font-family:cursive font-family:fantasy font-family:system-ui font-family:ui-serif font-family:ui-sans-serif font-family:ui-monospace font-family:ui-rounded font-family:emoji font-family:math font-family:fangsong"
    />
  );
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

export function FontVariantNumericDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-variant-numeric:tabular-nums", sampleClassName: "font-variant-numeric:tabular-nums font-family:serif", sample: <NumericComparison /> },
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
    { className: 'font-feature:["liga"_1]', sampleClassName: 'font-feature:["liga"_1] font-family:serif font-size:[24px]', sample: "office affine ffi fi fl" },
    { className: 'font-feature:["smcp"]', sampleClassName: 'font-feature:["smcp"] font-family:serif font-size:[24px]', sample: "Small caps feature" },
    { className: 'font-feature:["tnum"]', sampleClassName: 'font-feature:["tnum"] font-family:serif', sample: <NumericComparison /> },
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
    >
      <FontCapabilityNote>The active font must contain the requested liga, smcp, or tnum feature; CSS syntax support alone does not provide those glyphs.</FontCapabilityNote>
    </FontGuidedDemo>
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
    { className: "font-variation:normal", sampleClassName: "font-variation:normal font-family:sans font-size:[24px]", sample: "normal axes" },
    { className: 'font-variation:["wght"_300]', sampleClassName: 'font-variation:["wght"_300] font-family:sans font-size:[24px]', sample: "variable weight 300" },
    { className: 'font-variation:["wght"_700]', sampleClassName: 'font-variation:["wght"_700] font-family:sans font-size:[24px]', sample: "variable weight 700" },
    { className: 'font-variation:["opsz"_48]', sampleClassName: 'font-variation:["opsz"_48] font-family:sans font-size:[24px]', sample: "optical size 48" },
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
    >
      <FontCapabilityNote>The active font must be variable and expose the requested wght or opsz axis; an unsupported axis is ignored by that font.</FontCapabilityNote>
    </FontGuidedDemo>
  );
}

export function FontKerningDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-kerning:auto", sample: "AVATAR To Wave", sampleClassName: "font-kerning:auto font-family:serif font-size:[28px]" },
    { className: "font-kerning:none", sample: "AVATAR To Wave", sampleClassName: "font-kerning:none font-family:serif font-size:[28px]" },
    { className: "font-kerning:normal", sample: "AVATAR To Wave", sampleClassName: "font-kerning:normal font-family:serif font-size:[28px]" },
  ];
  return <FontGuidedDemo title="font-kerning" intro="Font kerning controls whether the font's kerning pairs are applied." property="font-kerning" label="font-kerning:" note="Kerning differences are easiest to see in large text with pairs such as AV or To." guidance={fontKerningGuidance} samples={samples} />;
}

export function FontOpticalSizingDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-optical-sizing:auto", sample: "Optical sizing auto", sampleClassName: "font-optical-sizing:auto font-family:serif font-size:[32px]" },
    { className: "font-optical-sizing:none", sample: "Optical sizing none", sampleClassName: "font-optical-sizing:none font-family:serif font-size:[32px]" },
  ];
  return (
    <FontGuidedDemo title="font-optical-sizing" intro="Font optical sizing controls whether a variable font adapts to the rendered size." property="font-optical-sizing" label="font-optical-sizing:" note="The effect depends on fonts with an optical-size axis." guidance={fontOpticalSizingGuidance} samples={samples} />
  );
}

export function FontSizeAdjustDemo() {
  const samples: FontSampleRow[] = [
    { className: "font-size-adjust:none", sample: "unadjusted fallback", sampleClassName: "font-size-adjust:none font-family:serif" },
    { className: "font-size-adjust:0.5", sample: "x-height held at 0.5", sampleClassName: "font-size-adjust:0.5 font-family:serif" },
    { className: "font-size-adjust:from-font", sample: "metric from font", sampleClassName: "font-size-adjust:from-font font-family:serif" },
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
