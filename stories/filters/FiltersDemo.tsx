import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { RuleGuidanceSection, ruleFrame } from "../_shared/RuleTokenGallery";
import tables from "../_vocab/tables.generated.json";

type FilterTarget = "foreground" | "backdrop";
type FilterDemoRow = GeneratedGuidanceRow;

const filterTable = tables.filters as GeneratedVocabTable;
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const swatch: CSSProperties = {
  width: 132,
  minHeight: 64,
  display: "grid",
  placeItems: "center",
  color: "#fff",
  background: "linear-gradient(135deg,#0f766e,#ec4899)",
  fontFamily: mono,
  fontSize: 12,
  textAlign: "center",
};
const tonal: CSSProperties = {
  ...swatch,
  background: "linear-gradient(135deg,#1e1b4b 0%,#0f766e 35%,#ec4899 65%,#fde047 100%)",
};
const shapeSwatch: CSSProperties = {
  ...swatch,
  clipPath: "polygon(50% 0,100% 100%,0 100%)",
};
const backdropStage: CSSProperties = {
  position: "relative",
  width: 180,
  height: 92,
  overflow: "hidden",
  background: "repeating-linear-gradient(45deg,#0f766e 0 12px,#ec4899 12px 24px,#fde047 24px 36px)",
};
const backdropPanel: CSSProperties = {
  position: "absolute",
  inset: 14,
  display: "grid",
  placeItems: "center",
  color: "#fff",
  background: "rgb(255 255 255 / 20%)",
  border: "1px solid rgb(255 255 255 / 48%)",
  fontFamily: mono,
  fontSize: 12,
  fontWeight: 600,
  textAlign: "center",
};

const blurPx: Record<string, number> = { none: 0, "1x": 1, "2x": 2, "3x": 4, "4x": 8, "5x": 12, "6x": 16 };
const shadowStops: Record<string, string> = {
  none: "none",
  "1x": "drop-shadow(0 2px 2px rgb(0 0 0 / 0.22))",
  "2x": "drop-shadow(0 4px 4px rgb(0 0 0 / 0.25))",
  "3x": "drop-shadow(0 7px 8px rgb(0 0 0 / 0.3))",
  "4x": "drop-shadow(0 10px 12px rgb(0 0 0 / 0.34))",
  "5x": "drop-shadow(0 14px 18px rgb(0 0 0 / 0.38))",
};

const labelValue = (value: string) => {
  if (value === "filter" || value === "backdrop-filter") return "composed";
  if (value.length > 13) return value.replace("revert-layer", "revert layer");
  return value;
};

function rowsFor(property: string, guidance: (value: string, className: string) => ReactNode): FilterDemoRow[] {
  return rowsForGeneratedGuidance(filterTable, property, guidance);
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
  if (kind === "brightness") {
    if (value === "0") return `Turns the ${subject} fully black.`;
    if (value === "100") return `Keeps the ${subject}'s original brightness.`;
    return `Darkens the ${subject} to ${value}% brightness; values above 100 are available through dynamic percentages.`;
  }
  if (kind === "contrast") {
    if (value === "0") return `Flattens the ${subject} to a single gray tone.`;
    if (value === "100") return `Keeps the ${subject}'s original contrast.`;
    return `Reduces contrast to ${value}%, making busy details calmer.`;
  }
  if (kind === "grayscale") {
    if (value === "0") return `Keeps the ${subject} in full color.`;
    if (value === "100") return `Removes all color from the ${subject}.`;
    return `Partially desaturates the ${subject}; ${value}% is a controlled step toward gray.`;
  }
  if (kind === "invert") {
    if (value === "0") return `Keeps the ${subject}'s original color channels.`;
    if (value === "100") return `Fully inverts the ${subject} like a photographic negative.`;
    return `Partially inverts color channels, moving the ${subject} toward a mid-tone reversal.`;
  }
  if (kind === "opacity") {
    if (value === "0") return `Removes the visual contribution of the backdrop filter while the panel stays present.`;
    if (value === "100") return `Uses the full strength of the backdrop filter pipeline.`;
    return `Runs the backdrop filter pipeline at ${value}% strength; pair it with blur or color filters so the change is visible.`;
  }
  if (kind === "saturate") {
    if (value === "0") return `Removes all color intensity from the ${subject}.`;
    if (value === "100") return `Keeps the ${subject}'s original saturation.`;
    return `Lowers color intensity to ${value}%; values above 100 can intentionally over-saturate.`;
  }
  if (value === "0") return `Leaves the ${subject} with no sepia cast.`;
  if (value === "100") return `Applies a full warm sepia treatment to the ${subject}.`;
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

function filterKeywordGuidance(value: string) {
  if (value === "filter") return "Enables TeaCSS's composed foreground filter pipeline so blur, brightness, contrast, and other sub-filter utilities can stack.";
  if (value === "none") return "Clears every foreground filter and renders the element normally.";
  return cascadeGuidance("filter", value);
}

function backdropFilterKeywordGuidance(value: string) {
  if (value === "backdrop-filter") return "Enables TeaCSS's composed backdrop-filter pipeline so backdrop-blur, backdrop-brightness, and sibling utilities can stack.";
  if (value === "none") return "Clears every backdrop filter so the content behind the panel stays unchanged.";
  return cascadeGuidance("backdrop-filter", value);
}

function foregroundFilterValue(property: string, value: string) {
  if (property === "blur") return `blur(${blurPx[value] ?? 0}px)`;
  if (property === "brightness") return `brightness(${value}%)`;
  if (property === "contrast") return `contrast(${value}%)`;
  if (property === "drop-shadow") return shadowStops[value] ?? "none";
  if (property === "grayscale") return `grayscale(${value}%)`;
  if (property === "hue-rotate") return `hue-rotate(${value}deg)`;
  if (property === "invert") return `invert(${value}%)`;
  if (property === "saturate") return `saturate(${value}%)`;
  if (property === "sepia") return `sepia(${value}%)`;
  if (value === "filter") return "blur(3px) brightness(115%) saturate(140%)";
  return value;
}

function backdropFilterValue(property: string, value: string) {
  if (property === "backdrop-blur") return `blur(${blurPx[value] ?? 0}px)`;
  if (property === "backdrop-brightness") return `brightness(${value}%)`;
  if (property === "backdrop-contrast") return `contrast(${value}%)`;
  if (property === "backdrop-grayscale") return `grayscale(${value}%)`;
  if (property === "backdrop-hue-rotate") return `hue-rotate(${value}deg)`;
  if (property === "backdrop-invert") return `invert(${value}%)`;
  if (property === "backdrop-opacity") return `blur(8px) opacity(${value}%)`;
  if (property === "backdrop-saturate") return `saturate(${value}%)`;
  if (property === "backdrop-sepia") return `sepia(${value}%)`;
  if (value === "backdrop-filter") return "blur(8px) saturate(140%)";
  return value;
}

function filterStyle(value: string): CSSProperties {
  return { filter: value };
}

function backdropStyle(value: string): CSSProperties {
  return { backdropFilter: value, WebkitBackdropFilter: value } as CSSProperties;
}

function safeSvgId(prefix: string, value: string) {
  return `${prefix}-${value.replace(/[^a-zA-Z0-9_-]+/g, "-")}`;
}

function svgFilterBox(children: ReactNode): ReactNode {
  return (
    <svg viewBox="0 0 132 72" width="132" height="72" role="img" aria-label="SVG filter primitive preview" style={{ display: "block", background: "#0f172a" }}>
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

function FilterGuidedDemo({ title, intro, label, note, rows, children }: { title: string; intro: ReactNode; label?: string; note: ReactNode; rows: readonly FilterDemoRow[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label ?? `${title}:`} note={note} rows={rows} guidanceHeader="Description" anchorPrefix={`filters-${title}`}>
        {children}
      </RuleGuidanceSection>
    </DemoCanvas>
  );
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

function ForegroundSamples({ property, rows, baseStyle = tonal }: { property: string; rows: readonly FilterDemoRow[]; baseStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div style={{ ...baseStyle, ...filterStyle(foregroundFilterValue(property, row.value)) }}>{labelValue(row.value)}</div>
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
    <div style={demoSampleGrid}>
      {colorInterpolationFilterSamples.map((sample) => (
        <ColorInterpolationPreview key={sample.className} className={sample.className} value={sample.value} />
      ))}
    </div>
  );
}

function FloodColorSamples() {
  return (
    <div style={demoSampleGrid}>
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
    <div style={demoSampleGrid}>
      {floodOpacitySamples.map((row) => (
        <FloodPreview key={row.className} className={row.className} label={row.label} />
      ))}
    </div>
  );
}

function LightingColorSamples() {
  return (
    <div style={demoSampleGrid}>
      <LightingPreview className="lighting-color:white" label="white" />
      <LightingPreview className="lighting-color:amber-300" label="amber" />
      <LightingPreview className="lighting-color:sky-300" label="sky" />
    </div>
  );
}

function FilterKeywordSamples({ rows }: { rows: readonly FilterDemoRow[] }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <LabeledSample key={row.className} label={row.className}>
          <div style={{ ...swatch, ...filterStyle(foregroundFilterValue("filter", row.value)) }}>{labelValue(row.value)}</div>
        </LabeledSample>
      ))}
      <LabeledSample label="brightness:150 contrast:200 saturate:150">
        <div className="brightness:150 contrast:200 saturate:150" style={tonal}>
          stacked
        </div>
      </LabeledSample>
    </div>
  );
}

function BackdropSample({ row, property }: { row: FilterDemoRow; property: string }) {
  const effect = backdropFilterValue(property, row.value);
  return (
    <LabeledSample label={row.className}>
      <div style={backdropStage}>
        <div style={{ ...backdropPanel, ...backdropStyle(effect) }}>{labelValue(row.value)}</div>
      </div>
    </LabeledSample>
  );
}

function BackdropSamples({ property, rows }: { property: string; rows: readonly FilterDemoRow[] }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <BackdropSample key={row.className} row={row} property={property} />
      ))}
    </div>
  );
}

function BackdropKeywordSamples({ rows }: { rows: readonly FilterDemoRow[] }) {
  return (
    <div style={demoSampleGrid}>
      {rows.map((row) => (
        <BackdropSample key={row.className} row={row} property="backdrop-filter" />
      ))}
      <LabeledSample label="backdrop-filter:[blur(4px)]">
        <div style={{ ...backdropStage, ...ruleFrame }}>
          <div className="backdrop-filter:[blur(4px)]" style={{ ...backdropPanel, ...backdropStyle("blur(4px)") }}>
            arbitrary
          </div>
        </div>
      </LabeledSample>
    </div>
  );
}

function PercentForegroundDemo({ property, kind, intro, note }: { property: string; kind: Exclude<Parameters<typeof percentGuidance>[0], "opacity">; intro: ReactNode; note: ReactNode }) {
  const rows = rowsFor(property, (value) => percentGuidance(kind, value, "foreground"));
  return (
    <FilterGuidedDemo title={property} intro={intro} note={note} rows={rows}>
      <ForegroundSamples property={property} rows={rows} />
    </FilterGuidedDemo>
  );
}

function PercentBackdropDemo({ property, kind, intro, note }: { property: string; kind: Parameters<typeof percentGuidance>[0]; intro: ReactNode; note: ReactNode }) {
  const rows = rowsFor(property, (value) => percentGuidance(kind, value, "backdrop"));
  return (
    <FilterGuidedDemo title={property} intro={intro} note={note} rows={rows}>
      <BackdropSamples property={property} rows={rows} />
    </FilterGuidedDemo>
  );
}

export function BlurDemo() {
  const rows = rowsFor("blur", (value) => blurGuidance(value, "foreground"));
  return (
    <FilterGuidedDemo title="blur" intro="Gaussian blur softens the whole element. Larger steps spread pixels farther from their original edge." note="Use blur for foreground effects; use backdrop-blur when the page behind a translucent panel should soften." rows={rows}>
      <ForegroundSamples property="blur" rows={rows} baseStyle={swatch} />
    </FilterGuidedDemo>
  );
}

export function BrightnessDemo() {
  return <PercentForegroundDemo property="brightness" kind="brightness" intro="Brightness scales luminance as a percentage." note="The generated reference ramp covers 0-100. Dynamic percentages like brightness:150 are still useful when an effect needs to brighten above the original." />;
}

export function ContrastDemo() {
  return <PercentForegroundDemo property="contrast" kind="contrast" intro="Contrast changes the distance between dark and light tones." note="Lower values flatten detail; dynamic values above 100 can make the element more graphic and punchy." />;
}

export function SaturateDemo() {
  return <PercentForegroundDemo property="saturate" kind="saturate" intro="Saturate scales color intensity." note="Use lower values to calm color and dynamic values above 100 when a deliberate over-saturated treatment is needed." />;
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

export function HueRotateDemo() {
  const rows = rowsFor("hue-rotate", (value) => hueGuidance(value, "foreground"));
  return (
    <FilterGuidedDemo title="hue-rotate" intro="Hue rotation moves colors around the color wheel without directly changing brightness." note="The generated examples use common angles; arbitrary angle values can be used when a precise rotation is needed." rows={rows}>
      <ForegroundSamples property="hue-rotate" rows={rows} baseStyle={swatch} />
    </FilterGuidedDemo>
  );
}

export function DropShadowDemo() {
  const rows = rowsFor("drop-shadow", dropShadowGuidance);
  return (
    <FilterGuidedDemo title="drop-shadow" intro="Drop shadow is a filter shadow that follows the rendered alpha shape, not the element's rectangular box." note="Use box-shadow for layout boxes. Use drop-shadow for transparent PNGs, clipped shapes, and icons." rows={rows}>
      <ForegroundSamples property="drop-shadow" rows={rows} baseStyle={shapeSwatch} />
    </FilterGuidedDemo>
  );
}

export function FilterDemo() {
  const rows = rowsFor("filter", filterKeywordGuidance);
  return (
    <FilterGuidedDemo title="filter" label="filter: / filter" intro="filter controls the final foreground filter pipeline." note="Filters compose: sub-filter utilities write CSS variables, and the bare filter utility emits the composed pipeline." rows={rows}>
      <FilterKeywordSamples rows={rows} />
    </FilterGuidedDemo>
  );
}

export function BackdropBlurDemo() {
  const rows = rowsFor("backdrop-blur", (value) => blurGuidance(value, "backdrop"));
  return (
    <FilterGuidedDemo title="backdrop-blur" intro="Backdrop blur softens the content behind a translucent panel, not the panel's own text." note="Use it when foreground UI should stay readable while the page behind it becomes secondary." rows={rows}>
      <BackdropSamples property="backdrop-blur" rows={rows} />
    </FilterGuidedDemo>
  );
}

export function BackdropBrightnessDemo() {
  return <PercentBackdropDemo property="backdrop-brightness" kind="brightness" intro="Backdrop brightness changes the luminance of content behind the panel." note="Darkening the content behind a panel can improve foreground text contrast." />;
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
    <FilterGuidedDemo title="backdrop-hue-rotate" intro="Backdrop hue rotation recolors the content behind the panel." note="Hue rotation affects only the content behind the overlay; the foreground text and border keep their own colors." rows={rows}>
      <BackdropSamples property="backdrop-hue-rotate" rows={rows} />
    </FilterGuidedDemo>
  );
}

export function BackdropInvertDemo() {
  return <PercentBackdropDemo property="backdrop-invert" kind="invert" intro="Backdrop invert flips the color channels of content behind the panel." note="Use it for deliberate visual treatments; partial values are usually easier to read than full inversion." />;
}

export function BackdropOpacityDemo() {
  return <PercentBackdropDemo property="backdrop-opacity" kind="opacity" intro="Backdrop opacity fades the strength of the backdrop-filter pipeline applied to content behind the panel." note="Backdrop opacity needs another backdrop filter to show a visible difference; these samples pair it with blur." />;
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
    <FilterGuidedDemo
      title="backdrop-filter"
      label="backdrop-filter: / backdrop-filter"
      intro="backdrop-filter controls the final pipeline for content behind an element."
      note="backdrop-filter composes the generated backdrop-* utilities; arbitrary functions are available when a one-off filter function is clearer."
      rows={rows}
    >
      <BackdropKeywordSamples rows={rows} />
    </FilterGuidedDemo>
  );
}

export function ColorInterpolationFiltersDemo() {
  const rows = rowsFor("color-interpolation-filters", colorInterpolationFiltersGuidance);
  return (
    <FilterGuidedDemo title="color-interpolation-filters" intro="color-interpolation-filters chooses the color space used by SVG filter primitive operations." note="Use this when an SVG filter needs predictable color math; the W3C initial value is linearRGB." rows={rows}>
      <ColorInterpolationFiltersSamples />
    </FilterGuidedDemo>
  );
}

export function FloodColorDemo() {
  const rows = rowsFor("flood-color", (value) => filterColorGuidance("flood-color", value));
  return (
    <FilterGuidedDemo title="flood-color" intro="flood-color fills the rectangle generated by an feFlood filter primitive." note="Pair it with flood-opacity when the flood should tint another shape without fully covering it." rows={rows}>
      <FloodColorSamples />
    </FilterGuidedDemo>
  );
}

export function FloodOpacityDemo() {
  const rows = rowsFor("flood-opacity", floodOpacityGuidance);
  return (
    <FilterGuidedDemo title="flood-opacity" intro="flood-opacity controls how strongly an feFlood filter primitive contributes its color." note="TeaCSS follows the same SVG opacity convention as fill-opacity: decimals pass through, while bare whole numbers become percentages." rows={rows}>
      <FloodOpacitySamples />
    </FilterGuidedDemo>
  );
}

export function LightingColorDemo() {
  const rows = rowsFor("lighting-color", (value) => filterColorGuidance("lighting-color", value));
  return (
    <FilterGuidedDemo title="lighting-color" intro="lighting-color sets the light color used by SVG diffuse and specular lighting filter primitives." note="Use it on feDiffuseLighting or feSpecularLighting when the filter should cast tinted highlights." rows={rows}>
      <LightingColorSamples />
    </FilterGuidedDemo>
  );
}
