import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { groupPaletteRows } from "../_shared/PaletteReference";
import { type RuleReferenceGroup, ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, rowsByValue, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

type FilterTarget = "foreground" | "backdrop";
type FilterDemoRow = GeneratedGuidanceRow;
type FilterExampleGroup = CoreExampleGroup<ReactNode>;

const filterTable = tables.filters as GeneratedVocabTable;
const generatedTables = tables as Record<string, GeneratedVocabTable>;
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const swatchLayoutClassName = "w:[132px] min-h:[64px] d:grid place-items:center text-color:white font-family:mono font-size:[12px] text-align:center";
const swatchClassName = `${swatchLayoutClassName} bg-image:[linear-gradient(135deg,#0f766e,#ec4899)]`;
const tonalSwatchClassName = `${swatchLayoutClassName} bg-image:[linear-gradient(135deg,#1e1b4b_0%,#0f766e_35%,#ec4899_65%,#fde047_100%)]`;
const shapeSwatchClassName = `${swatchClassName} clip-path:[polygon(50%_0,100%_100%,0_100%)]`;
const backdropStageClassName = "position:relative w:[180px] h:[92px] overflow:hidden bg-image:[repeating-linear-gradient(45deg,#0f766e_0_12px,#ec4899_12px_24px,#fde047_24px_36px)]";
const backdropPanelClassName = "position:absolute i:[14px] d:grid place-items:center text-color:white bg-color:[rgb(255_255_255_/_20%)] border border-width:1 border-color:[rgb(255_255_255_/_48%)] font-family:mono font-size:[12px] font-weight:6x text-align:center";
const svgFilterBoxClassName = "d:block bg-color:slate-900";
const baseFilterSourceHint =
  "blur:none blur:1x blur:2x blur:3x blur:4x blur:5x blur:6x brightness:0 brightness:5 brightness:10 brightness:20 brightness:25 brightness:30 brightness:40 brightness:50 brightness:60 brightness:70 brightness:75 brightness:80 brightness:90 brightness:95 brightness:100 brightness:125 brightness:150 brightness:200 contrast:0 contrast:5 contrast:10 contrast:20 contrast:25 contrast:30 contrast:40 contrast:50 contrast:60 contrast:70 contrast:75 contrast:80 contrast:90 contrast:95 contrast:100 contrast:125 contrast:150 contrast:200 drop-shadow:none drop-shadow:1x drop-shadow:2x drop-shadow:3x drop-shadow:4x drop-shadow:5x grayscale:0 grayscale:5 grayscale:10 grayscale:20 grayscale:25 grayscale:30 grayscale:40 grayscale:50 grayscale:60 grayscale:70 grayscale:75 grayscale:80 grayscale:90 grayscale:95 grayscale:100 grayscale:125 grayscale:150 grayscale:200 hue-rotate:0 hue-rotate:45 hue-rotate:90 hue-rotate:180 hue-rotate:270 invert:0 invert:5 invert:10 invert:20 invert:25 invert:30 invert:40 invert:50 invert:60 invert:70 invert:75 invert:80 invert:90 invert:95 invert:100 invert:125 invert:150 invert:200 saturate:0 saturate:5 saturate:10 saturate:20 saturate:25 saturate:30 saturate:40 saturate:50 saturate:60 saturate:70 saturate:75 saturate:80 saturate:90 saturate:95 saturate:100 saturate:125 saturate:150 saturate:200 sepia:0 sepia:5 sepia:10 sepia:20 sepia:25 sepia:30 sepia:40 sepia:50 sepia:60 sepia:70 sepia:75 sepia:80 sepia:90 sepia:95 sepia:100 sepia:125 sepia:150 sepia:200 filter:none filter:inherit filter:initial filter:revert filter:revert-layer filter:unset filter backdrop-blur:none backdrop-blur:1x backdrop-blur:2x backdrop-blur:3x backdrop-blur:4x backdrop-blur:5x backdrop-blur:6x backdrop-brightness:0 backdrop-brightness:5 backdrop-brightness:10 backdrop-brightness:20 backdrop-brightness:25 backdrop-brightness:30 backdrop-brightness:40 backdrop-brightness:50 backdrop-brightness:60 backdrop-brightness:70 backdrop-brightness:75 backdrop-brightness:80 backdrop-brightness:90 backdrop-brightness:95 backdrop-brightness:100 backdrop-brightness:125 backdrop-brightness:150 backdrop-brightness:200 backdrop-contrast:0 backdrop-contrast:5 backdrop-contrast:10 backdrop-contrast:20 backdrop-contrast:25 backdrop-contrast:30 backdrop-contrast:40 backdrop-contrast:50 backdrop-contrast:60 backdrop-contrast:70 backdrop-contrast:75 backdrop-contrast:80 backdrop-contrast:90 backdrop-contrast:95 backdrop-contrast:100 backdrop-contrast:125 backdrop-contrast:150 backdrop-contrast:200 backdrop-grayscale:0 backdrop-grayscale:5 backdrop-grayscale:10 backdrop-grayscale:20 backdrop-grayscale:25 backdrop-grayscale:30 backdrop-grayscale:40 backdrop-grayscale:50 backdrop-grayscale:60 backdrop-grayscale:70 backdrop-grayscale:75 backdrop-grayscale:80 backdrop-grayscale:90 backdrop-grayscale:95 backdrop-grayscale:100 backdrop-grayscale:125 backdrop-grayscale:150 backdrop-grayscale:200 backdrop-hue-rotate:0 backdrop-hue-rotate:45 backdrop-hue-rotate:90 backdrop-hue-rotate:180 backdrop-hue-rotate:270 backdrop-invert:0 backdrop-invert:5 backdrop-invert:10 backdrop-invert:20 backdrop-invert:25 backdrop-invert:30 backdrop-invert:40 backdrop-invert:50 backdrop-invert:60 backdrop-invert:70 backdrop-invert:75 backdrop-invert:80 backdrop-invert:90 backdrop-invert:95 backdrop-invert:100 backdrop-invert:125 backdrop-invert:150 backdrop-invert:200 backdrop-opacity:0 backdrop-opacity:5 backdrop-opacity:10 backdrop-opacity:20 backdrop-opacity:25 backdrop-opacity:30 backdrop-opacity:40 backdrop-opacity:50 backdrop-opacity:60 backdrop-opacity:70 backdrop-opacity:75 backdrop-opacity:80 backdrop-opacity:90 backdrop-opacity:95 backdrop-opacity:100 backdrop-opacity:125 backdrop-opacity:150 backdrop-opacity:200 backdrop-saturate:0 backdrop-saturate:5 backdrop-saturate:10 backdrop-saturate:20 backdrop-saturate:25 backdrop-saturate:30 backdrop-saturate:40 backdrop-saturate:50 backdrop-saturate:60 backdrop-saturate:70 backdrop-saturate:75 backdrop-saturate:80 backdrop-saturate:90 backdrop-saturate:95 backdrop-saturate:100 backdrop-saturate:125 backdrop-saturate:150 backdrop-saturate:200 backdrop-sepia:0 backdrop-sepia:5 backdrop-sepia:10 backdrop-sepia:20 backdrop-sepia:25 backdrop-sepia:30 backdrop-sepia:40 backdrop-sepia:50 backdrop-sepia:60 backdrop-sepia:70 backdrop-sepia:75 backdrop-sepia:80 backdrop-sepia:90 backdrop-sepia:95 backdrop-sepia:100 backdrop-sepia:125 backdrop-sepia:150 backdrop-sepia:200 backdrop-filter:none backdrop-filter:inherit backdrop-filter:initial backdrop-filter:revert backdrop-filter:revert-layer backdrop-filter:unset backdrop-filter";
const filterOpacitySourceHint =
  "filter-opacity:0 filter-opacity:5 filter-opacity:10 filter-opacity:20 filter-opacity:25 filter-opacity:30 filter-opacity:40 filter-opacity:50 filter-opacity:60 filter-opacity:70 filter-opacity:75 filter-opacity:80 filter-opacity:90 filter-opacity:95 filter-opacity:100 filter-opacity:125 filter-opacity:150 filter-opacity:200";
const filterSourceHint = `${baseFilterSourceHint} ${filterOpacitySourceHint}`;

const labelValue = (value: string) => {
  if (value === "filter" || value === "backdrop-filter") return "composed";
  if (value.length > 13) return value.replace("revert-layer", "revert layer");
  return value;
};

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): FilterDemoRow[] {
  const sourceTable = Object.values(generatedTables).find((table) => Object.hasOwn(table, property)) ?? filterTable;
  return rowsForGeneratedGuidance(sourceTable, property, guidance);
}

function FilterCoreExamples({ groups }: { groups: readonly FilterExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-filter-example-list" renderSamples={(group) => <>{group.samples}</>} rowAttribute="data-filter-example-row" sourceHint={filterSourceHint} />;
}

function cascadeGuidance(property: string, value: string) {
  if (value === "inherit") return `Uses the parent element's ${property}, useful when a nested element must stay visually tied to its wrapper.`;
  if (value === "initial") return `Resets ${property} to the CSS initial value.`;
  if (value === "revert") return `Reverts ${property} back to the value from the previous cascade origin.`;
  if (value === "revert-layer") return `Reverts ${property} to the previous cascade layer.`;
  if (value === "unset") return `Acts like inherit for inherited properties and initial for non-inherited ones; ${property} itself resets to its initial behavior.`;
  return "";
}

function blurGuidance(value: string, target: FilterTarget) {
  const subject = target === "foreground" ? "the element" : "the content behind the panel";
  if (value === "none") return `No blur; ${subject} stays sharp.`;
  if (value === "1x" || value === "2x") return `A light blur that softens ${subject} without hiding structure.`;
  if (value === "3x" || value === "4x") return `A readable middle blur for frosted UI or soft-focus previews.`;
  return `A strong blur that turns ${subject} into an atmospheric shape.`;
}

function percentGuidance(kind: "brightness" | "contrast" | "grayscale" | "invert" | "opacity" | "saturate" | "sepia", value: string, target: FilterTarget) {
  const subject = target === "foreground" ? "element" : "backdrop";
  const property = target === "foreground" ? kind : `backdrop-${kind}`;
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  const aboveFullStrength = Number(value) > 100;
  if (kind === "brightness") {
    if (value === "0") return `Multiplies the ${subject}'s RGB channels by zero, making it appear black.`;
    if (value === "100") return `Leaves the ${subject}'s RGB channels unchanged.`;
    if (aboveFullStrength) return `Applies a ${value}% linear multiplier to the ${subject}'s RGB channels, making it appear brighter.`;
    return `Applies a ${value}% linear multiplier to the ${subject}'s RGB channels, making it appear darker.`;
  }
  if (kind === "contrast") {
    if (value === "0") return `Flattens the ${subject} to a single gray tone.`;
    if (value === "100") return `Keeps the ${subject}'s original contrast.`;
    if (aboveFullStrength) return `Increases the ${subject}'s contrast to ${value}%.`;
    return `Reduces contrast to ${value}%, making busy details calmer.`;
  }
  if (kind === "grayscale") {
    if (value === "0") return `Keeps the ${subject} in full color.`;
    if (value === "100") return `Removes all color from the ${subject}.`;
    if (aboveFullStrength) return "Values above 100% are valid, but the used grayscale amount is clamped to 100%.";
    return `Partially desaturates the ${subject}; ${value}% is a controlled step toward gray.`;
  }
  if (kind === "invert") {
    if (value === "0") return `Keeps the ${subject}'s original color channels.`;
    if (value === "100") return `Fully inverts the ${subject} like a photographic negative.`;
    if (aboveFullStrength) return "Values above 100% are valid, but the used invert amount is clamped to 100%.";
    return `Partially inverts color channels, moving the ${subject} toward a mid-tone reversal.`;
  }
  if (kind === "opacity") {
    const image = target === "foreground" ? "intermediate foreground-filter image" : "intermediate backdrop-filter image";
    if (value === "0") return `Multiplies the ${image}'s alpha by zero at opacity()'s position; later filter functions consume that result.`;
    if (value === "100") return `Preserves the ${image}'s alpha at opacity()'s position.`;
    if (aboveFullStrength) return `Values above 100% are valid, but opacity() clamps its multiplier to 100% before later filter functions consume the result.`;
    return `Multiplies the ${image}'s alpha to ${value}%; later filter functions consume that result, and blur or color-filter parameters do not change.`;
  }
  if (kind === "saturate") {
    if (value === "0") return `Removes all color intensity from the ${subject}.`;
    if (value === "100") return `Keeps the ${subject}'s original saturation.`;
    if (aboveFullStrength) return `Increases the ${subject}'s color intensity to ${value}%.`;
    return `Lowers the ${subject}'s color intensity to ${value}%.`;
  }
  if (value === "0") return `Leaves the ${subject} with no sepia cast.`;
  if (value === "100") return `Applies a full warm sepia treatment to the ${subject}.`;
  if (aboveFullStrength) return "Values above 100% are valid, but the used sepia amount is clamped to 100%.";
  return `Adds a partial warm sepia tone to the ${subject}.`;
}

function hueGuidance(value: string, target: FilterTarget) {
  const subject = target === "foreground" ? "element" : "backdrop";
  if (value === "0") return `Keeps the ${subject}'s hues unchanged.`;
  if (value === "180") return `Rotates hues halfway around the color wheel, pushing colors toward their opposites.`;
  if (value === "270") return `Rotates hues three quarters around the color wheel.`;
  return `Rotates hues by ${value} degrees; useful when the color family should shift without changing lightness.`;
}

function dropShadowGuidance(value: string) {
  if (value === "none") return "No drop shadow; the rendered alpha shape stays flat.";
  if (value === "1x" || value === "2x") return "A subtle alpha-aware lift. Unlike box-shadow, the shadow follows the rendered shape.";
  if (value === "3x" || value === "4x") return "A stronger shape-aware shadow for floated artwork, icons, or clipped images.";
  return "The deepest generated drop-shadow step; keep enough surrounding space so it is not clipped.";
}

const filterResetGuidance = "In cn(), filter:none removes foreground filter components that come before it; a component that comes later starts the composed pipeline again.";
const backdropFilterResetGuidance = "In cn(), backdrop-filter:none removes backdrop filter components that come before it; a component that comes later starts the composed pipeline again.";

function filterKeywordGuidance(value: string) {
  if (value === "filter") return "Emits TeaCSS's composed foreground filter pipeline by itself; blur, brightness, contrast, and other sub-filter utilities also emit the pipeline as they add their component.";
  if (value === "none") return filterResetGuidance;
  return cascadeGuidance("filter", value);
}

function backdropFilterKeywordGuidance(value: string) {
  if (value === "backdrop-filter") return "Emits TeaCSS's composed backdrop-filter pipeline by itself; backdrop-blur, backdrop-brightness, and sibling utilities also emit the pipeline as they add their component.";
  if (value === "none") return backdropFilterResetGuidance;
  return cascadeGuidance("backdrop-filter", value);
}

const filterReferenceRow = standardGeneratedReferenceRow;

function filterCss(property: "filter" | "backdrop-filter", value: string) {
  if (property === "backdrop-filter") return `-webkit-backdrop-filter:${value};backdrop-filter:${value};`;
  return `${property}:${value};`;
}

function filterArbitraryRow(property: "filter" | "backdrop-filter") {
  return filterReferenceRow(`${property}:[blur(4px)]`, filterCss(property, "blur(4px)"), `Uses bracket syntax for a one-off ${property} function list.`);
}

function filterVariableRow(property: "filter" | "backdrop-filter") {
  return filterReferenceRow(`${property}:$value`, filterCss(property, "var(--value)"), `Reads the full ${property} function list from a value-side CSS variable.`);
}

function FilterTokenReference({
  anchorPrefix,
  cssKeywordValues = [],
  rows,
  supportedFormRows = [],
  supportedFormValues = [],
  themeTokenValues = [],
  title,
}: {
  anchorPrefix: string;
  cssKeywordValues?: readonly string[];
  rows: readonly FilterDemoRow[];
  supportedFormRows?: readonly FilterDemoRow[];
  supportedFormValues?: readonly string[];
  themeTokenValues?: readonly string[];
  title?: ReactNode;
}) {
  const themeTokenRows = rowsByValue(rows, themeTokenValues);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const generatedSupportedRows = rows.filter((row) => !themeTokenRows.includes(row) && !cssKeywordRows.includes(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(
    generatedSupportedRows.filter((row) => !supportedFormValues.length || supportedFormValues.includes(row.value)),
    supportedFormRows,
  );
  const globalKeywordRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [];

  if (themeTokenRows.length) {
    groups.push({
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: referenceRows(themeTokenRows),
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

  if (globalKeywordRows.length) {
    groups.push({
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    });
  }

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} title={title} />;
}

function safeSvgId(prefix: string, value: string) {
  return `${prefix}-${value.replace(/[^a-zA-Z0-9_-]+/g, "-")}`;
}

function svgFilterBox(children: ReactNode): ReactNode {
  return (
    <svg viewBox="0 0 132 72" width="132" height="72" role="img" aria-label="SVG filter primitive preview" className={svgFilterBoxClassName}>
      {children}
    </svg>
  );
}

function filterColorGuidance(property: "flood-color" | "lighting-color", value: string) {
  const target = property === "flood-color" ? "the rectangle produced by a flood filter primitive" : "the light used by a lighting filter primitive";
  if (value === "transparent") return `Makes ${target} transparent.`;
  if (value === "current") return `Uses currentColor for ${target}, so it can follow inherited text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for ${target}.`;
  return `Uses the ${value} palette color for ${target}.`;
}

function filterColorInputRow(property: "flood-color" | "lighting-color", value: string, cssValue: string, guidance: ReactNode): FilterDemoRow {
  return {
    className: `${property}:${value}`,
    css: `${property}:${cssValue};`,
    guidance,
    value,
  };
}

function FilterColorTokenReference({ property, rows }: { property: "flood-color" | "lighting-color"; rows: readonly FilterDemoRow[] }) {
  const paletteGroups = groupPaletteRows(rows.filter((row) => !isGlobalKeywordValue(row.value)));
  const specialColorRows = paletteGroups.special.filter((row) => !isGlobalKeywordValue(row.value));
  const cssKeywordRows: FilterDemoRow[] = [
    ...specialColorRows,
    ...Array.from(cssNamedColors)
      .filter((value) => !specialColorRows.some((row) => row.value === value))
      .map((value) => filterColorInputRow(property, value, value, `Passes the CSS ${value} color keyword through as ${property}.`)),
  ];
  const supportedFormRows: FilterDemoRow[] = [
    filterColorInputRow(property, "[#abc]", "#abc", `Uses a bracketed arbitrary color for ${property}.`),
    filterColorInputRow(property, "[lab(50%_40_59.5)]", "lab(50% 40 59.5)", `Uses a bracketed CSS color function for ${property}.`),
    filterColorInputRow(property, "$value", "var(--value)", `Reads ${property} from a value-side CSS variable.`),
    filterColorInputRow(property, "$value|transparent", "var(--value, transparent)", `Reads ${property} from a CSS variable with a transparent fallback.`),
    filterColorInputRow(property, "blue-800/50", "color-mix(in oklab, var(--color-blue-800) 50%, transparent)", `Applies TeaCSS opacity syntax to a palette color for ${property}.`),
    filterColorInputRow(property, "current/50", "color-mix(in oklab, currentColor 50%, transparent)", `Applies TeaCSS opacity syntax to currentColor for ${property}.`),
    filterColorInputRow(property, "$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", `Applies TeaCSS opacity syntax to a CSS variable color for ${property}.`),
    filterColorInputRow(property, "[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", `Applies TeaCSS opacity syntax to a bracketed arbitrary color for ${property}.`),
  ];
  const globalKeywordRows = globalKeywordValues.map((value) => filterColorInputRow(property, value, value, cascadeGuidance(property, value)));
  const groups: RuleReferenceGroup[] = [
    ...paletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      tokenColumns: 6 as const,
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

  return <TokenReferenceGroups anchorPrefix={property} groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

function floodOpacityGuidance(value: string) {
  if (value === "0") return "Makes the flood filter primitive fully transparent.";
  if (value === "100") return "Uses the flood filter primitive at full opacity.";
  return `Sets the flood filter primitive to ${value}% opacity.`;
}

function colorInterpolationFiltersGuidance(value: string) {
  if (value === "auto") return "Lets the browser choose the color space for filter primitive operations.";
  if (value === "sRGB") return "Runs filter primitive color operations in sRGB, matching common screen color math.";
  if (value === "linearRGB") return "Runs filter primitive color operations in linear RGB, the W3C initial value for SVG filter effects.";
  return cascadeGuidance("color-interpolation-filters", value);
}

function FloodPreview({ className, label }: { className: string; label: string }) {
  const id = safeSvgId("flood", className);
  return (
    <LabeledSample label={className}>
      {svgFilterBox(
        <>
          <defs>
            <filter id={id} x="0" y="0" width="1" height="1">
              <feFlood className={className} result="flood" />
              <feComposite in="flood" in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          <rect x="12" y="12" width="108" height="48" rx="8" fill="#e2e8f0" />
          <circle cx="44" cy="36" r="20" fill="#fff" filter={`url(#${id})`} />
          <rect x="64" y="20" width="42" height="32" rx="6" fill="#fff" filter={`url(#${id})`} />
          <text x="66" y="40" fill="#e2e8f0" fontFamily={mono} fontSize="10">
            {label}
          </text>
        </>,
      )}
    </LabeledSample>
  );
}

function LightingPreview({ className, label }: { className: string; label: string }) {
  const id = safeSvgId("lighting", className);
  return (
    <LabeledSample label={className}>
      {svgFilterBox(
        <>
          <defs>
            <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="blur" />
              <feDiffuseLighting className={className} in="blur" surfaceScale="5" diffuseConstant="1.1" result="light">
                <feDistantLight azimuth="235" elevation="45" />
              </feDiffuseLighting>
              <feComposite in="light" in2="SourceAlpha" operator="in" result="lit" />
              <feMerge>
                <feMergeNode in="lit" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x="20" y="12" width="92" height="48" rx="12" fill="#334155" filter={`url(#${id})`} />
          <text x="38" y="40" fill="#e2e8f0" fontFamily={mono} fontSize="10">
            {label}
          </text>
        </>,
      )}
    </LabeledSample>
  );
}

function ColorInterpolationPreview({ className, value }: { className: string; value: string }) {
  const id = safeSvgId("interpolation", className);
  return (
    <LabeledSample label={className}>
      {svgFilterBox(
        <>
          <defs>
            <linearGradient id={`${id}-gradient`} x1="0" x2="1">
              <stop offset="0" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#f97316" />
            </linearGradient>
            <filter id={id}>
              <feColorMatrix className={className} type="saturate" values="1.8" />
            </filter>
          </defs>
          <rect x="12" y="12" width="108" height="48" rx="8" fill={`url(#${id}-gradient)`} filter={`url(#${id})`} />
          <text x="28" y="40" fill="#fff" fontFamily={mono} fontSize="10">
            {labelValue(value)}
          </text>
        </>,
      )}
    </LabeledSample>
  );
}

function ForegroundSamples({ rows, baseClassName = tonalSwatchClassName }: { rows: readonly FilterDemoRow[]; baseClassName?: string }) {
  return (
    <div className={demoSampleGridClassName}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div className={`${row.className} ${baseClassName}`}>{labelValue(row.value)}</div>
        </LabeledSample>
      ))}
    </div>
  );
}

const colorInterpolationFilterSamples = [
  { className: "color-interpolation-filters:auto", value: "auto" },
  { className: "color-interpolation-filters:sRGB", value: "sRGB" },
  { className: "color-interpolation-filters:linearRGB", value: "linearRGB" },
] as const;

function ColorInterpolationFiltersSamples() {
  return (
    <div className={demoSampleGridClassName}>
      {colorInterpolationFilterSamples.map((sample) => (
        <ColorInterpolationPreview key={sample.className} className={sample.className} value={sample.value} />
      ))}
    </div>
  );
}

function FloodColorSamples() {
  return (
    <div className={demoSampleGridClassName}>
      <FloodPreview className="flood-color:sky-500" label="sky" />
      <FloodPreview className="flood-color:amber-400" label="amber" />
      <FloodPreview className="flood-color:transparent" label="clear" />
    </div>
  );
}

const floodOpacitySamples = [
  { className: "flood-color:sky-500 flood-opacity:0", label: "0%" },
  { className: "flood-color:sky-500 flood-opacity:25", label: "25%" },
  { className: "flood-color:sky-500 flood-opacity:50", label: "50%" },
  { className: "flood-color:sky-500 flood-opacity:75", label: "75%" },
  { className: "flood-color:sky-500 flood-opacity:100", label: "100%" },
] as const;

function FloodOpacitySamples() {
  return (
    <div className={demoSampleGridClassName}>
      {floodOpacitySamples.map((row) => (
        <FloodPreview key={row.className} className={row.className} label={row.label} />
      ))}
    </div>
  );
}

function LightingColorSamples() {
  return (
    <div className={demoSampleGridClassName}>
      <LightingPreview className="lighting-color:white" label="white" />
      <LightingPreview className="lighting-color:amber-300" label="amber" />
      <LightingPreview className="lighting-color:sky-300" label="sky" />
    </div>
  );
}

function FilterKeywordSamples({ rows }: { rows: readonly FilterDemoRow[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div className={`${row.value === "filter" ? "filter blur:3x brightness:150 saturate:150" : row.className} ${swatchClassName}`}>{labelValue(row.value)}</div>
        </LabeledSample>
      ))}
      <LabeledSample label="brightness:150 contrast:200 saturate:150">
        <div className={`brightness:150 contrast:200 saturate:150 ${tonalSwatchClassName}`}>stacked</div>
      </LabeledSample>
    </div>
  );
}

function BackdropSample({ row, property }: { row: FilterDemoRow; property: string }) {
  const sampleClassName = property === "backdrop-opacity" ? `backdrop-blur:4x ${row.className}` : row.className;
  return (
    <LabeledSample label={row.className}>
      <div className={backdropStageClassName}>
        <div className={`${sampleClassName} ${backdropPanelClassName}`}>{labelValue(row.value)}</div>
      </div>
    </LabeledSample>
  );
}

function BackdropSamples({ property, rows }: { property: string; rows: readonly FilterDemoRow[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {rows.map((row) => (
        <BackdropSample key={row.className} row={row} property={property} />
      ))}
    </div>
  );
}

function BackdropKeywordSamples({ rows }: { rows: readonly FilterDemoRow[] }) {
  return (
    <div className={demoSampleGridClassName}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div className={backdropStageClassName}>
            <div className={`${row.value === "backdrop-filter" ? "backdrop-filter backdrop-blur:4x backdrop-saturate:150" : row.className} ${backdropPanelClassName}`}>{labelValue(row.value)}</div>
          </div>
        </LabeledSample>
      ))}
      <LabeledSample label="backdrop-filter:[blur(4px)]">
        <div className={`${backdropStageClassName} ${ruleFrameClassName}`}>
          <div className={`backdrop-filter:[blur(4px)] ${backdropPanelClassName}`}>arbitrary</div>
        </div>
      </LabeledSample>
    </div>
  );
}

const filterReferenceNote = "Generated TeaCSS filter tokens, supported forms, and global keywords for this property.";
const filterColorReferenceNote = "Theme color tokens, CSS color keywords, TeaCSS-supported color forms, and global keywords for this SVG filter color property.";
const percentExampleValues = ["0", "50", "100"] as const;
const amplifiedPercentExampleValues = ["0", "50", "100", "150"] as const;
const hueExampleValues = ["0", "90", "180", "270"] as const;
const blurThemeValues = ["1x", "2x", "3x", "4x", "5x", "6x"] as const;
const blurExampleValues = ["none", "2x", "4x", "6x"] as const;
const dropShadowThemeValues = ["1x", "2x", "3x", "4x", "5x"] as const;
const dropShadowExampleValues = ["none", "1x", "3x", "5x"] as const;

function percentExampleValuesFor(kind: Parameters<typeof percentGuidance>[0]) {
  return kind === "brightness" || kind === "contrast" || kind === "saturate" ? amplifiedPercentExampleValues : percentExampleValues;
}

function PercentForegroundDemo({ property, kind, intro, note }: { property: string; kind: Parameters<typeof percentGuidance>[0]; intro: ReactNode; note: ReactNode }) {
  const rows = rowsFor(property, (value) => percentGuidance(kind, value, "foreground"));
  return (
    <DemoCanvasWithReference title={property} intro={intro} examplesNote={note} reference={<FilterTokenReference anchorPrefix={`filters-${property}`} rows={rows} />} referenceNote={filterReferenceNote}>
      <FilterCoreExamples groups={[{ title: "Supported forms", note, samples: [<ForegroundSamples key="samples" rows={rowsByValue(rows, percentExampleValuesFor(kind))} />] }]} />
    </DemoCanvasWithReference>
  );
}

function PercentBackdropDemo({ property, kind, intro, note }: { property: string; kind: Parameters<typeof percentGuidance>[0]; intro: ReactNode; note: ReactNode }) {
  const rows = rowsFor(property, (value) => percentGuidance(kind, value, "backdrop"));
  return (
    <DemoCanvasWithReference title={property} intro={intro} examplesNote={note} reference={<FilterTokenReference anchorPrefix={`filters-${property}`} rows={rows} />} referenceNote={filterReferenceNote}>
      <FilterCoreExamples groups={[{ title: "Supported forms", note, samples: [<BackdropSamples key="samples" property={property} rows={rowsByValue(rows, percentExampleValuesFor(kind))} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function BlurDemo() {
  const rows = rowsFor("blur", (value) => blurGuidance(value, "foreground"));
  return (
    <DemoCanvasWithReference
      title="blur"
      intro="Gaussian blur softens the whole element. Larger steps spread pixels farther from their original edge."
      examplesNote="Use blur for foreground effects; use backdrop-blur when the page behind a translucent panel should soften."
      reference={<FilterTokenReference anchorPrefix="filters-blur" rows={rows} themeTokenValues={blurThemeValues} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Theme blur tokens", note: "blur:<step> uses the generated blur scale; blur:none clears the foreground blur.", samples: [<ForegroundSamples key="samples" rows={rowsByValue(rows, blurExampleValues)} baseClassName={swatchClassName} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function BrightnessDemo() {
  return (
    <PercentForegroundDemo
      property="brightness"
      kind="brightness"
      intro="Brightness applies a linear multiplier to the rendered RGB channels, making the element appear darker or brighter."
      note="The representative reference ramp extends through 200%; the 150% core sample multiplies each rendered RGB channel by 1.5."
    />
  );
}

export function ContrastDemo() {
  return <PercentForegroundDemo property="contrast" kind="contrast" intro="Contrast changes the distance between dark and light tones." note="Lower values flatten detail; dynamic values above 100 can make the element more graphic and punchy." />;
}

export function SaturateDemo() {
  return (
    <PercentForegroundDemo
      property="saturate"
      kind="saturate"
      intro="Scales the color intensity of the whole rendered element. Use `saturate:*` below 100 to calm colors, at 100 to preserve them, or above 100 for deliberate emphasis."
      note="Use lower values to calm color and dynamic values above 100 when a deliberate over-saturated treatment is needed."
    />
  );
}

export function GrayscaleDemo() {
  return <PercentForegroundDemo property="grayscale" kind="grayscale" intro="Grayscale removes color while preserving lightness." note="This is often better than opacity when the element should remain readable but feel inactive or muted." />;
}

export function SepiaDemo() {
  return <PercentForegroundDemo property="sepia" kind="sepia" intro="Sepia adds a warm brown photographic tone." note="Use it sparingly for editorial or media effects; it changes every color in the element." />;
}

export function InvertDemo() {
  return <PercentForegroundDemo property="invert" kind="invert" intro="Invert flips color channels toward their opposite values." note="It is a strong treatment. Check contrast and readability after applying it to text or icons." />;
}

export function FilterOpacityDemo() {
  return (
    <PercentForegroundDemo
      property="filter-opacity"
      kind="opacity"
      intro="Filter opacity adds opacity() at a fixed point in the composed foreground filter list, multiplying the intermediate image alpha before later filter functions consume it."
      note="It does not interpolate blur or color-filter parameters. Use opacity: when the whole element and its composited result should share one element-level opacity."
    />
  );
}

export function HueRotateDemo() {
  const rows = rowsFor("hue-rotate", (value) => hueGuidance(value, "foreground"));
  return (
    <DemoCanvasWithReference
      title="hue-rotate"
      intro="Hue rotation moves colors around the color wheel without directly changing brightness."
      examplesNote="The generated examples use common angles; arbitrary angle values can be used when a precise rotation is needed."
      reference={<FilterTokenReference anchorPrefix="filters-hue-rotate" rows={rows} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Angle steps", note: "Unitless values resolve to degrees and move the element's colors around the hue wheel.", samples: [<ForegroundSamples key="samples" rows={rowsByValue(rows, hueExampleValues)} baseClassName={swatchClassName} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function DropShadowDemo() {
  const rows = rowsFor("drop-shadow", dropShadowGuidance);
  return (
    <DemoCanvasWithReference
      title="drop-shadow"
      intro="Drop shadow is a filter shadow that follows the rendered alpha shape, not the element's rectangular box."
      examplesNote="Use box-shadow for layout boxes. Use drop-shadow for transparent PNGs, clipped shapes, and icons."
      reference={<FilterTokenReference anchorPrefix="filters-drop-shadow" rows={rows} themeTokenValues={dropShadowThemeValues} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Theme shadow tokens", note: "drop-shadow:<step> follows the element alpha mask, while drop-shadow:none clears the effect.", samples: [<ForegroundSamples key="samples" rows={rowsByValue(rows, dropShadowExampleValues)} baseClassName={shapeSwatchClassName} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function FilterDemo() {
  const rows = rowsFor("filter", filterKeywordGuidance);
  return (
    <DemoCanvasWithReference
      title="filter"
      intro="filter controls the final foreground filter pipeline."
      examplesNote="Sub-filter utilities write CSS variables and emit the composed pipeline; cn() order decides whether filter:none or a later component wins."
      reference={<FilterTokenReference anchorPrefix="filters-filter" cssKeywordValues={["none"]} rows={rows} supportedFormRows={[filterArbitraryRow("filter"), filterVariableRow("filter")]} supportedFormValues={["filter"]} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Pipeline controls", note: filterResetGuidance, samples: [<FilterKeywordSamples key="samples" rows={rowsByValue(rows, ["filter", "none"])} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function BackdropBlurDemo() {
  const rows = rowsFor("backdrop-blur", (value) => blurGuidance(value, "backdrop"));
  return (
    <DemoCanvasWithReference
      title="backdrop-blur"
      intro="Backdrop blur softens the content behind a translucent panel, not the panel's own text."
      examplesNote="Use it when foreground UI should stay readable while the page behind it becomes secondary."
      reference={<FilterTokenReference anchorPrefix="filters-backdrop-blur" rows={rows} themeTokenValues={blurThemeValues} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Theme blur tokens", note: "backdrop-blur:<step> softens only the content behind the panel; backdrop-blur:none clears it.", samples: [<BackdropSamples key="samples" property="backdrop-blur" rows={rowsByValue(rows, blurExampleValues)} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function BackdropBrightnessDemo() {
  return <PercentBackdropDemo property="backdrop-brightness" kind="brightness" intro="Backdrop brightness applies a linear multiplier to the rendered RGB channels behind the panel, making that content appear darker or brighter." note="Darkening the content behind a panel can improve foreground text contrast." />;
}

export function BackdropContrastDemo() {
  return <PercentBackdropDemo property="backdrop-contrast" kind="contrast" intro="Backdrop contrast changes the tonal range of content behind the panel." note="Lower contrast can make busy imagery easier to place UI over." />;
}

export function BackdropGrayscaleDemo() {
  return <PercentBackdropDemo property="backdrop-grayscale" kind="grayscale" intro="Backdrop grayscale removes color from the content behind the panel." note="This is useful when colorful content behind a glass panel competes with controls." />;
}

export function BackdropHueRotateDemo() {
  const rows = rowsFor("backdrop-hue-rotate", (value) => hueGuidance(value, "backdrop"));
  return (
    <DemoCanvasWithReference
      title="backdrop-hue-rotate"
      intro="Backdrop hue rotation recolors the content behind the panel."
      examplesNote="Hue rotation affects only the content behind the overlay; the foreground text and border keep their own colors."
      reference={<FilterTokenReference anchorPrefix="filters-backdrop-hue-rotate" rows={rows} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Angle steps", note: "Unitless values resolve to degrees and rotate the backdrop hue without changing the foreground content.", samples: [<BackdropSamples key="samples" property="backdrop-hue-rotate" rows={rowsByValue(rows, hueExampleValues)} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function BackdropInvertDemo() {
  return <PercentBackdropDemo property="backdrop-invert" kind="invert" intro="Backdrop invert flips the color channels of content behind the panel." note="Use it for deliberate visual treatments; partial values are usually easier to read than full inversion." />;
}

export function BackdropOpacityDemo() {
  return (
    <PercentBackdropDemo
      property="backdrop-opacity"
      kind="opacity"
      intro="Backdrop opacity multiplies the intermediate backdrop-filter image alpha at opacity()'s position; later filter functions consume that result."
      note="It does not interpolate blur or other backdrop-filter parameters; these samples pair opacity() with blur so the intermediate-alpha change remains inspectable."
    />
  );
}

export function BackdropSaturateDemo() {
  return <PercentBackdropDemo property="backdrop-saturate" kind="saturate" intro="Backdrop saturate changes the color intensity of content behind the panel." note="Lower values calm the backdrop; dynamic values above 100 can make a glass panel more vivid." />;
}

export function BackdropSepiaDemo() {
  return <PercentBackdropDemo property="backdrop-sepia" kind="sepia" intro="Backdrop sepia warms the content behind the panel." note="It can make the backdrop feel aged or quieter without changing the foreground panel content." />;
}

export function BackdropFilterDemo() {
  const rows = rowsFor("backdrop-filter", backdropFilterKeywordGuidance);
  return (
    <DemoCanvasWithReference
      title="backdrop-filter"
      intro="backdrop-filter controls the final pipeline for content behind an element."
      examplesNote="Backdrop component utilities emit the composed pipeline; cn() order decides whether backdrop-filter:none or a later component wins."
      reference={<FilterTokenReference anchorPrefix="filters-backdrop-filter" cssKeywordValues={["none"]} rows={rows} supportedFormRows={[filterArbitraryRow("backdrop-filter"), filterVariableRow("backdrop-filter")]} supportedFormValues={["backdrop-filter"]} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Pipeline controls", note: backdropFilterResetGuidance, samples: [<BackdropKeywordSamples key="samples" rows={rowsByValue(rows, ["backdrop-filter", "none"])} />] }]} />
    </DemoCanvasWithReference>
  );
}

export function ColorInterpolationFiltersDemo() {
  const rows = rowsFor("color-interpolation-filters", colorInterpolationFiltersGuidance);
  return (
    <DemoCanvasWithReference
      title="color-interpolation-filters"
      intro="color-interpolation-filters chooses the color space used by SVG filter primitive operations."
      examplesNote="Use this when an SVG filter needs predictable color math; the W3C initial value is linearRGB."
      reference={<FilterTokenReference anchorPrefix="filters-color-interpolation-filters" cssKeywordValues={["auto", "sRGB", "linearRGB"]} rows={rows} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "CSS keywords", note: "The SVG keywords choose whether filter primitive color operations use browser defaults, sRGB, or linear RGB.", samples: [<ColorInterpolationFiltersSamples key="samples" />] }]} />
    </DemoCanvasWithReference>
  );
}

export function FloodColorDemo() {
  const rows = rowsFor("flood-color", (value) => filterColorGuidance("flood-color", value));
  return (
    <DemoCanvasWithReference
      title="flood-color"
      intro="flood-color fills the rectangle generated by an feFlood filter primitive."
      examplesNote="Pair it with flood-opacity when the flood should tint another shape without fully covering it."
      reference={<FilterColorTokenReference property="flood-color" rows={rows} />}
      referenceNote={filterColorReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Theme colors and special values", note: "flood-color accepts theme palette tokens, currentColor, transparent, raw CSS colors, and variable-backed values.", samples: [<FloodColorSamples key="samples" />] }]} />
    </DemoCanvasWithReference>
  );
}

export function FloodOpacityDemo() {
  const rows = rowsFor("flood-opacity", floodOpacityGuidance);
  return (
    <DemoCanvasWithReference
      title="flood-opacity"
      intro="flood-opacity controls how strongly an feFlood filter primitive contributes its color."
      examplesNote="TeaCSS follows the same SVG opacity convention as fill-opacity: decimals pass through, while bare whole numbers become percentages."
      reference={<FilterTokenReference anchorPrefix="filters-flood-opacity" rows={rows} />}
      referenceNote={filterReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Opacity scale", note: "Bare whole numbers resolve to percentages, matching the other generated opacity scales.", samples: [<FloodOpacitySamples key="samples" />] }]} />
    </DemoCanvasWithReference>
  );
}

export function LightingColorDemo() {
  const rows = rowsFor("lighting-color", (value) => filterColorGuidance("lighting-color", value));
  return (
    <DemoCanvasWithReference
      title="lighting-color"
      intro="lighting-color sets the light color used by SVG diffuse and specular lighting filter primitives."
      examplesNote="Use it on feDiffuseLighting or feSpecularLighting when the filter should cast tinted highlights."
      reference={<FilterColorTokenReference property="lighting-color" rows={rows} />}
      referenceNote={filterColorReferenceNote}
    >
      <FilterCoreExamples groups={[{ title: "Theme colors and special values", note: "lighting-color accepts theme palette tokens, currentColor, transparent, raw CSS colors, and variable-backed values.", samples: [<LightingColorSamples key="samples" />] }]} />
    </DemoCanvasWithReference>
  );
}
