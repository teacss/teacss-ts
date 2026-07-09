import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { type RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { StandardGeneratedTokenReference } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const swatch = { width: 220, height: 64, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;
const backgroundsTable = tables.backgrounds as GeneratedVocabTable;
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";

// A small dotted source image, used to show how repeat / position / size / origin
// reshape one tile. Transparent gaps let the box surface show through.
const dot = {
  backgroundImage: "radial-gradient(circle at center, #0f766e 0 6px, transparent 6px)",
  backgroundSize: "28px 28px",
} as const;
// A single decorative tile (no repeat), used for position / size demos.
const photo = { backgroundImage: "linear-gradient(135deg,#0f766e,#22d3ee,#facc15)" } as const;
const dark = { backgroundColor: "#1e1b4b" } as const;

type BackgroundSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function BackgroundSamples({ samples, sampleStyle = swatch }: { samples: readonly BackgroundSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children ?? tokenValueFromClassName(sample.className)}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function backgroundGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "background-color") {
    if (value === "transparent") return "Makes the background transparent while the element keeps its layout box.";
    if (value === "current") return "Uses currentColor, so the background follows the element's text color.";
    if (value === "black" || value === "white") return `Uses literal ${value} for the background fill.`;
    return `Uses the ${value} palette color as the solid background fill.`;
  }

  if (property === "background-image") return "Clears the background image layer; background-color can still paint behind it.";

  if (property === "background-repeat") {
    if (value === "repeat" || value === "both") return "Tiles the image on both axes.";
    if (value === "repeat-x" || value === "x") return "Repeats the image only across the horizontal axis.";
    if (value === "repeat-y" || value === "y") return "Repeats the image only down the vertical axis.";
    if (value === "no-repeat" || value === "none") return "Disables image tiling; the image is drawn once.";
    if (value === "space") return "Repeats whole tiles and distributes leftover space between them.";
    if (value === "round") return "Repeats tiles and scales them so they fit without clipping.";
  }

  if (property === "background-position") {
    if (value === "center") return "Centers the image inside the background positioning area.";
    if (value.includes("-")) return `Anchors the image to the ${value.replace("-", " ")} corner.`;
    return `Anchors the image to the ${value} side of the background positioning area.`;
  }
  if (property === "background-position-x") {
    if (value === "left" || value === "center" || value === "right") return `Anchors the image on the horizontal axis at ${value}.`;
    if (value.startsWith("[")) return "Uses bracket syntax for an exact horizontal background position.";
  }
  if (property === "background-position-y") {
    if (value === "top" || value === "center" || value === "bottom") return `Anchors the image on the vertical axis at ${value}.`;
    if (value.startsWith("[")) return "Uses bracket syntax for an exact vertical background position.";
  }
  if (property === "background-position-inline" || property === "background-position-block") {
    const axis = property.endsWith("inline") ? "inline" : "block";
    if (value === "start" || value === "center" || value === "end") return `Anchors the image at the logical ${axis}-axis ${value}, following writing mode and direction.`;
    if (value.startsWith("[")) return `Uses bracket syntax for an edge-relative ${axis}-axis offset.`;
  }

  if (property === "background-size") {
    if (value === "auto") return "Keeps the image at its natural size.";
    if (value === "cover") return "Scales the image until the box is covered; extra image area may be cropped.";
    if (value === "contain") return "Scales the image so the whole image fits inside the box.";
    if (value === "full") return "Stretches the image to 100% of both box axes.";
  }

  if (property === "background-clip") {
    if (value === "text") return "Clips the background to the glyph shapes; pair it with transparent text color.";
    const box = value.endsWith("-box") ? value : `${value}-box`;
    return `Stops background painting at the ${box.replace("-", " ")} edge.`;
  }

  if (property === "background-origin") {
    const box = value.endsWith("-box") ? value : `${value}-box`;
    return `Positions the background image from the ${box.replace("-", " ")} edge.`;
  }

  if (property === "background-attachment") {
    if (value === "fixed") return "Fixes the background to the viewport while the element scrolls over it.";
    if (value === "local") return "Moves the background with the element's scrollable content.";
    if (value === "scroll") return "Keeps the background attached to the element box as page content scrolls.";
  }

  return `Uses ${className} to set ${property} to ${value}.`;
}

const backgroundColorGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-color", (value, className) => backgroundGuidance("background-color", value, className));
const backgroundAttachmentGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-attachment", (value, className) => backgroundGuidance("background-attachment", value, className));
const backgroundClipGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-clip", (value, className) => backgroundGuidance("background-clip", value, className));
const backgroundImageGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-image", (value, className) => backgroundGuidance("background-image", value, className));
const backgroundOriginGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-origin", (value, className) => backgroundGuidance("background-origin", value, className));
const backgroundPositionGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position", (value, className) => backgroundGuidance("background-position", value, className));
const backgroundPositionXGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position-x", (value, className) => backgroundGuidance("background-position-x", value, className));
const backgroundPositionYGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position-y", (value, className) => backgroundGuidance("background-position-y", value, className));
const backgroundPositionInlineGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position-inline", (value, className) => backgroundGuidance("background-position-inline", value, className));
const backgroundPositionBlockGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-position-block", (value, className) => backgroundGuidance("background-position-block", value, className));
const backgroundRepeatGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-repeat", (value, className) => backgroundGuidance("background-repeat", value, className));
const backgroundSizeGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "background-size", (value, className) => backgroundGuidance("background-size", value, className));

type PaletteSwatchRow = GeneratedGuidanceRow & {
  family: string;
  step: string;
};

function parsePaletteSwatch(row: GeneratedGuidanceRow): PaletteSwatchRow | null {
  const dash = row.value.lastIndexOf("-");
  if (dash <= 0) return null;
  const family = row.value.slice(0, dash);
  const step = row.value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;
  return { ...row, family, step };
}

const backgroundColorPaletteGroups = (() => {
  const groups = new Map<string, PaletteSwatchRow[]>();
  const special: GeneratedGuidanceRow[] = [];

  for (const row of backgroundColorGuidanceRows) {
    const swatchRow = parsePaletteSwatch(row);
    if (!swatchRow) {
      special.push(row);
      continue;
    }

    const rows = groups.get(swatchRow.family);
    if (rows) rows.push(swatchRow);
    else groups.set(swatchRow.family, [swatchRow]);
  }

  return {
    palettes: Array.from(groups, ([family, rows]) => ({ family, rows })),
    special,
  };
})();

const paletteRamp: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" };
const paletteRampSwatch: CSSProperties = { width: 11, height: 11, borderRadius: 2, outline: `1px solid ${hairline}`, outlineOffset: -1 };
const checkerboardBackground =
  "linear-gradient(45deg,var(--demo-checker-color,#e4e4e7) 25%,transparent 25%),linear-gradient(-45deg,var(--demo-checker-color,#e4e4e7) 25%,transparent 25%),linear-gradient(45deg,transparent 75%,var(--demo-checker-color,#e4e4e7) 75%),linear-gradient(-45deg,transparent 75%,var(--demo-checker-color,#e4e4e7) 75%)";
const transparentSampleStyle: CSSProperties = {
  color: "var(--demo-transparent-text,#18181b)",
  textShadow: "var(--demo-transparent-text-shadow,none)",
  backgroundImage: checkerboardBackground,
  backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
  backgroundSize: "16px 16px",
};

function backgroundColorValue(row: GeneratedGuidanceRow) {
  return row.css?.match(/background-color:([^;]+);/)?.[1]?.trim();
}

function backgroundColorInputRow(value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `bg-color:${value}`,
    css: `background-color:${cssValue};`,
    guidance,
    value,
  };
}

function backgroundInputRow(prefix: string, property: string, value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${prefix}:${value}`,
    css: `${property}:${cssValue};`,
    guidance,
    value,
  };
}

function backgroundCssVariableFormRow(prefix: string, property: string) {
  return backgroundInputRow(prefix, property, "$value", "var(--value)", `Reads a value-side CSS variable for ${property}.`);
}

const backgroundColorInputFormRows: GeneratedGuidanceRow[] = [
  backgroundColorInputRow("#fff", "#fff", "Passes a raw hex color through unchanged."),
  backgroundColorInputRow("rgb(0,0,0)", "rgb(0,0,0)", "Passes a raw CSS color function through unchanged."),
  backgroundColorInputRow("[lab(50%_40_59.5)]", "lab(50% 40 59.5)", "Uses a bracketed arbitrary color; underscores become spaces inside the CSS value."),
  backgroundColorInputRow("$value", "var(--value)", "Reads a value-side CSS variable without applying palette namespaces."),
  backgroundColorInputRow("$value|white", "var(--value, white)", "Reads a CSS variable and falls back to white when the variable is unset."),
  backgroundColorInputRow("$value|rgb(0,0,0)", "var(--value, rgb(0,0,0))", "Reads a CSS variable with a fallback that can be a complete CSS color function."),
  backgroundColorInputRow("red-500/50", "color-mix(in oklab, var(--color-red-500) 50%, transparent)", "Applies TeaCSS opacity syntax to a palette color."),
  backgroundColorInputRow("current/50", "color-mix(in oklab, currentColor 50%, transparent)", "Applies TeaCSS opacity syntax to currentColor."),
  backgroundColorInputRow("$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", "Applies TeaCSS opacity syntax to a CSS variable color."),
  backgroundColorInputRow("[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", "Applies TeaCSS opacity syntax to a bracketed arbitrary color."),
];

const backgroundColorCssKeywordRows: GeneratedGuidanceRow[] = [
  ...backgroundColorPaletteGroups.special,
  ...Array.from(cssNamedColors)
    .filter((value) => !backgroundColorPaletteGroups.special.some((row) => row.value === value))
    .map((value) => backgroundColorInputRow(value, value, `Passes the CSS ${value} color keyword through as a raw background-color value.`)),
];

const backgroundColorGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundColorInputRow(value, value, cascadeGuidance("background-color", value)));
const backgroundColorSourceHint = "bg-color:black bg-color:white";

function ColorRampPreview({ rows }: { rows: readonly PaletteSwatchRow[] }) {
  return (
    <div style={paletteRamp}>
      {rows.map((row) => (
        <span key={row.className} style={{ ...paletteRampSwatch, backgroundColor: backgroundColorValue(row) }} data-step={row.step} />
      ))}
    </div>
  );
}

const backgroundColorExamplesNote = "Each example focuses on one authoring form: theme palette colors, opacity, CSS variables, raw CSS colors, arbitrary values, and special color behavior.";
const backgroundColorReferenceNote = "Complete list of theme palette tokens, CSS color keywords, TeaCSS-supported input forms, and global keywords. Open when you need the full generated surface.";
const backgroundColorReferenceScope = "data-bgcolor-token-reference";
const backgroundColorReferenceCss = tokenReferenceNaturalColumnsCss(backgroundColorReferenceScope, 6);

function BackgroundColorTokenReference() {
  const groups: RuleReferenceGroup[] = [
    ...backgroundColorPaletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      preview: <ColorRampPreview rows={group.rows} />,
      tokenColumns: 6,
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

  return <TokenReferenceGroups anchorPrefix="bg-color" css={backgroundColorReferenceCss} groupDataAttribute="data-family" groups={groups} scopeAttribute={backgroundColorReferenceScope} title={tokenReferenceTitles.themeTokens} />;
}

function BackgroundColorExamplesSection() {
  return <CoreExampleGroups groups={backgroundColorExampleGroups} listAttribute="data-bgcolor-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} />} rowAttribute="data-bgcolor-example-row" sourceHint={backgroundColorSourceHint} />;
}

function BackgroundColorSection() {
  return <BackgroundColorExamplesSection />;
}

const backgroundColorSamples = [
  { className: "bg-color:blue-500", sampleClassName: "bg-color:blue-500", children: "palette", style: { color: "var(--demo-on-palette-fill,#18181b)" } },
  { className: "bg-color:teal-500", sampleClassName: "bg-color:teal-500", children: "palette", style: { color: "var(--demo-on-palette-fill,#18181b)" } },
  { className: "bg-color:blue-500/50", sampleClassName: "bg-color:blue-500/50", children: "50% alpha", style: { color: "var(--demo-on-soft-fill,#1e1b4b)" } },
  {
    className: "bg-color:$surface|white",
    sampleClassName: "bg-color:$surface|white",
    children: "var fallback",
    style: { color: "#18181b", outline: "1px solid color-mix(in oklab, currentColor 18%, transparent)" },
  },
  {
    className: "bg-color:transparent",
    sampleClassName: "bg-color:transparent",
    children: "transparent",
    style: transparentSampleStyle,
  },
  {
    className: "bg-color:current",
    sampleClassName: "bg-color:current",
    children: <span style={{ color: "#fff" }}>currentColor</span>,
    style: { color: "#0f766e" },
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
        sampleClassName: "bg-color:[#abc]/30",
        children: "30% alpha",
        style: { color: "var(--demo-on-soft-fill,#1e1b4b)" },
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
        sampleClassName: "bg-color:red",
        children: "named color",
        style: { backgroundColor: "red" },
      },
      {
        className: "bg-color:rgb(0,0,0)",
        sampleClassName: "bg-color:rgb(0,0,0)",
        children: "color fn",
        style: { backgroundColor: "rgb(0,0,0)" },
      },
    ],
  },
  {
    title: "Arbitrary color",
    note: "Use bracket syntax for a complete CSS value that needs spaces or newer color syntax. Underscores inside brackets become spaces.",
    samples: [
      {
        className: "bg-color:[lab(50%_40_59.5)]",
        sampleClassName: "bg-color:[lab(50%_40_59.5)]",
        children: "arbitrary",
        style: { color: "#fff" },
      },
    ],
  },
  {
    title: "Special color behavior",
    note: "transparent removes the fill while preserving layout. current follows currentColor, which is useful when background and foreground state should move together.",
    samples: [backgroundColorSamples[4], backgroundColorSamples[5]],
  },
] as const;

type BackgroundExampleGroup = CoreExampleGroup<BackgroundSample> & {
  sampleStyle?: CSSProperties;
};

function BackgroundExamplesSection({ groups, sampleStyle = swatch }: { groups: readonly BackgroundExampleGroup[]; sampleStyle?: CSSProperties }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-background-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={group.sampleStyle ?? sampleStyle} />} rowAttribute="data-background-example-row" />;
}

const backgroundRepeatSamples = [
  { className: "bg-repeat:repeat", sampleClassName: "bg-repeat:repeat" },
  { className: "bg-repeat:repeat-x", sampleClassName: "bg-repeat:repeat-x" },
  { className: "bg-repeat:repeat-y", sampleClassName: "bg-repeat:repeat-y" },
  { className: "bg-repeat:no-repeat", sampleClassName: "bg-repeat:no-repeat" },
  { className: "bg-repeat:space", sampleClassName: "bg-repeat:space" },
  { className: "bg-repeat:round", sampleClassName: "bg-repeat:round" },
  { className: "bg-repeat:both", sampleClassName: "bg-repeat:both" },
  { className: "bg-repeat:x", sampleClassName: "bg-repeat:x" },
  { className: "bg-repeat:y", sampleClassName: "bg-repeat:y" },
  { className: "bg-repeat:none", sampleClassName: "bg-repeat:none" },
] as const;

const backgroundRepeatExampleGroups = [
  {
    title: "Both axes",
    note: "repeat is the CSS value for tiling on both axes. both is the TeaCSS alias that emits the same behavior. Tiles the image on both axes.",
    samples: [backgroundRepeatSamples[0], backgroundRepeatSamples[6]],
  },
  {
    title: "Single axis",
    note: "repeat-x and x repeat only across the horizontal axis. repeat-y and y repeat only down the vertical axis.",
    samples: [backgroundRepeatSamples[1], backgroundRepeatSamples[2], backgroundRepeatSamples[7], backgroundRepeatSamples[8]],
  },
  {
    title: "No tiling",
    note: "no-repeat is the CSS value. none is the TeaCSS alias. Disables image tiling and draws the source once.",
    samples: [backgroundRepeatSamples[3], backgroundRepeatSamples[9]],
  },
  {
    title: "Tile fitting",
    note: "space repeats whole tiles and distributes leftover room between them. round repeats tiles and scales them so the row fits cleanly.",
    samples: [backgroundRepeatSamples[4], backgroundRepeatSamples[5]],
  },
] as const satisfies readonly CoreExampleGroup<BackgroundSample>[];

const backgroundRepeatExamplesNote = "Each example shows how the same source image tiles, stops, or fits across the background box.";
const backgroundRepeatReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-repeat.";
const backgroundRepeatCssKeywordValues = new Set(["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"]);
const backgroundRepeatCssKeywordRows = backgroundRepeatGuidanceRows.filter((row) => backgroundRepeatCssKeywordValues.has(row.value));
const backgroundRepeatSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  backgroundRepeatGuidanceRows.filter((row) => !backgroundRepeatCssKeywordValues.has(row.value)),
  [backgroundInputRow("bg-repeat", "background-repeat", "[repeat_space]", "repeat space", "Uses bracket syntax for a two-value background-repeat pattern."), backgroundCssVariableFormRow("bg-repeat", "background-repeat")],
);
const backgroundRepeatGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-repeat", "background-repeat", value, value, cascadeGuidance("background-repeat", value)));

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
  ];

  return <TokenReferenceGroups anchorPrefix="bg-repeat" groups={groups} />;
}

function BackgroundRepeatSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
  return <CoreExampleGroups groups={backgroundRepeatExampleGroups} listAttribute="data-bgrepeat-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgrepeat-example-row" />;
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
const backgroundPositionSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  backgroundPositionGuidanceRows.filter((row) => !backgroundPositionCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value)),
  [
    backgroundInputRow("bg-position", "background-position", "50%", "50%", "Uses a percentage value for the background position."),
    backgroundInputRow("bg-position", "background-position", "10px", "10px", "Uses a CSS length value for the background position."),
    backgroundInputRow("bg-position", "background-position", "[10px_20px]", "10px 20px", "Uses bracket syntax for a two-axis background position."),
    backgroundCssVariableFormRow("bg-position", "background-position"),
  ],
);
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

function BackgroundPositionSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
  return <CoreExampleGroups groups={backgroundPositionExampleGroups} listAttribute="data-bgposition-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgposition-example-row" />;
}

const backgroundPositionXSamples = [
  { className: "bg-position-x:left", sampleClassName: "bg-position-x:left" },
  { className: "bg-position-x:center", sampleClassName: "bg-position-x:center" },
  { className: "bg-position-x:right", sampleClassName: "bg-position-x:right" },
  { className: "bg-position-x:[left_2rem]", sampleClassName: "bg-position-x:[left_2rem]" },
  { className: "bg-position-x:inherit", sampleClassName: "bg-position-x:inherit" },
  { className: "bg-position-x:initial", sampleClassName: "bg-position-x:initial" },
] as const;

const backgroundPositionXExampleGroups = [
  {
    title: "Horizontal anchors",
    note: "left, center, and right move only the horizontal coordinate. The vertical coordinate can still come from background-position-y or the browser default.",
    samples: backgroundPositionXSamples.slice(0, 3),
  },
  {
    title: "Offset from an edge",
    note: "Bracket syntax keeps the CSS two-part x-position grammar together, such as left plus a fixed offset.",
    samples: backgroundPositionXSamples.slice(3, 4),
  },
  {
    title: "Global keywords",
    note: "CSS-wide values inherit or reset only the horizontal coordinate.",
    samples: backgroundPositionXSamples.slice(4),
  },
] as const satisfies readonly BackgroundExampleGroup[];

const backgroundPositionYSamples = [
  { className: "bg-position-y:top", sampleClassName: "bg-position-y:top" },
  { className: "bg-position-y:center", sampleClassName: "bg-position-y:center" },
  { className: "bg-position-y:bottom", sampleClassName: "bg-position-y:bottom" },
  { className: "bg-position-y:[top_10%]", sampleClassName: "bg-position-y:[top_10%]" },
  { className: "bg-position-y:inherit", sampleClassName: "bg-position-y:inherit" },
  { className: "bg-position-y:initial", sampleClassName: "bg-position-y:initial" },
] as const;

const backgroundPositionYExampleGroups = [
  {
    title: "Vertical anchors",
    note: "top, center, and bottom move only the vertical coordinate. The horizontal coordinate can still come from background-position-x or the browser default.",
    samples: backgroundPositionYSamples.slice(0, 3),
  },
  {
    title: "Offset from an edge",
    note: "Bracket syntax keeps the CSS y-position grammar together, such as top plus a percentage offset.",
    samples: backgroundPositionYSamples.slice(3, 4),
  },
  {
    title: "Global keywords",
    note: "CSS-wide values inherit or reset only the vertical coordinate.",
    samples: backgroundPositionYSamples.slice(4),
  },
] as const satisfies readonly BackgroundExampleGroup[];

const backgroundPositionXExamplesNote = "Each example changes only the horizontal background position while the vertical axis stays centered.";
const backgroundPositionYExamplesNote = "Each example changes only the vertical background position while the horizontal axis stays centered.";
const backgroundPositionXReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-position-x.";
const backgroundPositionYReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-position-y.";

function BackgroundPositionXTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="bg-position-x" rows={backgroundPositionXGuidanceRows} />;
}

function BackgroundPositionYTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="bg-position-y" rows={backgroundPositionYGuidanceRows} />;
}

const backgroundPositionInlineSamples = [
  { className: "bg-position-a:start", sampleClassName: "bg-position-a:start" },
  { className: "bg-position-a:center", sampleClassName: "bg-position-a:center" },
  { className: "bg-position-a:end", sampleClassName: "bg-position-a:end" },
  { className: "bg-position-a:[start_2rem]", sampleClassName: "bg-position-a:[start_2rem]" },
  { className: "bg-position-a:inherit", sampleClassName: "bg-position-a:inherit" },
  { className: "bg-position-a:initial", sampleClassName: "bg-position-a:initial" },
] as const;

const backgroundPositionInlineExampleGroups = [
  {
    title: "Logical inline anchors",
    note: "start and end follow inline direction, while center stays in the middle. In horizontal left-to-right text these resemble left, right, and center without hard-coding physical sides.",
    samples: backgroundPositionInlineSamples.slice(0, 3),
  },
  {
    title: "Writing-mode aware",
    note: "The same start token follows the inline axis when writing mode changes. This vertical sample moves the image toward the top instead of a physical left edge.",
    samples: [{ ...backgroundPositionInlineSamples[0], children: "vertical inline start", style: { writingMode: "vertical-rl" } }],
  },
  {
    title: "Offset and cascade forms",
    note: "Bracket syntax keeps an edge plus offset together. Global keywords inherit or reset only the logical inline coordinate.",
    samples: backgroundPositionInlineSamples.slice(3),
  },
] as const satisfies readonly BackgroundExampleGroup[];

const backgroundPositionBlockSamples = [
  { className: "bg-position-c:start", sampleClassName: "bg-position-c:start" },
  { className: "bg-position-c:center", sampleClassName: "bg-position-c:center" },
  { className: "bg-position-c:end", sampleClassName: "bg-position-c:end" },
  { className: "bg-position-c:[end_10%]", sampleClassName: "bg-position-c:[end_10%]" },
  { className: "bg-position-c:inherit", sampleClassName: "bg-position-c:inherit" },
  { className: "bg-position-c:initial", sampleClassName: "bg-position-c:initial" },
] as const;

const backgroundPositionBlockExampleGroups = [
  {
    title: "Logical block anchors",
    note: "start and end follow block flow, while center stays in the middle. In horizontal writing these usually correspond to top and bottom.",
    samples: backgroundPositionBlockSamples.slice(0, 3),
  },
  {
    title: "Writing-mode aware",
    note: "The same start token follows the block axis when writing mode changes. In vertical-rl text the block start edge is on the right.",
    samples: [{ ...backgroundPositionBlockSamples[0], children: "vertical block start", style: { writingMode: "vertical-rl" } }],
  },
  {
    title: "Offset and cascade forms",
    note: "Bracket syntax keeps an edge plus offset together. Global keywords inherit or reset only the logical block coordinate.",
    samples: backgroundPositionBlockSamples.slice(3),
  },
] as const satisfies readonly BackgroundExampleGroup[];

function BackgroundPositionInlineTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="bg-position-a" rows={backgroundPositionInlineGuidanceRows} />;
}

function BackgroundPositionBlockTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="bg-position-c" rows={backgroundPositionBlockGuidanceRows} />;
}

const backgroundSizeSamples = [
  { className: "bg-size:auto", sampleClassName: "bg-size:auto" },
  { className: "bg-size:cover", sampleClassName: "bg-size:cover" },
  { className: "bg-size:contain", sampleClassName: "bg-size:contain" },
  { className: "bg-size:full", sampleClassName: "bg-size:full" },
] as const;

const backgroundSizeExampleGroups: readonly CoreExampleGroup<BackgroundSample>[] = [
  {
    title: "Intrinsic and fitted",
    note: "auto keeps the image's own size. cover crops to fill the box, while contain fits the whole image inside the box.",
    samples: backgroundSizeSamples.slice(0, 3),
  },
  {
    title: "Two-axis stretch",
    note: "full is the TeaCSS value for stretching the background image to 100% of both box axes.",
    samples: backgroundSizeSamples.slice(3),
  },
] as const;

const backgroundSizeExamplesNote = "Each example shows one sizing mode for the same background image: intrinsic, fitted, or stretched.";
const backgroundSizeReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for background-size.";
const backgroundSizeCssKeywordRows = backgroundSizeGuidanceRows.filter((row) => row.value !== "full" && !isGlobalKeywordValue(row.value));
const backgroundSizeSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  backgroundSizeGuidanceRows.filter((row) => row.value === "full"),
  [
    backgroundInputRow("bg-size", "background-size", "50%", "50%", "Uses a percentage value for background-size."),
    backgroundInputRow("bg-size", "background-size", "100px", "100px", "Uses a CSS length value for background-size."),
    backgroundInputRow("bg-size", "background-size", "[200px]", "200px", "Uses bracket syntax for an arbitrary single-axis size."),
    backgroundInputRow("bg-size", "background-size", "[50%_auto]", "50% auto", "Uses bracket syntax for a two-axis background-size value."),
    backgroundCssVariableFormRow("bg-size", "background-size"),
  ],
);
const backgroundSizeGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-size", "background-size", value, value, cascadeGuidance("background-size", value)));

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

function BackgroundSizeSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
  return <CoreExampleGroups groups={backgroundSizeExampleGroups} listAttribute="data-bgsize-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgsize-example-row" />;
}

const backgroundClipSamples = [
  { className: "bg-clip:border-box", sampleClassName: "bg-clip:border-box" },
  { className: "bg-clip:padding-box", sampleClassName: "bg-clip:padding-box" },
  { className: "bg-clip:content-box", sampleClassName: "bg-clip:content-box" },
  { className: "bg-clip:border", sampleClassName: "bg-clip:border" },
  { className: "bg-clip:padding", sampleClassName: "bg-clip:padding" },
  { className: "bg-clip:content", sampleClassName: "bg-clip:content" },
  {
    className: "bg-clip:text",
    sampleClassName: "bg-clip:text",
    children: "text",
    style: {
      width: 188,
      height: 72,
      padding: 0,
      border: 0,
      boxSizing: "border-box",
      color: "transparent",
      backgroundImage: "linear-gradient(90deg,#0f766e,#ec4899)",
      backgroundSize: "100% 100%",
      fontSize: 46,
      fontWeight: 800,
      lineHeight: 1,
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
const backgroundClipSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  backgroundClipGuidanceRows.filter((row) => !backgroundClipCssKeywordValues.has(row.value)),
  [backgroundInputRow("bg-clip", "background-clip", "[text]", "text", "Uses bracket syntax for an arbitrary background-clip value."), backgroundCssVariableFormRow("bg-clip", "background-clip")],
);
const backgroundClipGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-clip", "background-clip", value, value, cascadeGuidance("background-clip", value)));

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

function BackgroundClipSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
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
const backgroundOriginSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  backgroundOriginGuidanceRows.filter((row) => !backgroundOriginCssKeywordValues.has(row.value)),
  [backgroundInputRow("bg-origin", "background-origin", "[content-box]", "content-box", "Uses bracket syntax for an arbitrary background-origin value."), backgroundCssVariableFormRow("bg-origin", "background-origin")],
);
const backgroundOriginGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-origin", "background-origin", value, value, cascadeGuidance("background-origin", value)));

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

function BackgroundOriginSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
  return <CoreExampleGroups groups={backgroundOriginExampleGroups} listAttribute="data-bgorigin-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgorigin-example-row" />;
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
const backgroundImageSupportedFormRows: GeneratedGuidanceRow[] = [
  backgroundCssVariableFormRow("bg-image", "background-image"),
  backgroundInputRow("bg-image", "background-image", "[url(x.png)]", "url(x.png)", "Uses bracket syntax for a complete CSS url() image value."),
  backgroundInputRow("bg-image", "background-image", "[linear-gradient(135deg,#0f766e,#ec4899)]", "linear-gradient(135deg,#0f766e,#ec4899)", "Uses bracket syntax for a complete CSS image function."),
  backgroundInputRow("bg-image", "background-image", "[radial-gradient(circle,#0f766e,#22d3ee)]", "radial-gradient(circle,#0f766e,#22d3ee)", "Uses bracket syntax for a complete CSS image function."),
];
const backgroundImageGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-image", "background-image", value, value, cascadeGuidance("background-image", value)));

function BackgroundImageTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundImageGuidanceRows),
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
  return <CoreExampleGroups groups={backgroundImageExampleGroups} listAttribute="data-bgimage-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} />} rowAttribute="data-bgimage-example-row" />;
}

const backgroundAttachmentSamples = [
  { className: "bg-attachment:fixed", sampleClassName: "bg-attachment:fixed bg-repeat:no-repeat", children: <div style={{ height: 240, padding: 8 }}>fixed to viewport while the scroll box moves</div> },
  { className: "bg-attachment:local", sampleClassName: "bg-attachment:local bg-repeat:no-repeat", children: <div style={{ height: 240, padding: 8 }}>local scrolls with the inner content</div> },
  { className: "bg-attachment:scroll", sampleClassName: "bg-attachment:scroll bg-repeat:no-repeat", children: <div style={{ height: 240, padding: 8 }}>scroll stays fixed to this element</div> },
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
const backgroundAttachmentSupportedFormRows: GeneratedGuidanceRow[] = [backgroundInputRow("bg-attachment", "background-attachment", "[fixed]", "fixed", "Uses bracket syntax for an arbitrary background-attachment value."), backgroundCssVariableFormRow("bg-attachment", "background-attachment")];
const backgroundAttachmentGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => backgroundInputRow("bg-attachment", "background-attachment", value, value, cascadeGuidance("background-attachment", value)));

function BackgroundAttachmentTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(backgroundAttachmentGuidanceRows),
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

function BackgroundAttachmentSection({ sampleStyle }: { sampleStyle: CSSProperties }) {
  return <CoreExampleGroups groups={backgroundAttachmentExampleGroups} listAttribute="data-bgattachment-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={sampleStyle} />} rowAttribute="data-bgattachment-example-row" />;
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
  const base = { ...swatch, ...dot, color: "#18181b", backgroundColor: "#f8fafc" } as const;
  return (
    <DemoCanvasWithReference title="background-repeat" intro="Controls how a single source image tiles across the box." examplesNote={backgroundRepeatExamplesNote} reference={<BackgroundRepeatTokenReference />} referenceNote={backgroundRepeatReferenceNote}>
      <BackgroundRepeatSection sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: "no-repeat", backgroundSize: "72px auto" } as const;
  return (
    <DemoCanvasWithReference title="background-position" intro="Anchors a single (non-repeating) background image within the box." examplesNote={backgroundPositionExamplesNote} reference={<BackgroundPositionTokenReference />} referenceNote={backgroundPositionReferenceNote}>
      <BackgroundPositionSection sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionXDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: "no-repeat", backgroundSize: "72px auto", backgroundPositionY: "center" } as const;
  return (
    <DemoCanvasWithReference
      title="background-position-x"
      intro="Moves only the horizontal coordinate of a background image. Pair it with background-position-y when both axes need explicit control."
      examplesNote={backgroundPositionXExamplesNote}
      reference={<BackgroundPositionXTokenReference />}
      referenceNote={backgroundPositionXReferenceNote}
    >
      <BackgroundExamplesSection groups={backgroundPositionXExampleGroups} sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionYDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: "no-repeat", backgroundSize: "72px auto", backgroundPositionX: "center" } as const;
  return (
    <DemoCanvasWithReference
      title="background-position-y"
      intro="Moves only the vertical coordinate of a background image. Pair it with background-position-x when both axes need explicit control."
      examplesNote={backgroundPositionYExamplesNote}
      reference={<BackgroundPositionYTokenReference />}
      referenceNote={backgroundPositionYReferenceNote}
    >
      <BackgroundExamplesSection groups={backgroundPositionYExampleGroups} sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionInlineDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: "no-repeat", backgroundSize: "46px 46px", backgroundPositionBlock: "center" } as CSSProperties;
  return (
    <DemoCanvasWithReference
      title="background-position-inline"
      intro="Sets only the logical inline coordinate of a background image. Use `bg-position-a:*` when placement should follow writing direction instead of hard-coding left or right."
      examplesNote="The examples compare inline start, center, end, writing-mode behavior, edge offsets, and cascade forms."
      reference={<BackgroundPositionInlineTokenReference />}
      referenceNote="CSS logical-axis keywords, TeaCSS bracket forms, and global keywords for background-position-inline."
    >
      <CoreExampleGroups groups={backgroundPositionInlineExampleGroups} listAttribute="data-bgpositioninline-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={base} />} rowAttribute="data-bgpositioninline-example-row" />
    </DemoCanvasWithReference>
  );
}

export function BackgroundPositionBlockDemo() {
  const base = { ...swatch, ...photo, backgroundRepeat: "no-repeat", backgroundSize: "46px 46px", backgroundPositionInline: "center" } as CSSProperties;
  return (
    <DemoCanvasWithReference
      title="background-position-block"
      intro="Sets only the logical block coordinate of a background image. Use `bg-position-c:*` when placement should follow writing mode instead of hard-coding top or bottom."
      examplesNote="The examples compare block start, center, end, writing-mode behavior, edge offsets, and cascade forms."
      reference={<BackgroundPositionBlockTokenReference />}
      referenceNote="CSS logical-axis keywords, TeaCSS bracket forms, and global keywords for background-position-block."
    >
      <CoreExampleGroups groups={backgroundPositionBlockExampleGroups} listAttribute="data-bgpositionblock-example-list" renderSamples={(group) => <BackgroundSamples samples={group.samples} sampleStyle={base} />} rowAttribute="data-bgpositionblock-example-row" />
    </DemoCanvasWithReference>
  );
}

export function BackgroundSizeDemo() {
  const base = { ...swatch, ...dark, ...photo, backgroundRepeat: undefined } as const;
  return (
    <DemoCanvasWithReference title="background-size" intro="Scales the background image relative to the box." examplesNote={backgroundSizeExamplesNote} reference={<BackgroundSizeTokenReference />} referenceNote={backgroundSizeReferenceNote}>
      <BackgroundSizeSection sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundClipDemo() {
  const fill = { ...photo, backgroundRepeat: "no-repeat" } as const;
  return (
    <DemoCanvasWithReference title="background-clip" intro="Limits how far the background paints toward the box edges." examplesNote={backgroundClipExamplesNote} reference={<BackgroundClipTokenReference />} referenceNote={backgroundClipReferenceNote}>
      <BackgroundClipSection sampleStyle={{ ...swatch, ...fill, width: 188, height: 72, padding: 12, border: "8px dashed rgba(255,255,255,0.5)", boxSizing: "border-box" }} />
    </DemoCanvasWithReference>
  );
}

export function BackgroundOriginDemo() {
  // A non-repeating image sized to one corner makes the positioning area visible.
  // The same dashed border frames each box so the shift in origin reads clearly.
  const frame = { ...swatch, width: 220, padding: 16, border: "8px dashed rgba(255,255,255,0.45)", backgroundClip: "border-box" } as const;
  const tile = { ...photo, backgroundRepeat: "no-repeat", backgroundSize: "64px 64px" } as const;
  return (
    <DemoCanvasWithReference title="background-origin" intro="Sets which box edge the background image is positioned from." examplesNote={backgroundOriginExamplesNote} reference={<BackgroundOriginTokenReference />} referenceNote={backgroundOriginReferenceNote}>
      <BackgroundOriginSection sampleStyle={{ ...frame, ...tile }} />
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
  const base = { ...swatch, ...photo, width: 260, height: 96, overflowY: "auto", backgroundSize: "260px auto" } as const;
  return (
    <DemoCanvasWithReference title="background-attachment" intro="Controls whether the background scrolls with content, with the element, or stays fixed." examplesNote={backgroundAttachmentExamplesNote} reference={<BackgroundAttachmentTokenReference />} referenceNote={backgroundAttachmentReferenceNote}>
      <BackgroundAttachmentSection sampleStyle={base} />
    </DemoCanvasWithReference>
  );
}
