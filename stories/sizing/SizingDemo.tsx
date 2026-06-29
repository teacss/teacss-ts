import type { CSSProperties, ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { RuleExample, type RuleTokenGroup, RuleTokenGroups, type RuleTokenRow, ruleFrame, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const box: CSSProperties = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", minHeight: 32, padding: "0 8px", boxSizing: "border-box", overflow: "hidden" };
const squareBox: CSSProperties = { background: "#7c3aed", color: "#fff", display: "grid", placeItems: "center", padding: 0, boxSizing: "border-box", overflow: "hidden" };
const track: CSSProperties = { ...ruleFrame, padding: 8, overflow: "hidden" };
const previewGrid: CSSProperties = { display: "grid", gap: 8 };
const previewColumns: CSSProperties = { ...rulePreviewRow, alignItems: "flex-start" };

const sizeThemeValues = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const sizeOtherValues = ["0", "0.5", "1/2", "10", "10px", "auto", "full", "screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", "stretch", "$value", "[2px]", "$x,2px"] as const;

type SizeAxis = "w" | "h";
type SizeValue = (typeof sizeThemeValues)[number] | (typeof sizeOtherValues)[number] | "none";
type SizeDeclaration = { property: string; axis: SizeAxis };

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
  if (value === "$x,2px") return "var(--x, 2px)";
  if (value === "[2px]") return "2px";
  return `100${value}`;
}

function sizeRow(prefix: string, declarations: readonly SizeDeclaration[], value: SizeValue): RuleTokenRow {
  return {
    className: `${prefix}:${value}`,
    css: declarations.map((declaration) => `${declaration.property}:${sizeValueCss(value, declaration.axis)};`).join(""),
  };
}

function sizeGroups(title: string, prefix: string, declarations: readonly SizeDeclaration[], allowNone = false): RuleTokenGroup[] {
  const values: SizeValue[] = [...sizeThemeValues, ...sizeOtherValues];
  if (allowNone) values.push("none");
  return [{ title, rows: values.map((value) => sizeRow(prefix, declarations, value)) }];
}

function SizingPage({ title, intro, label, note, groups, children }: { title: string; intro: ReactNode; label: string; note: ReactNode; groups: readonly RuleTokenGroup[]; children: ReactNode }) {
  return (
    <DemoCanvas title={title} intro={intro}>
      <RuleExample label={label} note={note}>
        <div style={ruleStack}>
          <RuleTokenGroups groups={groups} anchorPrefix={title.replace(/[^a-z0-9]+/g, "-")} />
          {children}
        </div>
      </RuleExample>
    </DemoCanvas>
  );
}

function WidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <div className="w:3x" style={box}>
        w:3x
      </div>
      <div className="w:6x" style={box}>
        w:6x
      </div>
      <div className="w:1/2" style={box}>
        w:1/2
      </div>
      <div className="w:full" style={box}>
        w:full
      </div>
    </div>
  );
}

function MinWidthPreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="min-w:3x" style={{ ...box, display: "inline-grid" }}>
        x
      </div>
      <div className="min-w:8x" style={{ ...box, display: "inline-grid" }}>
        x
      </div>
    </div>
  );
}

function MaxWidthPreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <div className="max-w:16" style={{ ...box, width: "100%" }}>
        max-w:16
      </div>
      <div className="max-w:32" style={{ ...box, width: "100%" }}>
        max-w:32
      </div>
    </div>
  );
}

function HeightPreview() {
  return (
    <div style={previewColumns}>
      <div className="h:4x" style={{ ...box, width: 72 }}>
        h:4x
      </div>
      <div className="h:8x" style={{ ...box, width: 72 }}>
        h:8x
      </div>
      <div className="h:10" style={{ ...box, width: 72 }}>
        h:10
      </div>
    </div>
  );
}

function MinHeightPreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="min-h:4x" style={{ ...box, width: 96 }}>
        min-h:4x
      </div>
      <div className="min-h:8x" style={{ ...box, width: 96 }}>
        min-h:8x
      </div>
    </div>
  );
}

function MaxHeightPreview() {
  return (
    <div style={previewColumns}>
      <div className="max-h:4x overflow:hidden" style={{ ...box, width: 130 }}>
        line one line two line three line four
      </div>
      <div className="max-h:8x overflow:hidden" style={{ ...box, width: 130 }}>
        line one line two line three line four
      </div>
    </div>
  );
}

function SquarePreview() {
  return (
    <div style={previewColumns}>
      <div className="square:4x" style={squareBox}>
        4x
      </div>
      <div className="square:6x" style={squareBox}>
        6x
      </div>
      <div className="square:8x" style={squareBox}>
        8x
      </div>
    </div>
  );
}

function MinSquarePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="min-square:4x" style={{ ...squareBox, display: "inline-grid" }}>
        x
      </div>
      <div className="min-square:8x" style={{ ...squareBox, display: "inline-grid" }}>
        x
      </div>
    </div>
  );
}

function MaxSquarePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="max-square:5x" style={{ ...squareBox, width: 200, minHeight: 200 }}>
        5x
      </div>
      <div className="max-square:9x" style={{ ...squareBox, width: 200, minHeight: 200 }}>
        9x
      </div>
    </div>
  );
}

function InlineSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <div className="inline-size:2c" style={box}>
        2c
      </div>
      <div className="inline-size:4c" style={box}>
        4c
      </div>
    </div>
  );
}

function BlockSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="block-size:4x" style={{ ...box, width: 96 }}>
        4x
      </div>
      <div className="block-size:8x" style={{ ...box, width: 96 }}>
        8x
      </div>
    </div>
  );
}

function MinInlineSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="min-inline-size:2c" style={{ ...box, display: "inline-grid" }}>
        x
      </div>
      <div className="min-inline-size:4c" style={{ ...box, display: "inline-grid" }}>
        x
      </div>
    </div>
  );
}

function MaxInlineSizePreview() {
  return (
    <div style={{ ...track, ...previewGrid }}>
      <div className="max-inline-size:3c" style={{ ...box, width: "100%" }}>
        3c
      </div>
      <div className="max-inline-size:5c" style={{ ...box, width: "100%" }}>
        5c
      </div>
    </div>
  );
}

function MinBlockSizePreview() {
  return (
    <div style={{ ...track, ...previewColumns }}>
      <div className="min-block-size:4x" style={{ ...box, width: 96 }}>
        4x
      </div>
      <div className="min-block-size:8x" style={{ ...box, width: 96 }}>
        8x
      </div>
    </div>
  );
}

function MaxBlockSizePreview() {
  return (
    <div style={previewColumns}>
      <div className="max-block-size:4x overflow:hidden" style={{ ...box, width: 130 }}>
        line one line two line three line four line five
      </div>
      <div className="max-block-size:8x overflow:hidden" style={{ ...box, width: 130 }}>
        line one line two line three line four line five
      </div>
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
