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
// Rings draw outside the box, so give them margin to keep the ring off neighbors.
const ringBoxClassName = `${boxClassName} m:[6px]`;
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
  if (property === "box-shadow-color") return "CSS box-shadow longhand";
  if (property === "shadow-color") return "outer box shadow";
  if (property === "inset-shadow-color") return "inset shadow";
  if (property === "text-shadow-color") return "glyph shadow";
  if (property === "ring-color") return "outside ring";
  if (property === "inset-ring-color") return "inside ring";
  if (property === "ring-offset-color") return "ring offset gap";
  return "";
}

function shadowColorGuidance(property: string, target: string, value: string) {
  const isColorList = property === "box-shadow-color";
  if (value.startsWith("[")) return isColorList ? `Sets a custom comma-separated color list for the ${target}.` : `Sets a custom color for the ${target}.`;
  if (value.startsWith("$")) return isColorList ? `Reads the ${target} color list from a CSS variable.` : `Reads the ${target} color from a CSS variable.`;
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
  if (property === "box-shadow-color") return "";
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
    shadowColorInputRow(property, "[#abc]", "#abc", `Uses a bracketed arbitrary color for the ${target}.`),
    shadowColorInputRow(property, "$value", "var(--value)", `Reads the ${target} from a value-side CSS variable.`),
    shadowColorInputRow(property, "$value|black", "var(--value, black)", `Reads a CSS variable and falls back to black for the ${target}.`),
    shadowColorInputRow(property, "red-500/50", "color-mix(in oklab, var(--color-red-500) 50%, transparent)", `Applies TeaCSS opacity syntax to a palette color for the ${target}.`),
    shadowColorInputRow(property, "current/50", "color-mix(in oklab, currentColor 50%, transparent)", `Applies TeaCSS opacity syntax to currentColor for the ${target}.`),
    shadowColorInputRow(property, "$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", `Applies TeaCSS opacity syntax to a CSS variable color for the ${target}.`),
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
  return (property === "box-shadow" || property === "inset-shadow" || property === "text-shadow") && /^(?:none|px|[1-9]x)$/.test(row.value);
}

function isSupportedShadowValue(row: GeneratedGuidanceRow) {
  if (row.className === "ring" || row.className === "inset-ring") return true;
  if (row.value === "px") return true;
  if (row.value.startsWith("$") || row.value.startsWith("[")) return true;
  if (/^-?\d/.test(row.value) && !/^\d+x$/.test(row.value)) return true;
  return false;
}

const composedBoxShadowCss = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
// Theme layers keep their original color as a fallback, but resolve the override on the sample element.
const outerShadowPxCss = "0 0 0 1px var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const outerShadow1xCss = "0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const insetShadowPxCss = "inset 0 0 0 1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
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
  if (property === "box-shadow") {
    return [
      shadowValueReferenceRow(property, "px", `--T-shadow:${outerShadowPxCss};${composedBoxShadowCss}`, "Uses the subtle 1px perimeter shadow from the theme scale."),
      shadowValueReferenceRow(property, "[0_1px_2px_red]", `--T-shadow:0 1px 2px red;${composedBoxShadowCss}`, "Uses a complete arbitrary outer-shadow layer."),
      shadowValueReferenceRow(property, "$value", `--T-shadow:var(--value);${composedBoxShadowCss}`, "Reads a complete outer-shadow layer from a CSS variable."),
      shadowValueReferenceRow(property, "1x/20", `--T-shadow:${outerShadow1xCss};${composedBoxShadowCss}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Uses the 1x theme shadow with its default black color reduced to 20% opacity."),
      ...globalKeywordValues.map((value) => shadowValueReferenceRow(property, value, `box-shadow:${value};`, cascadeGuidance("box-shadow", value))),
    ];
  }

  if (property === "inset-shadow") {
    return [
      shadowValueReferenceRow(property, "px", `--T-inset-shadow:${insetShadowPxCss};${composedBoxShadowCss}`, "Uses the subtle 1px inset shadow from the theme scale."),
      shadowValueReferenceRow(property, "[inset_0_2px_4px_red]", `--T-inset-shadow:inset 0 2px 4px red;${composedBoxShadowCss}`, "Uses a complete arbitrary inset-shadow layer."),
      shadowValueReferenceRow(property, "$value", `--T-inset-shadow:var(--value);${composedBoxShadowCss}`, "Reads a complete inset-shadow layer from a CSS variable."),
      shadowValueReferenceRow(property, "1x/20", `--T-inset-shadow:${insetShadow1xCss};${composedBoxShadowCss}--T-inset-shadow-color:color-mix(in oklab, #000 20%, transparent);`, "Uses the 1x inset theme shadow with its default black color reduced to 20% opacity."),
      ...globalKeywordValues.map((value) => shadowValueReferenceRow(property, value, `box-shadow:${value};`, cascadeGuidance("box-shadow", value))),
    ];
  }

  if (property === "text-shadow") {
    return [
      shadowValueReferenceRow(property, "[0_1px_2px_red]", "text-shadow:0 1px 2px red;", "Uses a complete arbitrary text-shadow layer."),
      shadowValueReferenceRow(property, "[0_1px_2px_3px_red_inset]", "text-shadow:0 1px 2px 3px red inset;", "Uses the current spread distance and inset text-shadow form."),
      shadowValueReferenceRow(property, "$value", "text-shadow:var(--value);", "Reads a complete text-shadow layer from a CSS variable."),
      shadowValueReferenceRow(property, "2x/30", `text-shadow:${textShadow2xCss};--T-text-shadow-color:color-mix(in oklab, #000 30%, transparent);`, "Uses the 2x text-shadow theme token with its default black color reduced to 30% opacity."),
      ...globalKeywordValues.map((value) => shadowValueReferenceRow(property, value, `text-shadow:${value};`, cascadeGuidance("text-shadow", value))),
    ];
  }

  return [];
}

function ShadowTokenReference({ property }: { property: string }) {
  const generatedRows = rowsForGeneratedGuidance(shadowsTable, property, (value, className) => shadowGuidance(property, value, className));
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
  const isComposedShadowValue = title === "box-shadow" || title === "inset-shadow" || title === "text-shadow";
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

function shadowGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  const colorTarget = shadowColorTarget(property);
  if (colorTarget) return shadowColorGuidance(property, colorTarget, value);

  if (property === "box-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the outer shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px perimeter shadow, suitable for a border-like edge rather than elevation.";
    if (value.startsWith("[")) return "Uses a complete arbitrary outer-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete outer-shadow layer from a CSS variable instead of a theme step.";
    const opacity = value.match(/^([1-9]x)\/(\d{1,3})$/);
    if (opacity) return `Uses elevation step ${opacity[1]} with its default black color reduced to ${opacity[2]}% opacity.`;
    return value === "6x" ? "Uses elevation step 6x, the strongest generated outer shadow." : `Uses elevation step ${value} for an outer shadow.`;
  }
  if (property === "inset-shadow") {
    if (value === "none") return "Uses the theme's transparent none token to clear the inset shadow layer while preserving shadow composition.";
    if (value === "px") return "Uses a sharp 1px inset perimeter shadow to define the inside edge.";
    if (value.startsWith("[")) return "Uses a complete arbitrary inset-shadow layer instead of a theme step.";
    if (value.startsWith("$")) return "Reads a complete inset-shadow layer from a CSS variable instead of a theme step.";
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
  if (property === "box-shadow-offset") {
    if (value === "none") return "Suppresses that shadow layer; the matching color, blur, spread, and position entries have no visible effect.";
    if (value.startsWith("[")) return "Sets a custom offset list, usually horizontal and vertical lengths per shadow layer.";
    if (value.startsWith("$")) return "Reads the shadow offset list from a CSS variable.";
    if (value.startsWith("-")) return `Offsets both axes by ${value}px, pulling the shadow left and upward.`;
    if (value === "0") return "Keeps the shadow centered on the box edge.";
    return `Offsets both axes by ${value}px; use brackets for separate horizontal and vertical lengths.`;
  }
  if (property === "box-shadow-blur") {
    if (value.startsWith("[")) return "Sets a custom comma-separated blur-radius list for layered shadows.";
    if (value.startsWith("$")) return "Reads the blur-radius list from a CSS variable.";
    if (value === "0") return "Leaves the shadow edge sharp.";
    return `Blurs the shadow edge with a ${value}px radius.`;
  }
  if (property === "box-shadow-spread") {
    if (value.startsWith("[")) return "Sets a custom comma-separated spread-distance list for layered shadows.";
    if (value.startsWith("$")) return "Reads the spread-distance list from a CSS variable.";
    if (value.startsWith("-")) return `Contracts the shadow shape by ${value.slice(1)}px.`;
    if (value === "0") return "Keeps the shadow at the offset shape with no spread adjustment.";
    return `Expands the shadow shape by ${value}px before blur is applied.`;
  }
  if (property === "box-shadow-position") {
    if (value === "outset") return "Draws an outer box shadow, as if the box is lifted from the canvas.";
    if (value === "inset") return "Draws an inner shadow, as if the box is recessed into the canvas.";
    if (value.startsWith("[")) return "Sets a custom comma-separated position list for layered outer and inner shadows.";
    if (value.startsWith("$")) return "Reads the shadow position list from a CSS variable.";
  }
  if (property === "ring") return "Bare ring applies the default 1px outside ring. Add ring-color and ring-offset tokens when the ring needs explicit color or separation.";
  if (property === "ring-width") {
    if (className === "ring") return "Bare ring applies the default 1px outside ring.";
    if (value === "px") return "Draws a 1px outside ring.";
    if (value === "0") return "Removes the outside ring width.";
    return `Draws an outside ring ${value}px wide.`;
  }
  if (property === "inset-ring") return "Bare inset-ring applies the default 1px inside ring. Add inset-ring-color when the inner line needs an explicit color.";
  if (property === "inset-ring-width") {
    if (className === "inset-ring") return "Bare inset-ring applies the default 1px inside ring.";
    if (value === "px") return "Draws a 1px inside ring.";
    if (value === "0") return "Removes the inside ring width.";
    return `Draws an inside ring ${value}px wide.`;
  }
  if (property === "ring-offset") {
    if (value === "px") return "Creates a 1px gap between the box and the ring.";
    if (value === "0") return "Removes the gap between the box and the ring.";
    return `Creates a ${value}px gap between the box and the ring.`;
  }
  return `Sets ${property} to ${value}.`;
}

function ShadowColorProofNote({ token }: { token: string }) {
  return <BrowserGatedNote>Computed-style reference: {token} writes a TeaCSS custom property consumed by a generated shadow token; inspect the emitted CSS variables if the browser serializes the composed shadow with fallback colors.</BrowserGatedNote>;
}

const boxShadowSamples = [{ className: "box-shadow:none" }, { className: "box-shadow:1x" }, { className: "box-shadow:2x" }, { className: "box-shadow:3x" }, { className: "box-shadow:4x" }, { className: "box-shadow:5x" }, { className: "box-shadow:6x" }] as const;

const boxShadowColorSamples = [
  { className: "box-shadow-color:red-800", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-spread:0 box-shadow-color:red-800", children: "red" },
  { className: "box-shadow-color:blue-800", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-spread:0 box-shadow-color:blue-800", children: "blue" },
  { className: "box-shadow-color:[red,_blue]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[12px,_12px] box-shadow-spread:0 box-shadow-color:[red,_blue]", children: "layers" },
] as const;

const boxShadowOffsetSamples = [
  { className: "box-shadow-offset:none", sampleClassName: "box-shadow-offset:none box-shadow-blur:12 box-shadow-color:black/35", children: "none" },
  { className: "box-shadow-offset:2", sampleClassName: "box-shadow-offset:2 box-shadow-blur:12 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-offset:-1", sampleClassName: "box-shadow-offset:-1 box-shadow-blur:12 box-shadow-color:black/35", children: "-1" },
  { className: "box-shadow-offset:[12px_6px]", sampleClassName: "box-shadow-offset:[12px_6px] box-shadow-blur:12 box-shadow-color:black/35", children: "x y" },
] as const;

const boxShadowBlurSamples = [
  { className: "box-shadow-blur:0", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:0 box-shadow-color:black/35", children: "sharp" },
  { className: "box-shadow-blur:2", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:2 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-blur:4", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:4 box-shadow-color:black/35", children: "4" },
  { className: "box-shadow-blur:[4px,_8px]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[4px,_8px] box-shadow-color:[red,_blue]", children: "list" },
] as const;

const boxShadowSpreadSamples = [
  { className: "box-shadow-spread:0", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:0 box-shadow-color:black/35", children: "0" },
  { className: "box-shadow-spread:2", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:2 box-shadow-color:black/35", children: "2" },
  { className: "box-shadow-spread:-1", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:10 box-shadow-spread:-1 box-shadow-color:black/35", children: "-1" },
  { className: "box-shadow-spread:[2px,_-1px]", sampleClassName: "box-shadow-offset:[8px_8px,_-8px_8px] box-shadow-blur:[10px,_10px] box-shadow-spread:[2px,_-1px] box-shadow-color:[red,_blue]", children: "list" },
] as const;

const boxShadowPositionSamples = [
  { className: "box-shadow-position:outset", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-color:black/35 box-shadow-position:outset", children: "outset" },
  { className: "box-shadow-position:inset", sampleClassName: "box-shadow-offset:[8px_8px] box-shadow-blur:12 box-shadow-color:black/35 box-shadow-position:inset", children: "inset" },
  { className: "box-shadow-position:[outset,_inset]", sampleClassName: "box-shadow-offset:[8px_8px,_8px_8px] box-shadow-blur:[12px,_12px] box-shadow-color:[black,_red] box-shadow-position:[outset,_inset]", children: "both" },
] as const;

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

const ringWidthSamples = [
  { className: "ring", sampleClassName: "ring ring-color:teal-500" },
  { className: "ring-width:0", sampleClassName: "ring-width:0 ring-color:teal-500" },
  { className: "ring-width:1", sampleClassName: "ring-width:1 ring-color:teal-500" },
  { className: "ring-width:2", sampleClassName: "ring-width:2 ring-color:teal-500" },
  { className: "ring-width:3", sampleClassName: "ring-width:3 ring-color:teal-500" },
  { className: "ring-width:4", sampleClassName: "ring-width:4 ring-color:teal-500" },
  { className: "ring-width:5", sampleClassName: "ring-width:5 ring-color:teal-500" },
  { className: "ring-width:6", sampleClassName: "ring-width:6 ring-color:teal-500" },
  { className: "ring-width:7", sampleClassName: "ring-width:7 ring-color:teal-500" },
  { className: "ring-width:8", sampleClassName: "ring-width:8 ring-color:teal-500" },
  { className: "ring-width:9", sampleClassName: "ring-width:9 ring-color:teal-500" },
] as const;

const insetRingWidthSamples = [
  { className: "inset-ring", sampleClassName: "inset-ring inset-ring-color:pink-500" },
  { className: "inset-ring-width:0", sampleClassName: "inset-ring-width:0 inset-ring-color:pink-500" },
  { className: "inset-ring-width:1", sampleClassName: "inset-ring-width:1 inset-ring-color:pink-500" },
  { className: "inset-ring-width:2", sampleClassName: "inset-ring-width:2 inset-ring-color:pink-500" },
  { className: "inset-ring-width:3", sampleClassName: "inset-ring-width:3 inset-ring-color:pink-500" },
  { className: "inset-ring-width:4", sampleClassName: "inset-ring-width:4 inset-ring-color:pink-500" },
  { className: "inset-ring-width:5", sampleClassName: "inset-ring-width:5 inset-ring-color:pink-500" },
  { className: "inset-ring-width:6", sampleClassName: "inset-ring-width:6 inset-ring-color:pink-500" },
  { className: "inset-ring-width:7", sampleClassName: "inset-ring-width:7 inset-ring-color:pink-500" },
  { className: "inset-ring-width:8", sampleClassName: "inset-ring-width:8 inset-ring-color:pink-500" },
  { className: "inset-ring-width:9", sampleClassName: "inset-ring-width:9 inset-ring-color:pink-500" },
] as const;

const ringOffsetSamples = [
  { className: "ring-offset:0", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:0 ring-offset-color:amber-400" },
  { className: "ring-offset:1", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:1 ring-offset-color:amber-400" },
  { className: "ring-offset:2", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:2 ring-offset-color:amber-400" },
  { className: "ring-offset:3", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400" },
  { className: "ring-offset:4", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:4 ring-offset-color:amber-400" },
  { className: "ring-offset:5", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:5 ring-offset-color:amber-400" },
  { className: "ring-offset:6", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:6 ring-offset-color:amber-400" },
  { className: "ring-offset:7", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:7 ring-offset-color:amber-400" },
  { className: "ring-offset:8", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:8 ring-offset-color:amber-400" },
  { className: "ring-offset:9", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:9 ring-offset-color:amber-400" },
] as const;

// Per-property demos: each renders above its property's reference list,
// illustrating representative values along the scale.

export function BoxShadowDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow:",
      note: "Every generated elevation token is shown as a real box so the scale can be compared at a glance.",
      samples: [shadowSamplesNode("box-shadow-scale", boxShadowSamples, undefined, elevatedShadowGridClassName)],
    },
    {
      title: "shadow color composition",
      note: "A colored shadow uses shadow-color to tint the themed box-shadow layer.",
      samples: [shadowSamplesNode("box-shadow-color-composition", [{ className: "box-shadow:4x shadow-color:teal-700", children: "tinted" }])],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="box-shadow"
      intro="The generated outer box-shadow scale draws outside the box. It runs from none through 1x-6x, and larger steps make the element read as more elevated. Shadow layers compose, so an outer box-shadow can stack with a ring or inset shadow."
      examplesNote="Each row shows the generated elevation scale or a composed color-shadow example."
      groups={groups}
    />
  );
}

export function BoxShadowColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow-color:",
      note: "Use this longhand when you are teaching or composing CSS Borders 4 shadow parts directly. Comma lists line up with the other box-shadow longhands.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="box-shadow-color" value="red" effect="a live rendered effect in browsers that do not implement this longhand" /> }, shadowSamplesNode("box-shadow-color-samples", boxShadowColorSamples)],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="box-shadow-color"
      intro="box-shadow-color is the real CSS longhand for the color list inside box-shadow. It is separate from TeaCSS shadow-color, which only tints the generated theme shadow layer."
      examplesNote="Examples show color tokens, CSS color lists, and browser-gated box-shadow longhand behavior."
      groups={groups}
    />
  );
}

export function BoxShadowOffsetDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow-offset:",
      note: "The offset longhand accepts none, one length, two lengths, or a comma-separated list of those layer entries.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="box-shadow-offset" value="8px 8px" effect="a live rendered effect in browsers that do not implement this longhand" /> }, shadowSamplesNode("box-shadow-offset-samples", boxShadowOffsetSamples)],
    },
  ];

  return (
    <ShadowDemoCanvas
      title="box-shadow-offset"
      intro="box-shadow-offset sets the horizontal and vertical distance for each CSS box-shadow layer. A single length applies to both axes; bracket values can express separate axes or comma-separated layers."
      examplesNote="Examples compare no offset, positive and negative offsets, and bracketed two-axis values."
      groups={groups}
    />
  );
}

export function BoxShadowBlurDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow-blur:",
      note: "Bare numbers become px. Negative bare values are rejected because CSS Borders 4 marks negative blur radii invalid.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="box-shadow-blur" value="12px" effect="a live rendered effect in browsers that do not implement this longhand" /> }, shadowSamplesNode("box-shadow-blur-samples", boxShadowBlurSamples)],
    },
  ];

  return <ShadowDemoCanvas title="box-shadow-blur" intro="box-shadow-blur sets the blur radius for each CSS box-shadow layer. Zero stays sharp, and larger non-negative values soften the edge." examplesNote="Examples compare sharp, soft, and layered blur-radius values." groups={groups} />;
}

export function BoxShadowSpreadDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow-spread:",
      note: "Spread can be negative, and comma-list arbitrary values let layered shadows use different spread distances.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="box-shadow-spread" value="2px" effect="a live rendered effect in browsers that do not implement this longhand" /> }, shadowSamplesNode("box-shadow-spread-samples", boxShadowSpreadSamples)],
    },
  ];

  return <ShadowDemoCanvas title="box-shadow-spread" intro="box-shadow-spread grows or shrinks the shadow shape before blur is applied. Positive values expand the shadow; negative values contract it." examplesNote="Examples compare zero, positive, negative, and layered spread values." groups={groups} />;
}

export function BoxShadowPositionDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "box-shadow-position:",
      note: "Use comma lists when one shadow stack mixes outer and inner layers.",
      samples: [{ key: "support", node: <BrowserGatedCssNote property="box-shadow-position" value="inset" effect="a live rendered effect in browsers that do not implement this longhand" /> }, shadowSamplesNode("box-shadow-position-samples", boxShadowPositionSamples, wellBoxClassName)],
    },
  ];

  return <ShadowDemoCanvas title="box-shadow-position" intro="box-shadow-position chooses whether each CSS box-shadow layer is outside the box or inset inside it. The W3C keywords are outset and inset." examplesNote="Examples compare outer, inner, and mixed-position shadow layers." groups={groups} />;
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

export function RingDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "ring",
      note: "The bare token writes the default outside ring width; the examples show it alone and combined with the rest of the ring family.",
      samples: [
        shadowSamplesNode(
          "ring-samples",
          [
            { className: "ring", children: "ring" },
            { className: "ring ring-color:teal-500", children: "color" },
            { className: "ring ring-color:teal-500 ring-offset:2 ring-offset-color:white", children: "offset", surfaceClassName: `${boxClassName} m:[14px]` },
          ],
          ringBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="ring" intro="Bare ring draws the default 1px outside ring. It is a fast visible focus-ring primitive that composes with ring-color, ring-width, and ring-offset." examplesNote="Examples show the bare ring alone and composed with color and offset tokens." groups={groups} />;
}

export function RingWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "ring / ring-width:",
      note: "Bare ring applies the default 1px outside ring. The samples pair each width with ring-color so the outside ring remains visible, including the zero-width reset.",
      samples: [shadowSamplesNode("ring-width-samples", ringWidthSamples, ringBoxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas title="ring-width" intro="A ring is drawn outside the box through the box-shadow stack. Bare ring is the 1px default, while ring-width: sets an explicit width." examplesNote="Examples compare the outside ring width scale, including the bare 1px form and the zero-width reset." groups={groups} />
  );
}

export function InsetRingWidthDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-ring / inset-ring-width:",
      note: "The samples pair each width with inset-ring-color so the inside ring remains visible.",
      samples: [shadowSamplesNode("inset-ring-width-samples", insetRingWidthSamples, boxClassName)],
    },
  ];

  return (
    <ShadowDemoCanvas title="inset-ring-width" intro="Inset ring is drawn inside the box edge. Bare inset-ring is the 1px default, while inset-ring-width: sets an explicit inner width." examplesNote="Examples compare the inside ring width scale, including the bare 1px form and the zero-width reset." groups={groups} />
  );
}

export function InsetRingDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-ring",
      note: "The bare token writes the default inside ring width; pair it with inset-ring-color for explicit color.",
      samples: [
        shadowSamplesNode("inset-ring-samples", [
          { className: "inset-ring", children: "inset" },
          { className: "inset-ring inset-ring-color:pink-500", children: "color" },
          { className: "inset-ring inset-ring-width:4 inset-ring-color:pink-500", children: "width" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="inset-ring" intro="Bare inset-ring draws the default 1px ring inside the box edge. It is useful when an outside ring would collide with nearby layout." examplesNote="Examples show the bare inset ring alone and composed with color and explicit width tokens." groups={groups} />;
}

export function RingOffsetDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "ring-offset:",
      note: "Each sample keeps the same ring width and color so only the offset gap changes across the generated scale.",
      samples: [shadowSamplesNode("ring-offset-samples", ringOffsetSamples, `${boxClassName} m:[14px]`)],
    },
  ];

  return <ShadowDemoCanvas title="ring-offset" intro="Ring offset creates a gap between the box and the ring. The gap is filled by ring-offset-color, while the ring itself keeps its own ring-color." examplesNote="Examples compare ring offset gap widths while keeping ring width and color constant." groups={groups} />;
}

export function RingColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "ring-color:",
      note: "Use ring-color to tint the outside ring independently from the box fill and shadow layers.",
      samples: [
        shadowSamplesNode(
          "ring-color-samples",
          [
            { className: "ring-color:teal-500", sampleClassName: "ring-width:2 ring-color:teal-500", children: "teal" },
            { className: "ring-color:sky-500", sampleClassName: "ring-width:2 ring-color:sky-500", children: "sky" },
            { className: "box-shadow:4x", sampleClassName: "box-shadow:4x ring-width:2 ring-color:teal-500", children: "shadow + ring", surfaceClassName: `${boxClassName} m:[10px]` },
          ],
          ringBoxClassName,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="ring-color" intro="ring-color tints the ring layer — and shadow layers compose, so a drop shadow and a colored ring can render at once." examplesNote="Examples show outside ring colors and composition with a box-shadow layer." groups={groups} />;
}

export function ShadowColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "shadow-color:",
      note: "Use shadow-color with a box-shadow scale token; the color changes the shadow layer, not the box fill.",
      samples: [
        { key: "proof", node: <ShadowColorProofNote token="shadow-color:*" /> },
        shadowSamplesNode("shadow-color-samples", [
          { className: "shadow-color:teal-700", sampleClassName: "box-shadow:4x shadow-color:teal-700", children: "teal" },
          { className: "shadow-color:sky-600", sampleClassName: "box-shadow:4x shadow-color:sky-600", children: "sky" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="shadow-color" intro="shadow-color recolors the themed box-shadow layer." examplesNote="Examples show theme shadow color tokens applied to a generated box-shadow layer." groups={groups} />;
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

export function InsetRingColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "inset-ring-color:",
      note: "Use inset-ring-color to tint the inside ring independently from outside rings and shadows.",
      samples: [
        shadowSamplesNode("inset-ring-color-samples", [
          { className: "inset-ring-color:teal-500", sampleClassName: "inset-ring-width:3 inset-ring-color:teal-500", children: "teal" },
          { className: "inset-ring-color:jade-500", sampleClassName: "inset-ring-width:3 inset-ring-color:jade-500", children: "jade" },
        ]),
      ],
    },
  ];

  return <ShadowDemoCanvas title="inset-ring-color" intro="inset-ring-color tints the inset-ring layer drawn inside the edge." examplesNote="Examples show color tokens applied to the inside ring layer." groups={groups} />;
}

export function RingOffsetColorDemo() {
  const groups: readonly CoreExampleGroup<ShadowExampleSample>[] = [
    {
      title: "ring-offset-color:",
      note: "Use ring-offset-color with ring-offset; it fills only the gap between the box and the outside ring.",
      samples: [
        shadowSamplesNode(
          "ring-offset-color-samples",
          [
            { className: "ring-offset-color:amber-400", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:amber-400", children: "amber gap" },
            { className: "ring-offset-color:sky-300", sampleClassName: "ring-width:2 ring-color:jade-500 ring-offset:3 ring-offset-color:sky-300", children: "sky gap" },
          ],
          `${boxClassName} m:[10px]`,
        ),
      ],
    },
  ];

  return <ShadowDemoCanvas title="ring-offset-color" intro="ring-offset-color fills the offset gap between the box and its ring." examplesNote="Examples show color tokens applied to the offset gap while ring width and ring color stay constant." groups={groups} />;
}
