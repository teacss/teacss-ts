import { cssNamedColors } from "@teacss/rule-helpers/constants";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import { groupPaletteRows } from "@teacss/storybooks/standard/PaletteReference";
import type { RuleReferenceGroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups, standardReferenceGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedCssNote, BrowserGatedNote } from "@teacss/storybooks/standard/SupportNotes";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { CSSProperties, ReactNode } from "react";
import shadowsGeneratedTable from "../_vocab/tables.generated/shadows.json";

const boxLayoutClassName = "w:[140px] h:[56px] d:grid place-items:center";
const boxClassName = `${boxLayoutClassName} bg-color:neutral-100 text-color:neutral-950`;
const elevatedShadowGridClassName = `${demoSampleGridClassName} gap-column:[72px] gap-row:[64px] p:[32px]`;
// Shadow outlines draw outside the box, so give them margin to keep the outline off neighbors.
const shadowOutlineBoxClassName = `${boxClassName} m:[6px]`;
// Inset shadows read best on a slightly recessed surface.
const wellBoxClassName = `${boxLayoutClassName} bg-color:neutral-150 text-color:neutral-950`;
const textBoxClassName = "min-w:[116px] min-h:[56px] d:grid place-items:center font-size:[28px] font-weight:800 text-color:primary-900";
const shadowsTable = shadowsGeneratedTable as GeneratedVocabTable;

type ShadowSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
  surfaceClassName?: string;
};

type ShadowExampleSample = {
  key: string;
  node: ReactNode;
};

function shadowColorTarget(property: string) {
  if (property === "shadow-color") return "outer box shadow";
  if (property === "inset-shadow-color") return "inset shadow";
  if (property === "text-shadow-color") return "glyph shadow";
  if (property === "shadow-outline-color") return "outside shadow outline";
  if (property === "inset-shadow-outline-color") return "inside shadow outline";
  if (property === "shadow-outline-offset-color") return "shadow outline offset gap";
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
          <div className={`${sample.sampleClassName ?? sample.className} ${sample.surfaceClassName ?? surfaceClassName}`} style={sample.style}>
            {sample.children ?? tokenValueFromClassName(sample.className)}
          </div>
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
  return (property === "shadow" || property === "inset-shadow" || property === "text-shadow") && /^(?:none|px|[1-9]x)$/.test(row.value);
}

function isSupportedShadowValue(row: GeneratedGuidanceRow) {
  if (row.value === "px") return true;
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

const composedBoxShadowCss = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
// Theme layers keep their original color as a fallback, but resolve the override on the sample element.
const outerShadow1xCss = "0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const insetShadow1xCss = "inset 0 1.5px 2px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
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
    return [shadowValueReferenceRow(property, "1x/20", `--T-shadow:${outerShadow1xCss};${composedBoxShadowCss}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Applies the TeaCSS 20% opacity mix to the default color of the 1x theme shadow.")];
  }

  if (property === "inset-shadow") {
    return [shadowValueReferenceRow(property, "1x/20", `--T-inset-shadow:${insetShadow1xCss};${composedBoxShadowCss}--T-inset-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Applies the TeaCSS 20% opacity mix to the default color of the 1x inset theme shadow.")];
  }

  if (property === "text-shadow") {
    return [
      shadowValueReferenceRow(property, "[0_1px_2px_3px_red_inset]", "text-shadow:0 1px 2px 3px red inset;", "Uses the current spread distance and inset text-shadow form."),
      shadowValueReferenceRow(property, "2x/30", `text-shadow:${textShadow2xCss};--T-text-shadow-color:color-mix(in oklab, #000 30%, transparent);`, "Applies the TeaCSS 30% opacity mix to the default color of the 2x text-shadow theme token."),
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
  const groups = standardReferenceGroups({
    themeTokens: themeRows,
    cssKeywords: cssKeywordRows,
    supportedForms: supportedRows,
    globalKeywords: globalRows,
  });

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
  const isComposedShadowValue = title === "shadow" || title === "inset-shadow" || title === "text-shadow";
  const referenceNote =
    title === "box-shadow"
      ? "The none reset, complete bracketed values, CSS variables, and CSS-wide keywords for the native box-shadow surface."
      : shadowColorTarget(title)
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

  if (property === "box-shadow") {
    if (value === "none") return "Clears the complete box-shadow surface, including outer shadows, inset shadows, and shadow outlines, when this declaration wins the cascade.";
    if (value.startsWith("[")) return "Writes a complete arbitrary box-shadow value directly, outside TeaCSS's composed shadow slots.";
    if (value.startsWith("$")) return "Reads the complete native box-shadow value from a CSS variable, outside TeaCSS's composed shadow slots.";
  }

  if (property === "shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the outer shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px perimeter shadow, suitable for a border-like edge rather than elevation.";
    if (value.startsWith("[")) return "Uses a complete arbitrary outer-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete outer-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Applies the TeaCSS ${opacity[2]}% opacity mix to the default color of elevation step ${opacity[1]}.`;
    return value === "6x" ? "Uses elevation step 6x, the strongest generated outer shadow." : `Uses elevation step ${value} for an outer shadow.`;
  }
  if (property === "inset-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the inset shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px inset perimeter shadow to define the inside edge.";
    if (value.startsWith("[")) return "Uses a complete arbitrary inset-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete inset-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Applies the TeaCSS ${opacity[2]}% opacity mix to the default color of inset shadow step ${opacity[1]}.`;
    return `Uses inset shadow step ${value}, casting shade inside the box edge.`;
  }
  if (property === "text-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the text-shadow layer.";
    if (value === "px") return "Uses the theme's 1px text-shadow token.";
    if (value.startsWith("[")) return "Uses a complete arbitrary text-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete text-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Applies the TeaCSS ${opacity[2]}% opacity mix to the default color of text shadow step ${opacity[1]}.`;
    return `Uses text shadow step ${value}, casting shade behind glyphs.`;
  }
  if (property === "shadow-outline-width") {
    if (value === "px") return "Draws a 1px outside shadow outline.";
    if (value === "0") return "Removes the outside shadow outline width.";
    return `Draws an outside shadow outline ${value}px wide.`;
  }
  if (property === "inset-shadow-outline-width") {
    if (value === "px") return "Draws a 1px inside shadow outline.";
    if (value === "0") return "Removes the inside shadow outline width.";
    return `Draws an inside shadow outline ${value}px wide.`;
  }
  if (property === "shadow-outline-offset") {
    if (value === "0") return "Removes the gap between the box and the shadow outline.";
    return `Sets the gap between the box and the shadow outline to ${value}px.`;
  }
  return `Sets ${property} to ${value}.`;
}

function ShadowColorProofNote({ token }: { token: string }) {
  return <BrowserGatedNote>Computed-style reference: {token} writes a TeaCSS custom property consumed by a generated shadow token; inspect the emitted CSS variables if the browser serializes the composed shadow with fallback colors.</BrowserGatedNote>;
}

const shadowSamples = [{ className: "shadow:none" }, { className: "shadow:1x" }, { className: "shadow:2x" }, { className: "shadow:3x" }, { className: "shadow:4x" }, { className: "shadow:5x" }, { className: "shadow:6x" }] as const;

const insetShadowSamples = [
  { className: "inset-shadow:none", sampleClassName: "inset-shadow:none" },
  { className: "inset-shadow:px", sampleClassName: "inset-shadow:px" },
  { className: "inset-shadow:1x", sampleClassName: "inset-shadow:1x" },
  { className: "inset-shadow:2x", sampleClassName: "inset-shadow:2x" },
  { className: "inset-shadow:3x", sampleClassName: "inset-shadow:3x" },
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

const shadowOutlineWidthSamples = [
  { className: "shadow-outline-width:0", sampleClassName: "shadow-outline-width:0 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:1", sampleClassName: "shadow-outline-width:1 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:2", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:3", sampleClassName: "shadow-outline-width:3 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:4", sampleClassName: "shadow-outline-width:4 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:5", sampleClassName: "shadow-outline-width:5 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:6", sampleClassName: "shadow-outline-width:6 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:7", sampleClassName: "shadow-outline-width:7 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:8", sampleClassName: "shadow-outline-width:8 shadow-outline-color:primary-900" },
  { className: "shadow-outline-width:9", sampleClassName: "shadow-outline-width:9 shadow-outline-color:primary-900" },
] as const;

const insetShadowOutlineWidthSamples = [
  { className: "inset-shadow-outline-width:0", sampleClassName: "inset-shadow-outline-width:0 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:1", sampleClassName: "inset-shadow-outline-width:1 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:2", sampleClassName: "inset-shadow-outline-width:2 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:3", sampleClassName: "inset-shadow-outline-width:3 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:4", sampleClassName: "inset-shadow-outline-width:4 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:5", sampleClassName: "inset-shadow-outline-width:5 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:6", sampleClassName: "inset-shadow-outline-width:6 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:7", sampleClassName: "inset-shadow-outline-width:7 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:8", sampleClassName: "inset-shadow-outline-width:8 inset-shadow-outline-color:primary-900" },
  { className: "inset-shadow-outline-width:9", sampleClassName: "inset-shadow-outline-width:9 inset-shadow-outline-color:primary-900" },
] as const;

const shadowOutlineOffsetSamples = [
  { className: "shadow-outline-offset:0", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:0 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:1", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:1 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:2", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:2 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:3", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:3 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:4", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:4 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:5", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:5 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:6", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:6 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:7", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:7 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:8", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:8 shadow-outline-offset-color:neutral-500" },
  { className: "shadow-outline-offset:9", sampleClassName: "shadow-outline-width:2 shadow-outline-color:primary-900 shadow-outline-offset:9 shadow-outline-offset-color:neutral-500" },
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
      samples: [shadowSamplesNode("themed-shadow-composition", [{ className: "shadow:4x shadow-color:primary-900", children: "tinted" }])],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="shadow"
      intro="shadow: sets TeaCSS's outer-shadow layer and emits it through the composed box-shadow stack. The generated scale runs from none through 1x-6x, and larger steps make the element read as more elevated. It can stack with a shadow outline or inset shadow."
      examplesNote="Each row shows the generated elevation scale or a composed color-shadow example."
      groups={groups}
    />
  );
}

export function BoxShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "complete native surface",
      note: "Use box-shadow:none to clear the complete surface, including shadow outlines. Complete bracketed values, CSS variables, and CSS-wide keywords replace that same surface. Theme steps stay on shadow: and inset-shadow:.",
      samples: [
        shadowSamplesNode("box-shadow-whole-values", [
          { className: "box-shadow:none", children: "none" },
          { className: "box-shadow:[0_12px_28px_#00000033]", children: "bracketed" },
          {
            className: "box-shadow:$boxShadow",
            children: "variable",
            style: { "--boxShadow": "0 12px 28px color-mix(in oklab, var(--color-primary-900) 34%, transparent)" } as CSSProperties,
          },
          { className: "box-shadow:initial", children: "CSS-wide" },
        ]),
      ],
    },
    {
      title: "whole surface versus composed slots",
      note: "box-shadow: owns the complete native property. The shadow:, inset-shadow:, and shadow-outline utilities own separate slots that coexist in one generated stack. shadow:none and inset-shadow:none clear only their respective slots.",
      samples: [
        shadowSamplesNode("box-shadow-composed-slots", [
          {
            className: "shadow:3x inset-shadow:1x shadow-outline-width:2 shadow-outline-color:primary-900",
            children: "composed slots",
            surfaceClassName: `${boxClassName} m:[8px]`,
          },
        ]),
      ],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="box-shadow"
      intro="box-shadow: controls the complete native CSS property. Use box-shadow:none to clear all box-shadow layers, or supply a complete bracketed value, CSS variable, or CSS-wide keyword. Use the shadow slot utilities when independent outer, inset, and shadow-outline layers should coexist."
      examplesNote="Examples contrast accepted whole-property inputs with TeaCSS's independently composed shadow slots."
      groups={groups}
    />
  );
}

export function InsetShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-shadow:",
      note: "The full generated inset scale is shown here, including the 1px perimeter token and none for clearing the inset layer.",
      samples: [shadowSamplesNode("inset-shadow-samples", insetShadowSamples, wellBoxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas title="inset-shadow" intro="Inset shadows are cast inside the box edge. They carve a recessed well and can compose with the outer box-shadow layer on the same element." examplesNote="Examples show the generated inset-shadow scale from none through the strongest inset step." groups={groups} />
  );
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

export function ShadowOutlineWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-outline-width:",
      note: "The samples pair each explicit width with shadow-outline-color so the outside shadow outline remains visible, including the zero-width reset.",
      samples: [shadowSamplesNode("shadow-outline-width-samples", shadowOutlineWidthSamples, shadowOutlineBoxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas title="shadow-outline-width" intro="A shadow outline is drawn outside the box through the box-shadow stack. shadow-outline-width: sets its explicit width." examplesNote="Examples compare the outside shadow outline width scale, including the 1px form and the zero-width reset." groups={groups} />
  );
}

export function InsetShadowOutlineWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-shadow-outline-width:",
      note: "The samples pair each width with inset-shadow-outline-color so the inside shadow outline remains visible.",
      samples: [shadowSamplesNode("inset-shadow-outline-width-samples", insetShadowOutlineWidthSamples, boxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas title="inset-shadow-outline-width" intro="An inset shadow outline is drawn inside the box edge. inset-shadow-outline-width: sets its explicit inner width." examplesNote="Examples compare the inside shadow outline width scale, including the 1px form and the zero-width reset." groups={groups} />
  );
}

export function ShadowOutlineOffsetDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-outline-offset:",
      note: "Each sample keeps the same shadow outline width and color so only the offset gap changes across the generated scale.",
      samples: [shadowSamplesNode("shadow-outline-offset-samples", shadowOutlineOffsetSamples, `${boxClassName} m:[14px]`)],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="shadow-outline-offset"
      intro="Shadow outline offset creates a gap between the box and the outline. The gap is filled by shadow-outline-offset-color, while the outline itself keeps its own shadow-outline-color."
      examplesNote="Examples compare shadow outline offset gap widths while keeping its width and color constant."
      groups={groups}
    />
  );
}

export function ShadowOutlineColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-outline-color:",
      note: "Use shadow-outline-color to tint the outside shadow outline independently from the box fill and shadow layers.",
      samples: [
        shadowSamplesNode(
          "shadow-outline-color-samples",
          [
            { className: "shadow-outline-color:teal-500", sampleClassName: "shadow-outline-width:2 shadow-outline-color:teal-500", children: "teal" },
            { className: "shadow-outline-color:sky-500", sampleClassName: "shadow-outline-width:2 shadow-outline-color:sky-500", children: "sky" },
            { className: "shadow:4x", sampleClassName: "shadow:4x shadow-outline-width:2 shadow-outline-color:teal-500", children: "shadow + outline", surfaceClassName: `${boxClassName} m:[10px]` },
          ],
          shadowOutlineBoxClassName,
        ),
      ],
    },
  ];

  return (
    <ShadowDemoCanvas title="shadow-outline-color" intro="shadow-outline-color tints the shadow outline layer — and shadow layers compose, so a drop shadow and a colored outline can render at once." examplesNote="Examples show outside shadow outline colors and composition with a box-shadow layer." groups={groups} />
  );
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
      title: "inset-shadow-color:",
      note: "Use inset-shadow-color with an inset-shadow scale token; the color is cast inward from the edge.",
      samples: [
        { key: "proof", node: <ShadowColorProofNote token="inset-shadow-color:*" /> },
        shadowSamplesNode(
          "inset-shadow-color-samples",
          [
            { className: "inset-shadow-color:teal-500", sampleClassName: "inset-shadow:3x inset-shadow-color:teal-500", children: "teal" },
            { className: "inset-shadow-color:pink-500", sampleClassName: "inset-shadow:3x inset-shadow-color:pink-500", children: "pink" },
          ],
          wellBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="inset-shadow-color" intro="inset-shadow-color recolors the inward-cast inset shadow layer." examplesNote="Examples show inset shadow color tokens applied to the generated inset-shadow scale." groups={groups} />;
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

export function InsetShadowOutlineColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-shadow-outline-color:",
      note: "Use inset-shadow-outline-color to tint the inside shadow outline independently from outside outlines and shadows.",
      samples: [
        shadowSamplesNode("inset-shadow-outline-color-samples", [
          { className: "inset-shadow-outline-color:teal-500", sampleClassName: "inset-shadow-outline-width:3 inset-shadow-outline-color:teal-500", children: "teal" },
          { className: "inset-shadow-outline-color:jade-500", sampleClassName: "inset-shadow-outline-width:3 inset-shadow-outline-color:jade-500", children: "jade" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="inset-shadow-outline-color" intro="inset-shadow-outline-color tints the shadow outline layer drawn inside the edge." examplesNote="Examples show color tokens applied to the inside shadow outline layer." groups={groups} />;
}

export function ShadowOutlineOffsetColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-outline-offset-color:",
      note: "Use shadow-outline-offset-color with shadow-outline-offset; it fills only the gap between the box and the outside shadow outline.",
      samples: [
        shadowSamplesNode(
          "shadow-outline-offset-color-samples",
          [
            { className: "shadow-outline-offset-color:amber-400", sampleClassName: "shadow-outline-width:2 shadow-outline-color:jade-500 shadow-outline-offset:3 shadow-outline-offset-color:amber-400", children: "amber gap" },
            { className: "shadow-outline-offset-color:sky-300", sampleClassName: "shadow-outline-width:2 shadow-outline-color:jade-500 shadow-outline-offset:3 shadow-outline-offset-color:sky-300", children: "sky gap" },
          ],
          `${boxClassName} m:[10px]`,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="shadow-outline-offset-color" intro="shadow-outline-offset-color fills the offset gap between the box and its shadow outline." examplesNote="Examples show color tokens applied to the offset gap while the outline width and color stay constant." groups={groups} />;
}
