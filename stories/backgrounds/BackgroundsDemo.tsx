import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { groupPaletteRows } from "../_shared/PaletteReference";
import { type RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { isGlobalKeywordValue, referenceRows, rowsByValue, tokenValueFromClassName } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const swatchClassName = "box-sizing:border-box d:grid place-items:center font-family:mono";
const backgroundsTable = tables.backgrounds as GeneratedVocabTable;

type DynamicBackgroundAssetStyle = Pick<CSSProperties, "backgroundImage">;

// A small dotted source image used to show repeat behavior. Transparent gaps
// let the box surface show through.
const dot = {
  backgroundImage: "radial-gradient(circle at center, #0f766e 0 6px, transparent 6px)",
} as const;
// A decorative gradient used where intrinsic image dimensions are not the subject.
const photo = { backgroundImage: "linear-gradient(135deg,#0f766e,#22d3ee,#facc15)" } as const;
const intrinsicBackgroundSourceUrl = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 120 60" preserveAspectRatio="none"><rect width="120" height="60" fill="#0f172a"/><path fill="#14b8a6" d="M0 0h72v22H0z"/><path fill="#facc15" d="M0 22h38v38H0z"/><circle cx="94" cy="38" r="18" fill="#ec4899"/><path fill="#fff" d="m86 38 8-12 8 12-8 12z"/></svg>')}`;
const intrinsicBackgroundImage = `url("${intrinsicBackgroundSourceUrl}")`;
const intrinsicPhoto = { backgroundImage: intrinsicBackgroundImage } as const;

type BackgroundSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: DynamicBackgroundAssetStyle;
};

function BackgroundSamples({ samples, sampleSurfaceClassName, sampleStyle }: { samples: readonly BackgroundSample[]; sampleSurfaceClassName?: string; sampleStyle?: DynamicBackgroundAssetStyle }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => {
        const style = { ...sampleStyle, ...sample.style };
        const intrinsicFixture = style.backgroundImage === intrinsicBackgroundImage;
        return (
          <LabeledSample key={sample.className} label={sample.className}>
            <div
              className={`${swatchClassName}${sampleSurfaceClassName ? ` ${sampleSurfaceClassName}` : ""} ${sample.sampleClassName ?? sample.className}`}
              style={style.backgroundImage ? style : undefined}
              data-dynamic-asset-style={style.backgroundImage ? "" : undefined}
              data-background-fixture={intrinsicFixture ? "intrinsic-asymmetric" : undefined}
            >
              {sample.children ?? tokenValueFromClassName(sample.className)}
            </div>
          </LabeledSample>
        );
      })}
    </div>
  );
}

function backgroundGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$")) {
    const variableName = value.slice(1).split("|", 1)[0].split("/", 1)[0];
    const fallbackGuidance = value.includes("|") ? " with the authored fallback" : "";
    const opacityGuidance = value.includes("/") ? " and applies the authored opacity suffix" : "";
    return `Reads ${property} from the ${variableName} CSS variable${fallbackGuidance}${opacityGuidance}.`;
  }

  const arbitraryEnd = value.startsWith("[") ? value.lastIndexOf("]") : -1;
  const arbitraryValue = arbitraryEnd > 0 ? value.slice(1, arbitraryEnd).replaceAll("_", " ") : undefined;
  const arbitrarySuffix = arbitraryEnd > 0 ? value.slice(arbitraryEnd + 1) : "";
  const normalizedValue = arbitraryValue ?? value;

  if (property === "background-color") {
    if (value === "transparent") return "Makes the background transparent while the element keeps its layout box.";
    if (value === "current") return "Uses currentColor, so the background follows the element's text color.";
    if (value === "black" || value === "white") return `Uses literal ${value} for the background fill.`;
    if (arbitraryValue != null) {
      const opacityGuidance = arbitrarySuffix.startsWith("/") ? ` and applies the authored ${arbitrarySuffix.slice(1)}% opacity suffix` : "";
      return `Uses the arbitrary CSS color ${arbitraryValue}${opacityGuidance} as the background fill.`;
    }
    if (value.includes("/")) return `Applies the authored opacity suffix to ${value.slice(0, value.lastIndexOf("/"))}.`;
    return `Uses the ${value} palette color as the solid background fill.`;
  }

  if (property === "background-image") return normalizedValue === "none" ? "Clears the background image layer; background-color can still paint behind it." : `Uses ${normalizedValue} as the background image.`;

  if (property === "background-repeat") {
    if (normalizedValue.includes(" ")) return `Uses the two-axis background-repeat pattern ${normalizedValue}.`;
    if (normalizedValue === "repeat" || normalizedValue === "both") return "Tiles the image on both axes.";
    if (normalizedValue === "repeat-x" || normalizedValue === "x") return "Repeats the image only across the horizontal axis.";
    if (normalizedValue === "repeat-y" || normalizedValue === "y") return "Repeats the image only down the vertical axis.";
    if (normalizedValue === "no-repeat" || normalizedValue === "none") return "Disables image tiling; the image is drawn once.";
    if (normalizedValue === "space") return "Repeats whole tiles and distributes leftover space between them.";
    if (normalizedValue === "round") return "Repeats tiles and scales them so they fit without clipping.";
  }

  if (property === "background-position") {
    if (normalizedValue === "center") return "Centers the image inside the background positioning area.";
    if (normalizedValue.includes("-")) return `Anchors the image to the ${normalizedValue.replace("-", " ")} corner.`;
    return `Places the image at ${normalizedValue} within the background positioning area.`;
  }

  if (property === "background-size") {
    if (normalizedValue === "auto") return "Keeps the image at its natural size.";
    if (normalizedValue === "cover") return "Scales the image until the box is covered; extra image area may be cropped.";
    if (normalizedValue === "contain") return "Scales the image so the whole image fits inside the box.";
    if (normalizedValue === "full") return "Emits the single CSS size 100%, making the image width fill the positioning area while height remains auto.";
    return `Sizes the background image to ${normalizedValue}.`;
  }

  if (property === "background-clip") {
    if (normalizedValue === "text") return "Clips the background to the glyph shapes; pair it with transparent text color.";
    const box = normalizedValue.endsWith("-box") ? normalizedValue : `${normalizedValue}-box`;
    return `Stops background painting at the ${box.replace("-", " ")} edge.`;
  }

  if (property === "background-origin") {
    const box = normalizedValue.endsWith("-box") ? normalizedValue : `${normalizedValue}-box`;
    return `Positions the background image from the ${box.replace("-", " ")} edge.`;
  }

  if (property === "background-attachment") {
    if (normalizedValue === "fixed") return "Fixes the background to the viewport while the element scrolls over it.";
    if (normalizedValue === "local") return "Moves the background with the element's scrollable content.";
    if (normalizedValue === "scroll") return "Keeps the background attached to the element box as page content scrolls.";
  }

  return `Uses ${className} to set ${property} to ${value}.`;
}

const backgroundColorGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-color", (value, className) => backgroundGuidance("background-color", value, className));
const backgroundAttachmentGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-attachment", (value, className) => backgroundGuidance("background-attachment", value, className));
const backgroundClipGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-clip", (value, className) => backgroundGuidance("background-clip", value, className));
const backgroundImageGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-image", (value, className) => backgroundGuidance("background-image", value, className));
const backgroundOriginGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-origin", (value, className) => backgroundGuidance("background-origin", value, className));
const backgroundPositionGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position", (value, className) => backgroundGuidance("background-position", value, className));
const backgroundRepeatGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-repeat", (value, className) => backgroundGuidance("background-repeat", value, className));
const backgroundSizeGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-size", (value, className) => backgroundGuidance("background-size", value, className));

const backgroundColorPaletteGroups = groupPaletteRows(backgroundColorGuidanceRows);
const checkerboardBackground =
  "linear-gradient(45deg,var(--demo-checker-color,#e4e4e7) 25%,transparent 25%),linear-gradient(-45deg,var(--demo-checker-color,#e4e4e7) 25%,transparent 25%),linear-gradient(45deg,transparent 75%,var(--demo-checker-color,#e4e4e7) 75%),linear-gradient(-45deg,transparent 75%,var(--demo-checker-color,#e4e4e7) 75%)";
const transparentSampleStyle: DynamicBackgroundAssetStyle = {
  backgroundImage: checkerboardBackground,
};

function backgroundColorInputRow(value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `bg-color:${value}`,
    css: `background-color:${cssValue};`,
    guidance,
    value,
  };
}

const backgroundColorCssKeywordValues = new Set(["transparent", "current", "black", "white"]);
const backgroundColorInputFormRows = backgroundColorPaletteGroups.special.filter((row) => !backgroundColorCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundColorCssKeywordRows: GeneratedGuidanceRow[] = [
  ...backgroundColorPaletteGroups.special.filter((row) => backgroundColorCssKeywordValues.has(row.value)),
  ...Array.from(cssNamedColors)
    .filter((value) => !backgroundColorCssKeywordValues.has(value))
    .map((value) => backgroundColorInputRow(value, value, `Passes the CSS ${value} color keyword through as a raw background-color value.`)),
];

const backgroundColorGlobalKeywordRows = backgroundColorGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));
const backgroundColorSourceHint = "bg-color:black bg-color:white";

const backgroundColorExamplesNote = "Each example focuses on one authoring form: theme palette colors, opacity, CSS variables, raw CSS colors, arbitrary values, and special color behavior.";
const backgroundColorReferenceNote = "Complete list of theme palette tokens, CSS color keywords, TeaCSS-supported input forms, and global keywords. Open when you need the full generated surface.";
function BackgroundColorTokenReference() {
  const groups: RuleReferenceGroup[] = [
    ...backgroundColorPaletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      tokenColumns: 6 as const,
      rows: group.rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance })),
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(backgroundColorCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundColorInputFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundColorGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-color" groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

function BackgroundColorExamplesSection() {
  return <CoreExampleGroups groups={backgroundColorExampleGroups} listAttribute="data-bgcolor-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName="w:[220px] h:[64px]" />} rowAttribute="data-bgcolor-example-row" sourceHint={backgroundColorSourceHint} />;
}

function BackgroundColorSection() {
  return <BackgroundColorExamplesSection />;
}

const backgroundColorSamples = [
  { className: "bg-color:blue-500", sampleClassName: "bg-color:blue-500 text-color:$demo-on-palette-fill|#18181b", children: "palette" },
  { className: "bg-color:teal-500", sampleClassName: "bg-color:teal-500 text-color:$demo-on-palette-fill|#18181b", children: "palette" },
  { className: "bg-color:blue-500/50", sampleClassName: "bg-color:blue-500/50 text-color:$demo-on-soft-fill|#1e1b4b", children: "50% alpha" },
  {
    className: "bg-color:$surface|white",
    sampleClassName: "bg-color:$surface|white text-color:#18181b outline:[1px_solid_color-mix(in_oklab,currentColor_18%,transparent)]",
    children: "var fallback",
  },
  {
    className: "bg-color:transparent",
    sampleClassName: "bg-color:transparent text-color:$demo-transparent-text|#18181b text-shadow:$demo-transparent-text-shadow|none bg-position:[0_0,_0_8px,_8px_-8px,_-8px_0] bg-size:[16px_16px]",
    children: "transparent",
    style: transparentSampleStyle,
  },
  {
    className: "bg-color:current",
    sampleClassName: "bg-color:current text-color:#0f766e",
    children: <span className="text-color:white">currentColor</span>,
  },
] as const;

const backgroundColorExampleGroups: readonly CoreExampleGroup<BackgroundSample>[] = [
  {
    title: "Theme palette",
    note: "Use palette tokens for stable fills that follow TeaCSS theme variables. The value resolves to a --color-* custom property, so the visual system stays centralized.",
    samples: backgroundColorSamples.slice(0, 2),
  },
  {
    title: "Opacity suffix",
    note: "Add /NN when the same color needs alpha. TeaCSS emits a color-mix() form, which keeps the source color token readable.",
    samples: [
      backgroundColorSamples[2],
      {
        className: "bg-color:[#abc]/30",
        sampleClassName: "bg-color:[#abc]/30 text-color:$demo-on-soft-fill|#1e1b4b",
        children: "30% alpha",
      },
    ],
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the background is supplied at runtime, but the element still needs a predictable fallback color.",
    samples: [backgroundColorSamples[3]],
  },
  {
    title: "CSS color keywords and functions",
    note: "Raw CSS color keywords and color functions can be passed through directly when the value is not part of the TeaCSS theme palette.",
    samples: [
      {
        className: "bg-color:red",
        sampleClassName: "bg-color:red text-color:white",
        children: "named color",
      },
      {
        className: "bg-color:rgb(0,0,0)",
        sampleClassName: "bg-color:rgb(0,0,0) text-color:white",
        children: "color fn",
      },
    ],
  },
  {
    title: "Arbitrary color",
    note: "Use bracket syntax for a complete CSS value that needs spaces or newer color syntax. Underscores inside brackets become spaces.",
    samples: [
      {
        className: "bg-color:[lab(50%_40_59.5)]",
        sampleClassName: "bg-color:[lab(50%_40_59.5)] text-color:white",
        children: "arbitrary",
      },
    ],
  },
  {
    title: "Special color behavior",
    note: "transparent removes the fill while preserving layout. current follows currentColor, which is useful when background and foreground state should move together.",
    samples: [backgroundColorSamples[4], backgroundColorSamples[5]],
  },
] as const;

const backgroundRepeatSamples = [
  { className: "bg-repeat:repeat", sampleClassName: "bg-repeat:repeat" },
  { className: "bg-repeat:repeat-x", sampleClassName: "bg-repeat:repeat-x" },
  { className: "bg-repeat:repeat-y", sampleClassName: "bg-repeat:repeat-y" },
  { className: "bg-repeat:no-repeat", sampleClassName: "bg-repeat:no-repeat" },
  { className: "bg-repeat:space", sampleClassName: "bg-repeat:space" },
  { className: "bg-repeat:round", sampleClassName: "bg-repeat:round" },
] as const;

const backgroundRepeatExampleGroups = [
  {
    title: "Both axes",
    note: "repeat tiles the image on both axes.",
    samples: [backgroundRepeatSamples[0]],
  },
  {
    title: "Single axis",
    note: "repeat-x repeats only across the horizontal axis; repeat-y repeats only down the vertical axis.",
    samples: [backgroundRepeatSamples[1], backgroundRepeatSamples[2]],
  },
  {
    title: "No tiling",
    note: "no-repeat disables image tiling and draws the source once.",
    samples: [backgroundRepeatSamples[3]],
  },
  {
    title: "Tile fitting",
    note: "space repeats whole tiles and distributes leftover room between them. round repeats tiles and scales them so the row fits cleanly.",
    samples: [backgroundRepeatSamples[4], backgroundRepeatSamples[5]],
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundRepeatExamplesNote = "Each example shows how the same source image tiles, stops, or fits across the background box.";
const backgroundRepeatReferenceNote = "CSS keywords, TeaCSS-supported forms, global keywords, and compatibility aliases for background-repeat.";
const backgroundRepeatCssKeywordValues = new Set(["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"]);
const backgroundRepeatCanonicalRows = backgroundRepeatGuidanceRows.filter((row) => row.role !== "alias");
const backgroundRepeatAliasRows = backgroundRepeatGuidanceRows.filter((row) => row.role === "alias");
const backgroundRepeatCssKeywordRows = backgroundRepeatCanonicalRows.filter((row) => backgroundRepeatCssKeywordValues.has(row.value));
const backgroundRepeatSupportedFormRows = backgroundRepeatCanonicalRows.filter((row) => !backgroundRepeatCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundRepeatGlobalKeywordRows = backgroundRepeatCanonicalRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundRepeatTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundRepeatCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundRepeatSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundRepeatGlobalKeywordRows),
    },
    {
      title: "Compatibility aliases",
      dataValue: "compatibility-aliases",
      rows: referenceRows(
        backgroundRepeatAliasRows.map((row) => {
          const canonical = backgroundRepeatCanonicalRows.find((candidate) => candidate.css === row.css);
          return { ...row, guidance: canonical == null ? "Compatibility spelling; prefer the canonical value for new code." : `Prefer ${canonical.className}.` };
        }),
      ),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-repeat" groups={groups} />;
}

function BackgroundRepeatSection({ sampleSurfaceClassName, sampleStyle }: { sampleSurfaceClassName: string; sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundRepeatExampleGroups} listAttribute="data-bgrepeat-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName={sampleSurfaceClassName} sampleStyle={sampleStyle} />} rowAttribute="data-bgrepeat-example-row" />;
}

const backgroundPositionSamples = [
  { className: "bg-position:top", sampleClassName: "bg-position:top" },
  { className: "bg-position:bottom", sampleClassName: "bg-position:bottom" },
  { className: "bg-position:left", sampleClassName: "bg-position:left" },
  { className: "bg-position:right", sampleClassName: "bg-position:right" },
  { className: "bg-position:center", sampleClassName: "bg-position:center" },
  { className: "bg-position:top-left", sampleClassName: "bg-position:top-left" },
  { className: "bg-position:top-right", sampleClassName: "bg-position:top-right" },
  { className: "bg-position:bottom-left", sampleClassName: "bg-position:bottom-left" },
  { className: "bg-position:bottom-right", sampleClassName: "bg-position:bottom-right" },
  { className: "bg-position:inherit", sampleClassName: "bg-position:inherit" },
  { className: "bg-position:initial", sampleClassName: "bg-position:initial" },
  { className: "bg-position:revert", sampleClassName: "bg-position:revert" },
  { className: "bg-position:revert-layer", sampleClassName: "bg-position:revert-layer" },
  { className: "bg-position:unset", sampleClassName: "bg-position:unset" },
] as const;

const backgroundPositionExampleGroups = [
  {
    title: "Side anchors",
    note: "Side values move the single background image to one edge of the positioning area. center keeps the image anchored in the middle.",
    samples: backgroundPositionSamples.slice(0, 5),
  },
  {
    title: "Corner anchors",
    note: "Corner values combine block and inline edges, so the same image can sit in any corner without changing repeat or size.",
    samples: backgroundPositionSamples.slice(5, 9),
  },
  {
    title: "Global keywords",
    note: "CSS-wide values reset or inherit the positioning behavior through the cascade.",
    samples: backgroundPositionSamples.slice(9),
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundPositionExamplesNote = "Each example anchors the same non-repeating image to a side, corner, or cascade-controlled position.";
const backgroundPositionReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-position.";
const backgroundPositionCssKeywordValues = new Set(["top", "bottom", "left", "right", "center"]);
const backgroundPositionCssKeywordRows = backgroundPositionGuidanceRows.filter((row) => backgroundPositionCssKeywordValues.has(row.value));
const backgroundPositionSupportedFormRows = backgroundPositionGuidanceRows.filter((row) => !backgroundPositionCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundPositionGlobalKeywordRows = backgroundPositionGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundPositionTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundPositionCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundPositionSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundPositionGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-position" groups={groups} />;
}

function BackgroundPositionSection({ sampleSurfaceClassName, sampleStyle }: { sampleSurfaceClassName: string; sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundPositionExampleGroups} listAttribute="data-bgposition-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName={sampleSurfaceClassName} sampleStyle={sampleStyle} />} rowAttribute="data-bgposition-example-row" />;
}

const backgroundSizeSamples = [
  { className: "bg-size:auto", sampleClassName: "bg-size:auto" },
  { className: "bg-size:cover", sampleClassName: "bg-size:cover" },
  { className: "bg-size:contain", sampleClassName: "bg-size:contain" },
  { className: "bg-size:full", sampleClassName: "bg-size:full" },
  { className: "bg-size:[100%_100%]", sampleClassName: "bg-size:[100%_100%]" },
] as const;

const backgroundSizeExampleGroups: readonly CoreExampleGroup<BackgroundSample>[] = [
  {
    title: "Intrinsic and fitted",
    note: "auto keeps the image's own size. cover crops to fill the box, while contain fits the whole image inside the box.",
    samples: backgroundSizeSamples.slice(0, 3),
  },
  {
    title: "One axis versus two",
    note: "full emits background-size:100%. The image width fills the positioning area while the omitted height stays auto and preserves the intrinsic ratio, so it can coincide visually with cover in this wide box. The two-value arbitrary sample stretches width and height independently for contrast.",
    samples: backgroundSizeSamples.slice(3),
  },
] as const;

const backgroundSizeExamplesNote = "Each example shows one sizing mode for the same intrinsic image: natural size, fitted size, or the TeaCSS single-value 100% alias.";
const backgroundSizeReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-size.";
const backgroundSizeCssKeywordValues = new Set(["auto", "cover", "contain"]);
const backgroundSizeCssKeywordRows = backgroundSizeGuidanceRows.filter((row) => backgroundSizeCssKeywordValues.has(row.value));
const backgroundSizeSupportedFormRows = backgroundSizeGuidanceRows.filter((row) => !backgroundSizeCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundSizeGlobalKeywordRows = backgroundSizeGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundSizeTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundSizeCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundSizeSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundSizeGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-size" groups={groups} />;
}

function BackgroundSizeSection({ sampleSurfaceClassName, sampleStyle }: { sampleSurfaceClassName: string; sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundSizeExampleGroups} listAttribute="data-bgsize-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName={sampleSurfaceClassName} sampleStyle={sampleStyle} />} rowAttribute="data-bgsize-example-row" />;
}

const backgroundClipBoxClassName = "w:[188px] h:[72px] p:[12px] border-width:[8px] border-style:dashed border-color:[rgba(255,255,255,0.5)] text-color:white";
const backgroundClipSamples = [
  { className: "bg-clip:border-box", sampleClassName: `bg-clip:border-box ${backgroundClipBoxClassName}` },
  { className: "bg-clip:padding-box", sampleClassName: `bg-clip:padding-box ${backgroundClipBoxClassName}` },
  { className: "bg-clip:content-box", sampleClassName: `bg-clip:content-box ${backgroundClipBoxClassName}` },
  { className: "bg-clip:border", sampleClassName: `bg-clip:border ${backgroundClipBoxClassName}` },
  { className: "bg-clip:padding", sampleClassName: `bg-clip:padding ${backgroundClipBoxClassName}` },
  { className: "bg-clip:content", sampleClassName: `bg-clip:content ${backgroundClipBoxClassName}` },
  {
    className: "bg-clip:text",
    sampleClassName: "bg-clip:text w:[188px] h:[72px] p:0 border-width:0 text-color:transparent font-size:[46px] font-weight:800 line-height:1 bg-size:[100%_100%]",
    children: "text",
    style: {
      backgroundImage: "linear-gradient(90deg,#0f766e,#ec4899)",
    },
  },
] as const;

const backgroundClipExampleGroups = [
  {
    title: "CSS box keywords",
    note: "The *-box values are CSS names that stop background painting at the matching border, padding, or content edge.",
    samples: backgroundClipSamples.slice(0, 3),
  },
  {
    title: "TeaCSS box aliases",
    note: "border, padding, and content are shorter TeaCSS aliases for the matching CSS box keywords.",
    samples: backgroundClipSamples.slice(3, 6),
  },
  {
    title: "Text clipping",
    note: "text clips the background to glyph shapes. Pair it with transparent text color so the image becomes the visible fill.",
    samples: backgroundClipSamples.slice(6),
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundClipExamplesNote = "Each example shows where the background paint is clipped, including text clipping for image-filled glyphs.";
const backgroundClipReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-clip.";
const backgroundClipCssKeywordValues = new Set(["border-box", "padding-box", "content-box", "text"]);
const backgroundClipCssKeywordRows = backgroundClipGuidanceRows.filter((row) => backgroundClipCssKeywordValues.has(row.value));
const backgroundClipSupportedFormRows = backgroundClipGuidanceRows.filter((row) => !backgroundClipCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundClipGlobalKeywordRows = backgroundClipGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundClipTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundClipCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundClipSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundClipGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-clip" groups={groups} />;
}

function BackgroundClipSection({ sampleStyle }: { sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundClipExampleGroups} listAttribute="data-bgclip-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgclip-example-row" />;
}

const backgroundOriginSamples = [
  { className: "bg-origin:border-box", sampleClassName: "bg-origin:border-box" },
  { className: "bg-origin:padding-box", sampleClassName: "bg-origin:padding-box" },
  { className: "bg-origin:content-box", sampleClassName: "bg-origin:content-box" },
  { className: "bg-origin:border", sampleClassName: "bg-origin:border" },
  { className: "bg-origin:padding", sampleClassName: "bg-origin:padding" },
  { className: "bg-origin:content", sampleClassName: "bg-origin:content" },
] as const;

const backgroundOriginExampleGroups = [
  {
    title: "CSS box keywords",
    note: "The *-box values choose which box edge background-position measures from.",
    samples: backgroundOriginSamples.slice(0, 3),
  },
  {
    title: "TeaCSS box aliases",
    note: "border, padding, and content are aliases for the matching origin boxes, keeping authoring short while emitting the same CSS intent.",
    samples: backgroundOriginSamples.slice(3),
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundOriginExamplesNote = "Each example shows which box edge the background image uses as its positioning area.";
const backgroundOriginReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-origin.";
const backgroundOriginCssKeywordValues = new Set(["border-box", "padding-box", "content-box"]);
const backgroundOriginCssKeywordRows = backgroundOriginGuidanceRows.filter((row) => backgroundOriginCssKeywordValues.has(row.value));
const backgroundOriginSupportedFormRows = backgroundOriginGuidanceRows.filter((row) => !backgroundOriginCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundOriginGlobalKeywordRows = backgroundOriginGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundOriginTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundOriginCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundOriginSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundOriginGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-origin" groups={groups} />;
}

function BackgroundOriginSection({ sampleSurfaceClassName, sampleStyle }: { sampleSurfaceClassName: string; sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundOriginExampleGroups} listAttribute="data-bgorigin-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName={sampleSurfaceClassName} sampleStyle={sampleStyle} />} rowAttribute="data-bgorigin-example-row" />;
}

const backgroundImageSamples = [
  { className: "bg-image:[linear-gradient(135deg,#0f766e,#ec4899)]", sampleClassName: "bg-image:[linear-gradient(135deg,#0f766e,#ec4899)]", children: "linear-gradient" },
  { className: "bg-image:[radial-gradient(circle,#0f766e,#22d3ee)]", sampleClassName: "bg-image:[radial-gradient(circle,#0f766e,#22d3ee)]", children: "radial-gradient" },
  { className: "bg-image:none", sampleClassName: "bg-image:none bg-color:teal-500", children: "none" },
] as const;

const backgroundImageExampleGroups: readonly CoreExampleGroup<BackgroundSample>[] = [
  {
    title: "CSS image functions",
    note: "Use bracket syntax for complete CSS image functions such as gradients. The whole function stays on the value side after bg-image:.",
    samples: backgroundImageSamples.slice(0, 2),
  },
  {
    title: "Reset image layer",
    note: "bg-image:none clears the image layer while leaving background-color available for a fallback fill.",
    samples: backgroundImageSamples.slice(2),
  },
] as const;

const backgroundImageExamplesNote = "Each example keeps the image value on the value side of bg-image:, including bracketed CSS image functions and the none reset.";
const backgroundImageReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-image.";
const backgroundImageCssKeywordRows = rowsByValue(backgroundImageGuidanceRows, ["none"]);
const backgroundImageSupportedFormRows = backgroundImageGuidanceRows.filter((row) => !backgroundImageCssKeywordRows.includes(row) && !isGlobalKeywordValue(row.value));
const backgroundImageGlobalKeywordRows = backgroundImageGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundImageTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundImageCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundImageSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundImageGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-image" groups={groups} />;
}

function BackgroundImageSection() {
  return <CoreExampleGroups groups={backgroundImageExampleGroups} listAttribute="data-bgimage-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName="w:[220px] h:[64px] text-color:white" />} rowAttribute="data-bgimage-example-row" />;
}

const backgroundAttachmentSamples = [
  { className: "bg-attachment:fixed", sampleClassName: "bg-attachment:fixed bg-repeat:no-repeat", children: <div className="h:[240px] p:2x">fixed to viewport while the scroll box moves</div> },
  { className: "bg-attachment:local", sampleClassName: "bg-attachment:local bg-repeat:no-repeat", children: <div className="h:[240px] p:2x">local scrolls with the inner content</div> },
  { className: "bg-attachment:scroll", sampleClassName: "bg-attachment:scroll bg-repeat:no-repeat", children: <div className="h:[240px] p:2x">scroll stays fixed to this element</div> },
] as const;

const backgroundAttachmentExampleGroups = [
  {
    title: "Viewport attachment",
    note: "fixed pins the background to the viewport while the scroll box moves over it.",
    samples: backgroundAttachmentSamples.slice(0, 1),
  },
  {
    title: "Scrollable content",
    note: "local scrolls the background with the element's inner content, which makes the image feel attached to that scroll area.",
    samples: backgroundAttachmentSamples.slice(1, 2),
  },
  {
    title: "Element attachment",
    note: "scroll keeps the background attached to the element box as page content scrolls.",
    samples: backgroundAttachmentSamples.slice(2),
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundAttachmentExamplesNote = "Each example shows where the background image is anchored while the page or element scrolls.";
const backgroundAttachmentReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-attachment.";
const backgroundAttachmentCssKeywordValues = new Set(["fixed", "local", "scroll"]);
const backgroundAttachmentCssKeywordRows = backgroundAttachmentGuidanceRows.filter((row) => backgroundAttachmentCssKeywordValues.has(row.value));
const backgroundAttachmentSupportedFormRows = backgroundAttachmentGuidanceRows.filter((row) => !backgroundAttachmentCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const backgroundAttachmentGlobalKeywordRows = backgroundAttachmentGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BackgroundAttachmentTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundAttachmentCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(backgroundAttachmentSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(backgroundAttachmentGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-attachment" groups={groups} />;
}

function BackgroundAttachmentSection({ sampleSurfaceClassName, sampleStyle }: { sampleSurfaceClassName: string; sampleStyle: DynamicBackgroundAssetStyle }) {
  return <CoreExampleGroups groups={backgroundAttachmentExampleGroups} listAttribute="data-bgattachment-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleSurfaceClassName={sampleSurfaceClassName} sampleStyle={sampleStyle} />} rowAttribute="data-bgattachment-example-row" />;
}

// Per-property demos: each renders above its property's reference list,
// illustrating its representative values.

export function BackgroundColorDemo() {
  return (
    <DemoCanvasWithReference
      title="background-color"
      intro="Solid fill from the palette, plus alpha, CSS variable fallback, transparent, and currentColor forms. The sections below show common examples, input form examples, and the grouped token reference."
      examplesNote={backgroundColorExamplesNote}
      reference={<BackgroundColorTokenReference />}
      referenceNote={backgroundColorReferenceNote}
    >
      <BackgroundColorSection />
    </DemoCanvasWithReference>
  );
}

export function BackgroundRepeatDemo() {
  return (
    <DemoCanvasWithReference title="background-repeat" intro="Controls how a single source image tiles across the box." examplesNote={backgroundRepeatExamplesNote} reference={<BackgroundRepeatTokenReference />} referenceNote={backgroundRepeatReferenceNote}>
      <BackgroundRepeatSection sampleSurfaceClassName="w:[220px] h:[64px] bg-size:[28px_28px] text-color:#18181b bg-color:#f8fafc" sampleStyle={dot} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionDemo() {
  return (
    <DemoCanvasWithReference title="background-position" intro="Anchors a single (non-repeating) background image within the box." examplesNote={backgroundPositionExamplesNote} reference={<BackgroundPositionTokenReference />} referenceNote={backgroundPositionReferenceNote}>
      <BackgroundPositionSection sampleSurfaceClassName="w:[220px] h:[64px] text-color:white bg-repeat:no-repeat bg-size:[96px_48px]" sampleStyle={intrinsicPhoto} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundSizeDemo() {
  return (
    <DemoCanvasWithReference title="background-size" intro="Scales the background image relative to the box." examplesNote={backgroundSizeExamplesNote} reference={<BackgroundSizeTokenReference />} referenceNote={backgroundSizeReferenceNote}>
      <BackgroundSizeSection sampleSurfaceClassName="w:[220px] h:[64px] text-color:white bg-color:#1e1b4b bg-repeat:no-repeat bg-position:center" sampleStyle={intrinsicPhoto} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundClipDemo() {
  return (
    <DemoCanvasWithReference title="background-clip" intro="Limits how far the background paints toward the box edges." examplesNote={backgroundClipExamplesNote} reference={<BackgroundClipTokenReference />} referenceNote={backgroundClipReferenceNote}>
      <BackgroundClipSection sampleStyle={photo} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundOriginDemo() {
  return (
    <DemoCanvasWithReference title="background-origin" intro="Sets which box edge the background image is positioned from." examplesNote={backgroundOriginExamplesNote} reference={<BackgroundOriginTokenReference />} referenceNote={backgroundOriginReferenceNote}>
      <BackgroundOriginSection sampleSurfaceClassName="w:[220px] h:[64px] text-color:white p:[16px] border-width:[8px] border-style:dashed border-color:[rgba(255,255,255,0.45)] bg-clip:border-box bg-repeat:no-repeat bg-size:[64px_64px]" sampleStyle={photo} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundImageDemo() {
  return (
    <DemoCanvasWithReference title="background-image" intro="Sets the background image layer — an arbitrary CSS value such as a gradient." examplesNote={backgroundImageExamplesNote} reference={<BackgroundImageTokenReference />} referenceNote={backgroundImageReferenceNote}>
      <BackgroundImageSection />
    </DemoCanvasWithReference>
  );
}

export function BackgroundAttachmentDemo() {
  return (
    <DemoCanvasWithReference title="background-attachment" intro="Controls whether the background scrolls with content, with the element, or stays fixed." examplesNote={backgroundAttachmentExamplesNote} reference={<BackgroundAttachmentTokenReference />} referenceNote={backgroundAttachmentReferenceNote}>
      <BackgroundAttachmentSection sampleSurfaceClassName="w:[260px] h:[96px] text-color:white overflow-y:auto bg-size:[260px_auto]" sampleStyle={photo} />
    </DemoCanvasWithReference>
  );
}
