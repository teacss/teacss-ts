import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { type RuleGuidanceRow, RuleGuidanceSection, type RuleReferenceGroup, RuleReferenceSection, type RuleTokenGroup, type RuleTokenRow, ruleFrame, ruleMono, rulePreviewRow } from "../_shared/RuleTokenGallery";

const track: CSSProperties = { ...ruleFrame, padding: 8, overflow: "hidden" };
const previewGrid: CSSProperties = { display: "grid", gap: 8 };
const previewColumns: CSSProperties = { ...rulePreviewRow, alignItems: "flex-start" };
const previewLabel: CSSProperties = { fontFamily: ruleMono, fontSize: 12.5, color: "#0f766e", whiteSpace: "nowrap" };
const sampleRow: CSSProperties = { display: "grid", gridTemplateColumns: "max-content minmax(0, 1fr)", gap: 10, alignItems: "center" };
const sampleColumn: CSSProperties = { display: "grid", gap: 6, justifyItems: "center" };
const horizontalRail: CSSProperties = { ...ruleFrame, minHeight: 38, padding: 6, display: "flex", alignItems: "center", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const horizontalBar: CSSProperties = { display: "block", minInlineSize: 2, blockSize: 24, background: "#0f766e", boxSizing: "border-box", overflow: "hidden" };
const verticalRail: CSSProperties = { ...ruleFrame, inlineSize: 74, blockSize: 136, padding: 6, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const verticalBar: CSSProperties = { display: "block", inlineSize: 42, minBlockSize: 2, background: "#0f766e", boxSizing: "border-box", overflow: "hidden" };
const squareRail: CSSProperties = { ...ruleFrame, inlineSize: 96, blockSize: 96, padding: 6, display: "grid", placeItems: "center", background: "color-mix(in oklab, currentColor 3%, transparent)" };
const squareBox: CSSProperties = { display: "block", minInlineSize: 2, minBlockSize: 2, background: "#0f766e", boxSizing: "border-box", overflow: "hidden" };
const clippedFill: CSSProperties = { backgroundImage: "repeating-linear-gradient(180deg, #0f766e 0 10px, #0d9488 10px 20px)" };

const sizeThemeValues = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const sizeOtherValues = ["0", "0.5", "1/2", "10", "10px", "auto", "full", "screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", "stretch", "$value", "[2px]", "$x|2px"] as const;
const widthPreviewRows = [
  { className: "w:1x", value: "1x" },
  { className: "w:2x", value: "2x" },
  { className: "w:3x", value: "3x" },
  { className: "w:4x", value: "4x" },
  { className: "w:5x", value: "5x" },
  { className: "w:6x", value: "6x" },
  { className: "w:7x", value: "7x" },
  { className: "w:8x", value: "8x" },
  { className: "w:9x", value: "9x" },
  { className: "w:1/2", value: "1/2" },
  { className: "w:full", value: "full" },
] as const;
const squarePreviewRows = [
  { className: "square:1x", value: "1x" },
  { className: "square:2x", value: "2x" },
  { className: "square:3x", value: "3x" },
  { className: "square:4x", value: "4x" },
  { className: "square:5x", value: "5x" },
  { className: "square:6x", value: "6x" },
  { className: "square:7x", value: "7x" },
  { className: "square:8x", value: "8x" },
  { className: "square:9x", value: "9x" },
] as const;

type SizeAxis = "w" | "h";
type SizeValue = (typeof sizeThemeValues)[number] | (typeof sizeOtherValues)[number] | "none";
type SizeDeclaration = { property: string; axis: SizeAxis };
type SizeStyleProperty = "width" | "minWidth" | "maxWidth" | "height" | "minHeight" | "maxHeight" | "inlineSize" | "minInlineSize" | "maxInlineSize" | "blockSize" | "minBlockSize" | "maxBlockSize";

function sizeValueCss(value: SizeValue, axis: SizeAxis) {
  if (/^\d+c$/.test(value)) return `var(--container-${value})`;
  if (/^\d+x$/.test(value)) return `var(--spacing-${value})`;
  if (value === "0" || value === "0.5" || value === "10") return `calc(var(--spacing) * ${value})`;
  if (value === "1/2") return "50%";
  if (value === "10px") return "10px";
  if (value === "auto" || value === "stretch" || value === "none") return value;
  if (value === "full") return "100%";
  if (value === "screen") return axis === "w" ? "100vw" : "100vh";
  if (value === "min" || value === "max" || value === "fit") return `${value}-content`;
  if (value === "$value") return "var(--value)";
  if (value === "$x|2px") return "var(--x, 2px)";
  if (value === "[2px]") return "2px";
  return `100${value}`;
}

function sizeRow(prefix: string, declarations: readonly SizeDeclaration[], value: SizeValue): RuleTokenRow {
  return {
    className: `${prefix}:${value}`,
    css: declarations.map((declaration) => declaration.property + ":" + sizeValueCss(value, declaration.axis) + ";").join(""),
  };
}

function sizeGroups(title: string, prefix: string, declarations: readonly SizeDeclaration[], allowNone = false): RuleTokenGroup[] {
  const values: SizeValue[] = [...sizeThemeValues, ...sizeOtherValues];
  if (allowNone) values.push("none");
  return [{ title, rows: values.map((value) => sizeRow(prefix, declarations, value)) }];
}

function valueFromClassName(className: string) {
  return className.slice(className.indexOf(":") + 1);
}

function readableTarget(title: string) {
  return title.replaceAll("-", " ");
}

function sizeValueGuidance(value: string, target: string) {
  if (/^\d+c$/.test(value)) return `Sets ${target} from the container size scale ${value}.`;
  if (/^\d+x$/.test(value)) return `Sets ${target} from the spacing scale ${value}.`;
  if (value === "0") return `Sets ${target} to zero.`;
  if (value === "0.5") return `Sets ${target} to half of the base spacing unit.`;
  if (value === "1/2") return `Sets ${target} to half of the containing block.`;
  if (/^\d+$/.test(value)) return `Sets ${target} to ${value} times the base spacing unit.`;
  if (/^\d+px$/.test(value)) return `Sets ${target} to the fixed pixel length ${value}.`;
  if (value === "auto") return `Lets the browser calculate ${target}.`;
  if (value === "full") return `Sets ${target} to 100% of the available parent size.`;
  if (value === "screen") return `Sets ${target} to the corresponding full viewport size.`;
  if (value === "dvw" || value === "dvh") return `Uses the dynamic viewport ${value.endsWith("w") ? "width" : "height"} unit, which follows browser UI changes.`;
  if (value === "lvw" || value === "lvh") return `Uses the large viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "svw" || value === "svh") return `Uses the small viewport ${value.endsWith("w") ? "width" : "height"} unit.`;
  if (value === "min") return `Fits ${target} to the smallest content-based size.`;
  if (value === "max") return `Fits ${target} to the preferred unwrapped content size.`;
  if (value === "fit") return `Fits ${target} to content while respecting available space.`;
  if (value === "stretch") return `Stretches ${target} across the available space where supported.`;
  if (value === "$value") return `Reads ${target} from the CSS variable --value.`;
  if (value === "$x|2px") return `Reads ${target} from --x and falls back to 2px when the variable is unset.`;
  if (value === "[2px]") return `Uses an arbitrary exact ${target} value of 2px.`;
  if (value === "none") return `Removes the ${target} limit.`;
  return `Sets ${target} to ${value}.`;
}

function sizingGuidanceRows(groups: readonly RuleTokenGroup[]): RuleGuidanceRow[] {
  return groups.flatMap((group) => {
    const target = readableTarget(group.title);
    return group.rows.map((row) => ({
      className: row.className,
      css: row.css,
      guidance: sizeValueGuidance(valueFromClassName(row.className), target),
    }));
  });
}

function sizingReferenceGroups(groups: readonly RuleTokenGroup[]): RuleReferenceGroup[] {
  return groups.map((group) => {
    const target = readableTarget(group.title);
    return {
      title: group.title,
      dataValue: group.title,
      rows: group.rows.map((row) => ({
        className: row.className,
        css: row.css,
        guidance: sizeValueGuidance(valueFromClassName(row.className), target),
      })),
    };
  });
}

function sizeStyle(property: SizeStyleProperty, value: SizeValue, axis: SizeAxis): CSSProperties {
  return { [property]: sizeValueCss(value, axis) } as CSSProperties;
}

function PreviewLabel({ children }: { children: string }) {
  return <code style={previewLabel}>{children}</code>;
}

function HorizontalSizeSample({ className, property, value, baseStyle }: { className: string; property: SizeStyleProperty; value: SizeValue; baseStyle?: CSSProperties }) {
  return (
    <div style={sampleRow}>
      <PreviewLabel>{className}</PreviewLabel>
      <div style={horizontalRail}>
        <span className={className} style={{ ...horizontalBar, ...baseStyle, ...sizeStyle(property, value, "w") }} />
      </div>
    </div>
  );
}

function VerticalSizeSample({ className, property, value, baseStyle }: { className: string; property: SizeStyleProperty; value: SizeValue; baseStyle?: CSSProperties }) {
  return (
    <div style={sampleColumn}>
      <PreviewLabel>{className}</PreviewLabel>
      <div style={verticalRail}>
        <span className={className} style={{ ...verticalBar, ...baseStyle, ...sizeStyle(property, value, "h") }} />
      </div>
    </div>
  );
}

function SquareSizeSample({ className, value, mode }: { className: string; value: SizeValue; mode: "size" | "min" | "max" }) {
  const style =
    mode === "size"
      ? { ...sizeStyle("width", value, "w"), ...sizeStyle("height", value, "h") }
      : mode === "min"
        ? { width: 12, height: 12, ...sizeStyle("minWidth", value, "w"), ...sizeStyle("minHeight", value, "h") }
        : { width: 120, height: 120, ...sizeStyle("maxWidth", value, "w"), ...sizeStyle("maxHeight", value, "h") };

  return (
    <div style={sampleColumn}>
      <PreviewLabel>{className}</PreviewLabel>
      <div style={squareRail}>
        <span className={className} style={{ ...squareBox, ...style }} />
      </div>
    </div>
  );
}

function SizingPage({ title, intro, label, note, groups, children, referencePlacement = "before" }: { title: string; intro: ReactNode; label: string; note: ReactNode; groups: readonly RuleTokenGroup[]; children: ReactNode; referencePlacement?: "before" | "after" }) {
  if (referencePlacement === "after") {
    return (
      <DemoCanvas title={title} intro={intro}>
        <DemoSection label={label} note={note}>
          {children}
        </DemoSection>
        <RuleReferenceSection title="All tokens" note="Complete generated reference. Sizing tokens are grouped by property; hover or focus any token to inspect the emitted CSS." groups={sizingReferenceGroups(groups)} anchorPrefix={title.replace(/[^a-z0-9]+/g, "-")} />
      </DemoCanvas>
    );
  }

  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleGuidanceSection label={label} note={note} rows={sizingGuidanceRows(groups)} guidanceHeader="Description" anchorPrefix={title.replace(/[^a-z0-9]+/g, "-")}>
        {children}
      </RuleGuidanceSection>
    </DemoCanvas>
  );
}

function WidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      {widthPreviewRows.map((row) => (
        <HorizontalSizeSample key={row.className} className={row.className} property="width" value={row.value} />
      ))}
    </div>
  );
}

function MinWidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="min-w:6x" property="minWidth" value="6x" baseStyle={{ width: 12 }} />
      <HorizontalSizeSample className="min-w:9x" property="minWidth" value="9x" baseStyle={{ width: 12 }} />
    </div>
  );
}

function MaxWidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="max-w:10" property="maxWidth" value="10" baseStyle={{ width: "100%" }} />
      <HorizontalSizeSample className="max-w:1c" property="maxWidth" value="1c" baseStyle={{ width: "100%" }} />
    </div>
  );
}

function HeightPreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="h:4x" property="height" value="4x" />
      <VerticalSizeSample className="h:6x" property="height" value="6x" />
      <VerticalSizeSample className="h:9x" property="height" value="9x" />
    </div>
  );
}

function MinHeightPreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="min-h:6x" property="minHeight" value="6x" baseStyle={{ height: 12 }} />
      <VerticalSizeSample className="min-h:9x" property="minHeight" value="9x" baseStyle={{ height: 12 }} />
    </div>
  );
}

function MaxHeightPreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="max-h:4x overflow:hidden" property="maxHeight" value="4x" baseStyle={{ height: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-h:8x overflow:hidden" property="maxHeight" value="8x" baseStyle={{ height: 112, ...clippedFill }} />
    </div>
  );
}

function SquarePreview() {
  return (
    <div style={previewColumns}>
      {squarePreviewRows.map((row) => (
        <SquareSizeSample key={row.className} className={row.className} value={row.value} mode="size" />
      ))}
    </div>
  );
}

function MinSquarePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <SquareSizeSample className="min-square:6x" value="6x" mode="min" />
      <SquareSizeSample className="min-square:9x" value="9x" mode="min" />
    </div>
  );
}

function MaxSquarePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <SquareSizeSample className="max-square:6x" value="6x" mode="max" />
      <SquareSizeSample className="max-square:9x" value="9x" mode="max" />
    </div>
  );
}

function InlineSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="inline-size:1c" property="inlineSize" value="1c" />
      <HorizontalSizeSample className="inline-size:2c" property="inlineSize" value="2c" />
    </div>
  );
}

function BlockSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="block-size:4x" property="blockSize" value="4x" />
      <VerticalSizeSample className="block-size:8x" property="blockSize" value="8x" />
    </div>
  );
}

function MinInlineSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="min-inline-size:1c" property="minInlineSize" value="1c" baseStyle={{ inlineSize: 12 }} />
      <HorizontalSizeSample className="min-inline-size:2c" property="minInlineSize" value="2c" baseStyle={{ inlineSize: 12 }} />
    </div>
  );
}

function MaxInlineSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <HorizontalSizeSample className="max-inline-size:1c" property="maxInlineSize" value="1c" baseStyle={{ inlineSize: "100%" }} />
      <HorizontalSizeSample className="max-inline-size:2c" property="maxInlineSize" value="2c" baseStyle={{ inlineSize: "100%" }} />
    </div>
  );
}

function MinBlockSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <VerticalSizeSample className="min-block-size:6x" property="minBlockSize" value="6x" baseStyle={{ blockSize: 12 }} />
      <VerticalSizeSample className="min-block-size:9x" property="minBlockSize" value="9x" baseStyle={{ blockSize: 12 }} />
    </div>
  );
}

function MaxBlockSizePreview() {
  return (
    <div style={previewColumns}>
      <VerticalSizeSample className="max-block-size:4x overflow:hidden" property="maxBlockSize" value="4x" baseStyle={{ blockSize: 112, ...clippedFill }} />
      <VerticalSizeSample className="max-block-size:8x overflow:hidden" property="maxBlockSize" value="8x" baseStyle={{ blockSize: 112, ...clippedFill }} />
    </div>
  );
}

export function WidthDemo() {
  return (
    <SizingPage
      title="width"
      intro="Width sets an element's physical inline dimension in horizontal writing modes."
      label="w:"
      note="Use width when the element needs an explicit inline size, percentage, content keyword, viewport size, or custom value."
      groups={sizeGroups("width", "w", [{ property: "width", axis: "w" }])}
      referencePlacement="after"
    >
      <WidthPreview />
    </SizingPage>
  );
}

export function MinWidthDemo() {
  return (
    <SizingPage
      title="min-width"
      intro="Min-width floors the physical inline dimension so the element cannot shrink below that value."
      label="min-w:"
      note="Use min-width when content may be short but the control, column, or region still needs a readable lower bound."
      groups={sizeGroups("min-width", "min-w", [{ property: "min-width", axis: "w" }])}
    >
      <MinWidthPreview />
    </SizingPage>
  );
}

export function MaxWidthDemo() {
  return (
    <SizingPage
      title="max-width"
      intro="Max-width caps the physical inline dimension so the element cannot grow past that value."
      label="max-w:"
      note="Use max-width for readable text measures, bounded cards, and containers that should stop expanding."
      groups={sizeGroups("max-width", "max-w", [{ property: "max-width", axis: "w" }], true)}
    >
      <MaxWidthPreview />
    </SizingPage>
  );
}

export function HeightDemo() {
  return (
    <SizingPage title="height" intro="Height sets an element's physical block dimension in horizontal writing modes." label="h:" note="Use height when the element needs an explicit block size, viewport height, content keyword, or custom value." groups={sizeGroups("height", "h", [{ property: "height", axis: "h" }])}>
      <HeightPreview />
    </SizingPage>
  );
}

export function MinHeightDemo() {
  return (
    <SizingPage
      title="min-height"
      intro="Min-height floors the physical block dimension so the element cannot collapse below that value."
      label="min-h:"
      note="Use min-height for panels, empty states, and controls that need a stable minimum block size."
      groups={sizeGroups("min-height", "min-h", [{ property: "min-height", axis: "h" }])}
    >
      <MinHeightPreview />
    </SizingPage>
  );
}

export function MaxHeightDemo() {
  return (
    <SizingPage
      title="max-height"
      intro="Max-height caps the physical block dimension so taller content can be clipped or scrolled."
      label="max-h:"
      note="Use max-height for bounded popovers, scroll regions, and previews that should not exceed a fixed block size."
      groups={sizeGroups("max-height", "max-h", [{ property: "max-height", axis: "h" }], true)}
    >
      <MaxHeightPreview />
    </SizingPage>
  );
}

export function SquareDemo() {
  return (
    <SizingPage
      title="square"
      intro="Square sets width and height together using the same value."
      label="square:"
      note="Use square for icons, avatars, swatches, and fixed equal-axis surfaces."
      groups={sizeGroups("width + height", "square", [
        { property: "width", axis: "w" },
        { property: "height", axis: "h" },
      ])}
    >
      <SquarePreview />
    </SizingPage>
  );
}

export function MinSquareDemo() {
  return (
    <SizingPage
      title="min-square"
      intro="Min-square floors width and height together using the same value."
      label="min-square:"
      note="Use min-square when both axes need the same minimum size while content can still grow."
      groups={sizeGroups("min-width + min-height", "min-square", [
        { property: "min-width", axis: "w" },
        { property: "min-height", axis: "h" },
      ])}
    >
      <MinSquarePreview />
    </SizingPage>
  );
}

export function MaxSquareDemo() {
  return (
    <SizingPage
      title="max-square"
      intro="Max-square caps width and height together using the same value."
      label="max-square:"
      note="Use max-square when both axes need the same upper bound."
      groups={sizeGroups(
        "max-width + max-height",
        "max-square",
        [
          { property: "max-width", axis: "w" },
          { property: "max-height", axis: "h" },
        ],
        true,
      )}
    >
      <MaxSquarePreview />
    </SizingPage>
  );
}

export function InlineSizeDemo() {
  return (
    <SizingPage
      title="inline-size"
      intro="Inline-size sets the logical inline dimension, following the element's writing mode."
      label="inline-size:"
      note="Use inline-size when layout should adapt across horizontal and vertical writing modes."
      groups={sizeGroups("inline-size", "inline-size", [{ property: "inline-size", axis: "w" }])}
    >
      <InlineSizePreview />
    </SizingPage>
  );
}

export function BlockSizeDemo() {
  return (
    <SizingPage
      title="block-size"
      intro="Block-size sets the logical block dimension, following the element's writing mode."
      label="block-size:"
      note="Use block-size when the block axis matters more than the physical height property."
      groups={sizeGroups("block-size", "block-size", [{ property: "block-size", axis: "h" }])}
    >
      <BlockSizePreview />
    </SizingPage>
  );
}

export function MinInlineSizeDemo() {
  return (
    <SizingPage
      title="min-inline-size"
      intro="Min-inline-size floors the logical inline dimension."
      label="min-inline-size:"
      note="Use min-inline-size for writing-mode-aware controls and columns that need a readable inline floor."
      groups={sizeGroups("min-inline-size", "min-inline-size", [{ property: "min-inline-size", axis: "w" }])}
    >
      <MinInlineSizePreview />
    </SizingPage>
  );
}

export function MaxInlineSizeDemo() {
  return (
    <SizingPage
      title="max-inline-size"
      intro="Max-inline-size caps the logical inline dimension."
      label="max-inline-size:"
      note="Use max-inline-size for writing-mode-aware content measures and containers with an inline ceiling."
      groups={sizeGroups("max-inline-size", "max-inline-size", [{ property: "max-inline-size", axis: "w" }], true)}
    >
      <MaxInlineSizePreview />
    </SizingPage>
  );
}

export function MinBlockSizeDemo() {
  return (
    <SizingPage
      title="min-block-size"
      intro="Min-block-size floors the logical block dimension."
      label="min-block-size:"
      note="Use min-block-size for writing-mode-aware panels, regions, and empty states with a stable block floor."
      groups={sizeGroups("min-block-size", "min-block-size", [{ property: "min-block-size", axis: "h" }])}
    >
      <MinBlockSizePreview />
    </SizingPage>
  );
}

export function MaxBlockSizeDemo() {
  return (
    <SizingPage
      title="max-block-size"
      intro="Max-block-size caps the logical block dimension."
      label="max-block-size:"
      note="Use max-block-size for writing-mode-aware scroll regions, popovers, and previews with a block ceiling."
      groups={sizeGroups("max-block-size", "max-block-size", [{ property: "max-block-size", axis: "h" }], true)}
    >
      <MaxBlockSizePreview />
    </SizingPage>
  );
}
