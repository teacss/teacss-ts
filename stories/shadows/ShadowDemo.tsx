import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { ReactNode } from "react";
import { DemoCanvasWithReference } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { groupPaletteRows } from "../_shared/PaletteReference";
import type { RuleReferenceGroup } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote, BrowserGatedNote } from "../_shared/SupportNotes";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const boxLayoutClassName = "w:[140px] h:[56px] d:grid place-items:center";
const boxClassName = `${boxLayoutClassName} bg-color:white text-color:zinc-900`;
const elevatedShadowGridClassName = `${demoSampleGridClassName} gap-column:[72px] gap-row:[64px] p:[32px]`;
// Boxrims draw outside the box, so give them margin to keep the boxrim off neighbors.
const boxrimBoxClassName = `${boxClassName} m:[6px]`;
// Inset shadows read best on a slightly recessed surface.
const wellBoxClassName = `${boxLayoutClassName} bg-color:zinc-100 text-color:zinc-900`;
const textBoxClassName = "min-w:[116px] min-h:[56px] d:grid place-items:center font-size:[28px] font-weight:800 text-color:teal-700";
const shadowsTable = tables.shadows as GeneratedVocabTable;

type ShadowSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  surfaceClassName?: string;
};

type ShadowExampleSample = {
  key: string;
  node: ReactNode;
};

function shadowColorTarget(property: string) {
  if (property === "shadow-color") return "outer box shadow";
  if (property === "i-shadow-color") return "inset shadow";
  if (property === "text-shadow-color") return "glyph shadow";
  if (property === "boxrim-color") return "outside boxrim";
  if (property === "i-boxrim-color") return "inside boxrim";
  if (property === "boxrim-offset-color") return "boxrim offset gap";
  return "";
}

function shadowColorGuidance(target: string, value: string) {
  if (value.startsWith("[")) return `Sets a custom color for the ${target}.`;
  if (value.startsWith("$")) {
    const fallback = value.split("|", 2)[1];
    if (fallback) return `Reads the ${target} color from a CSS variable with ${fallback} as the fallback.`;
    return `Reads the ${target} color from a CSS variable.`;
  }
  if (value === "transparent") return `Makes the ${target} transparent while keeping the layer available for composition.`;
  if (value === "current") return `Uses currentColor so the ${target} follows the element's text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for the ${target}.`;
  return `Uses the ${value} palette color for the ${target}.`;
}

function ShadowSamples({ gridClassName = demoSampleGridClassName, samples, surfaceClassName = boxClassName }: { gridClassName?: string; samples: readonly ShadowSample[]; surfaceClassName?: string }) {
  return (
    <div className={gridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={`${sample.sampleClassName ?? sample.className} ${sample.surfaceClassName ?? surfaceClassName}`}>{sample.children ?? tokenValueFromClassName(sample.className)}</div>
        </LabeledSample>
      ))}
    </div>
  );
}

function shadowColorVar(property: string) {
  return `--T-${property}`;
}

function shadowColorCss(property: string, cssValue: string) {
  const colorVar = shadowColorVar(property);
  return colorVar ? `${colorVar}:${cssValue};` : `${property}:${cssValue};`;
}

function shadowColorInputRow(property: string, value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${property}:${value}`,
    css: shadowColorCss(property, cssValue),
    guidance,
    value,
  };
}

function isSupportedShadowColorValue(value: string) {
  return value.startsWith("$") || value.startsWith("[") || value.includes("/");
}

function ShadowColorTokenReference({ property, rows }: { property: string; rows: readonly GeneratedGuidanceRow[] }) {
  const target = shadowColorTarget(property);
  const grouped = groupPaletteRows(rows);
  const generatedSupportedRows = grouped.special.filter((row) => isSupportedShadowColorValue(row.value));
  const specialColorRows = grouped.special.filter((row) => !isSupportedShadowColorValue(row.value) && !isGlobalKeywordValue(row.value));
  const cssKeywordRows: GeneratedGuidanceRow[] = [
    ...specialColorRows,
    ...Array.from(cssNamedColors)
      .filter((value) => !specialColorRows.some((row) => row.value === value))
      .map((value) => shadowColorInputRow(property, value, value, `Passes the CSS ${value} color keyword through as the ${target}.`)),
  ];
  const supportedRows: GeneratedGuidanceRow[] = withAdditionalRows(generatedSupportedRows, [
    shadowColorInputRow(property, "current/50", "color-mix(in oklab, currentColor 50%, transparent)", `Applies TeaCSS opacity syntax to currentColor for the ${target}.`),
    shadowColorInputRow(property, "$color/50", "color-mix(in oklab, var(--color) 50%, transparent)", `Applies TeaCSS opacity syntax to a CSS variable color for the ${target}.`),
    shadowColorInputRow(property, "[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", `Applies TeaCSS opacity syntax to a bracketed arbitrary color for the ${target}.`),
  ]);
  const globalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => shadowColorInputRow(property, value, value, cascadeGuidance(property, value)));
  const groups: RuleReferenceGroup[] = [
    ...grouped.palettes.map((group) => ({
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
      rows: referenceRows(supportedRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(globalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix={property} groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

function isThemeShadowRow(property: string, row: GeneratedGuidanceRow) {
  return (property === "shadow" || property === "i-shadow" || property === "text-shadow") && /^(?:none|px|[1-9]x)$/.test(row.value);
}

function isSupportedShadowValue(row: GeneratedGuidanceRow) {
  if (row.value === "px") return true;
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

const composedBoxShadowCss = "box-shadow:var(--T-i-shadow, 0 0 #0000), var(--T-i-boxrim-shadow, 0 0 #0000), var(--T-boxrim-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
// Theme layers keep their original color as a fallback, but resolve the override on the sample element.
const outerShadow1xCss = "0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const iShadow1xCss = "inset 0 1.5px 2px 0 var(--T-i-shadow-color, rgb(0 0 0 / 0.06))";
const textShadow2xCss = "0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.2))";

function shadowValueReferenceRow(property: string, value: string, css: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${property}:${value}`,
    css,
    guidance,
    value,
  };
}

function shadowValueAdditionalRows(property: string): GeneratedGuidanceRow[] {
  if (property === "shadow") {
    return [shadowValueReferenceRow(property, "1x/20", `--T-shadow:${outerShadow1xCss};${composedBoxShadowCss}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Uses the 1x theme shadow with its default black color reduced to 20% opacity.")];
  }

  if (property === "i-shadow") {
    return [shadowValueReferenceRow(property, "1x/20", `--T-i-shadow:${iShadow1xCss};${composedBoxShadowCss}--T-i-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Uses the 1x inset theme shadow with its default black color reduced to 20% opacity.")];
  }

  if (property === "text-shadow") {
    return [
      shadowValueReferenceRow(property, "[0_1px_2px_3px_red_inset]", "text-shadow:0 1px 2px 3px red inset;", "Uses the current spread distance and inset text-shadow form."),
      shadowValueReferenceRow(property, "2x/30", `text-shadow:${textShadow2xCss};--T-text-shadow-color:color-mix(in oklab, #000 30%, transparent);`, "Uses the 2x text-shadow theme token with its default black color reduced to 30% opacity."),
    ];
  }

  return [];
}

function ShadowTokenReference({ property }: { property: string }) {
  const generatedRows = rowsForGeneratedGuidance(shadowsTable, property, (value) => shadowGuidance(property, value));
  const rows = withAdditionalRows(generatedRows, shadowValueAdditionalRows(property));
  if (shadowColorTarget(property)) return <ShadowColorTokenReference property={property} rows={rows} />;

  const themeRows = rows.filter((row) => isThemeShadowRow(property, row));
  const supportedRows = rows.filter((row) => !isThemeShadowRow(property, row) && isSupportedShadowValue(row));
  const globalRows = rows.filter((row) => isGlobalKeywordValue(row.value));
  const cssKeywordRows = rows.filter((row) => !isThemeShadowRow(property, row) && !isSupportedShadowValue(row) && !isGlobalKeywordValue(row.value));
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

  return <TokenReferenceGroups anchorPrefix={property} groups={groups} />;
}

function shadowSamplesNode(key: string, samples: readonly ShadowSample[], surfaceClassName?: string, gridClassName?: string): ShadowExampleSample {
  return {
    key,
    node: <ShadowSamples gridClassName={gridClassName} samples={samples} surfaceClassName={surfaceClassName} />,
  };
}

function ShadowExamplesSection({ groups }: { groups: readonly CoreExampleGroup<ShadowExampleSample>[] }) {
  return (
    <CoreExampleGroups
      groups={groups}
      listAttribute="data-shadows-example-list"
      renderSamples={(group) => (
        <div className="d:grid gap:3x">
          {group.samples.map((sample) => (
            <div key={sample.key}>{sample.node}</div>
          ))}
        </div>
      )}
      rowAttribute="data-shadows-example-row"
    />
  );
}

function ShadowDemoCanvas({ title, intro, examplesNote, groups }: { title: string; intro: ReactNode; examplesNote: ReactNode; groups: readonly CoreExampleGroup<ShadowExampleSample>[] }) {
  const isComposedShadowValue = title === "shadow" || title === "i-shadow" || title === "text-shadow";
  const referenceNote = shadowColorTarget(title)
    ? `Theme color tokens, CSS color keywords, TeaCSS-supported color forms, and global keywords for ${title}.`
    : isComposedShadowValue
      ? `Theme tokens, TeaCSS-supported forms, and global keywords for ${title}.`
      : `Theme tokens when available, CSS keywords, TeaCSS-supported forms, and global keywords for ${title}.`;

  return (
    <DemoCanvasWithReference title={title} intro={intro} examplesNote={examplesNote} reference={<ShadowTokenReference property={title} />} referenceNote={referenceNote}>
      <ShadowExamplesSection groups={groups} />
    </DemoCanvasWithReference>
  );
}

function shadowGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  const colorTarget = shadowColorTarget(property);
  if (colorTarget) return shadowColorGuidance(colorTarget, value);

  if (property === "shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the outer shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px perimeter shadow, suitable for a border-like edge rather than elevation.";
    if (value.startsWith("[")) return "Uses a complete arbitrary outer-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete outer-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Uses elevation step ${opacity[1]} with its default black color reduced to ${opacity[2]}% opacity.`;
    return value === "6x" ? "Uses elevation step 6x, the strongest generated outer shadow." : `Uses elevation step ${value} for an outer shadow.`;
  }
  if (property === "i-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the inset shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px inset perimeter shadow to define the inside edge.";
    if (value.startsWith("[")) return "Uses a complete arbitrary i-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete i-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Uses inset shadow step ${opacity[1]} with its default black color reduced to ${opacity[2]}% opacity.`;
    return `Uses inset shadow step ${value}, casting shade inside the box edge.`;
  }
  if (property === "text-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the text-shadow layer.";
    if (value === "px") return "Uses the theme's 1px text-shadow token.";
    if (value.startsWith("[")) return "Uses a complete arbitrary text-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete text-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Uses text shadow step ${opacity[1]} with its default black color reduced to ${opacity[2]}% opacity.`;
    return `Uses text shadow step ${value}, casting shade behind glyphs.`;
  }
  if (property === "boxrim-width") {
    if (value === "px") return "Draws a 1px outside boxrim.";
    if (value === "0") return "Removes the outside boxrim width.";
    return `Draws an outside boxrim ${value}px wide.`;
  }
  if (property === "i-boxrim-width") {
    if (value === "px") return "Draws a 1px inside boxrim.";
    if (value === "0") return "Removes the inside boxrim width.";
    return `Draws an inside boxrim ${value}px wide.`;
  }
  if (property === "boxrim-offset") {
    if (value === "px") return "Creates a 1px gap between the box and the boxrim.";
    if (value === "0") return "Removes the gap between the box and the boxrim.";
    return `Creates a ${value}px gap between the box and the boxrim.`;
  }
  return `Sets ${property} to ${value}.`;
}

function ShadowColorProofNote({ token }: { token: string }) {
  return <BrowserGatedNote>Computed-style reference: {token} writes a TeaCSS custom property consumed by a generated shadow token; inspect the emitted CSS variables if the browser serializes the composed shadow with fallback colors.</BrowserGatedNote>;
}

const shadowSamples = [{ className: "shadow:none" }, { className: "shadow:1x" }, { className: "shadow:2x" }, { className: "shadow:3x" }, { className: "shadow:4x" }, { className: "shadow:5x" }, { className: "shadow:6x" }] as const;

const iShadowSamples = [
  { className: "i-shadow:none", sampleClassName: "i-shadow:none" },
  { className: "i-shadow:px", sampleClassName: "i-shadow:px" },
  { className: "i-shadow:1x", sampleClassName: "i-shadow:1x" },
  { className: "i-shadow:2x", sampleClassName: "i-shadow:2x" },
  { className: "i-shadow:3x", sampleClassName: "i-shadow:3x" },
] as const;

const textShadowSamples = [
  { className: "text-shadow:none", children: "none" },
  { className: "text-shadow:1x", children: "1x" },
  { className: "text-shadow:2x", children: "2x" },
  { className: "text-shadow:3x", children: "3x" },
  { className: "text-shadow:4x", children: "4x" },
  { className: "text-shadow:5x", children: "5x" },
  { className: "text-shadow:[0_1px_2px_3px_red_inset]", children: "inset" },
] as const;

const boxrimWidthSamples = [
  { className: "boxrim-width:0", sampleClassName: "boxrim-width:0 boxrim-color:teal-500" },
  { className: "boxrim-width:1", sampleClassName: "boxrim-width:1 boxrim-color:teal-500" },
  { className: "boxrim-width:2", sampleClassName: "boxrim-width:2 boxrim-color:teal-500" },
  { className: "boxrim-width:3", sampleClassName: "boxrim-width:3 boxrim-color:teal-500" },
  { className: "boxrim-width:4", sampleClassName: "boxrim-width:4 boxrim-color:teal-500" },
  { className: "boxrim-width:5", sampleClassName: "boxrim-width:5 boxrim-color:teal-500" },
  { className: "boxrim-width:6", sampleClassName: "boxrim-width:6 boxrim-color:teal-500" },
  { className: "boxrim-width:7", sampleClassName: "boxrim-width:7 boxrim-color:teal-500" },
  { className: "boxrim-width:8", sampleClassName: "boxrim-width:8 boxrim-color:teal-500" },
  { className: "boxrim-width:9", sampleClassName: "boxrim-width:9 boxrim-color:teal-500" },
] as const;

const iBoxrimWidthSamples = [
  { className: "i-boxrim-width:0", sampleClassName: "i-boxrim-width:0 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:1", sampleClassName: "i-boxrim-width:1 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:2", sampleClassName: "i-boxrim-width:2 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:3", sampleClassName: "i-boxrim-width:3 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:4", sampleClassName: "i-boxrim-width:4 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:5", sampleClassName: "i-boxrim-width:5 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:6", sampleClassName: "i-boxrim-width:6 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:7", sampleClassName: "i-boxrim-width:7 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:8", sampleClassName: "i-boxrim-width:8 i-boxrim-color:pink-500" },
  { className: "i-boxrim-width:9", sampleClassName: "i-boxrim-width:9 i-boxrim-color:pink-500" },
] as const;

const boxrimOffsetSamples = [
  { className: "boxrim-offset:0", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:0 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:1", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:1 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:2", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:2 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:3", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:3 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:4", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:4 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:5", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:5 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:6", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:6 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:7", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:7 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:8", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:8 boxrim-offset-color:amber-400" },
  { className: "boxrim-offset:9", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:9 boxrim-offset-color:amber-400" },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values along the scale.

export function ShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow:",
      note: "Every generated elevation token is shown as a real box so the scale can be compared at a glance.",
      samples: [shadowSamplesNode("shadow-scale", shadowSamples, undefined, elevatedShadowGridClassName)],
    },
    {
      title: "shadow color composition",
      note: "A colored shadow uses shadow-color to tint the themed outer-shadow layer.",
      samples: [shadowSamplesNode("themed-shadow-composition", [{ className: "shadow:4x shadow-color:teal-700", children: "tinted" }])],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="shadow"
      intro="shadow: sets TeaCSS's outer-shadow layer and emits it through the composed box-shadow stack. The generated scale runs from none through 1x-6x, and larger steps make the element read as more elevated. It can stack with a boxrim or inset shadow."
      examplesNote="Each row shows the generated elevation scale or a composed color-shadow example."
      groups={groups}
    />
  );
}

export function InsetShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "i-shadow:",
      note: "The full generated inset scale is shown here, including the 1px perimeter token and none for clearing the inset layer.",
      samples: [shadowSamplesNode("i-shadow-samples", iShadowSamples, wellBoxClassName)],
    },
  ];

  return <ShadowDemoCanvas title="i-shadow" intro="Inset shadows are cast inside the box edge. They carve a recessed well and can compose with the outer box-shadow layer on the same element." examplesNote="Examples show the generated i-shadow scale from none through the strongest inset step." groups={groups} />;
}

export function TextShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "text-shadow:",
      note: "Each token is shown on the same word weight; the current draft also permits spread distance and inset shadows.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="text-shadow" value="0 1px 2px 3px red inset" effect="a live inset glyph shadow with spread" /> }, shadowSamplesNode("text-shadow-samples", textShadowSamples, textBoxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="text-shadow"
      intro="Text shadow applies to text glyphs, not the element's rectangle. The current draft adds spread distance and inset forms to the established outer-shadow syntax."
      examplesNote="Examples compare the generated scale and a current spread-plus-inset form on the same glyph style."
      groups={groups}
    />
  );
}

export function BoxrimWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "boxrim-width:",
      note: "The samples pair each explicit width with boxrim-color so the outside boxrim remains visible, including the zero-width reset.",
      samples: [shadowSamplesNode("boxrim-width-samples", boxrimWidthSamples, boxrimBoxClassName)],
    },
  ];

  return <ShadowDemoCanvas title="boxrim-width" intro="A boxrim is drawn outside the box through the box-shadow stack. boxrim-width: sets its explicit width." examplesNote="Examples compare the outside boxrim width scale, including the 1px form and the zero-width reset." groups={groups} />;
}

export function InsetBoxrimWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "i-boxrim-width:",
      note: "The samples pair each width with i-boxrim-color so the inside boxrim remains visible.",
      samples: [shadowSamplesNode("i-boxrim-width-samples", iBoxrimWidthSamples, boxClassName)],
    },
  ];

  return <ShadowDemoCanvas title="i-boxrim-width" intro="Inset boxrim is drawn inside the box edge. i-boxrim-width: sets its explicit inner width." examplesNote="Examples compare the inside boxrim width scale, including the 1px form and the zero-width reset." groups={groups} />;
}

export function BoxrimOffsetDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "boxrim-offset:",
      note: "Each sample keeps the same boxrim width and color so only the offset gap changes across the generated scale.",
      samples: [shadowSamplesNode("boxrim-offset-samples", boxrimOffsetSamples, `${boxClassName} m:[14px]`)],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="boxrim-offset"
      intro="Boxrim offset creates a gap between the box and the boxrim. The gap is filled by boxrim-offset-color, while the boxrim itself keeps its own boxrim-color."
      examplesNote="Examples compare boxrim offset gap widths while keeping boxrim width and color constant."
      groups={groups}
    />
  );
}

export function BoxrimColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "boxrim-color:",
      note: "Use boxrim-color to tint the outside boxrim independently from the box fill and shadow layers.",
      samples: [
        shadowSamplesNode(
          "boxrim-color-samples",
          [
            { className: "boxrim-color:teal-500", sampleClassName: "boxrim-width:2 boxrim-color:teal-500", children: "teal" },
            { className: "boxrim-color:sky-500", sampleClassName: "boxrim-width:2 boxrim-color:sky-500", children: "sky" },
            { className: "shadow:4x", sampleClassName: "shadow:4x boxrim-width:2 boxrim-color:teal-500", children: "shadow + boxrim", surfaceClassName: `${boxClassName} m:[10px]` },
          ],
          boxrimBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="boxrim-color" intro="boxrim-color tints the boxrim layer — and shadow layers compose, so a drop shadow and a colored boxrim can render at once." examplesNote="Examples show outside boxrim colors and composition with a box-shadow layer." groups={groups} />;
}

export function ShadowColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-color:",
      note: "Use shadow-color with a shadow scale token; the color changes the outer-shadow layer, not the box fill.",
      samples: [
        { key: "proof", node: <ShadowColorProofNote token="shadow-color:*" /> },
        shadowSamplesNode("shadow-color-samples", [
          { className: "shadow-color:teal-700", sampleClassName: "shadow:4x shadow-color:teal-700", children: "teal" },
          { className: "shadow-color:sky-600", sampleClassName: "shadow:4x shadow-color:sky-600", children: "sky" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="shadow-color" intro="shadow-color recolors the themed outer-shadow layer created by shadow:." examplesNote="Examples show theme shadow color tokens applied to a generated outer-shadow layer." groups={groups} />;
}

export function InsetShadowColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "i-shadow-color:",
      note: "Use i-shadow-color with an i-shadow scale token; the color is cast inward from the edge.",
      samples: [
        { key: "proof", node: <ShadowColorProofNote token="i-shadow-color:*" /> },
        shadowSamplesNode(
          "i-shadow-color-samples",
          [
            { className: "i-shadow-color:teal-500", sampleClassName: "i-shadow:3x i-shadow-color:teal-500", children: "teal" },
            { className: "i-shadow-color:pink-500", sampleClassName: "i-shadow:3x i-shadow-color:pink-500", children: "pink" },
          ],
          wellBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="i-shadow-color" intro="i-shadow-color recolors the inward-cast inset shadow layer." examplesNote="Examples show inset shadow color tokens applied to the generated i-shadow scale." groups={groups} />;
}

export function TextShadowColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "text-shadow-color:",
      note: "Use text-shadow-color with a text-shadow scale token; the color follows the glyph shadow, not the text fill.",
      samples: [
        { key: "proof", node: <ShadowColorProofNote token="text-shadow-color:*" /> },
        shadowSamplesNode(
          "text-shadow-color-samples",
          [
            { className: "text-shadow-color:pink-500", sampleClassName: "text-shadow:4x text-shadow-color:pink-500", children: "pink" },
            { className: "text-shadow-color:teal-500", sampleClassName: "text-shadow:4x text-shadow-color:teal-500", children: "teal" },
          ],
          textBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="text-shadow-color" intro="text-shadow-color recolors the text-shadow layer on glyphs." examplesNote="Examples show text shadow color tokens applied to the generated glyph shadow scale." groups={groups} />;
}

export function InsetBoxrimColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "i-boxrim-color:",
      note: "Use i-boxrim-color to tint the inside boxrim independently from outside boxrims and shadows.",
      samples: [
        shadowSamplesNode("i-boxrim-color-samples", [
          { className: "i-boxrim-color:teal-500", sampleClassName: "i-boxrim-width:3 i-boxrim-color:teal-500", children: "teal" },
          { className: "i-boxrim-color:jade-500", sampleClassName: "i-boxrim-width:3 i-boxrim-color:jade-500", children: "jade" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="i-boxrim-color" intro="i-boxrim-color tints the i-boxrim layer drawn inside the edge." examplesNote="Examples show color tokens applied to the inside boxrim layer." groups={groups} />;
}

export function BoxrimOffsetColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "boxrim-offset-color:",
      note: "Use boxrim-offset-color with boxrim-offset; it fills only the gap between the box and the outside boxrim.",
      samples: [
        shadowSamplesNode(
          "boxrim-offset-color-samples",
          [
            { className: "boxrim-offset-color:amber-400", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:3 boxrim-offset-color:amber-400", children: "amber gap" },
            { className: "boxrim-offset-color:sky-300", sampleClassName: "boxrim-width:2 boxrim-color:jade-500 boxrim-offset:3 boxrim-offset-color:sky-300", children: "sky gap" },
          ],
          `${boxClassName} m:[10px]`,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="boxrim-offset-color" intro="boxrim-offset-color fills the offset gap between the box and its boxrim." examplesNote="Examples show color tokens applied to the offset gap while boxrim width and boxrim color stay constant." groups={groups} />;
}
