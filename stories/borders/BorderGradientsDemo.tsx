import { cssNamedColors, globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import tables from "../_vocab/tables.generated.json";

// A gradient border needs a width — `border-width:4` here. The interior stays
// transparent; the gradient paints the 4px border. (border-image ignores
// border-radius, so these stay square.) Stops are `border-from:` / `-via:` / `-to:`.
const box = { width: 200, height: 56, display: "grid", placeItems: "center", fontFamily: "ui-monospace, monospace", fontSize: 12, color: "color-mix(in oklab, currentColor 60%, transparent)" } as const;
const bordersTable = tables.borders as GeneratedVocabTable;
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const borderGradientFirst = "var(--T-border-gradient-position,) var(--T-border-gradient-shape,) var(--T-border-gradient-size,) var(--T-border-gradient-at,) var(--T-border-gradient-interp, in oklab)";
const borderGradientStops = `var(--T-border-gradient-via-stops, ${borderGradientFirst}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position))`;
const borderGradientViaStops = `${borderGradientFirst}, var(--T-border-gradient-from) var(--T-border-gradient-from-position), var(--T-border-gradient-via) var(--T-border-gradient-via-position), var(--T-border-gradient-to) var(--T-border-gradient-to-position)`;

type BorderGradientSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

type PaletteSwatchRow = GeneratedGuidanceRow & {
  family: string;
  step: string;
};

function gradientTokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function BorderGradientSamples({ samples, sampleStyle = box }: { samples: readonly BorderGradientSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children ?? gradientTokenValue(sample.className)}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function borderGradientGuidance(property: string, value: string, className: string) {
  if (property === "border-linear") {
    if (className === "border-linear") return "Creates a default top-to-bottom linear gradient border.";
    if (className.startsWith("border-linear-to:")) return `Points the linear border gradient toward ${value.replace("-", " ")}.`;
    if (value === "oklch") return "Blends border gradient colors through OKLCH for a more perceptual color path.";
    if (value === "longer") return "Uses the longer hue interpolation path for hue-aware border gradient blending.";
    return `Sets the linear border gradient angle to ${value}.`;
  }
  if (property === "border-radial") {
    if (className === "border-radial") return "Creates the default centered radial gradient border.";
    if (className.startsWith("border-radial-at:")) return `Moves the radial border gradient center to ${value.replace("-", " ")}.`;
    if (value === "circle" || value === "ellipse") return `Uses a ${value} radial gradient shape for the border image.`;
    return `Uses the ${value} radial size keyword for the border gradient.`;
  }
  if (property === "border-conic") {
    if (className === "border-conic") return "Creates the default centered conic gradient border.";
    if (className.startsWith("border-conic-at:")) return `Moves the conic border gradient center to ${value.replace("-", " ")}.`;
    return `Starts the conic border gradient sweep at ${value}.`;
  }
  if (property === "border-from" || property === "border-via" || property === "border-to") {
    const stop = property.slice("border-".length) as "from" | "via" | "to";
    if (className.includes("-position:")) return `Places the ${stop} border gradient stop at ${value}.`;
    const label = stop === "from" ? "start" : stop === "via" ? "middle" : "end";
    if (value === "transparent") return `Makes the ${label} gradient border color stop transparent.`;
    if (value === "current") return `Uses currentColor for the ${label} gradient border color stop.`;
    if (value === "black" || value === "white") return `Uses literal ${value} for the ${label} gradient border color stop.`;
    return `Uses the ${value} palette color for the ${label} gradient border color stop.`;
  }
  return `Sets ${property} to ${value}.`;
}

function borderGradientReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className,
    css,
    guidance,
    value: gradientTokenValue(className),
  };
}

function withAdditionalRows(rows: readonly GeneratedGuidanceRow[], additionalRows: readonly GeneratedGuidanceRow[]) {
  const seen = new Set(rows.map((row) => row.className));
  return [
    ...rows,
    ...additionalRows.filter((row) => {
      if (seen.has(row.className)) return false;
      seen.add(row.className);
      return true;
    }),
  ];
}

function referenceRows(rows: readonly GeneratedGuidanceRow[]) {
  return rows.map((row) => ({ className: row.className, css: row.css, guidance: row.guidance }));
}

function parsePaletteSwatch(row: GeneratedGuidanceRow): PaletteSwatchRow | null {
  const dash = row.value.lastIndexOf("-");
  if (dash <= 0) return null;
  const family = row.value.slice(0, dash);
  const step = row.value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;
  return { ...row, family, step };
}

function borderGradientStopPaletteGroups(rows: readonly GeneratedGuidanceRow[]) {
  const groups = new Map<string, PaletteSwatchRow[]>();
  const special: GeneratedGuidanceRow[] = [];

  for (const row of rows) {
    const swatchRow = parsePaletteSwatch(row);
    if (!swatchRow) {
      special.push(row);
      continue;
    }

    const groupRows = groups.get(swatchRow.family);
    if (groupRows) groupRows.push(swatchRow);
    else groups.set(swatchRow.family, [swatchRow]);
  }

  return {
    palettes: Array.from(groups, ([family, rows]) => ({ family, rows })),
    special,
  };
}

const paletteRamp: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" };
const paletteRampSwatch: CSSProperties = { width: 11, height: 11, borderRadius: 2, outline: `1px solid ${hairline}`, outlineOffset: -1 };

function borderGradientStopValue(row: GeneratedGuidanceRow, stop: "from" | "to") {
  return row.css?.match(new RegExp(`--T-border-gradient-${stop}:([^;]+);`))?.[1]?.trim();
}

function ColorRampPreview({ rows, stop }: { rows: readonly PaletteSwatchRow[]; stop: "from" | "to" }) {
  return (
    <div style={paletteRamp}>
      {rows.map((row) => (
        <span key={row.className} style={{ ...paletteRampSwatch, backgroundColor: borderGradientStopValue(row, stop) }} data-step={row.step} />
      ))}
    </div>
  );
}

function borderGradientStopColorCss(stop: "from" | "via" | "to", cssValue: string) {
  if (stop === "via") return `--T-border-gradient-via:${cssValue};--T-border-gradient-via-stops:${borderGradientViaStops};--T-border-gradient-stops:var(--T-border-gradient-via-stops);`;
  return `--T-border-gradient-${stop}:${cssValue};--T-border-gradient-stops:${borderGradientStops};`;
}

function borderGradientStopColorRow(property: "border-from" | "border-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("border-".length) as "from" | "to";
  return borderGradientReferenceRow(`${property}:${value}`, borderGradientStopColorCss(stop, cssValue), guidance);
}

function borderGradientStopPositionRow(property: "border-from" | "border-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("border-".length);
  return borderGradientReferenceRow(`${property}-position:${value}`, `--T-border-gradient-${stop}-position:${cssValue};`, guidance);
}

function borderGradientStopPositionShorthandRow(property: "border-from" | "border-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("border-".length);
  return borderGradientReferenceRow(`${property}:${value}`, `--T-border-gradient-${stop}-position:${cssValue};`, guidance);
}

function isBorderGradientStopPositionRow(row: GeneratedGuidanceRow, property: "border-from" | "border-to") {
  return row.className.startsWith(`${property}-position:`);
}

function borderGradientStopTokenReference(property: "border-from" | "border-to", guidanceRows: readonly GeneratedGuidanceRow[]) {
  const stop = property.slice("border-".length) as "from" | "to";
  const paletteGroups = borderGradientStopPaletteGroups(guidanceRows.filter((row) => !isBorderGradientStopPositionRow(row, property)));
  const positionRows = guidanceRows.filter((row) => isBorderGradientStopPositionRow(row, property));
  const specialColorRows = paletteGroups.special.filter((row) => !isBorderGradientStopPositionRow(row, property));
  const label = stop === "from" ? "start" : "end";
  const cssKeywordRows: GeneratedGuidanceRow[] = [
    ...specialColorRows,
    ...Array.from(cssNamedColors)
      .filter((value) => !specialColorRows.some((row) => row.value === value))
      .map((value) => borderGradientStopColorRow(property, value, value, `Passes the CSS ${value} color keyword through as the ${label} border gradient stop.`)),
  ];
  const supportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(positionRows, [
    borderGradientStopPositionShorthandRow(property, "50%", "50%", `Uses the ${property}:50% shorthand to place the ${label} stop at the midpoint.`),
    borderGradientStopPositionRow(property, "20", "20%", `Uses a unitless percentage for the ${label} stop position.`),
    borderGradientStopPositionRow(property, "-10%", "-10%", `Accepts a negative percentage for the ${label} stop position.`),
    borderGradientStopPositionRow(property, "[10px]", "10px", `Uses bracket syntax for a length-based ${label} stop position.`),
    borderGradientStopPositionRow(property, "[calc(50%-1rem)]", "calc(50% - 1rem)", `Uses bracket syntax for a calc() ${label} stop position.`),
    borderGradientStopPositionRow(property, "$value", "var(--value)", `Reads the ${label} stop position from a value-side CSS variable.`),
    borderGradientStopColorRow(property, "[#abc]", "#abc", `Uses a bracketed arbitrary color for the ${label} border gradient stop.`),
    borderGradientStopColorRow(property, "$value", "var(--value)", `Reads the ${label} border gradient stop color from a value-side CSS variable.`),
    borderGradientStopColorRow(property, "$value|transparent", "var(--value, transparent)", `Reads a CSS variable and falls back to transparent for the ${label} stop.`),
    borderGradientStopColorRow(property, "blue-800/50", "color-mix(in oklab, var(--color-blue-800) 50%, transparent)", `Applies TeaCSS opacity syntax to a palette color at the ${label} stop.`),
    borderGradientStopColorRow(property, "current/50", "color-mix(in oklab, currentColor 50%, transparent)", `Applies TeaCSS opacity syntax to currentColor at the ${label} stop.`),
    borderGradientStopColorRow(property, "$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", `Applies TeaCSS opacity syntax to a CSS variable color at the ${label} stop.`),
    borderGradientStopColorRow(property, "[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", `Applies TeaCSS opacity syntax to a bracketed arbitrary color at the ${label} stop.`),
  ]);
  const globalKeywordRows: GeneratedGuidanceRow[] = globalKeywords.map((value) => borderGradientStopColorRow(property, value, value, `Uses the CSS-wide ${value} keyword for the ${label} border gradient stop.`));
  const scopeAttribute = `data-${property.replace("-", "")}-token-reference` as `data-${string}`;
  const groups: RuleReferenceGroup[] = [
    ...paletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      preview: <ColorRampPreview rows={group.rows} stop={stop} />,
      tokenColumns: 6,
      rows: referenceRows(group.rows),
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(cssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(supportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix={property} css={tokenReferenceNaturalColumnsCss(scopeAttribute, 6)} groupDataAttribute="data-family" groups={groups} scopeAttribute={scopeAttribute} title={tokenReferenceTitles.themeTokens} />;
}

function GradientBorderCanvas({ property, intro, children }: { property: string; intro: string; children: ReactNode }) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`borders-${property}`}
      guidance={(value, className) => borderGradientGuidance(property, value, className)}
      intro={intro}
      label={`${property}:`}
      note="Hover any gradient-border token for usage and emitted border-image CSS."
      property={property}
      table={bordersTable}
      title={property}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

const borderRadialGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-radial", (value, className) => borderGradientGuidance("border-radial", value, className));
const borderRadialCssKeywordValues = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner", "center", "top", "bottom", "left", "right"]);
const borderRadialCssKeywordRows = borderRadialGuidanceRows.filter((row) => borderRadialCssKeywordValues.has(row.value));
const borderRadialSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  borderRadialGuidanceRows.filter((row) => !borderRadialCssKeywordValues.has(row.value)),
  [
    borderGradientReferenceRow("border-radial:[circle_at_top]", "--T-border-gradient-size:circle at top;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax for a complete radial border geometry fragment."),
    borderGradientReferenceRow("border-radial:[ellipse_closest-side_at_center]", "--T-border-gradient-size:ellipse closest-side at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax when shape, size, and center need to be authored together."),
    borderGradientReferenceRow("border-radial-at:[10px_20px]", "--T-border-gradient-at:at 10px 20px;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax for an exact radial border center position."),
    borderGradientReferenceRow("border-radial-at:left-10px-top-20px", "--T-border-gradient-at:at left 10px top 20px;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses TeaCSS side-offset syntax for a two-axis radial border center."),
    borderGradientReferenceRow("border-radial-at:$value", "--T-border-gradient-at:at var(--value);border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Reads the radial border center from a value-side CSS variable."),
    borderGradientReferenceRow("border-radial:oklch", "--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Sets the interpolation color space to OKLCH."),
    borderGradientReferenceRow("border-radial:hsl", "--T-border-gradient-interp:in hsl;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Sets the interpolation color space to HSL."),
    borderGradientReferenceRow("border-radial:longer", "--T-border-gradient-interp:in oklch longer hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses the longer hue interpolation path in OKLCH."),
    borderGradientReferenceRow("border-radial:hsl-shorter", "--T-border-gradient-interp:in hsl shorter hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines HSL interpolation with the shorter hue path."),
    borderGradientReferenceRow("border-radial:srgb-linear", "--T-border-gradient-interp:in srgb-linear;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Sets a rectangular color interpolation space."),
    borderGradientReferenceRow("border-radial:circle/oklch", "--T-border-gradient-shape:circle;--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines the radial shape and interpolation modifier in one token."),
    borderGradientReferenceRow("border-radial:closest-side/longer", "--T-border-gradient-size:closest-side;--T-border-gradient-interp:in oklch longer hue;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines a radial size keyword with a hue interpolation modifier."),
    borderGradientReferenceRow("border-radial-at:center/hsl", "--T-border-gradient-at:at center;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in hsl;", "Combines a center position with a color interpolation space."),
    borderGradientReferenceRow("border-radial:[circle_at_top]/oklch", "--T-border-gradient-size:circle at top;--T-border-gradient-interp:in oklch;border-image-source:radial-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines an arbitrary radial geometry fragment with an interpolation modifier."),
  ],
);

function BorderRadialTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(borderRadialCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(borderRadialSupportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="border-radial" groups={groups} />;
}

const borderRadialSamples = [
  { className: "border-radial", sampleClassName: "border-width:4 border-radial border-from:teal-500 border-to:teal-900", children: "radial" },
  { className: "border-radial:circle", sampleClassName: "border-width:4 border-radial:circle border-from:amber-400 border-to:pink-600", children: "circle" },
  { className: "border-radial:ellipse", sampleClassName: "border-width:4 border-radial:ellipse border-from:cyan-500 border-to:teal-900", children: "ellipse" },
  { className: "border-radial:closest-side", sampleClassName: "border-width:4 border-radial:closest-side border-from:cyan-500 border-to:teal-900", children: "closest-side" },
  { className: "border-radial:farthest-corner", sampleClassName: "border-width:4 border-radial:farthest-corner border-from:amber-400 border-to:pink-600", children: "farthest-corner" },
  { className: "border-radial-at:top-left", sampleClassName: "border-width:4 border-radial:circle border-radial-at:top-left border-from:cyan-500 border-to:teal-900", children: "at top-left" },
  { className: "border-radial-at:bottom-right", sampleClassName: "border-width:4 border-radial:circle border-radial-at:bottom-right border-from:amber-400 border-to:pink-600", children: "bottom-right" },
  { className: "border-radial:[circle_at_top]", sampleClassName: "border-width:4 border-radial:[circle_at_top] border-from:amber-400 border-to:pink-600", children: "circle at top" },
  { className: "border-radial-at:[30%_35%]", sampleClassName: "border-width:4 border-radial:circle border-radial-at:[30%_35%] border-from:cyan-500 border-to:teal-900", children: "at 30% 35%" },
  { className: "border-radial:circle/oklch", sampleClassName: "border-width:4 border-radial:circle/oklch border-from:amber-400 border-to:pink-600", children: "circle + oklch" },
] as const;

const borderRadialExampleGroups: readonly CoreExampleGroup<BorderGradientSample>[] = [
  {
    title: "Default gradient",
    note: "border-radial creates a radial-gradient border image. Pair it with a border width and from/to stops so the border has visible paint.",
    samples: borderRadialSamples.slice(0, 1),
  },
  {
    title: "Shape keywords",
    note: "circle and ellipse choose the radial border gradient shape while keeping stop colors independent.",
    samples: borderRadialSamples.slice(1, 3),
  },
  {
    title: "Size keywords",
    note: "Size keywords control how far the radial border gradient reaches before it resolves to the final color stop.",
    samples: borderRadialSamples.slice(3, 5),
  },
  {
    title: "Position anchors",
    note: "border-radial-at: moves the border gradient center to a side, corner, or center position.",
    samples: borderRadialSamples.slice(5, 7),
  },
  {
    title: "Arbitrary geometry",
    note: "Use bracket syntax when the radial border geometry or center position needs spaces, percentages, or a complete CSS fragment.",
    samples: borderRadialSamples.slice(7, 9),
  },
  {
    title: "Slash modifiers",
    note: "Use /<interpolation> when the geometry and color interpolation should live in one authored token.",
    samples: borderRadialSamples.slice(9),
  },
];

const borderRadialExamplesNote = "Each row focuses on one border-radial authoring form: default layer, shape, size, position, arbitrary geometry, and composed modifiers.";
const borderRadialReferenceNote = "CSS keywords and TeaCSS-supported border-radial forms for shape, size, position, arbitrary values, CSS variables, interpolation, and combined modifiers.";

function BorderRadialExamplesSection() {
  return <CoreExampleGroups groups={borderRadialExampleGroups} listAttribute="data-borderradial-example-list" renderSamples={(group) => <BorderGradientSamples samples={group.samples} />} rowAttribute="data-borderradial-example-row" />;
}

const borderConicGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-conic", (value, className) => borderGradientGuidance("border-conic", value, className));
const borderConicCssKeywordValues = new Set(["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]);
const borderConicCssKeywordRows = borderConicGuidanceRows.filter((row) => row.className.startsWith("border-conic-at:") && borderConicCssKeywordValues.has(row.value));
const borderConicSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  borderConicGuidanceRows.filter((row) => !borderConicCssKeywordRows.some((keywordRow) => keywordRow.className === row.className)),
  [
    borderGradientReferenceRow("border-conic:0", "--T-border-gradient-position:from 0deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Starts the conic border sweep at 0deg."),
    borderGradientReferenceRow("border-conic:-45", "--T-border-gradient-position:from -45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Accepts negative unitless angles for the conic border start."),
    borderGradientReferenceRow("border-conic:45deg", "--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Passes an explicit CSS angle unit through as the conic border start."),
    borderGradientReferenceRow("border-conic:100grad", "--T-border-gradient-position:from 100grad;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Accepts CSS angle units such as grad, rad, and turn."),
    borderGradientReferenceRow("border-conic-at:[10px_20px]", "--T-border-gradient-at:at 10px 20px;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax for an exact conic border center position."),
    borderGradientReferenceRow("border-conic-at:left-10px-top-20px", "--T-border-gradient-at:at left 10px top 20px;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses TeaCSS side-offset syntax for a two-axis conic border center."),
    borderGradientReferenceRow("border-conic-at:$value", "--T-border-gradient-at:at var(--value);border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Reads the conic border center from a value-side CSS variable."),
    borderGradientReferenceRow("border-conic:[from_45deg]", "--T-border-gradient-position:from 45deg;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax for a complete conic border start fragment."),
    borderGradientReferenceRow("border-conic:[from_45deg_at_center]", "--T-border-gradient-position:from 45deg at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses bracket syntax when the start angle and center belong together."),
    borderGradientReferenceRow("border-conic:oklch", "--T-border-gradient-interp:in oklch;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Sets the interpolation color space to OKLCH."),
    borderGradientReferenceRow("border-conic:longer", "--T-border-gradient-interp:in oklch longer hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Uses the longer hue interpolation path in OKLCH."),
    borderGradientReferenceRow("border-conic:hsl-shorter", "--T-border-gradient-interp:in hsl shorter hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines HSL interpolation with the shorter hue path."),
    borderGradientReferenceRow("border-conic:srgb-linear", "--T-border-gradient-interp:in srgb-linear;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Sets a rectangular color interpolation space."),
    borderGradientReferenceRow("border-conic:90/oklch", "--T-border-gradient-position:from 90deg;--T-border-gradient-interp:in oklch;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;", "Combines the start angle and interpolation modifier in one token."),
    borderGradientReferenceRow("border-conic-at:center/hsl", "--T-border-gradient-at:at center;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;--T-border-gradient-interp:in hsl;", "Combines the center position and interpolation modifier in one token."),
    borderGradientReferenceRow(
      "border-conic:[from_45deg_at_center]/longer",
      "--T-border-gradient-position:from 45deg at center;--T-border-gradient-interp:in oklch longer hue;border-image-source:conic-gradient(var(--T-border-gradient-stops));border-image-slice:1;",
      "Combines an arbitrary conic fragment with an interpolation modifier.",
    ),
  ],
);

function BorderConicTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(borderConicCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(borderConicSupportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="border-conic" groups={groups} />;
}

const borderConicSamples = [
  { className: "border-conic", sampleClassName: "border-width:4 border-conic border-from:teal-500 border-via:cyan-500 border-to:pink-500", children: "conic" },
  { className: "border-conic:90", sampleClassName: "border-width:4 border-conic:90 border-from:teal-500 border-via:cyan-500 border-to:pink-500", children: "start 90deg" },
  { className: "border-conic:180", sampleClassName: "border-width:4 border-conic:180 border-from:amber-400 border-via:pink-500 border-to:teal-900", children: "start 180deg" },
  { className: "border-conic-at:top-left", sampleClassName: "border-width:4 border-conic border-conic-at:top-left border-from:amber-400 border-via:pink-500 border-to:teal-900", children: "at top-left" },
  { className: "border-conic-at:bottom-right", sampleClassName: "border-width:4 border-conic border-conic-at:bottom-right border-from:teal-500 border-via:cyan-500 border-to:pink-500", children: "bottom-right" },
  { className: "border-conic:[from_45deg_at_center]", sampleClassName: "border-width:4 border-conic:[from_45deg_at_center] border-from:teal-500 border-via:cyan-500 border-to:pink-500", children: "from + at" },
  { className: "border-conic-at:[30%_35%]", sampleClassName: "border-width:4 border-conic border-conic-at:[30%_35%] border-from:amber-400 border-via:pink-500 border-to:teal-900", children: "at 30% 35%" },
  { className: "border-conic:90/oklch", sampleClassName: "border-width:4 border-conic:90/oklch border-from:teal-500 border-via:cyan-500 border-to:pink-500", children: "angle + oklch" },
  { className: "border-conic:[from_45deg_at_center]/longer", sampleClassName: "border-width:4 border-conic:[from_45deg_at_center]/longer border-from:amber-400 border-via:pink-500 border-to:teal-900", children: "fragment + hue" },
] as const;

const borderConicExampleGroups: readonly CoreExampleGroup<BorderGradientSample>[] = [
  {
    title: "Default sweep",
    note: "border-conic creates a conic-gradient border image. Pair it with a border width and gradient stops so the border has visible paint.",
    samples: borderConicSamples.slice(0, 1),
  },
  {
    title: "Start angles",
    note: "border-conic:<angle> rotates where the border sweep begins. Unitless values resolve to degrees, and CSS angle units are also supported.",
    samples: borderConicSamples.slice(1, 3),
  },
  {
    title: "Position anchors",
    note: "border-conic-at: moves the center point while keeping the same sweep and color stops.",
    samples: borderConicSamples.slice(3, 5),
  },
  {
    title: "Arbitrary geometry",
    note: "Use bracket syntax when the conic border start or center needs spaces, percentages, or a complete CSS fragment.",
    samples: borderConicSamples.slice(5, 7),
  },
  {
    title: "Slash modifiers",
    note: "Use /<interpolation> when the angle or geometry and color interpolation should live in one token.",
    samples: borderConicSamples.slice(7),
  },
];

const borderConicExamplesNote = "Each row focuses on one border-conic authoring form: default sweep, start angle, center position, arbitrary geometry, and slash modifiers.";
const borderConicReferenceNote = "CSS position keywords and TeaCSS-supported border-conic forms for angles, centers, arbitrary values, CSS variables, interpolation, and combined modifiers.";

function BorderConicExamplesSection() {
  return <CoreExampleGroups groups={borderConicExampleGroups} listAttribute="data-borderconic-example-list" renderSamples={(group) => <BorderGradientSamples samples={group.samples} />} rowAttribute="data-borderconic-example-row" />;
}

const borderFromGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-from", (value, className) => borderGradientGuidance("border-from", value, className));
const borderToGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-to", (value, className) => borderGradientGuidance("border-to", value, className));

function BorderFromTokenReference() {
  return borderGradientStopTokenReference("border-from", borderFromGuidanceRows);
}

function BorderToTokenReference() {
  return borderGradientStopTokenReference("border-to", borderToGuidanceRows);
}

const borderFromSamples = [
  { className: "border-from:teal-500", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500", children: "from teal" },
  { className: "border-from:transparent", sampleClassName: "border-width:4 border-linear-to:right border-from:transparent border-to:teal-500", children: "transparent start" },
  { className: "border-from:teal-500/50", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500/50 border-to:pink-500", children: "50% start" },
  { className: "border-from:$brand|#0f766e", sampleClassName: "border-width:4 border-linear-to:right border-from:$brand|#0f766e border-to:pink-500", children: "var fallback" },
  { className: "border-from-position:25%", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-from-position:25% border-to:pink-500", children: "from @ 25%" },
  { className: "border-from-position:[10px]", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-from-position:[10px] border-to:pink-500", children: "from @ 10px" },
] as const;

const borderToSamples = [
  { className: "border-to:pink-500", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500", children: "to pink" },
  { className: "border-to:transparent", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:transparent", children: "transparent end" },
  { className: "border-to:pink-500/50", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500/50", children: "50% end" },
  { className: "border-to:[rebeccapurple]", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:[rebeccapurple]", children: "arbitrary end" },
  { className: "border-to:$surface|transparent", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:$surface|transparent", children: "var fallback" },
  { className: "border-to-position:50%", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500 border-to-position:50%", children: "to @ 50%" },
  { className: "border-to-position:[calc(100%-1rem)]", sampleClassName: "border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500 border-to-position:[calc(100%-1rem)]", children: "to @ calc()" },
] as const;

const borderFromExampleGroups: readonly CoreExampleGroup<BorderGradientSample>[] = [
  {
    title: "Theme color stop",
    note: "border-from:<color> sets the start color of the gradient border. Pair it with border-to: so the border has a visible endpoint.",
    samples: borderFromSamples.slice(0, 1),
  },
  {
    title: "Special colors and opacity",
    note: "transparent fades the border in. Add /NN to make the same stop partially transparent while preserving the source color.",
    samples: borderFromSamples.slice(1, 3),
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the start color is supplied at runtime but the border still needs a predictable fallback.",
    samples: borderFromSamples.slice(3, 4),
  },
  {
    title: "Stop positions",
    note: "border-from-position: moves where the start stop sits along the border gradient. Brackets preserve exact CSS lengths.",
    samples: borderFromSamples.slice(4),
  },
];

const borderToExampleGroups: readonly CoreExampleGroup<BorderGradientSample>[] = [
  {
    title: "Theme color stop",
    note: "border-to:<color> sets the end color of the gradient border. The stop composes with border-linear, border-radial, and border-conic geometry tokens.",
    samples: borderToSamples.slice(0, 1),
  },
  {
    title: "Special colors, opacity, and arbitrary colors",
    note: "transparent fades the border out, /NN makes a palette stop partially transparent, and bracket syntax accepts raw CSS colors outside the TeaCSS palette.",
    samples: borderToSamples.slice(1, 4),
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the end color is supplied by theme or component state.",
    samples: borderToSamples.slice(4, 5),
  },
  {
    title: "Stop positions",
    note: "border-to-position: moves where the final stop is reached. Bracket syntax keeps calc() offsets exact.",
    samples: borderToSamples.slice(5),
  },
];

const borderFromExamplesNote = "Each row focuses on one border-from authoring form: theme token, special colors, opacity, CSS variables, and stop positions.";
const borderToExamplesNote = "Each row focuses on one border-to authoring form: theme token, special colors, opacity, arbitrary colors, CSS variables, and stop positions.";
const borderGradientStopReferenceNote = "Theme color tokens, CSS color keywords, TeaCSS-supported color and stop-position forms, and global keywords for gradient border stops.";

function BorderFromExamplesSection() {
  return <CoreExampleGroups groups={borderFromExampleGroups} listAttribute="data-borderfrom-example-list" renderSamples={(group) => <BorderGradientSamples samples={group.samples} />} rowAttribute="data-borderfrom-example-row" />;
}

function BorderToExamplesSection() {
  return <CoreExampleGroups groups={borderToExampleGroups} listAttribute="data-borderto-example-list" renderSamples={(group) => <BorderGradientSamples samples={group.samples} />} rowAttribute="data-borderto-example-row" />;
}

export function BorderLinearDemo() {
  return (
    <GradientBorderCanvas
      property="border-linear"
      intro="A linear-gradient border. The direction is a side/corner keyword (`border-linear-to:`) or a numeric angle (`border-linear:<deg>`); pair with a width (`border-width:` / `border`) and `border-from:`/`border-to:` stops. These use CSS `border-image`, so the border stays square even if the element has a radius."
    >
      <DemoSection label="border-width:4  border-linear  from:teal-500 → to:pink-500" note="Bare `border-linear` runs top → bottom.">
        <div className="border-width:4 border-linear border-from:teal-500 border-to:pink-500" style={box}>
          default ↓
        </div>
      </DemoSection>
      <DemoSection label="border-linear-to:right  …" note="`border-linear-to:` aims the line at a side — left → right.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-to:pink-500" style={box}>
          to right →
        </div>
      </DemoSection>
      <DemoSection label="border-linear-to:bottom-right  …" note="Corner keywords work too, so the border gradient can move diagonally.">
        <div className="border-width:4 border-linear-to:bottom-right border-from:cyan-500 border-to:teal-900" style={box}>
          bottom-right
        </div>
      </DemoSection>
      <DemoSection label="border-linear:45  …" note="A numeric angle sets the exact direction.">
        <div className="border-width:4 border-linear:45 border-from:amber-400 border-to:pink-500" style={box}>
          angle 45°
        </div>
      </DemoSection>
      <DemoSection label="border-via:cyan-500  (three-stop)" note="A `border-via:` middle stop blends through a third color.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:cyan-500 border-to:pink-500" style={box}>
          from → via → to
        </div>
      </DemoSection>
      <DemoSection label="border-linear:oklch  …" note="Interpolation keywords choose how colors blend; `oklch` gives a more even color path than the default sRGB blend.">
        <div className="border-width:4 border-linear-to:right border-linear:oklch border-from:cyan-500 border-to:pink-500" style={box}>
          oklch
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderRadialDemo() {
  return (
    <DemoCanvasWithReference title="border-radial" intro="A radial-gradient border. `border-radial:` sets shape or size; `border-radial-at:` anchors the center." examplesNote={borderRadialExamplesNote} reference={<BorderRadialTokenReference />} referenceNote={borderRadialReferenceNote}>
      <BorderRadialExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderConicDemo() {
  return (
    <DemoCanvasWithReference title="border-conic" intro="A conic-gradient border. `border-conic:<angle>` rotates the start; `border-conic-at:` moves the center." examplesNote={borderConicExamplesNote} reference={<BorderConicTokenReference />} referenceNote={borderConicReferenceNote}>
      <BorderConicExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderFromDemo() {
  return (
    <DemoCanvasWithReference title="border-from" intro="The start color stop of a gradient border. `border-from:<color>` sets the color, and `border-from-position:` moves where it sits." examplesNote={borderFromExamplesNote} reference={<BorderFromTokenReference />} referenceNote={borderGradientStopReferenceNote}>
      <BorderFromExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderViaDemo() {
  return (
    <GradientBorderCanvas property="border-via" intro="The optional middle color stop — adding `border-via:` makes a three-color gradient border. `border-via-position:` slides it along.">
      <DemoSection label="border-from:teal-500  border-via:cyan-500  border-to:pink-500" note="The via color sits in the middle.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:cyan-500 border-to:pink-500" style={box}>
          from → via → to
        </div>
      </DemoSection>
      <DemoSection label="border-via:$accent|#22d3ee  …" note="Theme variables can drive the middle stop; the fallback is the visible default.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:$accent|#22d3ee border-to:pink-500" style={box}>
          via fallback
        </div>
      </DemoSection>
      <DemoSection label="border-via:[color-mix(in_oklab,#22d3ee_70%,white)]  …" note="Arbitrary CSS color functions work in brackets; underscores become spaces in the emitted CSS.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:[color-mix(in_oklab,#22d3ee_70%,white)] border-to:pink-500" style={box}>
          mixed via
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:25%  …" note="Pulls the via stop toward the start.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:cyan-500 border-via-position:25% border-to:pink-500" style={box}>
          via @ 25%
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:75%  …" note="Pushes the via stop toward the end.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:cyan-500 border-via-position:75% border-to:pink-500" style={box}>
          via @ 75%
        </div>
      </DemoSection>
      <DemoSection label="border-via-position:$stop|50%  …" note="A variable fallback lets a component move the middle stop while preserving a readable default.">
        <div className="border-width:4 border-linear-to:right border-from:teal-500 border-via:cyan-500 border-via-position:$stop|50% border-to:pink-500" style={box}>
          via var position
        </div>
      </DemoSection>
    </GradientBorderCanvas>
  );
}

export function BorderToDemo() {
  return (
    <DemoCanvasWithReference title="border-to" intro="The end color stop of a gradient border. `border-to:<color>` sets the color, and `border-to-position:` moves where it sits." examplesNote={borderToExamplesNote} reference={<BorderToTokenReference />} referenceNote={borderGradientStopReferenceNote}>
      <BorderToExamplesSection />
    </DemoCanvasWithReference>
  );
}
