import { cssNamedColors } from "@teacss/rule-helpers/constants";
import type { CSSProperties, ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoSampleGrid, LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "../_shared/generatedGuidance";
import { groupPaletteRows } from "../_shared/PaletteReference";
import type { RuleReferenceGroup, RuleReferenceSubgroup } from "../_shared/RuleTokenGallery";
import { StandardGeneratedDemo, StandardGeneratedTokenReference, standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "../_shared/tokenReferenceRows";
import tables from "../_vocab/tables.generated.json";

const box = { padding: "10px 14px", background: "color-mix(in oklab, currentColor 3%, transparent)", display: "inline-block" } as const;
const outlineBox = { minWidth: 96, textAlign: "center", border: "1px solid color-mix(in oklab, currentColor 18%, transparent)", borderRadius: 6, boxSizing: "border-box", margin: 10 } as const;
const surface = { background: "color-mix(in oklab, currentColor 3%, transparent)" } as const;
const bordersTable = { ...tables.borders, ...tables.outlines, ...tables.dividers } as GeneratedVocabTable;

// Three stacked rows, used by the divide-* demos to show borders inserted
// between children.
function Rows() {
  return (
    <>
      <div style={{ padding: 8 }}>row one</div>
      <div style={{ padding: 8 }}>row two</div>
      <div style={{ padding: 8 }}>row three</div>
    </>
  );
}

// A solid gradient source shared by the border-image demos.
const imgSource = "linear-gradient(45deg,#0f766e,#ec4899)";
const nineSliceSourceUrl = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><path fill="#0f766e" d="M0 0h30v30H0z"/><path fill="#14b8a6" d="M30 0h30v30H30z"/><path fill="#ec4899" d="M60 0h30v30H60z"/><path fill="#22d3ee" d="M0 30h30v30H0z"/><path fill="#fbbf24" d="M30 30h30v30H30z"/><path fill="#f472b6" d="M60 30h30v30H60z"/><path fill="#0891b2" d="M0 60h30v30H0z"/><path fill="#a78bfa" d="M30 60h30v30H30z"/><path fill="#7c3aed" d="M60 60h30v30H60z"/></svg>')}`;
const nineSliceSource = `url("${nineSliceSourceUrl}")`;
const borderStyleSamples = [
  { className: "border border-style:solid border-color:pink-500", value: "solid" },
  { className: "border border-style:dashed border-color:pink-500", value: "dashed" },
  { className: "border border-style:dotted border-color:pink-500", value: "dotted" },
  { className: "border border-width:4 border-style:double border-color:pink-500", value: "double" },
  { className: "border border-width:4 border-color:teal-500 border-style:groove", value: "groove" },
  { className: "border border-width:4 border-color:teal-500 border-style:ridge", value: "ridge" },
  { className: "border border-width:4 border-color:teal-500 border-style:inset", value: "inset" },
  { className: "border border-width:4 border-color:teal-500 border-style:outset", value: "outset" },
  { className: "border border-width:4 border-color:teal-500 border-style:hidden", value: "hidden" },
  { className: "border border-width:4 border-color:teal-500 border-style:none", value: "none" },
] as const;
const outlineStyleSamples = [
  { className: "outline outline-style:auto outline-color:pink-500 outline-width:2", value: "auto" },
  { className: "outline outline-style:solid outline-color:pink-500 outline-width:2", value: "solid" },
  { className: "outline outline-style:dashed outline-color:pink-500 outline-width:2", value: "dashed" },
  { className: "outline outline-style:dotted outline-color:pink-500 outline-width:2", value: "dotted" },
  { className: "outline outline-style:double outline-color:pink-500 outline-width:4", value: "double" },
  { className: "outline outline-style:groove outline-color:pink-500 outline-width:4", value: "groove" },
  { className: "outline outline-style:ridge outline-color:pink-500 outline-width:4", value: "ridge" },
  { className: "outline outline-style:inset outline-color:pink-500 outline-width:4", value: "inset" },
  { className: "outline outline-style:outset outline-color:pink-500 outline-width:4", value: "outset" },
  { className: "outline outline-style:none outline-color:pink-500 outline-width:2", value: "none" },
] as const;

type BorderSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function BorderSamples({ samples, sampleStyle = box }: { samples: readonly BorderSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div style={demoSampleGrid}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div className={sample.sampleClassName ?? sample.className} style={{ ...sampleStyle, ...sample.style }}>
            {sample.children ?? tokenValueFromClassName(sample.className)}
          </div>
        </LabeledSample>
      ))}
    </div>
  );
}

function lineStyleGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value === "auto") return "Lets the browser choose the outline style, commonly used for focus rings.";
  if (value === "solid") return "Draws one continuous border line.";
  if (value === "dashed") return "Draws a line made of short dash segments.";
  if (value === "dotted") return "Draws a line made of round dots.";
  if (value === "double") return property === "outline-style" ? "Draws two parallel outline lines." : "Draws two parallel border lines; use a wider border so both lines are visible.";
  if (value === "groove") return "Draws a carved-looking 3D line whose highlight depends on border color.";
  if (value === "ridge") return "Draws a raised-looking 3D line, the inverse of groove.";
  if (value === "inset") return "Makes the box look pressed into the page.";
  if (value === "outset") return "Makes the box look raised out of the page.";
  if (value === "hidden") return "Hides the border line and wins conflict resolution in collapsed table borders.";
  if (value === "none") return "Removes the border line; the used border width behaves as 0.";
  return `Sets ${property} to ${value}.`;
}

function borderTarget(className: string, suffix: string) {
  const token = className.includes(":") ? className.slice(0, className.indexOf(":")) : className;
  const prefix = token.endsWith(suffix) ? token.slice(0, -suffix.length) : token;
  const key = prefix.replace(/^border-/, "");
  if (key === "" || token === "border") return "all edges";
  if (key === "t") return "the top edge";
  if (key === "r") return "the right edge";
  if (key === "b") return "the bottom edge";
  if (key === "l") return "the left edge";
  if (key === "x") return "the inline axis edges";
  if (key === "y") return "the block axis edges";
  if (key === "s") return "the inline-start edge";
  if (key === "e") return "the inline-end edge";
  if (key === "u") return "the block-start edge";
  if (key === "n") return "the block-end edge";
  return "the matching edge";
}

function colorGuidance(target: string, value: string) {
  if (value === "transparent") return `Makes ${target} transparent.`;
  if (value === "current") return `Uses currentColor for ${target}, so the line follows the element text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for ${target}.`;
  return `Uses the ${value} palette color for ${target}.`;
}

function borderWidthGuidance(value: string, className: string) {
  const target = borderTarget(className, "-width");
  if (!className.includes(":")) return `Bare shorthand: turns on a 1px solid border on ${target}.`;
  if (value === "0") return `Removes the visible border width from ${target}.`;
  const width = value === "px" ? "1px" : `${value}px`;
  return `Sets ${target} border width to ${width}; pair it with border or border-style so the line is visible.`;
}

function outlineWidthGuidance(value: string, className: string) {
  if (!className.includes(":")) return "Bare shorthand: turns on a 1px solid outline around the element.";
  if (value === "0") return "Removes the visible outline width.";
  const width = value === "px" ? "1px" : `${value}px`;
  return `Sets the outline width to ${width}; pair it with outline or outline-style so the outline is visible.`;
}

function outlineOffsetGuidance(value: string) {
  const offset = value === "px" ? "1px" : `${value}px`;
  if (value === "0") return "Keeps the outline tight against the border edge.";
  return `Moves the outline ${offset} away from the border edge.`;
}

function divideWidthGuidance(value: string, className: string) {
  const axis = className.startsWith("divide-x-width:") ? "vertical dividers between inline children" : "horizontal dividers between stacked children";
  if (value === "0") return `Removes ${axis}.`;
  const width = value === "px" ? "1px" : `${value}px`;
  return `Sets ${axis} to ${width}.`;
}

const radiusCssProperties: Record<string, string> = {
  radius: "border-radius",
  "radius-t": "border-top-left-radius + border-top-right-radius",
  "radius-r": "border-top-right-radius + border-bottom-right-radius",
  "radius-b": "border-bottom-right-radius + border-bottom-left-radius",
  "radius-l": "border-top-left-radius + border-bottom-left-radius",
  "radius-s": "border-start-start-radius + border-end-start-radius",
  "radius-e": "border-start-end-radius + border-end-end-radius",
  "radius-u": "border-start-start-radius + border-start-end-radius",
  "radius-n": "border-end-start-radius + border-end-end-radius",
  "radius-tl": "border-top-left-radius",
  "radius-tr": "border-top-right-radius",
  "radius-br": "border-bottom-right-radius",
  "radius-bl": "border-bottom-left-radius",
  "radius-ss": "border-start-start-radius",
  "radius-se": "border-start-end-radius",
  "radius-es": "border-end-start-radius",
  "radius-ee": "border-end-end-radius",
};
const radiusPrefixes = Object.keys(radiusCssProperties);
const radiusGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-radius", (value, className) => borderGuidance("border-radius", value, className));
const borderRadiusExampleBaseClassName = "border-width:2 border-style:solid border-color:teal-500";
const borderRadiusExamplesNote = "Each example focuses on one radius authoring form: all corners, physical side shorthands, logical side shorthands, physical corners, logical corners, and supported value forms.";
const borderRadiusReferenceNote = "Complete list of theme radius tokens, supported TeaCSS forms, directional radius prefixes, emitted corner properties, and global keywords. Open when you need the full generated surface.";
const borderRadiusSourceHint = "radius:[10px_20px/16px_32px]";

function radiusCssProperty(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  return radiusCssProperties[token] ?? "border-radius";
}

function radiusPrefix(className: string) {
  return className.slice(0, className.indexOf(":"));
}

function radiusTarget(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  const key = token.replace(/^radius-?/, "");
  if (key === "") return "all corners";
  if (key === "t") return "the top corner pair";
  if (key === "r") return "the right corner pair";
  if (key === "b") return "the bottom corner pair";
  if (key === "l") return "the left corner pair";
  if (key === "s") return "the inline-start logical corner pair";
  if (key === "e") return "the inline-end logical corner pair";
  if (key === "u") return "the block-start logical corner pair";
  if (key === "n") return "the block-end logical corner pair";
  if (key === "tl") return "the top-left corner";
  if (key === "tr") return "the top-right corner";
  if (key === "bl") return "the bottom-left corner";
  if (key === "br") return "the bottom-right corner";
  if (key === "ss") return "the start-start logical corner";
  if (key === "se") return "the start-end logical corner";
  if (key === "es") return "the end-start logical corner";
  if (key === "ee") return "the end-end logical corner";
  return `the ${key.replaceAll("-", " ")} logical corner`;
}

function isRadiusSideShorthand(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  return /^radius-(?:t|r|b|l|s|e|u|n)$/.test(token);
}

function isRadiusThemeRow(row: GeneratedGuidanceRow) {
  return row.css?.includes("var(--radius-") ?? false;
}

function radiusReferenceSections(rows: readonly GeneratedGuidanceRow[]): RuleReferenceSubgroup[] {
  return radiusPrefixes
    .map((prefix) => {
      const sectionRows = rows.filter((row) => radiusPrefix(row.className) === prefix);
      return {
        title: radiusCssProperties[prefix],
        dataValue: prefix,
        rows: referenceRows(sectionRows),
      };
    })
    .filter((section) => section.rows.length > 0);
}

function BorderRadiusTokenReference() {
  const themeRows = radiusGuidanceRows.filter(isRadiusThemeRow);
  const globalRows = radiusGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));
  const supportedRows = radiusGuidanceRows.filter((row) => !isRadiusThemeRow(row) && !isGlobalKeywordValue(row.value));
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.themeTokens,
      dataValue: "theme-tokens",
      rows: [],
      sections: radiusReferenceSections(themeRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: [],
      sections: radiusReferenceSections(supportedRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: [],
      sections: radiusReferenceSections(globalRows),
    },
  ];

  return <TokenReferenceGroups groups={groups} anchorPrefix="border-radius" groupDataAttribute="data-family" />;
}

function radiusSample(className: string, children?: ReactNode, style?: CSSProperties): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `${className} ${borderRadiusExampleBaseClassName}`,
    style,
  };
}

const borderRadiusExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "All corners",
    note: "radius:* writes border-radius for every corner. Use none for square corners, scale tokens for normal rounding, and full for pill ends.",
    samples: [radiusSample("radius:none", "none"), radiusSample("radius:1x", "1x"), radiusSample("radius:3x", "3x"), radiusSample("radius:full", "pill")],
  },
  {
    title: "Physical side shorthands",
    note: "radius-t:, radius-r:, radius-b:, and radius-l: expand to the two browser-supported corner longhands on that physical side.",
    samples: [radiusSample("radius-t:4x", "top"), radiusSample("radius-r:4x", "right"), radiusSample("radius-b:4x", "bottom"), radiusSample("radius-l:4x", "left")],
  },
  {
    title: "Logical side shorthands",
    note: "radius-s:, radius-e:, radius-u:, and radius-n: expand to the two logical corner longhands on that inline or block side.",
    samples: [radiusSample("radius-s:4x", "inline start"), radiusSample("radius-e:4x", "inline end"), radiusSample("radius-u:4x", "block start"), radiusSample("radius-n:4x", "block end")],
  },
  {
    title: "Physical corners",
    note: "Physical corner tokens target one concrete corner. Combine them when opposite or adjacent corners need different rounding.",
    samples: [radiusSample("radius-tl:4x", "top left"), radiusSample("radius-tr:4x", "top right"), radiusSample("radius-br:4x", "bottom right"), radiusSample("radius-bl:4x", "bottom left")],
  },
  {
    title: "Logical corners",
    note: "Logical corner tokens use CSS logical corner pairs: ss, se, es, and ee for start-start, start-end, end-start, and end-end.",
    samples: [radiusSample("radius-ss:4x", "start start"), radiusSample("radius-se:4x", "start end"), radiusSample("radius-es:4x", "end start"), radiusSample("radius-ee:4x", "end end")],
  },
  {
    title: "Supported value forms",
    note: "The all-corner shorthand accepts CSS slash syntax, side shorthands split paired horizontal and vertical radii across their two corners, and a single corner uses a space-separated horizontal/vertical pair.",
    samples: [radiusSample("radius:[10px_20px/16px_32px]", "all corners"), radiusSample("radius-u:[10px_28px/16px_32px]", "side pair"), radiusSample("radius-tl:[10px_16px]", "single corner"), radiusSample("radius:$edgeRadius", "variable")],
  },
];

function BorderRadiusExamplesSection() {
  return <CoreExampleGroups groups={borderRadiusExampleGroups} listAttribute="data-borderradius-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-borderradius-example-row" sourceHint={borderRadiusSourceHint} />;
}

const cornerShapeExampleBaseClassName = "radius:4x border-width:4 border-style:solid border-color:teal-500";
const cornerShapeExampleSampleStyle = { ...box, minWidth: 120, textAlign: "center" } as const;
const cornerShapeExamplesNote = "Each example focuses on one corner-shape authoring form: all corners, physical side shorthands, logical side shorthands, physical corners, logical corners, and supported value forms.";
const cornerShapeSourceHint = "corner-shape:[round_scoop_bevel_notch] corner-t-shape:[scoop_notch] corner-s-shape:bevel corner-e-shape:[squircle_square] corner-tl-shape:superellipse(2)";

function cornerShapeSample(className: string, children?: ReactNode, style?: CSSProperties): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `${cornerShapeExampleBaseClassName} ${className}`,
    style,
  };
}

function CornerShapeSamples({ samples }: { samples: readonly BorderSample[] }) {
  return <BorderSamples samples={samples} sampleStyle={cornerShapeExampleSampleStyle} />;
}

const cornerShapeExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "All corners",
    note: "corner-shape:* writes the W3C corner-shape property for every corner. A nonzero radius makes the selected curve visible.",
    samples: [cornerShapeSample("corner-shape:round", "round"), cornerShapeSample("corner-shape:bevel", "bevel"), cornerShapeSample("corner-shape:scoop", "scoop"), cornerShapeSample("corner-shape:notch", "notch")],
  },
  {
    title: "Physical side shorthands",
    note: "corner-t-shape:, corner-r-shape:, corner-b-shape:, and corner-l-shape: target the two corners on a physical side.",
    samples: [cornerShapeSample("corner-t-shape:[scoop_notch]", "top pair"), cornerShapeSample("corner-r-shape:bevel", "right pair"), cornerShapeSample("corner-b-shape:scoop", "bottom pair"), cornerShapeSample("corner-l-shape:notch", "left pair")],
  },
  {
    title: "Logical side shorthands",
    note: "corner-s-shape:, corner-e-shape:, corner-u-shape:, and corner-n-shape: target inline-start, inline-end, block-start, and block-end corner pairs.",
    samples: [cornerShapeSample("corner-s-shape:bevel", "inline start"), cornerShapeSample("corner-e-shape:[squircle_square]", "inline end"), cornerShapeSample("corner-u-shape:notch", "block start"), cornerShapeSample("corner-n-shape:scoop", "block end")],
  },
  {
    title: "Physical corners",
    note: "Physical corner shape tokens target one concrete corner using tl, tr, br, and bl.",
    samples: [cornerShapeSample("corner-tl-shape:superellipse(2)", "top left"), cornerShapeSample("corner-tr-shape:scoop", "top right"), cornerShapeSample("corner-br-shape:notch", "bottom right"), cornerShapeSample("corner-bl-shape:bevel", "bottom left")],
  },
  {
    title: "Logical corners",
    note: "Logical single-corner tokens use ss, se, es, and ee for start-start, start-end, end-start, and end-end.",
    samples: [cornerShapeSample("corner-ss-shape:bevel", "start start"), cornerShapeSample("corner-se-shape:scoop", "start end"), cornerShapeSample("corner-es-shape:notch", "end start"), cornerShapeSample("corner-ee-shape:squircle", "end end")],
  },
  {
    title: "Supported value forms",
    note: "corner-shape accepts bracketed multi-value forms, superellipse(), CSS variables, and global cascade keywords.",
    samples: [
      cornerShapeSample("corner-shape:[round_scoop_bevel_notch]", "four values"),
      cornerShapeSample("corner-t-shape:[scoop_notch]", "side pair"),
      cornerShapeSample("corner-tl-shape:superellipse(2)", "superellipse"),
      cornerShapeSample("corner-ss-shape:$cornerShape", "variable", { "--cornerShape": "bevel" } as CSSProperties),
    ],
  },
];

function CornerShapeExamplesSection() {
  return <CoreExampleGroups groups={cornerShapeExampleGroups} listAttribute="data-cornershape-example-list" renderSamples={(group) => <CornerShapeSamples samples={group.samples} />} rowAttribute="data-cornershape-example-row" sourceHint={cornerShapeSourceHint} />;
}

const cornerShapeGuidanceRows = rowsForGeneratedGuidance(bordersTable, "corner-shape", (value, className) => borderGuidance("corner-shape", value, className));
const cornerShapeReferenceNote = "CSS corner-shape keywords, TeaCSS-supported forms, directional shape prefixes, and global keywords. Open when you need the full generated surface.";

function CornerShapeTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="borders-corner-shape" property="corner-shape" rows={cornerShapeGuidanceRows} />;
}

const cornerExampleBaseClassName = "border-width:4 border-style:solid border-color:teal-500";
const cornerExampleSampleStyle = { ...box, minWidth: 140, textAlign: "center" } as const;
const cornerExamplesNote = "Each example focuses on one corner authoring form: all corners, physical side shorthands, logical side shorthands, physical corners, logical corners, and supported value forms.";
const cornerSourceHint =
  "corner:none corner:2x corner:[14px_bevel] corner:[14px_scoop] corner:[14px_notch] corner-t:[10px_26px_scoop_notch] corner-r:[14px_bevel] corner-b:[14px_scoop] corner-l:[14px_notch] corner-s:[14px_bevel] corner-e:[14px_scoop] corner-u:[14px_notch] corner-n:2x corner-tl:[18px_superellipse(2)] corner-tr:[14px_scoop] corner-br:[14px_notch] corner-bl:[14px_bevel] corner-ss:[14px_bevel] corner-se:[18px_superellipse(2)] corner-es:[14px_scoop] corner-ee:[14px_notch] corner:$corner radius:[14px] radius-t:[10px_26px] radius-r:[14px] radius-b:[14px] radius-l:[14px] radius-s:[14px] radius-e:[14px] radius-u:[14px] radius-n:2x radius-tl:[18px] radius-tr:[14px] radius-br:[14px] radius-bl:[14px] radius-ss:[14px] radius-se:[18px] radius-es:[14px] radius-ee:[14px]";
const cornerShapeValueTokens = new Set(["round", "scoop", "bevel", "notch", "square", "squircle"]);

function cornerRadiusFallbackValue(value: string) {
  if (value === "none" || value.startsWith("$") || !value.startsWith("[")) return value;

  const radiusParts: string[] = [];
  for (const part of value.slice(1, -1).split("_")) {
    if (cornerShapeValueTokens.has(part) || part.startsWith("superellipse(")) break;
    radiusParts.push(part);
  }

  return radiusParts.length ? `[${radiusParts.join("_")}]` : "";
}

function cornerRadiusFallbackClassName(className: string) {
  const colonIndex = className.indexOf(":");
  if (colonIndex === -1) return "";

  const prefix = className.slice(0, colonIndex);
  const radiusPrefix = prefix === "corner" ? "radius" : prefix.replace(/^corner-/, "radius-");
  const radiusValue = cornerRadiusFallbackValue(className.slice(colonIndex + 1));
  return radiusValue ? `${radiusPrefix}:${radiusValue}` : "";
}

function cornerSample(className: string, children?: ReactNode, style?: CSSProperties, fallbackClassName = cornerRadiusFallbackClassName(className)): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: [cornerExampleBaseClassName, fallbackClassName, className].filter(Boolean).join(" "),
    style,
  };
}

function CornerSamples({ samples }: { samples: readonly BorderSample[] }) {
  return <BorderSamples samples={samples} sampleStyle={cornerExampleSampleStyle} />;
}

const cornerExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "All corners",
    note: "corner:* writes the W3C corner shorthand for every corner. Use a radius value alone for round corners, or pair radius and shape in bracket syntax.",
    samples: [cornerSample("corner:2x", "radius scale"), cornerSample("corner:[14px_bevel]", "bevel"), cornerSample("corner:[14px_scoop]", "scoop"), cornerSample("corner:[14px_notch]", "notch")],
  },
  {
    title: "Physical side shorthands",
    note: "corner-t:, corner-r:, corner-b:, and corner-l: target the two corners on a physical side.",
    samples: [cornerSample("corner-t:[10px_26px_scoop_notch]", "top pair"), cornerSample("corner-r:[14px_bevel]", "right pair"), cornerSample("corner-b:[14px_scoop]", "bottom pair"), cornerSample("corner-l:[14px_notch]", "left pair")],
  },
  {
    title: "Logical side shorthands",
    note: "corner-s:, corner-e:, corner-u:, and corner-n: target inline-start, inline-end, block-start, and block-end corner pairs.",
    samples: [cornerSample("corner-s:[14px_bevel]", "inline start"), cornerSample("corner-e:[14px_scoop]", "inline end"), cornerSample("corner-u:[14px_notch]", "block start"), cornerSample("corner-n:2x", "block end")],
  },
  {
    title: "Physical corners",
    note: "Physical corner tokens target one concrete corner using tl, tr, br, and bl.",
    samples: [cornerSample("corner-tl:[18px_superellipse(2)]", "top left"), cornerSample("corner-tr:[14px_scoop]", "top right"), cornerSample("corner-br:[14px_notch]", "bottom right"), cornerSample("corner-bl:[14px_bevel]", "bottom left")],
  },
  {
    title: "Logical corners",
    note: "Logical single-corner tokens use ss, se, es, and ee for start-start, start-end, end-start, and end-end.",
    samples: [cornerSample("corner-ss:[14px_bevel]", "start start"), cornerSample("corner-se:[18px_superellipse(2)]", "start end"), cornerSample("corner-es:[14px_scoop]", "end start"), cornerSample("corner-ee:[14px_notch]", "end end")],
  },
  {
    title: "Supported value forms",
    note: "corner accepts none, radius scale tokens, bracketed radius-plus-shape values, CSS variables, and global cascade keywords.",
    samples: [cornerSample("corner:none", "none"), cornerSample("corner:2x", "scale"), cornerSample("corner:[14px_bevel]", "bracket"), cornerSample("corner:$corner", "variable", { "--corner": "14px bevel", "--cornerRadius": "14px" } as CSSProperties, "radius:$cornerRadius")],
  },
];

function CornerExamplesSection() {
  return <CoreExampleGroups groups={cornerExampleGroups} listAttribute="data-corner-example-list" renderSamples={(group) => <CornerSamples samples={group.samples} />} rowAttribute="data-corner-example-row" sourceHint={cornerSourceHint} />;
}

const cornerGuidanceRows = rowsForGeneratedGuidance(bordersTable, "corner", (value, className) => borderGuidance("corner", value, className));
const cornerReferenceNote = "Radius values, corner shape keywords, TeaCSS-supported forms, directional corner prefixes, and global keywords. Open when you need the full generated surface.";

function CornerTokenReference() {
  return <StandardGeneratedTokenReference anchorPrefix="borders-corner" property="corner" rows={cornerGuidanceRows} />;
}

function borderRadiusGuidance(value: string, className: string) {
  const target = radiusTarget(className);
  const sideShorthand = isRadiusSideShorthand(className);
  const cascade = cascadeGuidance(radiusCssProperty(className), value);
  if (cascade) return cascade;
  if (value === "none") return `Removes rounding from ${target}.`;
  if (value === "full") return `Uses a full pill radius on ${target}.`;
  if (sideShorthand) {
    if (value.startsWith("[") && value.includes("/")) return `Sets ${target} with slash syntax, so each owned corner can have separate horizontal and vertical radii.`;
    if (value.startsWith("[") && value.includes("_")) return `Sets ${target}; the two values map to the two corners on that side.`;
    if (value.startsWith("$")) return `Uses a custom property for ${target}.`;
    return `Uses radius scale ${value} on ${target} and emits both supported corner longhands.`;
  }
  return `Uses radius scale ${value} on ${target}.`;
}

function cornerTarget(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  const key = token.replace(/^corner-?/, "").replace(/-shape$/, "");
  if (key === "") return "all corners";
  if (key === "top" || key === "t") return "the top corners";
  if (key === "right" || key === "r") return "the right corners";
  if (key === "bottom" || key === "b") return "the bottom corners";
  if (key === "left" || key === "l") return "the left corners";
  if (key === "block-start" || key === "u") return "the block-start corners";
  if (key === "block-end" || key === "n") return "the block-end corners";
  if (key === "inline-start" || key === "s") return "the inline-start corners";
  if (key === "inline-end" || key === "e") return "the inline-end corners";
  if (key === "top-left" || key === "tl") return "the top-left corner";
  if (key === "top-right" || key === "tr") return "the top-right corner";
  if (key === "bottom-right" || key === "br") return "the bottom-right corner";
  if (key === "bottom-left" || key === "bl") return "the bottom-left corner";
  if (key === "ss") return "the start-start logical corner";
  if (key === "se") return "the start-end logical corner";
  if (key === "es") return "the end-start logical corner";
  if (key === "ee") return "the end-end logical corner";
  return `the ${key.replaceAll("-", " ")} corner`;
}

function cornerShapeGuidance(value: string, className: string) {
  const token = className.slice(0, className.indexOf(":"));
  const cascade = cascadeGuidance(token, value);
  if (cascade) return cascade;
  const target = cornerTarget(className);
  if (value.startsWith("$")) return `Uses a custom property to choose the corner shape for ${target}.`;
  if (value.startsWith("[") && value.includes("_")) return `Sets separate W3C corner-shape values for ${target}.`;
  if (value.includes("superellipse")) return `Uses a custom superellipse curve for ${target}.`;
  if (value === "round") return `Keeps the normal rounded ellipse curve for ${target}.`;
  if (value === "bevel") return `Cuts ${target} with a straight diagonal bevel.`;
  if (value === "notch") return `Cuts a concave right-angle notch into ${target}.`;
  if (value === "scoop") return `Cuts a concave curved scoop into ${target}.`;
  if (value === "square") return `Uses a square curve inside the radius area for ${target}.`;
  if (value === "squircle") return `Uses a squircle curve between round and square for ${target}.`;
  return `Sets the corner shape for ${target} to ${value}.`;
}

function cornerShorthandGuidance(value: string, className: string) {
  const token = className.slice(0, className.indexOf(":"));
  const cascade = cascadeGuidance(token, value);
  if (cascade) return cascade;
  const target = cornerTarget(className);
  if (value === "none") return `Sets the radius part of ${target} to 0px.`;
  if (value.startsWith("[") && value.includes("_")) return `Sets radius and corner-shape together for ${target}.`;
  if (value.startsWith("$")) return `Uses a custom property for the full corner shorthand on ${target}.`;
  if (["round", "scoop", "bevel", "notch", "square", "squircle"].includes(value)) return cornerShapeGuidance(value, className);
  return `Uses radius scale ${value} in the corner shorthand for ${target}.`;
}

function borderShapeGuidance(value: string) {
  const cascade = cascadeGuidance("border-shape", value);
  if (cascade) return cascade;
  if (value === "none") return "Uses the normal rectangular border path.";
  if (value.startsWith("$")) return "Uses a custom property for the border-shape path.";
  if (value.includes(",")) return "Draws the border between two explicit basic-shape paths.";
  return "Draws the border along one explicit CSS basic shape.";
}

function borderImageGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "border-image-source") {
    if (value === "none") return "Clears the border image source so the normal border color paints instead.";
    return "Uses the bracketed CSS image value as the border-image source.";
  }
  if (property === "border-image-slice") {
    if (value.includes("fill")) return "Slices the source image and also paints the center region.";
    return `Slices the source image at ${value} to create corner and edge regions.`;
  }
  if (property === "border-image-width") return `Sets the painted border-image band width to ${value}.`;
  if (property === "border-image-outset") return `Pushes the painted border image outward by ${value}.`;
  if (property === "border-image") return "Uses a complete border-image shorthand: source, slice, and optional repeat in one token.";
  return `Sets ${property} to ${value}.`;
}

function borderRepeatGuidance(value: string) {
  const cascade = cascadeGuidance("border-image-repeat", value);
  if (cascade) return cascade;
  if (value === "stretch") return "Stretches each border-image slice until it fills the edge.";
  if (value === "repeat") return "Tiles the border-image slices along the edge and clips partial tiles.";
  if (value === "round") return "Tiles whole border-image slices and scales them so they fit exactly.";
  if (value === "space") return "Distributes leftover space between whole border-image tiles.";
  return `Sets border-image-repeat to ${value}.`;
}

function borderGuidance(property: string, value: string, className: string) {
  if (property === "border") return `Bare shorthand: turns on a 1px solid border on ${borderTarget(className, "-width")}.`;
  if (property === "border-width") return borderWidthGuidance(value, className);
  if (property === "border-color") return colorGuidance(`${borderTarget(className, "-color")} border line`, value);
  if (property === "border-radius") return borderRadiusGuidance(value, className);
  if (property === "corner-shape") return cornerShapeGuidance(value, className);
  if (property === "corner") return cornerShorthandGuidance(value, className);
  if (property === "border-shape") return borderShapeGuidance(value);
  if (property === "outline") return "Bare shorthand: turns on a 1px solid outline around the element without changing layout size.";
  if (property === "outline-width") return outlineWidthGuidance(value, className);
  if (property === "outline-color") return colorGuidance("the outline line", value);
  if (property === "outline-offset") return outlineOffsetGuidance(value);
  if (property === "divide-width") return divideWidthGuidance(value, className);
  if (property === "border-repeat") return borderRepeatGuidance(value);
  if (property === "border-style" || property === "outline-style" || property === "divide-style") return lineStyleGuidance(property, value);
  if (property === "divide-color") return colorGuidance("the divider lines", value);
  if (property.startsWith("border-image")) return borderImageGuidance(property, value);
  return `Sets ${property} to ${value}.`;
}

function BorderCanvas({ title, intro, property, label, note, exampleTitleForSection, children }: { title: string; intro: ReactNode; property: string; label: ReactNode; note: ReactNode; exampleTitleForSection?: (label: string, index: number) => ReactNode; children: ReactNode }) {
  return (
    <StandardGeneratedDemo anchorPrefix={`borders-${property}`} exampleTitleForSection={exampleTitleForSection} guidance={(value, className) => borderGuidance(property, value, className)} intro={intro} label={label} note={note} property={property} splitDemoSections table={bordersTable} title={title}>
      {children}
    </StandardGeneratedDemo>
  );
}

function borderColorInputRow(prefix: string, property: string, value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return {
    className: `${prefix}:${value}`,
    css: `${property}:${cssValue};`,
    guidance,
    value,
  };
}

function cssPropertyFromRow(row: GeneratedGuidanceRow) {
  const properties =
    row.css
      ?.split(";")
      .map((declaration) => declaration.trim())
      .filter(Boolean)
      .map((declaration) => declaration.match(/^([^:;]+):/)?.[1] ?? "")
      .filter(Boolean) ?? [];
  return properties.length ? properties.join(" + ") : undefined;
}

function cssPropertyReferenceSections(rows: readonly GeneratedGuidanceRow[]): RuleReferenceSubgroup[] {
  const grouped = new Map<string, GeneratedGuidanceRow[]>();

  for (const row of rows) {
    const property = cssPropertyFromRow(row);
    if (!property) continue;
    const propertyRows = grouped.get(property);
    if (propertyRows) propertyRows.push(row);
    else grouped.set(property, [row]);
  }

  return Array.from(grouped, ([property, propertyRows]) => ({
    title: property,
    dataValue: property,
    rows: referenceRows(propertyRows),
  }));
}

function cssPropertyReferenceGroup(title: string, dataValue: string, rows: readonly GeneratedGuidanceRow[]): RuleReferenceGroup | null {
  if (!rows.length) return null;
  return {
    title,
    dataValue,
    rows: [],
    sections: cssPropertyReferenceSections(rows),
  };
}

function cssPropertyReferenceGroups(anchorPrefix: string, groups: readonly (RuleReferenceGroup | null)[]) {
  return <TokenReferenceGroups anchorPrefix={anchorPrefix} groupDataAttribute="data-family" groups={groups.filter((group): group is RuleReferenceGroup => group != null)} />;
}

const borderReferenceRow = standardGeneratedReferenceRow;

function borderInputRow(prefix: string, property: string, value: string, cssValue: string, guidance: ReactNode): GeneratedGuidanceRow {
  return borderReferenceRow(`${prefix}:${value}`, `${property}:${cssValue};`, guidance);
}

const borderGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border", (value, className) => borderGuidance("border", value, className));
const borderSupportedRows = withAdditionalRows(borderGuidanceRows, [
  borderReferenceRow("border:[2px_solid_#0f766e]", "border:2px solid #0f766e;", "Uses bracket syntax for a complete CSS border shorthand."),
  borderReferenceRow("border:$value", "border:var(--value);", "Reads the complete border shorthand from a value-side CSS variable."),
  borderReferenceRow("border:$value|2px_solid_#0f766e", "border:var(--value, 2px solid #0f766e);", "Reads a CSS variable and falls back to a complete border shorthand when the variable is unset."),
  borderReferenceRow("border-a:[2px_solid_#0f766e]", "border-inline:2px solid #0f766e;", "Uses bracket syntax for the logical inline-axis border shorthand."),
  borderReferenceRow("border-u:$value", "border-block-start:var(--value);", "Reads a logical block-start border shorthand from a value-side CSS variable."),
]);
const borderGlobalRows = globalKeywordValues.map((value) => borderInputRow("border", "border", value, value, cascadeGuidance("border", value)));

function BorderTokenReference() {
  return cssPropertyReferenceGroups("border", [cssPropertyReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", borderSupportedRows), cssPropertyReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", borderGlobalRows)]);
}

const borderWidthGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-width", (value, className) => borderGuidance("border-width", value, className));
const borderWidthSupportedRows = withAdditionalRows(borderWidthGuidanceRows, [
  borderInputRow("border-width", "border-width", "[3px]", "3px", "Uses bracket syntax for an exact border width."),
  borderInputRow("border-width", "border-width", "$value", "var(--value)", "Reads border-width from a value-side CSS variable."),
  borderInputRow("border-width", "border-width", "$value|3px", "var(--value, 3px)", "Reads a CSS variable and falls back to 3px when the variable is unset."),
  borderInputRow("border-a-width", "border-inline-width", "[3px]", "3px", "Uses bracket syntax for an exact logical inline-axis border width."),
  borderInputRow("border-u-width", "border-block-start-width", "$value", "var(--value)", "Reads a logical block-start border width from a value-side CSS variable."),
]);
const borderWidthGlobalRows = globalKeywordValues.map((value) => borderInputRow("border-width", "border-width", value, value, cascadeGuidance("border-width", value)));

function BorderWidthTokenReference() {
  return cssPropertyReferenceGroups("border-width", [cssPropertyReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", borderWidthSupportedRows), cssPropertyReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", borderWidthGlobalRows)]);
}

const borderStyleGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-style", (value, className) => borderGuidance("border-style", value, className));
const borderStyleCssKeywordRows = borderStyleGuidanceRows.filter((row) => !isGlobalKeywordValue(row.value));
const borderStyleSupportedRows = [
  borderInputRow("border-style", "border-style", "[dashed]", "dashed", "Uses bracket syntax for an exact border-style value."),
  borderInputRow("border-style", "border-style", "$value", "var(--value)", "Reads border-style from a value-side CSS variable."),
  borderInputRow("border-style", "border-style", "$value|dotted", "var(--value, dotted)", "Reads a CSS variable and falls back to dotted when the variable is unset."),
  borderInputRow("border-a-style", "border-inline-style", "$value", "var(--value)", "Reads a logical inline-axis border style from a value-side CSS variable."),
  borderInputRow("border-u-style", "border-block-start-style", "[dashed]", "dashed", "Uses bracket syntax for an exact logical block-start border style."),
];
const borderStyleGlobalRows = borderStyleGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BorderStyleTokenReference() {
  return cssPropertyReferenceGroups("border-style", [
    cssPropertyReferenceGroup(tokenReferenceTitles.cssKeywords, "css-keywords", borderStyleCssKeywordRows),
    cssPropertyReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", borderStyleSupportedRows),
    cssPropertyReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", borderStyleGlobalRows),
  ]);
}

const borderColorGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-color", (value, className) => borderGuidance("border-color", value, className));
const borderColorBaseRows = borderColorGuidanceRows.filter((row) => row.className.startsWith("border-color:"));
const borderColorPaletteGroups = groupPaletteRows(borderColorBaseRows);
const borderColorCssKeywordRows: GeneratedGuidanceRow[] = [
  ...borderColorPaletteGroups.special,
  ...Array.from(cssNamedColors)
    .filter((value) => !borderColorPaletteGroups.special.some((row) => row.value === value))
    .map((value) => borderColorInputRow("border-color", "border-color", value, value, `Passes the CSS ${value} color keyword through as the border color.`)),
];

const borderColorSupportedFormRows: GeneratedGuidanceRow[] = [
  borderColorInputRow("border-color", "border-color", "#fff", "#fff", "Passes a raw hex color through unchanged."),
  borderColorInputRow("border-color", "border-color", "rgb(0,0,0)", "rgb(0,0,0)", "Passes a raw CSS color function through unchanged."),
  borderColorInputRow("border-color", "border-color", "[lab(50%_40_59.5)]", "lab(50% 40 59.5)", "Uses a bracketed arbitrary color; underscores become spaces inside the CSS value."),
  borderColorInputRow("border-color", "border-color", "$value", "var(--value)", "Reads a value-side CSS variable for the border color."),
  borderColorInputRow("border-color", "border-color", "$value|white", "var(--value, white)", "Reads a CSS variable and falls back to white when the variable is unset."),
  borderColorInputRow("border-color", "border-color", "$value|rgb(0,0,0)", "var(--value, rgb(0,0,0))", "Reads a CSS variable with a fallback that can be a complete CSS color function."),
  borderColorInputRow("border-color", "border-color", "red-800/50", "color-mix(in oklab, var(--color-red-800) 50%, transparent)", "Applies TeaCSS opacity syntax to a palette color."),
  borderColorInputRow("border-color", "border-color", "current/50", "color-mix(in oklab, currentColor 50%, transparent)", "Applies TeaCSS opacity syntax to currentColor."),
  borderColorInputRow("border-color", "border-color", "$value/50", "color-mix(in oklab, var(--value) 50%, transparent)", "Applies TeaCSS opacity syntax to a CSS variable color."),
  borderColorInputRow("border-color", "border-color", "[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", "Applies TeaCSS opacity syntax to a bracketed arbitrary color."),
  borderColorInputRow("border-t-color", "border-top-color", "blue-800", "var(--color-blue-800)", "Colors only the top border edge."),
  borderColorInputRow("border-a-color", "border-inline-color", "pink-500", "var(--color-pink-500)", "Colors the logical inline-axis border edges."),
  borderColorInputRow("border-s-color", "border-inline-start-color", "jade-500", "var(--color-jade-500)", "Colors only the inline-start logical border edge."),
  borderColorInputRow("border-u-color", "border-block-start-color", "$value", "var(--value)", "Reads a logical block-start border color from a value-side CSS variable."),
];
const borderColorGlobalKeywordRows: GeneratedGuidanceRow[] = globalKeywordValues.map((value) => borderColorInputRow("border-color", "border-color", value, value, cascadeGuidance("border-color", value)));
const borderColorDirectionalKeywordRows = borderColorGuidanceRows.filter((row) => !row.className.startsWith("border-color:") && ["transparent", "current", "black", "white"].includes(row.value));
function BorderColorTokenReference() {
  const directionalKeywords = cssPropertyReferenceGroup("Directional CSS color keywords", "directional-css-color-keywords", borderColorDirectionalKeywordRows);
  const groups: RuleReferenceGroup[] = [
    ...borderColorPaletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      tokenColumns: 6 as const,
      rows: referenceRows(group.rows),
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(borderColorCssKeywordRows),
    },
    ...(directionalKeywords ? [directionalKeywords] : []),
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(borderColorSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(borderColorGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="border-color" groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

const borderColorExampleBaseClassName = "border border-width:4 border-style:solid";
const borderColorSourceHint = "border-color:black border-color:white border-t-color:pink-500 border-a-color:teal-500";

function borderColorSample(className: string, children?: ReactNode, style?: CSSProperties): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `${borderColorExampleBaseClassName} ${className}`,
    style,
  };
}

const borderColorSamples = {
  arbitrary: borderColorSample("border-color:[lab(50%_40_59.5)]", "arbitrary", { color: "#fff" }),
  current: borderColorSample("border-color:current", "currentColor", { color: "#0f766e" }),
  functionColor: borderColorSample("border-color:rgb(0,0,0)", "color fn"),
  inlineAxis: borderColorSample("border-a-color:teal-500", "inline"),
  inlineStart: borderColorSample("border-s-color:jade-500", "inline start"),
  named: borderColorSample("border-color:red", "named color"),
  opacityArbitrary: borderColorSample("border-color:[#abc]/30", "30% alpha"),
  opacityPalette: borderColorSample("border-color:blue-500/50", "50% alpha"),
  paletteBlue: borderColorSample("border-color:blue-500", "palette"),
  paletteTeal: borderColorSample("border-color:teal-500", "palette"),
  topEdge: borderColorSample("border-t-color:pink-500", "top"),
  transparent: borderColorSample("border-color:transparent", "transparent"),
  variable: borderColorSample("border-color:$line|#0f766e", "var fallback"),
} as const;

const borderColorExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Theme palette",
    note: "Use palette tokens for stable border colors that follow TeaCSS theme variables. The value resolves to a --color-* custom property, so the visual system stays centralized.",
    samples: [borderColorSamples.paletteBlue, borderColorSamples.paletteTeal],
  },
  {
    title: "Directional prefixes",
    note: "Physical and logical edge prefixes override one side or axis while the base border keeps the other edges readable.",
    samples: [borderColorSamples.topEdge, borderColorSamples.inlineAxis, borderColorSamples.inlineStart],
  },
  {
    title: "Opacity suffix",
    note: "Add /NN when the same color needs alpha. TeaCSS emits a color-mix() form, which keeps the source color token readable.",
    samples: [borderColorSamples.opacityPalette, borderColorSamples.opacityArbitrary],
  },
  {
    title: "CSS variable fallback",
    note: "Use $name|fallback when the border color is supplied at runtime but still needs a predictable fallback color.",
    samples: [borderColorSamples.variable],
  },
  {
    title: "CSS color keywords and functions",
    note: "Raw CSS color keywords and color functions can be passed through directly when the value is not part of the TeaCSS theme palette.",
    samples: [borderColorSamples.named, borderColorSamples.functionColor],
  },
  {
    title: "Arbitrary color",
    note: "Use bracket syntax for a complete CSS value that needs spaces or newer color syntax. Underscores inside brackets become spaces.",
    samples: [borderColorSamples.arbitrary],
  },
  {
    title: "Special color behavior",
    note: "transparent removes the line color while preserving border geometry. current follows currentColor, which is useful when border and foreground state should move together.",
    samples: [borderColorSamples.transparent, borderColorSamples.current],
  },
];

const borderColorExamplesNote = "Each example focuses on one authoring form: theme palette colors, directional prefixes, opacity, CSS variables, raw CSS colors, arbitrary values, and special color behavior.";
const borderColorReferenceNote = "Complete list of theme palette tokens, CSS color keywords, TeaCSS-supported input forms, directional forms, and global keywords. Open when you need the full generated surface.";

function BorderColorExamplesSection() {
  return <CoreExampleGroups groups={borderColorExampleGroups} listAttribute="data-bordercolor-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-bordercolor-example-row" sourceHint={borderColorSourceHint} />;
}

const borderRepeatGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-repeat", (value) => borderRepeatGuidance(value));
const borderRepeatCssKeywordValues = new Set(["stretch", "repeat", "round", "space"]);
const borderRepeatCssKeywordRows = borderRepeatGuidanceRows.filter((row) => borderRepeatCssKeywordValues.has(row.value));
const borderRepeatSupportedFormRows: GeneratedGuidanceRow[] = [
  {
    className: "border-repeat:[stretch_round]",
    css: "border-image-repeat:stretch round;",
    guidance: "Uses bracket syntax for a two-value border-image-repeat pattern.",
    value: "[stretch_round]",
  },
  {
    className: "border-repeat:$value",
    css: "border-image-repeat:var(--value);",
    guidance: "Reads border-image-repeat from a value-side CSS variable.",
    value: "$value",
  },
];
const borderRepeatGlobalKeywordRows = borderRepeatGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BorderRepeatTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(borderRepeatCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(borderRepeatSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(borderRepeatGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="border-repeat" groups={groups} />;
}

const borderRepeatBase = { ...box, borderWidth: 8, borderStyle: "solid", borderImageSource: "repeating-linear-gradient(45deg,#0f766e 0 8px,#ec4899 8px 16px)", borderImageSlice: 8 } as const;
const borderRepeatSamples = [
  { className: "border-repeat:stretch", sampleClassName: "border-repeat:stretch", children: "stretch" },
  { className: "border-repeat:repeat", sampleClassName: "border-repeat:repeat", children: "repeat" },
  { className: "border-repeat:round", sampleClassName: "border-repeat:round", children: "round" },
  { className: "border-repeat:space", sampleClassName: "border-repeat:space", children: "space" },
] as const;
const borderRepeatExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "border-repeat",
    note: "stretch scales each border-image slice to fill the edge. repeat tiles the slices and clips partial tiles.",
    samples: borderRepeatSamples.slice(0, 2),
  },
  {
    title: "border-repeat",
    note: "round scales whole tiles to fit exactly, while space distributes leftover room between whole tiles.",
    samples: borderRepeatSamples.slice(2),
  },
];
const borderRepeatExamplesNote = "Each example uses the same border-image source and changes only the repeat mode.";
const borderRepeatReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for border-image-repeat via border-repeat.";

function BorderRepeatExamplesSection() {
  return <CoreExampleGroups groups={borderRepeatExampleGroups} listAttribute="data-borderrepeat-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} sampleStyle={borderRepeatBase} />} rowAttribute="data-borderrepeat-example-row" />;
}

function borderSample(className: string, children?: ReactNode, style?: CSSProperties): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: className,
    style,
  };
}

const borderExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Default border",
    note: "The bare border form turns on the project default: 1px solid var(--color-border) on every edge.",
    samples: [borderSample("border", "default"), borderSample("border border-color:current", "current")],
  },
  {
    title: "Axis pairs",
    note: "border-x/y target physical left/right and top/bottom pairs; border-a/c target logical inline/block axes.",
    samples: [borderSample("border-x border-color:teal-500", "physical x"), borderSample("border-y border-color:blue-500", "physical y"), borderSample("border-a border-color:jade-500", "inline"), borderSample("border-c border-color:pink-500", "block")],
  },
  {
    title: "Physical sides",
    note: "t, r, b, and l target physical top, right, bottom, and left edges for fixed-direction layouts.",
    samples: [borderSample("border-t border-color:pink-500", "top"), borderSample("border-r border-color:pink-500", "right"), borderSample("border-b border-color:pink-500", "bottom"), borderSample("border-l border-color:pink-500", "left")],
  },
  {
    title: "Logical sides",
    note: "s, e, u, and n target inline-start, inline-end, block-start, and block-end edges.",
    samples: [borderSample("border-s border-color:jade-500", "inline start"), borderSample("border-e border-color:jade-500", "inline end"), borderSample("border-u border-color:jade-500", "block start"), borderSample("border-n border-color:jade-500", "block end")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a value-side variable for complete CSS border shorthand values.",
    samples: [borderSample("border:[2px_solid_#0f766e]", "shorthand"), borderSample("border:$panelBorder|2px_solid_#0f766e", "fallback")],
  },
];
const borderExamplesNote = "Each example focuses on one border authoring form: default border, axis pairs, physical sides, logical sides, and complete shorthand values.";
const borderReferenceNote = "Bare border shorthands, complete border shorthand forms, directional border forms, and global keywords. Open when you need the full generated surface.";

function BorderExamplesSection() {
  return <CoreExampleGroups groups={borderExampleGroups} listAttribute="data-border-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-border-example-row" sourceHint="border:[2px_solid_#0f766e] border-x border-a border-color:teal-500" />;
}

const borderWidthExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Scale widths",
    note: "Numeric widths map to pixel values; combine them with bare border to keep the default style and color.",
    samples: [borderSample("border border-width:1", "1px"), borderSample("border border-width:4", "4px")],
  },
  {
    title: "Directional widths",
    note: "Physical and logical edge prefixes change one side or axis while the bare border keeps the remaining edges visible.",
    samples: [borderSample("border border-t-width:3 border-color:blue-500", "top"), borderSample("border border-x-width:3 border-color:pink-500", "physical x"), borderSample("border border-a-width:3 border-color:teal-500", "inline"), borderSample("border border-u-width:3 border-color:jade-500", "block start")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the width is not part of the numeric scale.",
    samples: [borderSample("border border-width:[3px]", "3px"), borderSample("border border-width:$lineWidth|3px", "variable")],
  },
];
const borderWidthExamplesNote = "Each example focuses on one border-width authoring form: numeric scale, directional width prefixes, and supported value forms.";
const borderWidthReferenceNote = "Numeric border-width forms, TeaCSS-supported forms, directional width forms, and global keywords.";

function BorderWidthExamplesSection() {
  return <CoreExampleGroups groups={borderWidthExampleGroups} listAttribute="data-borderwidth-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-borderwidth-example-row" sourceHint="border-width:1 border-width:[3px] border-x-width:3" />;
}

const borderStyleExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Line style keywords",
    note: "Border style uses the CSS line-style vocabulary. The bare border supplies width so each style can be inspected.",
    samples: borderStyleSamples.slice(0, 4).map((sample) => borderSample(sample.className, sample.value)),
  },
  {
    title: "Dimensional styles",
    note: "groove, ridge, inset, and outset pass through for browsers that render dimensional border styles.",
    samples: borderStyleSamples.slice(4, 8).map((sample) => borderSample(sample.className, sample.value)),
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a CSS variable when the border style value is authored outside the static keyword set.",
    samples: [borderSample("border border-style:[dashed] border-color:pink-500", "bracket"), borderSample("border border-style:$lineStyle|dotted border-color:pink-500", "fallback")],
  },
];
const borderStyleExamplesNote = "Each example focuses on one border-style authoring form: line keywords, dimensional keywords, and supported value forms.";
const borderStyleReferenceNote = "CSS border-style keywords, TeaCSS-supported forms, directional style forms, and global keywords.";

function BorderStyleExamplesSection() {
  return <CoreExampleGroups groups={borderStyleExampleGroups} listAttribute="data-borderstyle-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-borderstyle-example-row" sourceHint="border-style:[dashed]" />;
}

// Per-property demos: each renders above its property's reference list,
// illustrating its representative values.

export function BorderDemo() {
  return (
    <DemoCanvasWithReference title="border" intro="Bare border turns on a 1px solid border. Direction prefixes choose the full box, physical pairs, logical axes, physical sides, or logical sides." examplesNote={borderExamplesNote} reference={<BorderTokenReference />} referenceNote={borderReferenceNote}>
      <BorderExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderWidthDemo() {
  return (
    <DemoCanvasWithReference title="border-width" intro="Border width changes line thickness. Pair it with bare border when the example needs a visible default style and color." examplesNote={borderWidthExamplesNote} reference={<BorderWidthTokenReference />} referenceNote={borderWidthReferenceNote}>
      <BorderWidthExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderColorDemo() {
  return (
    <DemoCanvasWithReference
      title="border-color"
      intro="Line color from the palette, plus directional prefixes, alpha, CSS variable fallback, transparent, and currentColor forms. The sections below show common examples, input form examples, and the grouped token reference."
      examplesNote={borderColorExamplesNote}
      reference={<BorderColorTokenReference />}
      referenceNote={borderColorReferenceNote}
    >
      <BorderColorExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderStyleDemo() {
  return (
    <DemoCanvasWithReference title="border-style" intro="Border style switches the CSS line vocabulary for borders drawn on the element box." examplesNote={borderStyleExamplesNote} reference={<BorderStyleTokenReference />} referenceNote={borderStyleReferenceNote}>
      <BorderStyleExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderRadiusDemo() {
  return (
    <DemoCanvasWithReference title="border-radius" intro="Corner rounding from the scale, per-side radius shorthands, and physical or logical corners." examplesNote={borderRadiusExamplesNote} reference={<BorderRadiusTokenReference />} referenceNote={borderRadiusReferenceNote}>
      <BorderRadiusExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function CornerShapeDemo() {
  return (
    <DemoCanvasWithReference title="corner-shape" intro="Changes the curve inside corners that already have border-radius." examplesNote={cornerShapeExamplesNote} reference={<CornerShapeTokenReference />} referenceNote={cornerShapeReferenceNote}>
      <CornerShapeExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function CornerDemo() {
  return (
    <DemoCanvasWithReference title="corner" intro="Sets radius and corner shape together using the W3C corner shorthands." examplesNote={cornerExamplesNote} reference={<CornerTokenReference />} referenceNote={cornerReferenceNote}>
      <CornerExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderShapeDemo() {
  const sample = { ...box, width: 112, height: 112, display: "grid", placeItems: "center", textAlign: "center" } as const;
  return (
    <BorderCanvas title="border-shape" intro="Draws the border along one or two CSS basic-shape paths." property="border-shape" label="border-shape:" note="border-shape changes the whole border path. When it is not none, CSS Borders 4 says border-radius and corner-shape are ignored for painting that border.">
      <DemoSection label="border-shape:[circle(50%)]" note="One basic shape paints the border as a stroked path.">
        <div className="border-shape:[circle(50%)] border-width:4 border-style:solid border-color:teal-500" style={sample}>
          circle
        </div>
      </DemoSection>

      <DemoSection label="border-shape:[inset(10%)]" note="Inset shapes keep the path inside the border box.">
        <div className="border-shape:[inset(10%)] border-width:4 border-style:solid border-color:teal-500" style={sample}>
          inset
        </div>
      </DemoSection>

      <DemoSection label="border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]" note="Two shapes paint the area between an outer path and an inner path.">
        <BrowserGatedCssNote property="border-shape" value="circle(50%) padding-box, inset(10%) content-box" effect="a guaranteed live two-path border-shape rendering" />
        <div className="border-shape:[circle(50%)_padding-box,_inset(10%)_content-box] border-width:4 border-style:solid border-color:teal-500" style={sample}>
          two paths
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

const outlineReferenceRow = standardGeneratedReferenceRow;

function outlineReferenceGroup(title: string, dataValue: string, property: string, rows: readonly GeneratedGuidanceRow[]): RuleReferenceGroup | null {
  if (!rows.length) return null;
  return {
    title,
    dataValue,
    rows: [],
    sections: [
      {
        title: property,
        dataValue: property,
        rows: referenceRows(rows),
      },
    ],
  };
}

function outlineReferenceGroups(property: string, groups: readonly (RuleReferenceGroup | null)[]) {
  return <TokenReferenceGroups groups={groups.filter((group): group is RuleReferenceGroup => group != null)} anchorPrefix={property} groupDataAttribute="data-family" />;
}

const outlineGuidanceRows = rowsForGeneratedGuidance(bordersTable, "outline", (value, className) => borderGuidance("outline", value, className));
const outlineSupportedRows = withAdditionalRows(outlineGuidanceRows, [
  outlineReferenceRow("outline:[2px_solid_#0f766e]", "outline:2px solid #0f766e;", "Uses bracket syntax for a complete outline shorthand value."),
  outlineReferenceRow("outline:$value", "outline:var(--value);", "Reads the complete outline shorthand from a value-side CSS variable."),
]);
const outlineGlobalRows = globalKeywordValues.map((value) => outlineReferenceRow(`outline:${value}`, `outline:${value};`, cascadeGuidance("outline", value)));

function OutlineTokenReference() {
  return outlineReferenceGroups("outline", [outlineReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", "outline", outlineSupportedRows), outlineReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", "outline", outlineGlobalRows)]);
}

function outlineWidthReferenceRow(value: string, cssValue: string, guidance: ReactNode) {
  return outlineReferenceRow(`outline-width:${value}`, `outline-width:${cssValue};`, guidance);
}

const outlineWidthGuidanceRows = rowsForGeneratedGuidance(bordersTable, "outline-width", (value, className) => borderGuidance("outline-width", value, className));
const outlineWidthCssKeywordRows = ["thin", "medium", "thick"].map((value) => outlineWidthReferenceRow(value, value, `Passes the CSS ${value} outline-width keyword through.`));
const outlineWidthSupportedRows = withAdditionalRows(outlineWidthGuidanceRows, [outlineWidthReferenceRow("[3px]", "3px", "Uses bracket syntax for an exact outline width."), outlineWidthReferenceRow("$value", "var(--value)", "Reads outline-width from a value-side CSS variable.")]);
const outlineWidthGlobalRows = globalKeywordValues.map((value) => outlineWidthReferenceRow(value, value, cascadeGuidance("outline-width", value)));

function OutlineWidthTokenReference() {
  return outlineReferenceGroups("outline-width", [
    outlineReferenceGroup(tokenReferenceTitles.cssKeywords, "css-keywords", "outline-width", outlineWidthCssKeywordRows),
    outlineReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", "outline-width", outlineWidthSupportedRows),
    outlineReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", "outline-width", outlineWidthGlobalRows),
  ]);
}

function outlineStyleReferenceRow(value: string, cssValue: string, guidance: ReactNode) {
  return outlineReferenceRow(`outline-style:${value}`, `outline-style:${cssValue};`, guidance);
}

const outlineStyleGuidanceRows = rowsForGeneratedGuidance(bordersTable, "outline-style", (value, className) => borderGuidance("outline-style", value, className));
const outlineStyleCssKeywordRows = outlineStyleGuidanceRows.filter((row) => !isGlobalKeywordValue(row.value));
const outlineStyleSupportedRows = [outlineStyleReferenceRow("[dashed]", "dashed", "Uses bracket syntax for an exact outline-style value."), outlineStyleReferenceRow("$value", "var(--value)", "Reads outline-style from a value-side CSS variable.")];
const outlineStyleGlobalRows = outlineStyleGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function OutlineStyleTokenReference() {
  return outlineReferenceGroups("outline-style", [
    outlineReferenceGroup(tokenReferenceTitles.cssKeywords, "css-keywords", "outline-style", outlineStyleCssKeywordRows),
    outlineReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", "outline-style", outlineStyleSupportedRows),
    outlineReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", "outline-style", outlineStyleGlobalRows),
  ]);
}

function outlineColorReferenceRow(value: string, cssValue: string, guidance: ReactNode) {
  return outlineReferenceRow(`outline-color:${value}`, `outline-color:${cssValue};`, guidance);
}

const outlineColorGuidanceRows = rowsForGeneratedGuidance(bordersTable, "outline-color", (value, className) => borderGuidance("outline-color", value, className));
const outlineColorPaletteGroups = groupPaletteRows(outlineColorGuidanceRows);
const outlineColorCssKeywordRows = withAdditionalRows(outlineColorPaletteGroups.special, [
  outlineColorReferenceRow("red", "red", "Passes the CSS red color keyword through as the outline color."),
  outlineColorReferenceRow("auto", "auto", "Lets the browser choose the outline color."),
  outlineColorReferenceRow("invert", "invert", "Uses the legacy CSS outline-color invert keyword when the browser supports it."),
  ...Array.from(cssNamedColors).map((value) => outlineColorReferenceRow(value, value, `Passes the CSS ${value} color keyword through as the outline color.`)),
]);
const outlineColorSupportedRows = [
  outlineColorReferenceRow("red-800/50", "color-mix(in oklab, var(--color-red-800) 50%, transparent)", "Applies TeaCSS opacity syntax to a palette outline color."),
  outlineColorReferenceRow("current/50", "color-mix(in oklab, currentColor 50%, transparent)", "Applies TeaCSS opacity syntax to currentColor."),
  outlineColorReferenceRow("[#abc]/30", "color-mix(in oklab, #abc 30%, transparent)", "Applies TeaCSS opacity syntax to a bracketed arbitrary outline color."),
  outlineColorReferenceRow("[lab(50%_40_59.5)]", "lab(50% 40 59.5)", "Uses a bracketed arbitrary color; underscores become spaces inside the CSS value."),
  outlineColorReferenceRow("$value", "var(--value)", "Reads outline-color from a value-side CSS variable."),
  outlineColorReferenceRow("$value|black", "var(--value, black)", "Reads a CSS variable and falls back to black when the variable is unset."),
];
const outlineColorGlobalRows = globalKeywordValues.map((value) => outlineColorReferenceRow(value, value, cascadeGuidance("outline-color", value)));
function OutlineColorTokenReference() {
  const groups: RuleReferenceGroup[] = [
    ...outlineColorPaletteGroups.palettes.map((group) => ({
      title: group.family,
      dataValue: group.family,
      hideTitle: true,
      tokenColumns: 6 as const,
      rows: referenceRows(group.rows),
    })),
    {
      title: tokenReferenceTitles.cssColorKeywords,
      dataValue: "css-color-keywords",
      rows: referenceRows(outlineColorCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(outlineColorSupportedRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(outlineColorGlobalRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="outline-color" groupDataAttribute="data-family" groups={groups} title={tokenReferenceTitles.themeTokens} />;
}

function outlineOffsetReferenceRow(value: string, cssValue: string, guidance: ReactNode) {
  return outlineReferenceRow(`outline-offset:${value}`, `outline-offset:${cssValue};`, guidance);
}

const outlineOffsetGuidanceRows = rowsForGeneratedGuidance(bordersTable, "outline-offset", (value, className) => borderGuidance("outline-offset", value, className));
const outlineOffsetSupportedRows = withAdditionalRows(outlineOffsetGuidanceRows, [outlineOffsetReferenceRow("[10px]", "10px", "Uses bracket syntax for an exact outline offset."), outlineOffsetReferenceRow("$value", "var(--value)", "Reads outline-offset from a value-side CSS variable.")]);
const outlineOffsetGlobalRows = globalKeywordValues.map((value) => outlineOffsetReferenceRow(value, value, cascadeGuidance("outline-offset", value)));

function OutlineOffsetTokenReference() {
  return outlineReferenceGroups("outline-offset", [outlineReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", "outline-offset", outlineOffsetSupportedRows), outlineReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", "outline-offset", outlineOffsetGlobalRows)]);
}

function outlineSample(className: string, children?: ReactNode, style?: CSSProperties): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: className,
    style: { ...outlineBox, ...style },
  };
}

const outlineExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Default outline",
    note: "The bare outline form turns on the project default: 1px solid var(--color-border), painted outside the border box.",
    samples: [outlineSample("outline", "default"), outlineSample("outline outline-color:current", "current")],
  },
  {
    title: "Longhand composition",
    note: "Start with bare outline, then layer width, style, and color longhands when only one part needs to change.",
    samples: [outlineSample("outline outline-width:3 outline-color:teal-500", "width + color"), outlineSample("outline outline-style:dashed outline-color:pink-500", "style + color")],
  },
  {
    title: "Offset outside the border",
    note: "outline-offset moves the painted ring away from the border edge without changing the element's layout size.",
    samples: [outlineSample("outline outline-offset:0", "tight"), outlineSample("outline outline-offset:4", "4px gap")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a value-side variable for complete CSS outline shorthand values.",
    samples: [outlineSample("outline:[2px_solid_#0f766e]", "shorthand"), outlineSample("outline:$focusOutline|2px_solid_#0f766e", "fallback")],
  },
];
const outlineExamplesNote = "Each example focuses on one outline authoring form: default outline, longhand composition, offset spacing, and complete shorthand values.";
const outlineReferenceNote = "Bare outline, complete outline shorthand forms, and global keywords. Open when you need the full generated surface.";

function OutlineExamplesSection() {
  return <CoreExampleGroups groups={outlineExampleGroups} listAttribute="data-outline-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outline-example-row" sourceHint="outline:[2px_solid_red] outline-color:teal-500 outline-offset:4" />;
}

const outlineWidthExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Scale widths",
    note: "Numeric widths map to pixel values; combine them with bare outline to keep the default style and color.",
    samples: [outlineSample("outline outline-width:1", "1px"), outlineSample("outline outline-width:4", "4px")],
  },
  {
    title: "CSS keywords",
    note: "thin, medium, and thick pass through as CSS outline-width keywords.",
    samples: [outlineSample("outline outline-width:thin", "thin"), outlineSample("outline outline-width:thick", "thick")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the width is not part of the numeric scale.",
    samples: [outlineSample("outline outline-width:[3px]", "3px"), outlineSample("outline outline-width:$outlineWidth|3px", "variable")],
  },
];
const outlineWidthExamplesNote = "Each example focuses on one outline-width authoring form: numeric scale, CSS keywords, and supported value forms.";
const outlineWidthReferenceNote = "CSS width keywords, numeric width forms, TeaCSS-supported forms, and global keywords for outline-width.";

function OutlineWidthExamplesSection() {
  return <CoreExampleGroups groups={outlineWidthExampleGroups} listAttribute="data-outlinewidth-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outlinewidth-example-row" sourceHint="outline-width:thin outline-width:thick outline-width:[3px]" />;
}

const outlineStyleExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Line style keywords",
    note: "Outline style uses the CSS line-style vocabulary. Width and color samples make each style visible.",
    samples: outlineStyleSamples.slice(1, 5).map((sample) => outlineSample(sample.className, sample.value)),
  },
  {
    title: "Dimensional styles",
    note: "groove, ridge, inset, and outset pass through for browsers that render dimensional outline styles.",
    samples: outlineStyleSamples.slice(5, 9).map((sample) => outlineSample(sample.className, sample.value)),
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a CSS variable when the outline style value is authored outside the static keyword set.",
    samples: [outlineSample("outline outline-style:[dashed] outline-color:pink-500 outline-width:2", "bracket"), outlineSample("outline outline-style:$lineStyle|dotted outline-color:pink-500 outline-width:2", "fallback")],
  },
];
const outlineStyleExamplesNote = "Each example focuses on one outline-style authoring form: line keywords, dimensional keywords, and supported value forms.";
const outlineStyleReferenceNote = "CSS outline-style keywords, TeaCSS-supported forms, and global keywords.";

function OutlineStyleExamplesSection() {
  return <CoreExampleGroups groups={outlineStyleExampleGroups} listAttribute="data-outlinestyle-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outlinestyle-example-row" sourceHint="outline-style:[dashed]" />;
}

const outlineColorExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Theme palette",
    note: "Use palette tokens for stable outline colors that follow TeaCSS theme variables.",
    samples: [outlineSample("outline outline-color:pink-500", "pink"), outlineSample("outline outline-color:teal-500", "teal")],
  },
  {
    title: "Opacity and currentColor",
    note: "Add /NN for alpha, or use current when the outline should follow the element text color.",
    samples: [outlineSample("outline outline-color:red-800/50 outline-width:3", "50% alpha"), outlineSample("outline outline-color:current", "current")],
  },
  {
    title: "Supported value forms",
    note: "Raw CSS color keywords, bracketed arbitrary colors, and value-side variables cover non-palette outline colors.",
    samples: [outlineSample("outline outline-color:red", "named"), outlineSample("outline outline-color:[#abc]", "arbitrary"), outlineSample("outline outline-color:$ring|#0f766e", "fallback")],
  },
];
const outlineColorExamplesNote = "Each example focuses on one outline-color authoring form: theme palette, opacity/currentColor, CSS keywords, arbitrary colors, and variables.";
const outlineColorReferenceNote = "Theme palette tokens, CSS color keywords, TeaCSS-supported color forms, and global keywords for outline-color.";

function OutlineColorExamplesSection() {
  return <CoreExampleGroups groups={outlineColorExampleGroups} listAttribute="data-outlinecolor-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outlinecolor-example-row" sourceHint="outline-color:red-800/50 outline-color:red outline-color:[#abc]" />;
}

const outlineOffsetExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Scale offsets",
    note: "Numeric offsets move the outline away from the border edge without changing the element layout box.",
    samples: [outlineSample("outline outline-offset:0", "0"), outlineSample("outline outline-offset:2", "2px"), outlineSample("outline outline-offset:4", "4px")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the offset is not part of the numeric scale.",
    samples: [outlineSample("outline outline-offset:[10px]", "10px"), outlineSample("outline outline-offset:$offset|6px", "variable")],
  },
];
const outlineOffsetExamplesNote = "Each example focuses on one outline-offset authoring form: numeric scale and supported value forms.";
const outlineOffsetReferenceNote = "Numeric offset forms, TeaCSS-supported forms, and global keywords for outline-offset.";

function OutlineOffsetExamplesSection() {
  return <CoreExampleGroups groups={outlineOffsetExampleGroups} listAttribute="data-outlineoffset-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outlineoffset-example-row" sourceHint="outline-offset:[10px]" />;
}

export function OutlineWidthDemo() {
  return (
    <DemoCanvasWithReference title="outline-width" intro="Outline thickness sits outside the box and does not affect layout size." examplesNote={outlineWidthExamplesNote} reference={<OutlineWidthTokenReference />} referenceNote={outlineWidthReferenceNote}>
      <OutlineWidthExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function OutlineStyleDemo() {
  return (
    <DemoCanvasWithReference title="outline-style" intro="Outline style switches the line vocabulary for outlines drawn outside the element." examplesNote={outlineStyleExamplesNote} reference={<OutlineStyleTokenReference />} referenceNote={outlineStyleReferenceNote}>
      <OutlineStyleExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function OutlineColorDemo() {
  return (
    <DemoCanvasWithReference title="outline-color" intro="Outline color sets the line color for outlines drawn outside the element." examplesNote={outlineColorExamplesNote} reference={<OutlineColorTokenReference />} referenceNote={outlineColorReferenceNote}>
      <OutlineColorExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function OutlineOffsetDemo() {
  return (
    <DemoCanvasWithReference title="outline-offset" intro="Outline offset distances the painted outline from the border edge without changing layout." examplesNote={outlineOffsetExamplesNote} reference={<OutlineOffsetTokenReference />} referenceNote={outlineOffsetReferenceNote}>
      <OutlineOffsetExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function DivideWidthDemo() {
  return (
    <BorderCanvas title="divide-width" intro="Borders inserted between stacked children, along an axis." property="divide-width" label="divide-width:" note="divide-x-width inserts vertical separators between inline children; divide-y-width inserts horizontal separators between stacked children.">
      <DemoSection label="divide-y-width:2 divide-style:solid divide-color:teal-500" note="Horizontal dividers between vertically stacked children.">
        <div className="divide-y-width:2 divide-style:solid divide-color:teal-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-x-width:2 divide-style:solid divide-color:teal-500 d:flex" note="Vertical dividers between children laid out in a row.">
        <div className="divide-x-width:2 divide-style:solid divide-color:teal-500 d:flex" style={surface}>
          <div style={{ padding: 8 }}>col one</div>
          <div style={{ padding: 8 }}>col two</div>
          <div style={{ padding: 8 }}>col three</div>
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function DivideStyleDemo() {
  return (
    <BorderCanvas title="divide-style" intro="Switches the line style of borders inserted between stacked children." property="divide-style" label="divide-style:" note="Divider style uses the same CSS line-style vocabulary as border-style, but applies to the separators inserted between children.">
      <DemoSection label="divide-style:solid divide-y-width:2 divide-color:teal-500" note="Solid divider lines.">
        <div className="divide-style:solid divide-y-width:2 divide-color:teal-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dashed divide-y-width:2 divide-color:teal-500" note="Dashed divider lines.">
        <div className="divide-style:dashed divide-y-width:2 divide-color:teal-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dotted divide-y-width:2 divide-color:teal-500" note="Dotted divider lines.">
        <div className="divide-style:dotted divide-y-width:2 divide-color:teal-500" style={surface}>
          <Rows />
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function DivideColorDemo() {
  return (
    <BorderCanvas title="divide-color" intro="Colors the borders inserted between stacked children." property="divide-color" label="divide-color:" note="Divider color controls the separators inserted between children. Pair it with divide-x-width or divide-y-width so the line is visible.">
      <DemoSection label="divide-color:teal-500 divide-style:solid divide-y-width:2" note="Colors the divider lines between children.">
        <div className="divide-color:teal-500 divide-style:solid divide-y-width:2" style={surface}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-color:pink-500 divide-style:solid divide-y-width:2" note="A different hue from the same scale.">
        <div className="divide-color:pink-500 divide-style:solid divide-y-width:2" style={surface}>
          <Rows />
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function OutlineDemo() {
  return (
    <DemoCanvasWithReference title="outline" intro="Bare outline turns on a 1px solid outline. Unlike border, outline draws outside the box and does not take layout space." examplesNote={outlineExamplesNote} reference={<OutlineTokenReference />} referenceNote={outlineReferenceNote}>
      <OutlineExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderImageSourceDemo() {
  const sampleStyle = {
    ...box,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 240,
    height: 104,
    borderWidth: 14,
    borderStyle: "solid",
    borderColor: "#64748b",
    borderImageSlice: 1,
  } as const;

  function SourceSample({ className, source, children }: { className: string; source: "gradient" | "none"; children: ReactNode }) {
    const previewStyle = source === "gradient" ? { background: "linear-gradient(red, blue)" } : { border: "1px dashed currentColor", background: "color-mix(in oklab, currentColor 3%, transparent)" };

    return (
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20, padding: 20, background: "color-mix(in oklab, currentColor 4%, transparent)", borderRadius: 8 }}>
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          <div style={{ display: "grid", placeItems: "center", width: 120, height: 64, borderRadius: 4, ...previewStyle }}>{source === "none" ? "none" : null}</div>
          <span style={{ fontSize: 12, opacity: 0.7 }}>border-image-source</span>
        </div>
        <span aria-hidden="true" style={{ fontSize: 24, opacity: 0.5 }}>
          →
        </span>
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          <div className={className} style={sampleStyle} data-border-image-source-box="">
            {children}
          </div>
          <span style={{ fontSize: 12, opacity: 0.7 }}>Same border box · slice:1</span>
        </div>
      </div>
    );
  }

  return (
    <BorderCanvas
      title="border-image-source"
      intro="Picks the image (or gradient) used to paint the border."
      property="border-image-source"
      label="border-image-source:"
      note="Both samples keep the same border box and slice value. Only border-image-source changes: an image paints the border, while none leaves the ordinary border color."
      exampleTitleForSection={(label) => label}
    >
      <DemoSection label="border-image-source:[linear-gradient(red,blue)]" note="The gradient preview becomes the painted border because border-image-slice is already set to 1.">
        <SourceSample className="border-image-source:[linear-gradient(red,blue)]" source="gradient">
          gradient source paints border
        </SourceSample>
      </DemoSection>

      <DemoSection label="border-image-source:none" note="With no border image, the same box shows its ordinary solid border-color instead.">
        <SourceSample className="border-image-source:none" source="none">
          ordinary border-color remains
        </SourceSample>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderImageSliceDemo() {
  const sampleStyle = {
    ...box,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 240,
    height: 126,
    borderWidth: 18,
    borderStyle: "solid",
    borderImageSource: nineSliceSource,
  } as const;

  function SliceSample({ className, children, result }: { className: string; children: ReactNode; result: ReactNode }) {
    return (
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20, padding: 20, background: "color-mix(in oklab, currentColor 4%, transparent)", borderRadius: 8 }}>
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          <img src={nineSliceSourceUrl} alt="90 by 90 source split into nine colored regions" width={90} height={90} style={{ display: "block" }} />
          <span style={{ fontSize: 12, opacity: 0.7 }}>90×90 source · cut at 30</span>
        </div>
        <span aria-hidden="true" style={{ fontSize: 24, opacity: 0.5 }}>
          →
        </span>
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          <div className={className} style={sampleStyle} data-border-image-slice-box="">
            {children}
          </div>
          <span style={{ fontSize: 12, opacity: 0.7 }}>{result}</span>
        </div>
      </div>
    );
  }

  return (
    <BorderCanvas
      title="border-image-slice"
      intro="Slices the source image into the nine border regions."
      property="border-image-slice"
      label="border-image-slice:"
      note="The 90×90 source is cut 30 units from every edge into a 3×3 grid. The center slice is discarded unless fill is present."
      exampleTitleForSection={(label) => label}
    >
      <DemoSection label="border-image-slice:30" note="Cuts the source into four corners, four edges, and a center. Without fill, only corners and edges paint.">
        <SliceSample className="border-image-slice:30" result="Center patch omitted">
          corners + edges
        </SliceSample>
      </DemoSection>

      <DemoSection label="border-image-slice:[30_fill]" note="Slices 30 units in on every edge; fill also paints the center region.">
        <SliceSample className="border-image-slice:[30_fill]" result="Center patch painted by fill">
          corners + edges + center
        </SliceSample>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderImageWidthDemo() {
  const sampleStyle = {
    ...box,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 220,
    height: 104,
    borderWidth: 8,
    borderStyle: "solid",
    borderImageSource: imgSource,
    borderImageSlice: 1,
  } as const;

  function WidthSample({ className, children }: { className: string; children: ReactNode }) {
    return (
      <div style={{ display: "inline-grid", gap: 10, justifyItems: "center", padding: 20, background: "color-mix(in oklab, currentColor 4%, transparent)", borderRadius: 8 }}>
        <div style={{ position: "relative" }}>
          <div className={className} style={sampleStyle} data-border-image-width-box="">
            {children}
          </div>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, border: "1px dashed currentColor", opacity: 0.7, pointerEvents: "none" }} />
        </div>
        <span style={{ fontSize: 12, opacity: 0.7 }}>Dashed line = same border box · color = painted band</span>
      </div>
    );
  }

  return (
    <BorderCanvas
      title="border-image-width"
      intro="Sets the width of the painted border-image band."
      property="border-image-width"
      label="border-image-width:"
      note="Compare the colored band inside the same dashed border box. Border-image width changes the paint, not the element's layout size."
      exampleTitleForSection={(label) => label}
    >
      <DemoSection label="border-image-width:1" note="A unitless 1 multiplies the 8px border width, producing an 8px painted band.">
        <WidthSample className="border-image-width:1">1 × 8px border = 8px band</WidthSample>
      </DemoSection>

      <DemoSection label="border-image-width:[18px]" note="An explicit 18px band paints farther inward while the outer border box stays unchanged.">
        <WidthSample className="border-image-width:[18px]">18px painted band</WidthSample>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderImageOutsetDemo() {
  const sampleStyle = {
    ...box,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 184,
    height: 76,
    borderWidth: 8,
    borderStyle: "solid",
    borderImageSource: imgSource,
    borderImageSlice: 1,
  } as const;

  function OutsetSample({ className, children }: { className: string; children: ReactNode }) {
    return (
      <div style={{ display: "inline-grid", gap: 10, justifyItems: "center", padding: 24, background: "color-mix(in oklab, currentColor 4%, transparent)", borderRadius: 8 }}>
        <div style={{ position: "relative" }}>
          <div className={className} style={sampleStyle} data-border-image-outset-box="">
            {children}
          </div>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, border: "1px dashed currentColor", opacity: 0.7, pointerEvents: "none" }} />
        </div>
        <span style={{ fontSize: 12, opacity: 0.7 }}>Dashed line = unchanged border box</span>
      </div>
    );
  }

  return (
    <BorderCanvas
      title="border-image-outset"
      intro="Pushes the border-image outward past the border box."
      property="border-image-outset"
      label="border-image-outset:"
      note="Compare the dashed border box in both samples: outset changes only where the border image is painted, not the element's layout size."
      exampleTitleForSection={(label) => label}
    >
      <DemoSection label="border-image-outset:0" note="Baseline: the border image is painted up to the element's border box.">
        <OutsetSample className="border-image-outset:0">0 · at border box</OutsetSample>
      </DemoSection>

      <DemoSection label="border-image-outset:[7px]" note="The same-size border box, with its border image painted 7px farther outward.">
        <OutsetSample className="border-image-outset:[7px]">7px · outside border box</OutsetSample>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderImageDemo() {
  return (
    <BorderCanvas title="border-image" intro="Shorthand setting source, slice, and repeat in one declaration." property="border-image" label="border-image:" note="Use the shorthand when a source, slice, and repeat mode belong together. Bracket values preserve the exact CSS shorthand.">
      <DemoSection label="border-image:[linear-gradient(red,blue)_1]" note="Source plus a slice value in one shorthand; pair with a border width.">
        <div className="border-image:[linear-gradient(red,blue)_1]" style={{ ...box, borderWidth: 8, borderStyle: "solid" }}>
          shorthand border
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderRepeatDemo() {
  return (
    <DemoCanvasWithReference title="border-repeat" intro="Controls how a border-image tiles along the edges. It maps to CSS border-image-repeat." examplesNote={borderRepeatExamplesNote} reference={<BorderRepeatTokenReference />} referenceNote={borderRepeatReferenceNote}>
      <BorderRepeatExamplesSection />
    </DemoCanvasWithReference>
  );
}
