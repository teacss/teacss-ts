import { cssNamedColors, globalKeywords } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceNaturalColumnsCss, tokenReferenceTitles } from "../_shared/StandardStorySections";
import tables from "../_vocab/tables.generated.json";

const swatch = { width: 280, height: 72, display: "grid", placeItems: "center", color: "#fff", fontFamily: "ui-monospace, monospace" } as const;
const backgroundsTable = tables.backgrounds as GeneratedVocabTable;
const hairline = "color-mix(in oklab, currentColor 13%, transparent)";
const bgGradientFirst = "var(--T-bg-gradient-position,) var(--T-bg-gradient-shape,) var(--T-bg-gradient-size,) var(--T-bg-gradient-at,) var(--T-bg-gradient-interp, in oklab)";
const bgGradientStops = `var(--T-bg-gradient-via-stops, ${bgGradientFirst}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position))`;
const bgGradientViaStops = `${bgGradientFirst}, var(--T-bg-gradient-from) var(--T-bg-gradient-from-position), var(--T-bg-gradient-via) var(--T-bg-gradient-via-position), var(--T-bg-gradient-to) var(--T-bg-gradient-to-position)`;

type GradientSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function gradientTokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function GradientSamples({ samples, sampleStyle = swatch }: { samples: readonly GradientSample[]; sampleStyle?: CSSProperties }) {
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

function gradientColorStopGuidance(stop: "from" | "via" | "to", value: string) {
  const label = stop === "from" ? "start" : stop === "via" ? "middle" : "end";
  if (value === "transparent") return `Makes the ${label} color stop transparent.`;
  if (value === "current") return `Uses currentColor for the ${label} color stop.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for the ${label} color stop.`;
  return `Uses the ${value} palette color for the ${label} color stop.`;
}

function gradientGuidance(property: string, value: string, className: string) {
  if (property === "bg-linear") {
    if (className === "bg-linear") return "Creates a default top-to-bottom linear gradient.";
    if (className.startsWith("bg-linear-to:")) return `Points the linear gradient toward ${value.replace("-", " ")}.`;
    if (value === "oklch") return "Blends gradient colors through OKLCH for a more perceptual color path.";
    if (value === "longer") return "Uses the longer hue interpolation path for hue-aware gradient blending.";
    return `Sets the linear gradient angle to ${value}.`;
  }

  if (property === "bg-radial") {
    if (className === "bg-radial") return "Creates the default centered radial gradient.";
    if (className.startsWith("bg-radial-at:")) return `Moves the radial gradient center to ${value.replace("-", " ")}.`;
    if (value === "circle" || value === "ellipse") return `Uses a ${value} radial gradient shape.`;
    return `Uses the ${value} radial size keyword.`;
  }

  if (property === "bg-conic") {
    if (className === "bg-conic") return "Creates the default centered conic gradient sweep.";
    if (className.startsWith("bg-conic-at:")) return `Moves the conic gradient center to ${value.replace("-", " ")}.`;
    return `Starts the conic gradient sweep at ${value}.`;
  }

  if (property === "bg-from" || property === "bg-via" || property === "bg-to") {
    const stop = property.slice("bg-".length) as "from" | "via" | "to";
    if (className.includes("-position:")) return `Places the ${stop} stop at ${value} along the gradient line.`;
    return gradientColorStopGuidance(stop, value);
  }

  return `Sets ${property} to ${value}.`;
}

function gradientReferenceRow(className: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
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

function gradientStopPaletteGroups(rows: readonly GeneratedGuidanceRow[]) {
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

function gradientStopValue(row: GeneratedGuidanceRow, stop: "from" | "via" | "to") {
  return row.css?.match(new RegExp(`--T-bg-gradient-${stop}:([^;]+);`))?.[1]?.trim();
}

function ColorRampPreview({ rows, stop }: { rows: readonly PaletteSwatchRow[]; stop: "from" | "via" | "to" }) {
  return (
    <div style={paletteRamp}>
      {rows.map((row) => (
        <span key={row.className} style={{ ...paletteRampSwatch, backgroundColor: gradientStopValue(row, stop) }} data-step={row.step} />
      ))}
    </div>
  );
}

function gradientStopColorCss(stop: "from" | "via" | "to", cssValue: string) {
  if (stop === "via") return `--T-bg-gradient-via:${cssValue};--T-bg-gradient-via-stops:${bgGradientViaStops};--T-bg-gradient-stops:var(--T-bg-gradient-via-stops);`;
  return `--T-bg-gradient-${stop}:${cssValue};--T-bg-gradient-stops:${bgGradientStops};`;
}

function gradientStopColorRow(property: "bg-from" | "bg-via" | "bg-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("bg-".length) as "from" | "via" | "to";
  return gradientReferenceRow(`${property}:${value}`, gradientStopColorCss(stop, cssValue), guidance);
}

function gradientStopPositionRow(property: "bg-from" | "bg-via" | "bg-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("bg-".length);
  return gradientReferenceRow(`${property}-position:${value}`, `--T-bg-gradient-${stop}-position:${cssValue};`, guidance);
}

function gradientStopPositionShorthandRow(property: "bg-from" | "bg-via" | "bg-to", value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  const stop = property.slice("bg-".length);
  return gradientReferenceRow(`${property}:${value}`, `--T-bg-gradient-${stop}-position:${cssValue};`, guidance);
}

function gradientStopCssVariableColorRows(property: "bg-from" | "bg-via" | "bg-to") {
  const stop = property.slice("bg-".length) as "from" | "via" | "to";
  const label = stop === "from" ? "start" : stop === "via" ? "middle" : "end";
  return [
    gradientStopColorRow(property, "[#abc]", "#abc", `Uses a bracketed arbitrary color for the ${label} gradient stop.`),
    gradientStopColorRow(property, "$value", "var(--value)", `Reads the ${label} gradient stop color from a value-side CSS variable.`),
    gradientStopColorRow(property, "$value|transparent", "var(--value, transparent)", `Reads a CSS variable and falls back to transparent for the ${label} stop.`),
    gradientStopColorRow(property, "blue-800/50", "color-mix(in oklab, var(--color-blue-800) 50%, transparent)", `Applies TeaCSS opacity syntax to a palette color at the ${label} stop.`),
    gradientStopColorRow(property, "current/50", "color-mix(in oklab, currentColor 50%, transparent)", `Applies TeaCSS opacity syntax to currentColor at the ${label} stop.`),
    gradientStopColorRow(property, "$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", `Applies TeaCSS opacity syntax to a CSS variable color at the ${label} stop.`),
    gradientStopColorRow(property, "[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", `Applies TeaCSS opacity syntax to a bracketed arbitrary color at the ${label} stop.`),
  ];
}

function isGradientStopPositionRow(row: GeneratedGuidanceRow, property: "bg-from" | "bg-via" | "bg-to") {
  return row.className.startsWith(`${property}-position:`);
}

function gradientStopTokenReference(property: "bg-from" | "bg-via" | "bg-to", guidanceRows: readonly GeneratedGuidanceRow[]) {
  const stop = property.slice("bg-".length) as "from" | "via" | "to";
  const paletteGroups = gradientStopPaletteGroups(guidanceRows.filter((row) => !isGradientStopPositionRow(row, property)));
  const positionRows = guidanceRows.filter((row) => isGradientStopPositionRow(row, property));
  const specialColorRows = paletteGroups.special.filter((row) => !isGradientStopPositionRow(row, property));
  const cssKeywordRows: GeneratedGuidanceRow[] = [
    ...specialColorRows,
    ...Array.from(cssNamedColors)
      .filter((value) => !specialColorRows.some((row) => row.value === value))
      .map((value) => gradientStopColorRow(property, value, value, `Passes the CSS ${value} color keyword through as the ${stop} gradient stop.`)),
  ];
  const supportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(positionRows, [
    gradientStopPositionShorthandRow(property, "50%", "50%", `Uses the ${property}:50% shorthand to place the ${stop} stop at the midpoint.`),
    gradientStopPositionRow(property, "20", "20%", `Uses a unitless percentage for the ${stop} stop position.`),
    gradientStopPositionRow(property, "-10%", "-10%", `Accepts a negative percentage for the ${stop} stop position.`),
    gradientStopPositionRow(property, "[10px]", "10px", `Uses bracket syntax for a length-based ${stop} stop position.`),
    gradientStopPositionRow(property, "[calc(50%-1rem)]", "calc(50% - 1rem)", `Uses bracket syntax for a calc() ${stop} stop position.`),
    gradientStopPositionRow(property, "$value", "var(--value)", `Reads the ${stop} stop position from a value-side CSS variable.`),
    ...gradientStopCssVariableColorRows(property),
  ]);
  const globalKeywordRows: GeneratedGuidanceRow[] = globalKeywords.map((value) => gradientStopColorRow(property, value, value, `Uses the CSS-wide ${value} keyword for the ${stop} gradient stop.`));
  const scopeAttribute = `data-${property.replace("-", "")}-token-reference` as const;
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

const bgLinearGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-linear", (value, className) => gradientGuidance("bg-linear", value, className));
const bgLinearSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(bgLinearGuidanceRows, [
  gradientReferenceRow("bg-linear:0", "--T-bg-gradient-position:0deg;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses a numeric angle; unitless numbers resolve to degrees."),
  gradientReferenceRow("bg-linear:-45", "--T-bg-gradient-position:-45deg;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Accepts negative angles for the gradient axis."),
  gradientReferenceRow("bg-linear:30deg", "--T-bg-gradient-position:30deg;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Passes an explicit CSS angle unit through as the linear gradient direction."),
  gradientReferenceRow("bg-linear:100grad", "--T-bg-gradient-position:100grad;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Accepts CSS angle units such as grad, rad, and turn."),
  gradientReferenceRow("bg-linear:srgb", "--T-bg-gradient-interp:in srgb;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Sets the interpolation color space to sRGB."),
  gradientReferenceRow("bg-linear:hsl", "--T-bg-gradient-interp:in hsl;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Sets the interpolation color space to HSL."),
  gradientReferenceRow("bg-linear:shorter", "--T-bg-gradient-interp:in oklch shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses the shorter hue interpolation path in OKLCH."),
  gradientReferenceRow("bg-linear:increasing", "--T-bg-gradient-interp:in oklch increasing hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses the increasing hue interpolation path in OKLCH."),
  gradientReferenceRow("bg-linear:decreasing", "--T-bg-gradient-interp:in oklch decreasing hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses the decreasing hue interpolation path in OKLCH."),
  gradientReferenceRow("bg-linear:oklch-longer", "--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines a polar color space with a hue interpolation method."),
  gradientReferenceRow("bg-linear:hsl-shorter", "--T-bg-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines HSL interpolation with the shorter hue path."),
  gradientReferenceRow("bg-linear:srgb-linear", "--T-bg-gradient-interp:in srgb-linear;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Sets a rectangular color interpolation space."),
  gradientReferenceRow("bg-linear:display-p3", "--T-bg-gradient-interp:in display-p3;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Sets a wide-gamut color interpolation space."),
  gradientReferenceRow("bg-linear:rec2020", "--T-bg-gradient-interp:in rec2020;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Sets a Rec. 2020 color interpolation space."),
  gradientReferenceRow("bg-linear-to:[10deg]", "--T-bg-gradient-position:to 10deg;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for an exact direction fragment after to."),
  gradientReferenceRow("bg-linear-to:$value", "--T-bg-gradient-position:to var(--value);background-image:linear-gradient(var(--T-bg-gradient-stops));", "Reads the direction from a value-side CSS variable."),
  gradientReferenceRow("bg-linear:45/oklch", "--T-bg-gradient-position:45deg;--T-bg-gradient-interp:in oklch;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines an angle and interpolation modifier in one token."),
  gradientReferenceRow("bg-linear:30deg/longer", "--T-bg-gradient-position:30deg;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines an explicit CSS angle with a hue interpolation modifier."),
  gradientReferenceRow("bg-linear-to:top/longer", "--T-bg-gradient-position:to top;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines a side direction with a hue interpolation modifier."),
  gradientReferenceRow("bg-linear-to:right/hsl", "--T-bg-gradient-position:to right;--T-bg-gradient-interp:in hsl;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines a side direction with a color interpolation space."),
  gradientReferenceRow("bg-linear:[0.5turn]/hsl-shorter", "--T-bg-gradient-position:0.5turn;--T-bg-gradient-interp:in hsl shorter hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Combines an arbitrary angle token with an interpolation modifier."),
  gradientReferenceRow("bg-linear-to:top/[in_oklch_longer_hue]", "--T-bg-gradient-position:to top;--T-bg-gradient-interp:in oklch longer hue;background-image:linear-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for a complete interpolation modifier."),
]);

function BgLinearTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(bgLinearSupportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-linear" groups={groups} />;
}

const bgLinearSamples = [
  { className: "bg-linear bg-from:teal-500 bg-to:pink-500", sampleClassName: "bg-linear bg-from:teal-500 bg-to:pink-500", children: "default" },
  { className: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500", children: "to right" },
  { className: "bg-linear-to:bottom-right bg-from:cyan-500 bg-to:teal-900", sampleClassName: "bg-linear-to:bottom-right bg-from:cyan-500 bg-to:teal-900", children: "corner" },
  { className: "bg-linear:45 bg-from:amber-400 bg-to:pink-500", sampleClassName: "bg-linear:45 bg-from:amber-400 bg-to:pink-500", children: "45deg" },
  { className: "bg-linear:135 bg-from:cyan-500 bg-to:teal-600", sampleClassName: "bg-linear:135 bg-from:cyan-500 bg-to:teal-600", children: "135deg" },
  { className: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "via stop" },
  { className: "bg-linear-to:right bg-linear:oklch bg-from:cyan-500 bg-to:pink-500", sampleClassName: "bg-linear-to:right bg-linear:oklch bg-from:cyan-500 bg-to:pink-500", children: "oklch" },
  { className: "bg-linear-to:right bg-linear:longer bg-from:cyan-500 bg-to:pink-500", sampleClassName: "bg-linear-to:right bg-linear:longer bg-from:cyan-500 bg-to:pink-500", children: "longer hue" },
  { className: "bg-linear:45/oklch bg-from:amber-400 bg-to:pink-500", sampleClassName: "bg-linear:45/oklch bg-from:amber-400 bg-to:pink-500", children: "angle + oklch" },
  { className: "bg-linear-to:top/longer bg-from:cyan-500 bg-to:pink-500", sampleClassName: "bg-linear-to:top/longer bg-from:cyan-500 bg-to:pink-500", children: "to top + hue" },
] as const;

const bgLinearExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Default gradient",
    note: "bg-linear creates a linear-gradient background layer. Pair it with bg-from: and bg-to: color stops so the gradient has visible endpoints.",
    samples: bgLinearSamples.slice(0, 1),
  },
  {
    title: "Direction keywords",
    note: "bg-linear-to: points the gradient toward a side or corner while keeping the color stops independent.",
    samples: bgLinearSamples.slice(1, 3),
  },
  {
    title: "Angle values",
    note: "bg-linear:<angle> accepts unitless degrees and CSS angle units for exact control over the gradient axis.",
    samples: bgLinearSamples.slice(3, 5),
  },
  {
    title: "Color stops",
    note: "Adding bg-via: inserts a middle stop between bg-from: and bg-to: without changing the gradient direction.",
    samples: bgLinearSamples.slice(5, 6),
  },
  {
    title: "Interpolation keywords",
    note: "Interpolation tokens set the color space or hue path used while blending the existing stops.",
    samples: bgLinearSamples.slice(6, 8),
  },
  {
    title: "Slash modifiers",
    note: "Use /<interpolation> when the geometry and interpolation should live in one authored token.",
    samples: bgLinearSamples.slice(8),
  },
];

const bgLinearExamplesNote = "Each row focuses on one bg-linear authoring form: default gradient layer, direction, angle, stops, interpolation, and slash modifiers.";
const bgLinearReferenceNote = "TeaCSS-supported bg-linear forms for direction, angle, interpolation, CSS variables, arbitrary values, and combined modifiers.";

function BgLinearExamplesSection() {
  return <CoreExampleGroups groups={bgLinearExampleGroups} listAttribute="data-bglinear-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bglinear-example-row" />;
}

const bgRadialGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-radial", (value, className) => gradientGuidance("bg-radial", value, className));
const bgRadialCssKeywordValues = new Set(["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner", "center", "top", "bottom", "left", "right"]);
const bgRadialCssKeywordRows = bgRadialGuidanceRows.filter((row) => bgRadialCssKeywordValues.has(row.value));
const bgRadialSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  bgRadialGuidanceRows.filter((row) => !bgRadialCssKeywordValues.has(row.value)),
  [
    gradientReferenceRow("bg-radial:[circle_at_top]", "--T-bg-gradient-size:circle at top;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for a complete radial geometry fragment."),
    gradientReferenceRow("bg-radial:[ellipse_closest-side_at_center]", "--T-bg-gradient-size:ellipse closest-side at center;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax when shape, size, and center need to be authored together."),
    gradientReferenceRow("bg-radial-at:[10px_20px]", "--T-bg-gradient-at:at 10px 20px;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for an exact radial center position."),
    gradientReferenceRow("bg-radial-at:left-10px-top-20px", "--T-bg-gradient-at:at left 10px top 20px;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Uses TeaCSS side-offset syntax for a two-axis radial center."),
    gradientReferenceRow("bg-radial-at:$value", "--T-bg-gradient-at:at var(--value);background-image:radial-gradient(var(--T-bg-gradient-stops));", "Reads the radial center from a value-side CSS variable."),
    gradientReferenceRow("bg-radial:oklch", "--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Sets the interpolation color space to OKLCH."),
    gradientReferenceRow("bg-radial:hsl", "--T-bg-gradient-interp:in hsl;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Sets the interpolation color space to HSL."),
    gradientReferenceRow("bg-radial:longer", "--T-bg-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Uses the longer hue interpolation path in OKLCH."),
    gradientReferenceRow("bg-radial:hsl-shorter", "--T-bg-gradient-interp:in hsl shorter hue;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Combines HSL interpolation with the shorter hue path."),
    gradientReferenceRow("bg-radial:srgb-linear", "--T-bg-gradient-interp:in srgb-linear;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Sets a rectangular color interpolation space."),
    gradientReferenceRow("bg-radial:circle/oklch", "--T-bg-gradient-shape:circle;--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Combines the radial shape and interpolation modifier in one token."),
    gradientReferenceRow("bg-radial:closest-side/longer", "--T-bg-gradient-size:closest-side;--T-bg-gradient-interp:in oklch longer hue;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Combines a radial size keyword with a hue interpolation modifier."),
    gradientReferenceRow("bg-radial-at:center/hsl", "--T-bg-gradient-at:at center;--T-bg-gradient-interp:in hsl;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Combines a center position with a color interpolation space."),
    gradientReferenceRow("bg-radial:[circle_at_top]/oklch", "--T-bg-gradient-size:circle at top;--T-bg-gradient-interp:in oklch;background-image:radial-gradient(var(--T-bg-gradient-stops));", "Combines an arbitrary radial geometry fragment with an interpolation modifier."),
  ],
);

function BgRadialTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(bgRadialCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(bgRadialSupportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-radial" groups={groups} />;
}

const bgRadialSamples = [
  { className: "bg-radial bg-from:teal-500 bg-to:teal-900", sampleClassName: "bg-radial bg-from:teal-500 bg-to:teal-900", children: "default ellipse" },
  { className: "bg-radial:circle bg-from:amber-400 bg-to:pink-600", sampleClassName: "bg-radial:circle bg-from:amber-400 bg-to:pink-600", children: "circle" },
  { className: "bg-radial:ellipse bg-from:cyan-500 bg-to:teal-900", sampleClassName: "bg-radial:ellipse bg-from:cyan-500 bg-to:teal-900", children: "ellipse" },
  { className: "bg-radial:closest-side bg-from:cyan-500 bg-to:teal-900", sampleClassName: "bg-radial:closest-side bg-from:cyan-500 bg-to:teal-900", children: "closest-side" },
  { className: "bg-radial:farthest-corner bg-from:amber-400 bg-to:pink-600", sampleClassName: "bg-radial:farthest-corner bg-from:amber-400 bg-to:pink-600", children: "farthest-corner" },
  { className: "bg-radial:circle bg-radial-at:top-left bg-from:amber-400 bg-to:pink-600", sampleClassName: "bg-radial:circle bg-radial-at:top-left bg-from:amber-400 bg-to:pink-600", children: "at top-left" },
  { className: "bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-500 bg-to:teal-900", sampleClassName: "bg-radial:circle bg-radial-at:bottom-right bg-from:cyan-500 bg-to:teal-900", children: "at bottom-right" },
  { className: "bg-radial:[circle_at_top] bg-from:amber-400 bg-to:pink-600", sampleClassName: "bg-radial:[circle_at_top] bg-from:amber-400 bg-to:pink-600", children: "circle at top" },
  { className: "bg-radial:circle bg-radial-at:[30%_35%] bg-from:cyan-500 bg-to:teal-900", sampleClassName: "bg-radial:circle bg-radial-at:[30%_35%] bg-from:cyan-500 bg-to:teal-900", children: "at 30% 35%" },
  { className: "bg-radial:circle/oklch bg-from:amber-400 bg-to:pink-600", sampleClassName: "bg-radial:circle/oklch bg-from:amber-400 bg-to:pink-600", children: "circle + oklch" },
  { className: "bg-radial:circle bg-radial-at:center bg-from:amber-300 bg-to:transparent", sampleClassName: "bg-radial:circle bg-radial-at:center bg-from:amber-300 bg-to:transparent", children: "spotlight", style: { backgroundColor: "#1e1b4b" } },
] as const;

const bgRadialExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Default gradient",
    note: "bg-radial creates a radial-gradient background layer. Pair it with bg-from: and bg-to: stops so the gradient has visible endpoints.",
    samples: bgRadialSamples.slice(0, 1),
  },
  {
    title: "Shape keywords",
    note: "circle and ellipse choose the radial gradient shape while keeping the stop colors independent.",
    samples: bgRadialSamples.slice(1, 3),
  },
  {
    title: "Size keywords",
    note: "Size keywords control how far the radial gradient reaches before it resolves to the final color stop.",
    samples: bgRadialSamples.slice(3, 5),
  },
  {
    title: "Position anchors",
    note: "bg-radial-at: moves the gradient center to a side, corner, or center position without changing shape or size.",
    samples: bgRadialSamples.slice(5, 7),
  },
  {
    title: "Arbitrary geometry",
    note: "Use bracket syntax when the radial geometry or center position needs spaces, percentages, or a complete CSS fragment.",
    samples: bgRadialSamples.slice(7, 9),
  },
  {
    title: "Modifiers and fades",
    note: "Slash modifiers combine geometry with interpolation. Transparent color stops make radial gradients useful for spotlight effects.",
    samples: bgRadialSamples.slice(9),
  },
];

const bgRadialExamplesNote = "Each row focuses on one bg-radial authoring form: default layer, shape, size, position, arbitrary geometry, and composed modifiers.";
const bgRadialReferenceNote = "CSS keywords and TeaCSS-supported bg-radial forms for shape, size, position, arbitrary values, CSS variables, interpolation, and combined modifiers.";

function BgRadialExamplesSection() {
  return <CoreExampleGroups groups={bgRadialExampleGroups} listAttribute="data-bgradial-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bgradial-example-row" />;
}

const bgConicGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-conic", (value, className) => gradientGuidance("bg-conic", value, className));
const bgConicCssKeywordValues = new Set(["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"]);
const bgConicCssKeywordRows = bgConicGuidanceRows.filter((row) => row.className.startsWith("bg-conic-at:") && bgConicCssKeywordValues.has(row.value));
const bgConicSupportedFormRows: GeneratedGuidanceRow[] = withAdditionalRows(
  bgConicGuidanceRows.filter((row) => !bgConicCssKeywordRows.some((keywordRow) => keywordRow.className === row.className)),
  [
    gradientReferenceRow("bg-conic:0", "--T-bg-gradient-position:from 0deg;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Starts the conic sweep at 0deg."),
    gradientReferenceRow("bg-conic:-45", "--T-bg-gradient-position:from -45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Accepts negative unitless angles for the conic start."),
    gradientReferenceRow("bg-conic:45deg", "--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Passes an explicit CSS angle unit through as the conic start."),
    gradientReferenceRow("bg-conic:100grad", "--T-bg-gradient-position:from 100grad;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Accepts CSS angle units such as grad, rad, and turn."),
    gradientReferenceRow("bg-conic-at:[10px_20px]", "--T-bg-gradient-at:at 10px 20px;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for an exact conic center position."),
    gradientReferenceRow("bg-conic-at:left-10px-top-20px", "--T-bg-gradient-at:at left 10px top 20px;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Uses TeaCSS side-offset syntax for a two-axis conic center."),
    gradientReferenceRow("bg-conic-at:$value", "--T-bg-gradient-at:at var(--value);background-image:conic-gradient(var(--T-bg-gradient-stops));", "Reads the conic center from a value-side CSS variable."),
    gradientReferenceRow("bg-conic:[from_45deg]", "--T-bg-gradient-position:from 45deg;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax for a complete conic start fragment."),
    gradientReferenceRow("bg-conic:[from_45deg_at_center]", "--T-bg-gradient-position:from 45deg at center;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Uses bracket syntax when the start angle and center belong together."),
    gradientReferenceRow("bg-conic:oklch", "--T-bg-gradient-interp:in oklch;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Sets the interpolation color space to OKLCH."),
    gradientReferenceRow("bg-conic:longer", "--T-bg-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Uses the longer hue interpolation path in OKLCH."),
    gradientReferenceRow("bg-conic:hsl-shorter", "--T-bg-gradient-interp:in hsl shorter hue;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Combines HSL interpolation with the shorter hue path."),
    gradientReferenceRow("bg-conic:srgb-linear", "--T-bg-gradient-interp:in srgb-linear;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Sets a rectangular color interpolation space."),
    gradientReferenceRow("bg-conic:90/oklch", "--T-bg-gradient-position:from 90deg;--T-bg-gradient-interp:in oklch;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Combines the start angle and interpolation modifier in one token."),
    gradientReferenceRow("bg-conic-at:center/hsl", "--T-bg-gradient-at:at center;--T-bg-gradient-interp:in hsl;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Combines the center position and interpolation modifier in one token."),
    gradientReferenceRow("bg-conic:[from_45deg_at_center]/longer", "--T-bg-gradient-position:from 45deg at center;--T-bg-gradient-interp:in oklch longer hue;background-image:conic-gradient(var(--T-bg-gradient-stops));", "Combines an arbitrary conic fragment with an interpolation modifier."),
  ],
);

function BgConicTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(bgConicCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(bgConicSupportedFormRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="bg-conic" groups={groups} />;
}

const bgConicSamples = [
  { className: "bg-conic bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-conic bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "default sweep" },
  { className: "bg-conic:90 bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-conic:90 bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "start 90deg" },
  { className: "bg-conic:180 bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", sampleClassName: "bg-conic:180 bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", children: "start 180deg" },
  { className: "bg-conic bg-conic-at:top-left bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-conic bg-conic-at:top-left bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "at top-left" },
  { className: "bg-conic bg-conic-at:bottom-right bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", sampleClassName: "bg-conic bg-conic-at:bottom-right bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", children: "at bottom-right" },
  { className: "bg-conic:[from_45deg_at_center] bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-conic:[from_45deg_at_center] bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "from + at" },
  { className: "bg-conic-at:[30%_35%] bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", sampleClassName: "bg-conic bg-conic-at:[30%_35%] bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", children: "at 30% 35%" },
  { className: "bg-conic:90/oklch bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", sampleClassName: "bg-conic:90/oklch bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "angle + oklch" },
  { className: "bg-conic:[from_45deg_at_center]/longer bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", sampleClassName: "bg-conic:[from_45deg_at_center]/longer bg-from:amber-400 bg-via:pink-500 bg-to:teal-900", children: "fragment + hue" },
] as const;

const bgConicExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Default sweep",
    note: "bg-conic creates a conic-gradient background layer that sweeps around the center. Pair it with bg-from:, bg-via:, and bg-to: stops for a visible color cycle.",
    samples: bgConicSamples.slice(0, 1),
  },
  {
    title: "Start angles",
    note: "bg-conic:<angle> rotates where the sweep begins. Unitless values resolve to degrees, and CSS angle units are also supported.",
    samples: bgConicSamples.slice(1, 3),
  },
  {
    title: "Position anchors",
    note: "bg-conic-at: moves the center point while keeping the same sweep and color stops.",
    samples: bgConicSamples.slice(3, 5),
  },
  {
    title: "Arbitrary geometry",
    note: "Use bracket syntax when the conic start or center needs spaces, percentages, or a complete CSS fragment.",
    samples: bgConicSamples.slice(5, 7),
  },
  {
    title: "Slash modifiers",
    note: "Use /<interpolation> when the angle or geometry and color interpolation should live in one token.",
    samples: bgConicSamples.slice(7),
  },
];

const bgConicExamplesNote = "Each row focuses on one bg-conic authoring form: default sweep, start angle, center position, arbitrary geometry, and slash modifiers.";
const bgConicReferenceNote = "CSS position keywords and TeaCSS-supported bg-conic forms for angles, centers, arbitrary values, CSS variables, interpolation, and combined modifiers.";

function BgConicExamplesSection() {
  return <CoreExampleGroups groups={bgConicExampleGroups} listAttribute="data-bgconic-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bgconic-example-row" />;
}

const bgFromGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-from", (value, className) => gradientGuidance("bg-from", value, className));
const bgViaGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-via", (value, className) => gradientGuidance("bg-via", value, className));
const bgToGuidanceRows = rowsForGeneratedGuidance(backgroundsTable, "bg-to", (value, className) => gradientGuidance("bg-to", value, className));

function BgFromTokenReference() {
  return gradientStopTokenReference("bg-from", bgFromGuidanceRows);
}

function BgViaTokenReference() {
  return gradientStopTokenReference("bg-via", bgViaGuidanceRows);
}

function BgToTokenReference() {
  return gradientStopTokenReference("bg-to", bgToGuidanceRows);
}

const bgFromSamples = [
  { className: "bg-from:teal-500", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500", children: "from teal" },
  { className: "bg-from:transparent", sampleClassName: "bg-linear-to:right bg-from:transparent bg-to:teal-500", children: "transparent start", style: { backgroundColor: "#1e1b4b" } },
  { className: "bg-from:teal-500/50", sampleClassName: "bg-linear-to:right bg-from:teal-500/50 bg-to:pink-500", children: "50% start", style: { backgroundColor: "#1e1b4b" } },
  { className: "bg-from:$brand|#0f766e", sampleClassName: "bg-linear-to:right bg-from:$brand|#0f766e bg-to:pink-500", children: "var fallback" },
  { className: "bg-from-position:25%", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-from-position:25% bg-to:pink-500", children: "from @ 25%" },
  { className: "bg-from-position:[10px]", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-from-position:[10px] bg-to:pink-500", children: "from @ 10px" },
] as const;

const bgViaSamples = [
  { className: "bg-via:cyan-500", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-to:pink-500", children: "via cyan" },
  { className: "bg-via:$accent|#22d3ee", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:$accent|#22d3ee bg-to:pink-500", children: "via fallback" },
  { className: "bg-via:[color-mix(in_oklab,#22d3ee_70%,white)]", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:[color-mix(in_oklab,#22d3ee_70%,white)] bg-to:pink-500", children: "mixed via" },
  { className: "bg-via-position:25%", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-via-position:25% bg-to:pink-500", children: "via @ 25%" },
  { className: "bg-via-position:75%", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-via-position:75% bg-to:pink-500", children: "via @ 75%" },
  { className: "bg-via-position:$stop|50%", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-via:cyan-500 bg-via-position:$stop|50% bg-to:pink-500", children: "via var position" },
] as const;

const bgToSamples = [
  { className: "bg-to:pink-500", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500", children: "to pink" },
  { className: "bg-to:transparent", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:transparent", children: "transparent end", style: { backgroundColor: "#1e1b4b" } },
  { className: "bg-to:[rebeccapurple]", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:[rebeccapurple]", children: "arbitrary end" },
  { className: "bg-to:$surface|transparent", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:$surface|transparent", children: "var fallback", style: { backgroundColor: "#1e1b4b" } },
  { className: "bg-to-position:50%", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500 bg-to-position:50%", children: "to @ 50%" },
  { className: "bg-to-position:[calc(100%-1rem)]", sampleClassName: "bg-linear-to:right bg-from:teal-500 bg-to:pink-500 bg-to-position:[calc(100%-1rem)]", children: "to @ calc()" },
] as const;

const bgFromExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Theme color stop",
    note: "bg-from:<color> sets the start color of the gradient. Pair it with bg-to: so the gradient has a visible endpoint.",
    samples: bgFromSamples.slice(0, 1),
  },
  {
    title: "Special colors and opacity",
    note: "transparent fades the start of the gradient. Add /NN to make the same stop partially transparent while preserving the source color.",
    samples: bgFromSamples.slice(1, 3),
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the start color is supplied at runtime but the gradient still needs a predictable fallback.",
    samples: bgFromSamples.slice(3, 4),
  },
  {
    title: "Stop positions",
    note: "bg-from-position: moves where the start stop sits along the gradient line. Brackets preserve exact CSS lengths.",
    samples: bgFromSamples.slice(4),
  },
];

const bgViaExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Theme color stop",
    note: "bg-via:<color> inserts a middle stop between bg-from: and bg-to:, turning a two-stop gradient into a three-stop gradient.",
    samples: bgViaSamples.slice(0, 1),
  },
  {
    title: "CSS variable and arbitrary colors",
    note: "The middle stop accepts runtime CSS variables and bracketed CSS color functions, matching the rest of the color grammar.",
    samples: bgViaSamples.slice(1, 3),
  },
  {
    title: "Stop positions",
    note: "bg-via-position: slides the middle color band toward the start or end of the gradient.",
    samples: bgViaSamples.slice(3),
  },
];

const bgToExampleGroups: readonly CoreExampleGroup<GradientSample>[] = [
  {
    title: "Theme color stop",
    note: "bg-to:<color> sets the end color of the gradient. The stop composes with any bg-linear, bg-radial, or bg-conic geometry token.",
    samples: bgToSamples.slice(0, 1),
  },
  {
    title: "Special and arbitrary colors",
    note: "transparent fades the gradient out, while bracket syntax accepts raw CSS colors outside the TeaCSS palette.",
    samples: bgToSamples.slice(1, 3),
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the end color is supplied by theme or component state.",
    samples: bgToSamples.slice(3, 4),
  },
  {
    title: "Stop positions",
    note: "bg-to-position: moves where the final stop is reached. Bracket syntax keeps calc() offsets exact.",
    samples: bgToSamples.slice(4),
  },
];

const bgFromExamplesNote = "Each row focuses on one bg-from authoring form: theme token, special colors, opacity, CSS variables, and stop positions.";
const bgViaExamplesNote = "Each row focuses on one bg-via authoring form: theme token, runtime colors, arbitrary colors, and middle-stop positions.";
const bgToExamplesNote = "Each row focuses on one bg-to authoring form: theme token, special colors, arbitrary colors, CSS variables, and stop positions.";
const gradientStopReferenceNote = "Theme color tokens, CSS color keywords, TeaCSS-supported color and stop-position forms, and global keywords for gradient stops.";

function BgFromExamplesSection() {
  return <CoreExampleGroups groups={bgFromExampleGroups} listAttribute="data-bgfrom-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bgfrom-example-row" />;
}

function BgViaExamplesSection() {
  return <CoreExampleGroups groups={bgViaExampleGroups} listAttribute="data-bgvia-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bgvia-example-row" />;
}

function BgToExamplesSection() {
  return <CoreExampleGroups groups={bgToExampleGroups} listAttribute="data-bgto-example-list" renderSamples={(group) => <GradientSamples samples={group.samples} />} rowAttribute="data-bgto-example-row" />;
}

// Per-property demos: each renders above its property's reference list. The
// gradient utilities compose from independent direction, color-stop, and
// stop-position classes that stack instead of overwriting.

// Every gradient needs at least two color stops (`bg-from:` / `bg-to:`, optional
// `bg-via:`) to be visible — see the gradient-stops page. These type pages pair
// each geometry variant with stops so the effect actually shows.

export function BgLinearDemo() {
  return (
    <DemoCanvasWithReference
      title="bg-linear"
      intro="Linear gradient — colors blend along a straight line. The direction is a side/corner keyword (`bg-linear-to:`) or an angle (`bg-linear:<angle>`); pair with `bg-from:`/`bg-to:` color stops."
      examplesNote={bgLinearExamplesNote}
      reference={<BgLinearTokenReference />}
      referenceNote={bgLinearReferenceNote}
    >
      <BgLinearExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BgRadialDemo() {
  return (
    <DemoCanvasWithReference
      title="bg-radial"
      intro="Radial gradient — colors blend outward from a center point. `bg-radial:` sets the shape or size; `bg-radial-at:` anchors the center. Pair with `bg-from:`/`bg-to:` color stops."
      examplesNote={bgRadialExamplesNote}
      reference={<BgRadialTokenReference />}
      referenceNote={bgRadialReferenceNote}
    >
      <BgRadialExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BgConicDemo() {
  return (
    <DemoCanvasWithReference title="bg-conic" intro="Conic gradient — colors sweep around a center point like a clock. `bg-conic:<angle>` rotates where the sweep starts; `bg-conic-at:` anchors the center." examplesNote={bgConicExamplesNote} reference={<BgConicTokenReference />} referenceNote={bgConicReferenceNote}>
      <BgConicExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BgFromDemo() {
  return (
    <DemoCanvasWithReference title="bg-from" intro="The start color stop — where the gradient begins. `bg-from:<color>` sets the color, and `bg-from-position:` moves where it sits." examplesNote={bgFromExamplesNote} reference={<BgFromTokenReference />} referenceNote={gradientStopReferenceNote}>
      <BgFromExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BgViaDemo() {
  return (
    <DemoCanvasWithReference title="bg-via" intro="The optional middle color stop — adding `bg-via:` makes a three-color gradient. `bg-via-position:` slides it along the axis." examplesNote={bgViaExamplesNote} reference={<BgViaTokenReference />} referenceNote={gradientStopReferenceNote}>
      <BgViaExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BgToDemo() {
  return (
    <DemoCanvasWithReference title="bg-to" intro="The end color stop — where the gradient finishes. `bg-to:<color>` sets the color, and `bg-to-position:` moves where it sits." examplesNote={bgToExamplesNote} reference={<BgToTokenReference />} referenceNote={gradientStopReferenceNote}>
      <BgToExamplesSection />
    </DemoCanvasWithReference>
  );
}
