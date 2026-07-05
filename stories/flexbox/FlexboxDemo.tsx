import type { CSSProperties, ReactNode } from "react";
import { cssWideGuidanceRows, cssWideKeywords } from "../_shared/cssWideKeywords";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoCompactFrame as frame, TokenLabel } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { referenceRows, rowsByValue, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const box = { background: "#0f766e", color: "#fff", padding: "6px 10px", minWidth: 18, textAlign: "center" } as const;
const flexboxTable = tables.flexbox as GeneratedVocabTable;
const guttersTable = tables.gutters as GeneratedVocabTable;
const flexboxSampleStack: CSSProperties = { display: "grid", gap: 10, minWidth: 0 };
const flexDirectionSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const flexDirectionSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 260px", minWidth: 0 };
const flexDirectionSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const flexWrapSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const flexWrapSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const flexWrapSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const orderSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const orderSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const orderSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const flexBasisSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const flexBasisSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 320px", minWidth: 0 };
const flexBasisSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const flexBasisReadableToken: CSSProperties = { flexShrink: 0, minWidth: 124, whiteSpace: "nowrap" };
const flexGrowSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const flexGrowSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 320px", minWidth: 0 };
const flexGrowSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const flexShrinkSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const flexShrinkSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 300px", minWidth: 0 };
const flexShrinkSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const gapThemeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
const gapValues = ["0", "normal", ...gapThemeValues] as const;
const gapGlobalValues = ["inherit", "initial", "revert", "revert-layer", "unset"] as const;
const gapSourceHint =
  "gap:0 gap:normal gap:1x gap:2x gap:3x gap:4x gap:5x gap:6x gap:7x gap:8x gap:9x gap:2 gap:[10px] gap:$x gap:inherit gap:initial gap:revert gap:revert-layer gap:unset gap-x:0 gap-x:normal gap-x:1x gap-x:2x gap-x:3x gap-x:4x gap-x:5x gap-x:6x gap-x:7x gap-x:8x gap-x:9x gap-x:2 gap-x:[10px] gap-x:$x gap-x:inherit gap-x:initial gap-x:revert gap-x:revert-layer gap-x:unset gap-y:0 gap-y:normal gap-y:1x gap-y:2x gap-y:3x gap-y:4x gap-y:5x gap-y:6x gap-y:7x gap-y:8x gap-y:9x gap-y:2 gap-y:[10px] gap-y:$x gap-y:inherit gap-y:initial gap-y:revert gap-y:revert-layer gap-y:unset";
const flexboxSourceHint = [
  "flex flex-direction:row flex-direction:row-reverse flex-direction:column flex-direction:column-reverse flex-row flex-row-reverse flex-column flex-column-reverse flex-wrap:nowrap flex-wrap:wrap flex-wrap:wrap-reverse flex-nowrap flex-wrap flex-wrap-reverse flex:none flex:initial flex:auto flex:1 flex:2 flex:[2_2_0%] flex:$x flex-basis:auto flex-basis:full flex-basis:content flex-basis:min flex-basis:max flex-basis:fit flex-basis:stretch flex-basis:px flex-basis:1x flex-basis:2 flex-basis:1/2 flex-basis:1c flex-basis:2c flex-basis:3c flex-basis:4c flex-basis:5c flex-basis:6c flex-basis:7c flex-basis:8c flex-basis:9c flex-basis:[10rem] flex-basis:$x flex-basis:inherit flex-basis:initial flex-basis:revert flex-basis:revert-layer flex-basis:unset flex-grow:0 flex-grow:1 flex-grow:2 flex-grow:[--var] flex-grow:$x flex-grow:inherit flex-grow:initial flex-grow:revert flex-grow:revert-layer flex-grow:unset flex-shrink:0 flex-shrink:1 flex-shrink:none flex-shrink:[--var] flex-shrink:$x flex-shrink:inherit flex-shrink:initial flex-shrink:revert flex-shrink:revert-layer flex-shrink:unset order:first order:last order:none order:0 order:1 order:2 order:-2 order:[3] order:$x order:inherit order:initial order:revert order:revert-layer order:unset",
  gapSourceHint,
  "grid grid-columns:3",
].join(" ");

type FlexboxExampleGroup = CoreExampleGroup<ReactNode>;
type FlexboxRow = GeneratedGuidanceRow;
type FlexboxTableName = "flexbox" | "gutters";
type FlexboxReferenceRow = {
  className: string;
  css: string;
  guidance: ReactNode;
  value: string;
};

// Flexbox demos (flex-* / order / gap): each renders above its property's
// reference list, illustrating its representative values.

function isGlobalKeywordValue(value: string) {
  return (cssWideKeywords as readonly string[]).includes(value);
}

function flexDirectionGuidance(value: string, className: string) {
  const prefix = className.startsWith("flex-") && !className.startsWith("flex-direction:") ? "Bare shorthand: " : "";
  const direction = value.startsWith("flex-") ? value.slice("flex-".length) : value;
  if (direction === "row") return `${prefix}lays items along the inline axis in normal order.`;
  if (direction === "row-reverse") return `${prefix}lays items along the inline axis in reverse visual order.`;
  if (direction === "column") return `${prefix}stacks items along the block axis in normal order.`;
  return `${prefix}stacks items along the block axis in reverse visual order.`;
}

function flexWrapGuidance(value: string, className: string) {
  const prefix = className.includes(":") ? "" : "Bare shorthand: ";
  if (value === "wrap") return `${prefix}allows items to wrap onto additional lines.`;
  if (value === "nowrap") return `${prefix}keeps every item on one flex line.`;
  return `${prefix}wraps onto additional lines in the reverse cross-axis direction.`;
}

function flexBasisGuidance(value: string) {
  const cascade = cascadeGuidance("flex-basis", value);
  if (cascade) return cascade;
  if (value === "auto") return "Uses the item's own size as the starting flex basis.";
  if (value === "full") return "Starts the item at 100% of the main axis.";
  if (value === "content") return "Uses the content size before grow or shrink runs.";
  if (value === "min") return "Uses min-content, so the item can shrink to its smallest readable content width.";
  if (value === "max") return "Uses max-content, preserving the content's preferred unwrapped size.";
  if (value === "fit") return "Uses fit-content, clamping the item between min-content and available space.";
  if (value === "stretch") return "Requests stretch sizing where the browser supports it.";
  if (value === "px") return "Uses a one-pixel basis for tiny divider-like flex items.";
  if (/^\d+c$/.test(value)) return `Uses the ${value} container scale as the starting flex basis.`;
  if (/^\d+x$/.test(value)) return `Uses the ${value} spacing scale as the starting flex basis.`;
  if (/^-?\d+(?:\/\d+)?$/.test(value)) return `Uses the numeric ${value} flex-basis form from the spacing scale.`;
  if (value.startsWith("[")) return "Uses bracket syntax for an exact flex-basis value.";
  if (value.startsWith("$")) return "Reads the flex-basis value from a value-side CSS variable.";
  return `Uses ${value} as the starting flex basis.`;
}

function gapGuidance(value: string, className: string) {
  const axis = className.startsWith("gap-x:") ? "column gap" : className.startsWith("gap-y:") ? "row gap" : "row and column gaps";
  const property = className.startsWith("gap-x:") ? "column-gap" : className.startsWith("gap-y:") ? "row-gap" : "gap";
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value === "0") return `Removes the ${axis}.`;
  if (value === "normal") return `Uses the CSS normal value for the ${axis}; in flex and grid layouts this usually behaves like no extra gap.`;
  if (/^\d+x$/.test(value)) return `Sets the ${axis} to spacing scale ${value}.`;
  if (/^\d+$/.test(value)) return `Sets the ${axis} to ${value} times the base spacing unit.`;
  if (value.startsWith("[")) return `Uses bracket syntax for an exact ${axis} value.`;
  if (value.startsWith("$")) return `Reads the ${axis} from a value-side CSS variable.`;
  return `Sets the ${axis} to ${value}.`;
}

function flexboxGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "flex-direction") return flexDirectionGuidance(value, className);
  if (property === "flex-wrap") return flexWrapGuidance(value, className);
  if (property === "flex") {
    if (value === "none") return "Prevents the item from growing or shrinking; it keeps its content size.";
    if (value === "initial") return "Uses 0 1 auto: size to content, allow shrink, do not grow.";
    if (value === "auto") return "Uses 1 1 auto: size to content, then grow to share available space.";
    if (/^\d+$/.test(value)) return `Uses numeric flex shorthand ${value}; flex:1 is the generated equal-share form.`;
    if (value.startsWith("[")) return "Uses bracket syntax for an exact CSS flex shorthand value.";
    if (value.startsWith("$")) return "Reads the flex shorthand from a value-side CSS variable.";
  }
  if (property === "flex-basis") return flexBasisGuidance(value);
  if (property === "flex-grow") {
    if (value === "0") return "Leaves free space unused by this item.";
    if (value === "1") return "Lets this item absorb free space on the flex line.";
    if (/^\d+$/.test(value)) return `Lets this item absorb ${value} shares of free space.`;
    if (value.startsWith("[")) return "Uses bracket syntax for a flex-grow variable or exact number.";
    if (value.startsWith("$")) return "Reads flex-grow from a value-side CSS variable.";
  }
  if (property === "flex-shrink") {
    if (value === "1") return "Allows the item to shrink when the line is tight.";
    if (value === "0" || value === "none") return "Prevents the item from shrinking below its basis.";
    if (value.startsWith("[")) return "Uses bracket syntax for a flex-shrink variable or exact number.";
    if (value.startsWith("$")) return "Reads flex-shrink from a value-side CSS variable.";
  }
  if (property === "order") {
    if (value === "first") return "Moves the item before its siblings visually; DOM order is unchanged.";
    if (value === "last") return "Moves the item after its siblings visually; DOM order is unchanged.";
    if (value === "none") return "Resets the item to normal order 0.";
    if (/^-?\d+$/.test(value)) return `Sets the item's visual order to ${value}; DOM order is unchanged.`;
    if (value.startsWith("[")) return "Uses bracket syntax for an exact CSS order value.";
    if (value.startsWith("$")) return "Reads order from a value-side CSS variable.";
  }
  if (property === "gap") return gapGuidance(value, className);
  return `Sets ${property} to ${value}.`;
}

function rowsForFlexbox(tableName: FlexboxTableName, property: string) {
  const table = tableName === "gutters" ? guttersTable : flexboxTable;
  return rowsForGeneratedGuidance(table, property, (value, className) => flexboxGuidance(property, value, className));
}

function referenceRow(className: string, css: string, guidance: ReactNode): FlexboxReferenceRow {
  return { className, css, guidance, value: tokenValueFromClassName(className) };
}

function valueRow(prefix: string, cssProperty: string, value: string, cssValue: string, guidance: ReactNode) {
  return referenceRow(`${prefix}:${value}`, `${cssProperty}:${cssValue};`, guidance);
}

function globalRows(prefix: string, cssProperty: string, excludeValues: readonly string[] = []) {
  const excluded = new Set(excludeValues);
  return cssWideGuidanceRows(prefix, cssProperty)
    .filter((row) => !excluded.has(tokenValueFromClassName(row.className)))
    .map((row) => referenceRow(row.className, row.css ?? `${cssProperty}:${tokenValueFromClassName(row.className)};`, row.guidance));
}

function FlexboxCoreExamples({ groups }: { groups: readonly FlexboxExampleGroup[] }) {
  return <CoreExampleGroups groups={groups} listAttribute="data-flexbox-example-list" renderSamples={(group) => <div style={flexboxSampleStack}>{group.samples}</div>} rowAttribute="data-flexbox-example-row" sourceHint={flexboxSourceHint} />;
}

function FlexboxTokenReference({
  anchorPrefix,
  cssKeywordValues = [],
  globalKeywordPrefixes = [],
  rows,
  supportedFormRows = [],
  supportedFormValues = [],
  themeTokenValues = [],
}: {
  anchorPrefix: string;
  cssKeywordValues?: readonly string[];
  globalKeywordPrefixes?: readonly { excludeValues?: readonly string[]; prefix: string; property: string }[];
  rows: readonly FlexboxRow[];
  supportedFormRows?: readonly FlexboxReferenceRow[];
  supportedFormValues?: readonly string[];
  themeTokenValues?: readonly string[];
}) {
  const themeTokenRows = rowsByValue(rows, themeTokenValues);
  const cssKeywordRows = rowsByValue(rows, cssKeywordValues);
  const generatedSupportedRows = rows.filter((row) => !themeTokenRows.includes(row) && !cssKeywordRows.includes(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(
    generatedSupportedRows.filter((row) => !supportedFormValues.length || supportedFormValues.includes(row.value)),
    supportedFormRows,
  );
  const globalKeywordRows = [...rows.filter((row) => isGlobalKeywordValue(row.value)), ...globalKeywordPrefixes.flatMap(({ excludeValues, prefix, property }) => globalRows(prefix, property, excludeValues))];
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

  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groups={groups} />;
}

const gapReferencePrefixes = [
  { title: "gap", prefix: "gap:" },
  { title: "gap-x", prefix: "gap-x:" },
  { title: "gap-y", prefix: "gap-y:" },
] as const;

function gapReferenceSections(rows: readonly (FlexboxReferenceRow | FlexboxRow)[]) {
  return gapReferencePrefixes
    .map((group) => ({
      title: group.title,
      dataValue: group.title,
      rows: referenceRows(rows.filter((row) => row.className.startsWith(group.prefix))),
    }))
    .filter((section) => section.rows.length > 0);
}

function GapTokenReference({ rows, supportedFormRows }: { rows: readonly FlexboxRow[]; supportedFormRows: readonly FlexboxReferenceRow[] }) {
  const themeTokenRows = rowsByValue(rows, gapThemeValues);
  const cssKeywordRows = rowsByValue(rows, ["normal"]);
  const generatedSupportedRows = rows.filter((row) => !themeTokenRows.includes(row) && !cssKeywordRows.includes(row) && !isGlobalKeywordValue(row.value));
  const supportedRows = withAdditionalRows(generatedSupportedRows, supportedFormRows);
  const globalKeywordRows = [...rows.filter((row) => isGlobalKeywordValue(row.value)), ...globalRows("gap", "gap"), ...globalRows("gap-x", "column-gap"), ...globalRows("gap-y", "row-gap")];
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: [],
      sections: gapReferenceSections(themeTokenRows),
    },
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: [],
      sections: gapReferenceSections(cssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: gapReferenceSections(supportedRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: gapReferenceSections(globalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="gutters-gap" groups={groups} />;
}

function FlexboxCanvas({ children, examplesNote, intro, reference, referenceNote, title }: { children: ReactNode; examplesNote: ReactNode; intro: ReactNode; reference: ReactNode; referenceNote: ReactNode; title: string }) {
  return (
    <DemoCanvasWithReference title={title} intro={intro} examplesNote={examplesNote} reference={reference} referenceNote={referenceNote}>
      {children}
    </DemoCanvasWithReference>
  );
}

// A run of numbered boxes — the items being laid out.
function Boxes({ n = 3 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={box}>
          {i + 1}
        </span>
      ))}
    </>
  );
}

function DemoBox({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={className} style={{ ...box, ...style }}>
      {children}
    </span>
  );
}

const gapCardGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10, minWidth: 0 };
const gapCard: CSSProperties = { display: "grid", gap: 6, minWidth: 0 };
const gapCardLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const gapFlexPreview: CSSProperties = { ...frame, minHeight: 62, flexWrap: "wrap", alignItems: "center", overflow: "hidden" };
const gapGridPreview: CSSProperties = { ...frame, minHeight: 96, alignItems: "center", overflow: "hidden" };

function GapPreviewCard({ className, label, mode = "flex", style }: { className: string; label: string; mode?: "flex" | "grid"; style?: CSSProperties }) {
  return (
    <div style={gapCard}>
      <p style={gapCardLabel}>{label}</p>
      <div className={className} style={{ ...(mode === "grid" ? gapGridPreview : gapFlexPreview), ...style }}>
        <Boxes n={mode === "grid" ? 6 : 4} />
      </div>
    </div>
  );
}

function FlexDirectionSample({ className, label, vertical = false }: { className: string; label: string; vertical?: boolean }) {
  return (
    <div style={flexDirectionSample}>
      <p style={flexDirectionSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className={className} style={{ ...frame, minHeight: vertical ? 128 : 78, gap: 8, alignItems: vertical ? "stretch" : "center" }}>
        <Boxes />
      </div>
    </div>
  );
}

function FlexWrapSample({ className, label }: { className: string; label: string }) {
  return (
    <div style={flexWrapSample}>
      <p style={flexWrapSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className={className} style={{ ...frame, width: "min(100%, 220px)", minHeight: 96, alignContent: "flex-start", overflow: "hidden" }}>
        <Boxes n={5} />
      </div>
    </div>
  );
}

function OrderSample({ children, label, style }: { children: ReactNode; label: string; style?: CSSProperties }) {
  return (
    <div style={orderSample}>
      <p style={orderSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className="flex gap:2x" style={{ ...frame, minHeight: 78, alignItems: "center", flexWrap: "wrap", ...style }}>
        {children}
      </div>
    </div>
  );
}

function FlexBasisSample({ children, label, style }: { children: ReactNode; label: string; style?: CSSProperties }) {
  return (
    <div style={flexBasisSample}>
      <p style={flexBasisSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className="flex flex-wrap:wrap gap:2x" style={{ ...frame, width: "min(100%, 360px)", minHeight: 78, alignItems: "center", overflow: "hidden", ...style }}>
        {children}
      </div>
    </div>
  );
}

function FlexGrowSample({ children, label, style }: { children: ReactNode; label: string; style?: CSSProperties }) {
  return (
    <div style={flexGrowSample}>
      <p style={flexGrowSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className="flex gap:2x" style={{ ...frame, width: "min(100%, 340px)", minHeight: 78, alignItems: "center", overflow: "hidden", ...style }}>
        {children}
      </div>
    </div>
  );
}

function FlexShrinkSample({ children, label, style }: { children: ReactNode; label: string; style?: CSSProperties }) {
  return (
    <div style={flexShrinkSample}>
      <p style={flexShrinkSampleLabel}>
        <TokenLabel>{label}</TokenLabel>
      </p>
      <div className="flex gap:2x" style={{ ...frame, width: "min(100%, 270px)", minHeight: 78, alignItems: "center", overflow: "hidden", ...style }}>
        {children}
      </div>
    </div>
  );
}

export function FlexDirectionDemo() {
  const rows = rowsForFlexbox("flexbox", "flex-direction");
  return (
    <FlexboxCanvas
      title="flex-direction"
      intro="Sets the main axis and the direction items flow along it."
      examplesNote="Core flex-direction examples: implemented longhand values and TeaCSS bare shorthand aliases."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-flex-direction" cssKeywordValues={["row", "row-reverse", "column", "column-reverse"]} rows={rows} supportedFormValues={["flex-row", "flex-row-reverse", "flex-column", "flex-column-reverse"]} />}
      referenceNote="CSS keywords and TeaCSS-supported bare shorthand forms for flex-direction."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "Inline axis",
            note: "row follows the inline axis in source order; row-reverse uses the same axis while reversing the visual flow.",
            samples: [
              <div key="inline-axis" style={flexDirectionSamples}>
                <FlexDirectionSample label="flex-direction:row" className="flex flex-direction:row gap:2x" />
                <FlexDirectionSample label="flex-direction:row-reverse" className="flex flex-direction:row-reverse gap:2x" />
              </div>,
            ],
          },
          {
            title: "Block axis",
            note: "column stacks along the block axis; column-reverse keeps the vertical axis but flips visual order.",
            samples: [
              <div key="block-axis" style={flexDirectionSamples}>
                <FlexDirectionSample label="flex-direction:column" className="flex flex-direction:column gap:2x" vertical />
                <FlexDirectionSample label="flex-direction:column-reverse" className="flex flex-direction:column-reverse gap:2x" vertical />
              </div>,
            ],
          },
          {
            title: "Bare shorthands",
            note: "Bare flex-row and flex-column aliases emit the same flex-direction CSS when the shorter class is easier to scan.",
            samples: [
              <div key="bare" style={flexDirectionSamples}>
                <FlexDirectionSample label="flex-row" className="flex flex-row gap:2x" />
                <FlexDirectionSample label="flex-row-reverse" className="flex flex-row-reverse gap:2x" />
                <FlexDirectionSample label="flex-column" className="flex flex-column gap:2x" vertical />
                <FlexDirectionSample label="flex-column-reverse" className="flex flex-column-reverse gap:2x" vertical />
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function FlexWrapDemo() {
  const rows = rowsForFlexbox("flexbox", "flex-wrap");
  return (
    <FlexboxCanvas
      title="flex-wrap"
      intro="Controls whether items stay on one line or wrap onto new ones."
      examplesNote="Core flex-wrap examples: CSS wrap keywords and TeaCSS bare wrap shorthands."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-flex-wrap" cssKeywordValues={["wrap", "nowrap", "wrap-reverse"]} rows={rows} supportedFormValues={["flex-wrap", "flex-nowrap", "flex-wrap-reverse"]} />}
      referenceNote="CSS keywords and TeaCSS bare shorthand forms for flex-wrap."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "No wrapping",
            note: "nowrap keeps every item on one flex line; the bare flex-nowrap shorthand emits the same CSS.",
            samples: [
              <div key="nowrap" style={flexWrapSamples}>
                <FlexWrapSample label="flex-wrap:nowrap" className="flex flex-wrap:nowrap gap:2x" />
                <FlexWrapSample label="flex-nowrap" className="flex flex-nowrap gap:2x" />
              </div>,
            ],
          },
          {
            title: "Wrapping",
            note: "wrap lets items move onto additional lines when the inline space runs out.",
            samples: [
              <div key="wrap" style={flexWrapSamples}>
                <FlexWrapSample label="flex-wrap:wrap" className="flex flex-wrap:wrap gap:2x" />
                <FlexWrapSample label="flex-wrap" className="flex flex-wrap gap:2x" />
              </div>,
            ],
          },
          {
            title: "Reverse wrapping",
            note: "wrap-reverse creates new lines in the reverse cross-axis direction; flex-wrap-reverse is the bare shorthand.",
            samples: [
              <div key="wrap-reverse" style={flexWrapSamples}>
                <FlexWrapSample label="flex-wrap:wrap-reverse" className="flex flex-wrap:wrap-reverse gap:2x" />
                <FlexWrapSample label="flex-wrap-reverse" className="flex flex-wrap-reverse gap:2x" />
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function FlexDemo() {
  const rows = rowsForFlexbox("flexbox", "flex");
  const supportedFormRows = [
    valueRow("flex", "flex", "1", "1 1 0%", "Uses the generated equal-share flex shorthand."),
    valueRow("flex", "flex", "2", "2", "Uses a numeric flex shorthand; the browser expands the final grow/shrink/basis behavior."),
    valueRow("flex", "flex", "[2_2_0%]", "2 2 0%", "Uses bracket syntax for exact CSS shorthand syntax."),
    valueRow("flex", "flex", "$x", "var(--x)", "Reads the flex shorthand from a value-side CSS variable."),
  ];
  return (
    <FlexboxCanvas
      title="flex"
      intro="The flex shorthand sets grow / shrink / basis at once."
      examplesNote="Core flex examples: CSS keywords, numeric shorthands, arbitrary values, and value-side variables."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-flex" cssKeywordValues={["none", "initial", "auto"]} globalKeywordPrefixes={[{ excludeValues: ["initial"], prefix: "flex", property: "flex" }]} rows={rows} supportedFormRows={supportedFormRows} />}
      referenceNote="CSS keywords, TeaCSS-supported shorthand forms, and global keywords for flex."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "none, initial, and auto are the predictable named shorthand states.",
            samples: [
              <div key="none" className="flex gap:2x" style={frame}>
                <DemoBox className="flex:none">none</DemoBox>
                <DemoBox className="flex:none">none</DemoBox>
              </div>,
              <div key="initial" className="flex gap:2x" style={frame}>
                <DemoBox className="flex:initial">initial</DemoBox>
                <DemoBox className="flex:initial">initial</DemoBox>
              </div>,
              <div key="auto" className="flex gap:2x" style={frame}>
                <DemoBox className="flex:auto">auto</DemoBox>
                <DemoBox className="flex:auto">auto</DemoBox>
              </div>,
            ],
          },
          {
            title: "Supported forms",
            note: "Numeric values, bracket syntax, and CSS variables cover authored flex shorthand values.",
            samples: [
              <div key="numeric" className="flex gap:2x" style={frame}>
                <DemoBox className="flex:1">flex:1</DemoBox>
                <DemoBox className="flex:2">flex:2</DemoBox>
              </div>,
              <div key="dynamic" className="flex gap:2x" style={{ ...frame, "--x": "0 0 9rem" } as CSSProperties}>
                <DemoBox className="flex:[2_2_0%]">flex:[2_2_0%]</DemoBox>
                <DemoBox className="flex:$x">flex:$x</DemoBox>
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function FlexBasisDemo() {
  const rows = rowsForFlexbox("flexbox", "flex-basis");
  const containerValues = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
  const supportedFormRows = [
    valueRow("flex-basis", "flex-basis", "1x", "var(--spacing-1x)", "Uses a spacing-scale value as the flex basis."),
    valueRow("flex-basis", "flex-basis", "2", "calc(var(--spacing) * 2)", "Uses a numeric spacing multiple as the flex basis."),
    valueRow("flex-basis", "flex-basis", "1/2", "calc(var(--spacing) * 0.5)", "Uses the fraction form supported by the flex-basis value handler."),
    valueRow("flex-basis", "flex-basis", "[10rem]", "10rem", "Uses bracket syntax for an exact flex-basis length."),
    valueRow("flex-basis", "flex-basis", "$x", "var(--x)", "Reads flex-basis from a value-side CSS variable."),
  ];
  return (
    <FlexboxCanvas
      title="flex-basis"
      intro="Sets a flex item's initial main-size before grow or shrink is applied."
      examplesNote="Core flex-basis examples: CSS keywords, container tokens, spacing and fraction values, dynamic values, and global cascade keywords."
      reference={
        <FlexboxTokenReference
          anchorPrefix="flexbox-flex-basis"
          cssKeywordValues={["auto", "content", "min", "max", "fit", "stretch"]}
          globalKeywordPrefixes={[{ prefix: "flex-basis", property: "flex-basis" }]}
          rows={rows}
          supportedFormRows={supportedFormRows}
          supportedFormValues={["full", "px"]}
          themeTokenValues={containerValues}
        />
      }
      referenceNote="Theme tokens, CSS keywords, TeaCSS-supported forms, and global keywords for flex-basis."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "CSS keywords",
            note: "auto uses the item's own size; intrinsic keywords let content size participate before flexing.",
            samples: [
              <div key="keywords" style={flexBasisSamples}>
                <FlexBasisSample label="flex-basis:auto">
                  <DemoBox className="flex-basis:auto">flex-basis:auto</DemoBox>
                  <DemoBox>rest</DemoBox>
                </FlexBasisSample>
                <FlexBasisSample label="intrinsic basis keywords" style={{ width: "min(100%, 560px)" }}>
                  <DemoBox className="flex-basis:content" style={flexBasisReadableToken}>
                    flex-basis:content
                  </DemoBox>
                  <DemoBox className="flex-basis:min" style={flexBasisReadableToken}>
                    flex-basis:min
                  </DemoBox>
                  <DemoBox className="flex-basis:max" style={flexBasisReadableToken}>
                    flex-basis:max
                  </DemoBox>
                  <DemoBox className="flex-basis:fit" style={flexBasisReadableToken}>
                    flex-basis:fit
                  </DemoBox>
                  <DemoBox className="flex-basis:stretch">flex-basis:stretch</DemoBox>
                </FlexBasisSample>
              </div>,
            ],
          },
          {
            title: "Container tokens",
            note: "Container scale values make basis choices predictable across components that share the same sizing scale.",
            samples: [
              <div key="container-scale" style={flexBasisSamples}>
                <FlexBasisSample label="flex-basis:1c through flex-basis:9c" style={{ width: "min(100%, 760px)" }}>
                  {containerValues.map((value) => (
                    <DemoBox key={value} className={`flex-basis:${value}`} style={{ flexShrink: 0 }}>
                      flex-basis:{value}
                    </DemoBox>
                  ))}
                </FlexBasisSample>
              </div>,
            ],
          },
          {
            title: "Spacing and fractions",
            note: "full, px, spacing keys, numeric spacing multiples, and fractions all keep the initial main-size explicit.",
            samples: [
              <div key="spacing-values" style={flexBasisSamples}>
                <FlexBasisSample label="flex-basis:full">
                  <DemoBox className="flex-basis:full">flex-basis:full</DemoBox>
                  <DemoBox>rest</DemoBox>
                </FlexBasisSample>
                <FlexBasisSample label="spacing-scale basis values" style={{ width: "min(100%, 560px)" }}>
                  <DemoBox className="flex-basis:px" style={flexBasisReadableToken}>
                    flex-basis:px
                  </DemoBox>
                  <DemoBox className="flex-basis:1x" style={flexBasisReadableToken}>
                    flex-basis:1x
                  </DemoBox>
                  <DemoBox className="flex-basis:2" style={flexBasisReadableToken}>
                    flex-basis:2
                  </DemoBox>
                  <DemoBox className="flex-basis:1/2" style={flexBasisReadableToken}>
                    flex-basis:1/2
                  </DemoBox>
                </FlexBasisSample>
              </div>,
            ],
          },
          {
            title: "Dynamic values",
            note: "Bracket syntax and value-side variables cover authored values that should stay explicit in markup.",
            samples: [
              <div key="dynamic" style={flexBasisSamples}>
                <FlexBasisSample label="flex-basis:[10rem]" style={{ "--x": "7rem" } as CSSProperties}>
                  <DemoBox className="flex-basis:[10rem]">flex-basis:[10rem]</DemoBox>
                  <DemoBox>rest</DemoBox>
                </FlexBasisSample>
                <FlexBasisSample label="flex-basis:$x" style={{ "--x": "7rem" } as CSSProperties}>
                  <DemoBox className="flex-basis:$x">flex-basis:$x</DemoBox>
                  <DemoBox>rest</DemoBox>
                </FlexBasisSample>
              </div>,
            ],
          },
          {
            title: "Global keywords",
            note: "Global cascade keywords are available when basis behavior should inherit, reset, or roll back through the cascade.",
            samples: [
              <div key="globals" style={flexBasisSamples}>
                <FlexBasisSample label="flex-basis global keywords" style={{ width: "min(100%, 560px)" }}>
                  <DemoBox className="flex-basis:inherit">flex-basis:inherit</DemoBox>
                  <DemoBox className="flex-basis:initial">flex-basis:initial</DemoBox>
                  <DemoBox className="flex-basis:revert">flex-basis:revert</DemoBox>
                  <DemoBox className="flex-basis:revert-layer">flex-basis:revert-layer</DemoBox>
                  <DemoBox className="flex-basis:unset">flex-basis:unset</DemoBox>
                </FlexBasisSample>
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function FlexGrowDemo() {
  const rows = rowsForFlexbox("flexbox", "flex-grow");
  const supportedFormRows = [
    valueRow("flex-grow", "flex-grow", "2", "2", "Lets this item absorb two shares of free space."),
    valueRow("flex-grow", "flex-grow", "[--var]", "var(--var)", "Uses bracket syntax for a custom-property flex-grow value."),
    valueRow("flex-grow", "flex-grow", "$x", "var(--x)", "Reads flex-grow from a value-side CSS variable."),
  ];
  return (
    <FlexboxCanvas
      title="flex-grow"
      intro="Controls the share of free space an item absorbs."
      examplesNote="Core flex-grow examples: no growth, free-space ratios, dynamic values, and global cascade keywords."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-flex-grow" globalKeywordPrefixes={[{ prefix: "flex-grow", property: "flex-grow" }]} rows={rows} supportedFormRows={supportedFormRows} supportedFormValues={["0", "1"]} />}
      referenceNote="Numeric values, TeaCSS-supported dynamic forms, and global keywords for flex-grow."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "No growth",
            note: "flex-grow:0 keeps the item at its content width and leaves remaining free space for other items or the container.",
            samples: [
              <div key="no-growth" style={flexGrowSamples}>
                <FlexGrowSample label="flex-grow:0">
                  <DemoBox className="flex-grow:0">flex-grow:0</DemoBox>
                  <DemoBox className="flex-grow:0">other</DemoBox>
                </FlexGrowSample>
              </div>,
            ],
          },
          {
            title: "Free-space growth",
            note: "Positive grow factors divide leftover inline space after fixed items keep their own width.",
            samples: [
              <div key="free-space" style={flexGrowSamples}>
                <FlexGrowSample label="flex-grow:1">
                  <DemoBox style={{ flexGrow: 0 }}>fixed</DemoBox>
                  <DemoBox className="flex-grow:1">flex-grow:1</DemoBox>
                  <DemoBox style={{ flexGrow: 0 }}>fixed</DemoBox>
                </FlexGrowSample>
                <FlexGrowSample label="flex-grow:1 / flex-grow:2">
                  <DemoBox className="flex-grow:1">flex-grow:1</DemoBox>
                  <DemoBox className="flex-grow:2">flex-grow:2</DemoBox>
                </FlexGrowSample>
              </div>,
            ],
          },
          {
            title: "Dynamic values",
            note: "Bracket syntax and value-side variables keep custom grow factors explicit when component data supplies them.",
            samples: [
              <div key="dynamic" style={flexGrowSamples}>
                <FlexGrowSample label="flex-grow:[--var]" style={{ "--var": "2" } as CSSProperties}>
                  <DemoBox className="flex-grow:[--var]">flex-grow:[--var]</DemoBox>
                  <DemoBox style={{ flexGrow: 1 }}>other</DemoBox>
                </FlexGrowSample>
                <FlexGrowSample label="flex-grow:$x" style={{ "--x": "1" } as CSSProperties}>
                  <DemoBox className="flex-grow:$x">flex-grow:$x</DemoBox>
                  <DemoBox style={{ flexGrow: 0 }}>fixed</DemoBox>
                </FlexGrowSample>
              </div>,
            ],
          },
          {
            title: "Global keywords",
            note: "Global cascade keywords are available when grow behavior should inherit, reset, or roll back through the cascade.",
            samples: [
              <div key="globals" style={flexGrowSamples}>
                <FlexGrowSample label="flex-grow global keywords" style={{ width: "min(100%, 520px)", flexWrap: "wrap" }}>
                  <DemoBox className="flex-grow:inherit">flex-grow:inherit</DemoBox>
                  <DemoBox className="flex-grow:initial">flex-grow:initial</DemoBox>
                  <DemoBox className="flex-grow:revert">flex-grow:revert</DemoBox>
                  <DemoBox className="flex-grow:revert-layer">flex-grow:revert-layer</DemoBox>
                  <DemoBox className="flex-grow:unset">flex-grow:unset</DemoBox>
                </FlexGrowSample>
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function FlexShrinkDemo() {
  const rows = rowsForFlexbox("flexbox", "flex-shrink");
  const supportedFormRows = [valueRow("flex-shrink", "flex-shrink", "[--var]", "var(--var)", "Uses bracket syntax for a custom-property flex-shrink value."), valueRow("flex-shrink", "flex-shrink", "$x", "var(--x)", "Reads flex-shrink from a value-side CSS variable.")];
  return (
    <FlexboxCanvas
      title="flex-shrink"
      intro="Controls how much an item shrinks when space runs short."
      examplesNote="Core flex-shrink examples: default shrinking, no shrinking, dynamic values, and global cascade keywords."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-flex-shrink" globalKeywordPrefixes={[{ prefix: "flex-shrink", property: "flex-shrink" }]} rows={rows} supportedFormRows={supportedFormRows} supportedFormValues={["0", "1", "none"]} />}
      referenceNote="Numeric values, the TeaCSS none alias, dynamic forms, and global keywords for flex-shrink."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "Default shrinking",
            note: "flex-shrink:1 lets the item compress when the flex line is tighter than its preferred width.",
            samples: [
              <div key="default" style={flexShrinkSamples}>
                <FlexShrinkSample label="flex-shrink:1">
                  <DemoBox className="flex-shrink:1" style={{ width: 190, minWidth: 0 }}>
                    flex-shrink:1
                  </DemoBox>
                  <DemoBox style={{ flexShrink: 0 }}>other</DemoBox>
                </FlexShrinkSample>
              </div>,
            ],
          },
          {
            title: "No shrinking",
            note: "flex-shrink:0 and flex-shrink:none both keep the item at its basis when the line gets tight.",
            samples: [
              <div key="no-shrink" style={flexShrinkSamples}>
                <FlexShrinkSample label="flex-shrink:0">
                  <DemoBox className="flex-shrink:0" style={{ width: 190 }}>
                    flex-shrink:0
                  </DemoBox>
                  <DemoBox style={{ flexShrink: 0 }}>other</DemoBox>
                </FlexShrinkSample>
                <FlexShrinkSample label="flex-shrink:none">
                  <DemoBox className="flex-shrink:none" style={{ width: 190 }}>
                    flex-shrink:none
                  </DemoBox>
                  <DemoBox style={{ flexShrink: 0 }}>other</DemoBox>
                </FlexShrinkSample>
              </div>,
            ],
          },
          {
            title: "Dynamic values",
            note: "Bracket syntax and value-side variables keep custom shrink factors explicit when component data supplies them.",
            samples: [
              <div key="dynamic" style={flexShrinkSamples}>
                <FlexShrinkSample label="flex-shrink:[--var]" style={{ "--var": "2" } as CSSProperties}>
                  <DemoBox className="flex-shrink:[--var]" style={{ width: 190, minWidth: 0 }}>
                    flex-shrink:[--var]
                  </DemoBox>
                  <DemoBox style={{ flexShrink: 0 }}>other</DemoBox>
                </FlexShrinkSample>
                <FlexShrinkSample label="flex-shrink:$x" style={{ "--x": "0" } as CSSProperties}>
                  <DemoBox className="flex-shrink:$x" style={{ width: 190 }}>
                    flex-shrink:$x
                  </DemoBox>
                  <DemoBox style={{ flexShrink: 0 }}>other</DemoBox>
                </FlexShrinkSample>
              </div>,
            ],
          },
          {
            title: "Global keywords",
            note: "Global cascade keywords are available when shrink behavior should inherit, reset, or roll back through the cascade.",
            samples: [
              <div key="globals" style={flexShrinkSamples}>
                <FlexShrinkSample label="flex-shrink global keywords" style={{ width: "min(100%, 520px)" }}>
                  <DemoBox className="flex-shrink:inherit">flex-shrink:inherit</DemoBox>
                  <DemoBox className="flex-shrink:initial">flex-shrink:initial</DemoBox>
                  <DemoBox className="flex-shrink:revert">flex-shrink:revert</DemoBox>
                  <DemoBox className="flex-shrink:revert-layer">flex-shrink:revert-layer</DemoBox>
                  <DemoBox className="flex-shrink:unset">flex-shrink:unset</DemoBox>
                </FlexShrinkSample>
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function OrderDemo() {
  const rows = rowsForFlexbox("flexbox", "order");
  const supportedFormRows = [
    valueRow("order", "order", "0", "0", "Sets visual order back to zero."),
    valueRow("order", "order", "1", "1", "Sets this item after lower-order siblings."),
    valueRow("order", "order", "2", "2", "Sets this item after order:1 siblings."),
    valueRow("order", "order", "-2", "-2", "Sets this item before zero-order siblings."),
    valueRow("order", "order", "[3]", "3", "Uses bracket syntax for an exact order value."),
    valueRow("order", "order", "$x", "var(--x)", "Reads order from a value-side CSS variable."),
  ];
  return (
    <FlexboxCanvas
      title="order"
      intro="Reorders a flex item independent of its DOM position."
      examplesNote="Core order examples: semantic shortcuts, numeric ordering, dynamic values, and global cascade keywords."
      reference={<FlexboxTokenReference anchorPrefix="flexbox-order" globalKeywordPrefixes={[{ prefix: "order", property: "order" }]} rows={rows} supportedFormRows={supportedFormRows} supportedFormValues={["first", "last", "none"]} />}
      referenceNote="TeaCSS order shortcuts, numeric forms, dynamic forms, and global keywords for order."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "Semantic shortcuts",
            note: "first and last move an item to the visual edge of the flex line without changing DOM order.",
            samples: [
              <div key="semantic" style={orderSamples}>
                <OrderSample label="order:first">
                  <DemoBox>DOM 1</DemoBox>
                  <DemoBox>DOM 2</DemoBox>
                  <DemoBox className="order:first">order:first</DemoBox>
                </OrderSample>
                <OrderSample label="order:last">
                  <DemoBox className="order:last">order:last</DemoBox>
                  <DemoBox>DOM 2</DemoBox>
                  <DemoBox>DOM 3</DemoBox>
                </OrderSample>
              </div>,
            ],
          },
          {
            title: "Numeric values",
            note: "Numeric order changes visual order only. Lower numbers appear earlier, while order:none resets the item to zero.",
            samples: [
              <div key="numeric" style={orderSamples}>
                <OrderSample label="order:-2 order:0 order:1 order:2">
                  <DemoBox className="order:2">DOM 1 / order:2</DemoBox>
                  <DemoBox className="order:-2">DOM 2 / order:-2</DemoBox>
                  <DemoBox className="order:1">DOM 3 / order:1</DemoBox>
                  <DemoBox className="order:0">DOM 4 / order:0</DemoBox>
                </OrderSample>
                <OrderSample label="order:none">
                  <DemoBox className="order:none">DOM 4 / order:none</DemoBox>
                  <DemoBox className="order:1">DOM 2 / order:1</DemoBox>
                  <DemoBox className="order:-2">DOM 3 / order:-2</DemoBox>
                </OrderSample>
              </div>,
            ],
          },
          {
            title: "Dynamic values",
            note: "Bracket syntax and value-side variables cover authored values that come from component data.",
            samples: [
              <div key="dynamic" style={orderSamples}>
                <OrderSample label="order:[3]">
                  <DemoBox>DOM 1</DemoBox>
                  <DemoBox className="order:[3]">order:[3]</DemoBox>
                  <DemoBox>DOM 3</DemoBox>
                </OrderSample>
                <OrderSample label="order:$x" style={{ "--x": "-1" } as CSSProperties}>
                  <DemoBox>DOM 1</DemoBox>
                  <DemoBox className="order:$x">order:$x</DemoBox>
                  <DemoBox>DOM 3</DemoBox>
                </OrderSample>
              </div>,
            ],
          },
          {
            title: "Global keywords",
            note: "Global cascade keywords let order inherit, reset, or roll back through the cascade without changing the DOM.",
            samples: [
              <div key="globals" style={orderSamples}>
                <OrderSample label="order global keywords">
                  <DemoBox className="order:inherit">order:inherit</DemoBox>
                  <DemoBox className="order:initial">order:initial</DemoBox>
                  <DemoBox className="order:revert">order:revert</DemoBox>
                  <DemoBox className="order:revert-layer">order:revert-layer</DemoBox>
                  <DemoBox className="order:unset">order:unset</DemoBox>
                </OrderSample>
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}

export function GapDemo() {
  const rows = rowsForFlexbox("gutters", "gap");
  const supportedFormRows = [
    valueRow("gap", "gap", "2", "calc(var(--spacing) * 2)", "Sets row and column gaps to two spacing units."),
    valueRow("gap", "gap", "[10px]", "10px", "Uses bracket syntax for an exact uniform gap."),
    valueRow("gap", "gap", "$x", "var(--x)", "Reads the uniform gap from a value-side CSS variable."),
    valueRow("gap-x", "column-gap", "2", "calc(var(--spacing) * 2)", "Sets only the column gap to two spacing units."),
    valueRow("gap-x", "column-gap", "[10px]", "10px", "Uses bracket syntax for an exact column gap."),
    valueRow("gap-x", "column-gap", "$x", "var(--x)", "Reads the column gap from a value-side CSS variable."),
    valueRow("gap-y", "row-gap", "2", "calc(var(--spacing) * 2)", "Sets only the row gap to two spacing units."),
    valueRow("gap-y", "row-gap", "[10px]", "10px", "Uses bracket syntax for an exact row gap."),
    valueRow("gap-y", "row-gap", "$x", "var(--x)", "Reads the row gap from a value-side CSS variable."),
  ];
  return (
    <FlexboxCanvas
      title="gap"
      intro="Space between flex/grid items: uniform gap, column-gap via gap-x, and row-gap via gap-y."
      examplesNote="Core gap examples: uniform, column-only, row-only, authored value forms, and cascade keywords."
      reference={<GapTokenReference rows={rows} supportedFormRows={supportedFormRows} />}
      referenceNote="Theme spacing tokens, CSS keywords, TeaCSS-supported forms, and global keywords for gap, gap-x, and gap-y."
    >
      <FlexboxCoreExamples
        groups={[
          {
            title: "Uniform gap",
            note: "gap:* writes both row and column gaps on flex or grid containers.",
            samples: [
              <div key="uniform" style={gapCardGrid}>
                {gapValues.map((value) => (
                  <GapPreviewCard key={value} label={`gap:${value}`} className={`flex gap:${value}`} />
                ))}
              </div>,
            ],
          },
          {
            title: "Column gap",
            note: "gap-x:* writes column-gap, so columns get horizontal breathing room while row spacing can stay separate.",
            samples: [
              <div key="column-gap" style={gapCardGrid}>
                {gapValues.map((value) => (
                  <GapPreviewCard key={value} label={`gap-x:${value}`} className={`grid grid-columns:3 gap-x:${value} gap-y:1x`} mode="grid" />
                ))}
              </div>,
            ],
          },
          {
            title: "Row gap",
            note: "gap-y:* writes row-gap, so wrapped rows or grid rows can use a different rhythm from columns.",
            samples: [
              <div key="row-gap" style={gapCardGrid}>
                {gapValues.map((value) => (
                  <GapPreviewCard key={value} label={`gap-y:${value}`} className={`grid grid-columns:3 gap-x:1x gap-y:${value}`} mode="grid" />
                ))}
              </div>,
            ],
          },
          {
            title: "Supported value forms",
            note: "Numeric scale values, bracket syntax, and value-side variables work consistently across gap, gap-x, and gap-y.",
            samples: [
              <div key="supported" style={gapCardGrid}>
                {(
                  [
                    { label: "gap:2", className: "flex gap:2" },
                    { label: "gap:[10px]", className: "flex gap:[10px]" },
                    { label: "gap:$x", className: "flex gap:$x", style: { "--x": "18px" } as CSSProperties },
                    { label: "gap-x:2", className: "grid grid-columns:3 gap-x:2 gap-y:1x", mode: "grid" },
                    { label: "gap-x:[10px]", className: "grid grid-columns:3 gap-x:[10px] gap-y:1x", mode: "grid" },
                    { label: "gap-x:$x", className: "grid grid-columns:3 gap-x:$x gap-y:1x", mode: "grid", style: { "--x": "18px" } as CSSProperties },
                    { label: "gap-y:2", className: "grid grid-columns:3 gap-x:1x gap-y:2", mode: "grid" },
                    { label: "gap-y:[10px]", className: "grid grid-columns:3 gap-x:1x gap-y:[10px]", mode: "grid" },
                    { label: "gap-y:$x", className: "grid grid-columns:3 gap-x:1x gap-y:$x", mode: "grid", style: { "--x": "18px" } as CSSProperties },
                  ] as const
                ).map((sample) => (
                  <GapPreviewCard key={sample.label} label={sample.label} className={sample.className} mode={"mode" in sample ? sample.mode : undefined} style={"style" in sample ? sample.style : undefined} />
                ))}
              </div>,
            ],
          },
          {
            title: "Global keywords",
            note: "Cascade keywords are available for the shorthand and each axis-specific gap property.",
            samples: [
              <div key="globals" style={gapCardGrid}>
                {gapGlobalValues.map((value) => (
                  <GapPreviewCard key={`gap:${value}`} label={`gap:${value}`} className={`flex gap:${value}`} />
                ))}
                {gapGlobalValues.map((value) => (
                  <GapPreviewCard key={`gap-x:${value}`} label={`gap-x:${value}`} className={`grid grid-columns:3 gap-x:${value} gap-y:1x`} mode="grid" />
                ))}
                {gapGlobalValues.map((value) => (
                  <GapPreviewCard key={`gap-y:${value}`} label={`gap-y:${value}`} className={`grid grid-columns:3 gap-x:1x gap-y:${value}`} mode="grid" />
                ))}
              </div>,
            ],
          },
        ]}
      />
    </FlexboxCanvas>
  );
}
