import { cssNamedColors } from "@teacss/rule-helpers/constants";
import { cssLearningDeclarations } from "@teacss/storybooks/standard/cssValueLearning";
import { DemoCanvasWithReference, DemoSection } from "@teacss/storybooks/standard/DemoCanvas";
import { demoSampleGridClassName, LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedGuidanceRow, type GeneratedVocabTable, rowsForGeneratedGuidance } from "@teacss/storybooks/standard/generatedGuidance";
import { groupPaletteRows } from "@teacss/storybooks/standard/PaletteReference";
import type { RuleReferenceGroup, RuleReferenceSubgroup } from "@teacss/storybooks/standard/RuleTokenGallery";
import { StandardGeneratedDemo, StandardGeneratedTokenReference, standardGeneratedReferenceRow } from "@teacss/storybooks/standard/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups, TokenReferenceGroups, tokenReferenceTitles } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import { globalKeywordValues, isGlobalKeywordValue, referenceRows, tokenValueFromClassName, withAdditionalRows } from "@teacss/storybooks/standard/tokenReferenceRows";
import type { CSSProperties, ReactNode } from "react";
import bordersGeneratedTable from "../_vocab/tables.generated/borders.json";
import dividersTable from "../_vocab/tables.generated/dividers.json";
import outlinesTable from "../_vocab/tables.generated/outlines.json";

const boxClassName = "d:inline-block p-y:[10px] p-x:[14px] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const borderImageBoxClassName = "box-sizing:border-box d:grid place-items:center p-y:[10px] p-x:[14px] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const borderImageGradientSourceClassName = "border-image-source:[linear-gradient(45deg,#0f766e,#ec4899)]";
const outlineBoxClassName = "box-sizing:border-box min-w:[96px] m:[10px] text-align:center border:[1px_solid_color-mix(in_oklab,currentColor_18%,transparent)] rd:[6px]";
const surfaceClassName = "bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const bordersTable = { ...bordersGeneratedTable, ...outlinesTable, ...dividersTable } as GeneratedVocabTable;

// Three stacked rows, used by the divide-* demos to show borders inserted
// between children.
function Rows() {
  return (
    <>
      <div className="p:2x">row one</div>
      <div className="p:2x">row two</div>
      <div className="p:2x">row three</div>
    </>
  );
}

const nineSliceSourceUrl = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><path fill="#202020" d="M0 0h30v30H0z"/><path fill="#646464" d="M30 0h30v30H30z"/><path fill="#b4b4b4" d="M60 0h30v30H60z"/><path fill="#d9d9d9" d="M0 30h30v30H0z"/><path fill="#efefef" d="M30 30h30v30H30z"/><path fill="#cecece" d="M60 30h30v30H60z"/><path fill="#8d8d8d" d="M0 60h30v30H0z"/><path fill="#bbbbbb" d="M30 60h30v30H30z"/><path fill="#3a3a3a" d="M60 60h30v30H60z"/></svg>')}`;
const nineSliceSource = `url("${nineSliceSourceUrl}")`;
const borderStyleSamples = [
  { className: "border-width:1 border-style:solid border-color:primary-900", value: "solid" },
  { className: "border-width:1 border-style:dashed border-color:primary-900", value: "dashed" },
  { className: "border-width:1 border-style:dotted border-color:primary-900", value: "dotted" },
  { className: "border-width:4 border-style:double border-color:primary-900", value: "double" },
  { className: "border-width:4 border-color:primary-900 border-style:groove", value: "groove" },
  { className: "border-width:4 border-color:primary-900 border-style:ridge", value: "ridge" },
  { className: "border-width:4 border-color:primary-900 border-style:inset", value: "inset" },
  { className: "border-width:4 border-color:primary-900 border-style:outset", value: "outset" },
  { className: "border-width:4 border-color:primary-900 border-style:hidden", value: "hidden" },
  { className: "border-width:4 border-color:primary-900 border-style:none", value: "none" },
] as const;
const outlineStyleSamples = [
  { className: "outline-style:auto outline-color:primary-900 outline-width:2", value: "auto" },
  { className: "outline-style:solid outline-color:primary-900 outline-width:2", value: "solid" },
  { className: "outline-style:dashed outline-color:primary-900 outline-width:2", value: "dashed" },
  { className: "outline-style:dotted outline-color:primary-900 outline-width:2", value: "dotted" },
  { className: "outline-style:double outline-color:primary-900 outline-width:4", value: "double" },
  { className: "outline-style:groove outline-color:primary-900 outline-width:4", value: "groove" },
  { className: "outline-style:ridge outline-color:primary-900 outline-width:4", value: "ridge" },
  { className: "outline-style:inset outline-color:primary-900 outline-width:4", value: "inset" },
  { className: "outline-style:outset outline-color:primary-900 outline-width:4", value: "outset" },
  { className: "outline-style:none outline-color:primary-900 outline-width:2", value: "none" },
] as const;

type BorderSample = {
  className: string;
  sampleClassName?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

function BorderSamples({ dynamicAssetStyle = false, fixture, sampleBaseClassName = "", samples, sampleStyle }: { dynamicAssetStyle?: boolean; fixture?: "discrete-nine-slice"; sampleBaseClassName?: string; samples: readonly BorderSample[]; sampleStyle?: CSSProperties }) {
  return (
    <div className={demoSampleGridClassName}>
      {samples.map((sample) => (
        <LabeledSample key={sample.className} label={sample.className}>
          <div
            className={`${boxClassName} ${sampleBaseClassName} ${sample.sampleClassName ?? sample.className}`}
            style={sampleStyle || sample.style ? { ...sampleStyle, ...sample.style } : undefined}
            data-border-image-repeat-fixture={fixture}
            data-dynamic-asset-style={dynamicAssetStyle ? "" : undefined}
            data-dynamic-variable-style={sample.style && Object.keys(sample.style).some((property) => property.startsWith("--")) ? "" : undefined}
          >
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

function supportedFormGuidance(property: string, value: string, target = property, bracketGuidance = `Uses the exact bracketed CSS value for ${target}.`) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (value.startsWith("$") && value.includes("|")) {
    const variableName = value.slice(1, value.indexOf("|"));
    return `Reads ${target} from the --${variableName} CSS variable with the authored fallback.`;
  }
  if (value.startsWith("$")) return `Reads ${target} from the --${value.slice(1)} CSS variable.`;
  if (value.startsWith("[")) return bracketGuidance;
  return "";
}

function borderTarget(className: string, suffix: string) {
  const token = className.includes(":") ? className.slice(0, className.indexOf(":")) : className;
  const prefix = token.endsWith(suffix) ? token.slice(0, -suffix.length) : token;
  const key = prefix.replace(/^border-/, "");
  if (key === "" || prefix === "border" || token === "border") return "all edges";
  if (key === "t") return "the top edge";
  if (key === "r") return "the right edge";
  if (key === "b") return "the bottom edge";
  if (key === "l") return "the left edge";
  if (key === "x") return "the physical left/right edges";
  if (key === "y") return "the physical top/bottom edges";
  if (key === "a") return "the logical inline axis edges";
  if (key === "c") return "the logical block axis edges";
  if (key === "s") return "the inline-start edge";
  if (key === "e") return "the inline-end edge";
  if (key === "u") return "the block-start edge";
  if (key === "n") return "the block-end edge";
  return "the matching edge";
}

function colorGuidance(property: string, target: string, value: string) {
  const supportedForm = supportedFormGuidance(property, value, target);
  if (supportedForm) return supportedForm;
  if (value === "transparent") return `Makes ${target} transparent.`;
  if (value === "current") return `Uses currentColor for ${target}, so the line follows the element text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for ${target}.`;
  if (value.includes("/")) return `Applies the authored opacity suffix to ${target}.`;
  return `Uses the ${value} palette color for ${target}.`;
}

function borderWidthGuidance(value: string, className: string) {
  const target = borderTarget(className, "-width");
  const supportedForm = supportedFormGuidance("border-width", value, `border width for ${target}`);
  if (supportedForm) return supportedForm;
  if (value === "0") return `Removes the visible border width from ${target}.`;
  if (value.endsWith("x")) return `Uses the ${value} spacing theme token for border width on ${target}.`;
  const width = value === "px" ? "1px" : `${value}px`;
  return `Sets ${target} border width to ${width}; pair it with border-style so the line is visible.`;
}

function outlineWidthGuidance(value: string) {
  if (value === "0") return "Removes the visible outline width.";
  const width = value === "px" ? "1px" : `${value}px`;
  return `Sets the outline width to ${width}; pair it with outline-style so the outline is visible.`;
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
  rd: "border-radius",
  "rd-t": "border-top-left-radius + border-top-right-radius",
  "rd-r": "border-top-right-radius + border-bottom-right-radius",
  "rd-b": "border-bottom-right-radius + border-bottom-left-radius",
  "rd-l": "border-top-left-radius + border-bottom-left-radius",
  "rd-s": "border-start-start-radius + border-end-start-radius",
  "rd-e": "border-start-end-radius + border-end-end-radius",
  "rd-u": "border-start-start-radius + border-start-end-radius",
  "rd-n": "border-end-start-radius + border-end-end-radius",
  "rd-tl": "border-top-left-radius",
  "rd-tr": "border-top-right-radius",
  "rd-br": "border-bottom-right-radius",
  "rd-bl": "border-bottom-left-radius",
  "rd-ss": "border-start-start-radius",
  "rd-se": "border-start-end-radius",
  "rd-es": "border-end-start-radius",
  "rd-ee": "border-end-end-radius",
};
const radiusPrefixes = Object.keys(radiusCssProperties);
const radiusGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-radius", (value, className) => borderGuidance("border-radius", value, className));
const borderRadiusExampleBaseClassName = "border-width:2 border-style:solid border-color:primary-900";
const borderRadiusExamplesNote = "Each example focuses on one radius authoring form: all corners, physical side shorthands, logical side shorthands, physical corners, logical corners, and supported value forms.";
const borderRadiusReferenceNote = "Complete list of theme radius tokens, supported TeaCSS forms, directional radius prefixes, emitted corner properties, and global keywords. Open when you need the full generated surface.";
const borderRadiusSourceHint = "rd:[10px_20px/16px_32px]";

function radiusCssProperty(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  return radiusCssProperties[token] ?? "border-radius";
}

function radiusPrefix(className: string) {
  return className.slice(0, className.indexOf(":"));
}

function radiusTarget(className: string) {
  const token = className.slice(0, className.indexOf(":"));
  const key = token.replace(/^rd-?/, "");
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
  return /^rd-(?:t|r|b|l|s|e|u|n)$/.test(token);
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

function radiusSample(className: string, children?: ReactNode): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `${className} ${borderRadiusExampleBaseClassName}`,
  };
}

const borderRadiusExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "All corners",
    note: "rd:* writes border-radius for every corner. Use none for square corners, scale tokens for normal rounding, and full for pill ends.",
    samples: [radiusSample("rd:none", "none"), radiusSample("rd:1x", "1x"), radiusSample("rd:3x", "3x"), radiusSample("rd:100%", "circle"), radiusSample("rd:9999px", "pill")],
  },
  {
    title: "Physical side shorthands",
    note: "rd-t:, rd-r:, rd-b:, and rd-l: expand to the two browser-supported corner longhands on that physical side.",
    samples: [radiusSample("rd-t:4x", "top"), radiusSample("rd-r:4x", "right"), radiusSample("rd-b:4x", "bottom"), radiusSample("rd-l:4x", "left")],
  },
  {
    title: "Logical side shorthands",
    note: "rd-s:, rd-e:, rd-u:, and rd-n: expand to the two logical corner longhands on that inline or block side.",
    samples: [radiusSample("rd-s:4x", "inline start"), radiusSample("rd-e:4x", "inline end"), radiusSample("rd-u:4x", "block start"), radiusSample("rd-n:4x", "block end")],
  },
  {
    title: "Physical corners",
    note: "Physical corner tokens target one concrete corner. Combine them when opposite or adjacent corners need different rounding.",
    samples: [radiusSample("rd-tl:4x", "top left"), radiusSample("rd-tr:4x", "top right"), radiusSample("rd-br:4x", "bottom right"), radiusSample("rd-bl:4x", "bottom left")],
  },
  {
    title: "Logical corners",
    note: "Logical corner tokens use CSS logical corner pairs: ss, se, es, and ee for start-start, start-end, end-start, and end-end.",
    samples: [radiusSample("rd-ss:4x", "start start"), radiusSample("rd-se:4x", "start end"), radiusSample("rd-es:4x", "end start"), radiusSample("rd-ee:4x", "end end")],
  },
  {
    title: "Supported value forms",
    note: "The all-corner shorthand accepts CSS slash syntax, side shorthands split paired horizontal and vertical radii across their two corners, and a single corner uses a space-separated horizontal/vertical pair.",
    samples: [radiusSample("rd:[10px_20px/16px_32px]", "all corners"), radiusSample("rd-u:[10px_28px/16px_32px]", "side pair"), radiusSample("rd-tl:[10px_16px]", "single corner"), radiusSample("rd:$edgeRadius", "variable")],
  },
];

function BorderRadiusExamplesSection() {
  return <CoreExampleGroups groups={borderRadiusExampleGroups} listAttribute="data-borderradius-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-borderradius-example-row" sourceHint={borderRadiusSourceHint} />;
}

const cornerShapeExampleBaseClassName = "rd:4x border-width:4 border-style:solid border-color:primary-900";
const cornerShapeExampleSampleClassName = "min-w:[120px] text-align:center";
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
  return <BorderSamples samples={samples} sampleBaseClassName={cornerShapeExampleSampleClassName} />;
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

const cornerExampleBaseClassName = "border-width:4 border-style:solid border-color:primary-900";
const cornerExampleSampleClassName = "min-w:[140px] text-align:center";
const cornerExamplesNote = "Each example focuses on one corner authoring form. Current browsers may ignore the corner shorthand, so every sample also has a radius-only placeholder that keeps the affected corner area visible without pretending to reproduce bevel, scoop, notch, or superellipse shapes.";
const cornerSourceHint =
  "corner:none corner:2x corner:[14px_bevel] corner:[14px_scoop] corner:[14px_notch] corner-t:[10px_26px_scoop_notch] corner-r:[14px_bevel] corner-b:[14px_scoop] corner-l:[14px_notch] corner-s:[14px_bevel] corner-e:[14px_scoop] corner-u:[14px_notch] corner-n:2x corner-tl:[18px_superellipse(2)] corner-tr:[14px_scoop] corner-br:[14px_notch] corner-bl:[14px_bevel] corner-ss:[14px_bevel] corner-se:[18px_superellipse(2)] corner-es:[14px_scoop] corner-ee:[14px_notch] corner:$corner rd:[14px] rd-t:[10px_26px] rd-r:[14px] rd-b:[14px] rd-l:[14px] rd-s:[14px] rd-e:[14px] rd-u:[14px] rd-n:2x rd-tl:[18px] rd-tr:[14px] rd-br:[14px] rd-bl:[14px] rd-ss:[14px] rd-se:[18px] rd-es:[14px] rd-ee:[14px]";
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
  const radiusPrefix = prefix === "corner" ? "rd" : prefix.replace(/^corner-/, "rd-");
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
  return <BorderSamples samples={samples} sampleBaseClassName={cornerExampleSampleClassName} />;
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
    samples: [cornerSample("corner:none", "none"), cornerSample("corner:2x", "scale"), cornerSample("corner:[14px_bevel]", "bracket"), cornerSample("corner:$corner", "variable", { "--corner": "14px bevel", "--cornerRadius": "14px" } as CSSProperties, "rd:$cornerRadius")],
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
  const bracketGuidance =
    sideShorthand && value.includes("/")
      ? `Uses the exact bracketed CSS value for the radius on ${target}; slash syntax gives each owned corner separate horizontal and vertical radii.`
      : sideShorthand && value.includes("_")
        ? `Uses the exact bracketed CSS value for the radius on ${target}; the two values map to the two corners on that side.`
        : `Uses the exact bracketed CSS value for the radius on ${target}.`;
  const supportedForm = supportedFormGuidance(radiusCssProperty(className), value, `the radius on ${target}`, bracketGuidance);
  if (supportedForm) return supportedForm;
  if (value === "none") return `Removes rounding from ${target}.`;
  if (value === "100%") return `Uses a percentage radius on ${target}, which draws a circle on a square box and an ellipse on a wide one.`;
  if (value === "9999px") return `Uses a radius larger than the box on ${target}, so the corners read as a pill at any width.`;
  if (sideShorthand) return `Uses radius scale ${value} on ${target} and emits both supported corner longhands.`;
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
  const bracketGuidance =
    property === "border-image-source"
      ? "Uses the exact bracketed CSS image value for border-image-source."
      : property === "border-image-slice" && value.includes("fill")
        ? "Uses the exact bracketed CSS value for border-image-slice and paints the center region with fill."
        : property === "border-image"
          ? "Uses the exact bracketed CSS border-image shorthand, keeping its source, slice, width, outset, and repeat components together."
          : `Uses the exact bracketed CSS value for ${property}.`;
  const supportedForm = supportedFormGuidance(property, value, property, bracketGuidance);
  if (supportedForm) return supportedForm;
  if (property === "border-image-source") {
    if (value === "none") return "Clears the border image source so the normal border color paints instead.";
    return `Uses ${value} as the border-image source.`;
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

function borderImageRepeatGuidance(value: string) {
  const supportedForm = supportedFormGuidance("border-image-repeat", value, "border-image-repeat", "Uses the exact bracketed CSS value for border-image-repeat, including distinct horizontal and vertical modes.");
  if (supportedForm) return supportedForm;
  if (value === "stretch") return "Stretches each border-image slice until it fills the edge.";
  if (value === "repeat") return "Tiles the border-image slices along the edge and clips partial tiles.";
  if (value === "round") return "Tiles whole border-image slices and scales them so they fit exactly.";
  if (value === "space") return "Distributes leftover space between whole border-image tiles.";
  return `Sets border-image-repeat to ${value}.`;
}

function borderGuidance(property: string, value: string, className: string) {
  if (property === "border") return supportedFormGuidance(property, value, "complete border shorthand");
  if (property === "border-width") return borderWidthGuidance(value, className);
  if (property === "border-color") return colorGuidance(property, `border color on ${borderTarget(className, "-color")}`, value);
  if (property === "border-radius") return borderRadiusGuidance(value, className);
  if (property === "corner-shape") return cornerShapeGuidance(value, className);
  if (property === "corner") return cornerShorthandGuidance(value, className);
  if (property === "border-shape") return borderShapeGuidance(value);
  if (property === "outline") return supportedFormGuidance(property, value, "complete outline shorthand");
  if (property === "outline-width") return outlineWidthGuidance(value);
  if (property === "outline-color") return colorGuidance(property, "outline color", value);
  if (property === "outline-offset") return outlineOffsetGuidance(value);
  if (property === "divide-width") return divideWidthGuidance(value, className);
  if (property === "border-image-repeat") return borderImageRepeatGuidance(value);
  if (property === "border-style" || property === "outline-style" || property === "divide-style") return lineStyleGuidance(property, value);
  if (property === "divide-color") return colorGuidance(property, "divider-line color", value);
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
  const properties = row.css ? cssLearningDeclarations(row.css).map(({ property }) => property) : [];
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
  borderReferenceRow("border-inline:[2px_solid_#0f766e]", "border-inline:2px solid #0f766e;", "Uses bracket syntax for the logical inline-axis border shorthand."),
  borderReferenceRow("border-u:$value", "border-block-start:var(--value);", "Reads a logical block-start border shorthand from a value-side CSS variable."),
]);
const borderGlobalRows = globalKeywordValues.map((value) => borderInputRow("border", "border", value, value, cascadeGuidance("border", value)));

function BorderTokenReference() {
  return cssPropertyReferenceGroups("border", [cssPropertyReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", borderSupportedRows), cssPropertyReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", borderGlobalRows)]);
}

const borderWidthGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-width", (value, className) => borderGuidance("border-width", value, className));
const borderWidthSupportedRows = borderWidthGuidanceRows.filter((row) => !isGlobalKeywordValue(row.value));
const borderWidthGlobalRows = borderWidthGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BorderWidthTokenReference() {
  return cssPropertyReferenceGroups("border-width", [cssPropertyReferenceGroup(tokenReferenceTitles.supportedForms, "supported-forms", borderWidthSupportedRows), cssPropertyReferenceGroup(tokenReferenceTitles.globalKeywords, "global-keywords", borderWidthGlobalRows)]);
}

const borderStyleGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-style", (value, className) => borderGuidance("border-style", value, className));
const borderStyleCssKeywordRows = borderStyleGuidanceRows.filter((row) => !isGlobalKeywordValue(row.value));
const borderStyleSupportedRows = [
  borderInputRow("border-style", "border-style", "[dashed]", "dashed", "Uses bracket syntax for an exact border-style value."),
  borderInputRow("border-style", "border-style", "$value", "var(--value)", "Reads border-style from a value-side CSS variable."),
  borderInputRow("border-style", "border-style", "$value|dotted", "var(--value, dotted)", "Reads a CSS variable and falls back to dotted when the variable is unset."),
  borderInputRow("border-inline-style", "border-inline-style", "$value", "var(--value)", "Reads a logical inline-axis border style from a value-side CSS variable."),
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
const borderColorCssKeywordValues = new Set(["transparent", "current", "black", "white"]);
const borderColorCssKeywordRows: GeneratedGuidanceRow[] = [
  ...borderColorPaletteGroups.special.filter((row) => borderColorCssKeywordValues.has(row.value)),
  ...Array.from(cssNamedColors)
    .filter((value) => !borderColorCssKeywordValues.has(value))
    .map((value) => borderColorInputRow("border-color", "border-color", value, value, `Passes the CSS ${value} color keyword through as the border color.`)),
];

const borderColorSupportedClassNames = new Set(["border-color:[#abc]", "border-color:$color", "border-color:$color|white", "border-color:red-500/50", "border-t-color:red-500", "border-t-color:red-500/50", "border-inline-color:red-500", "border-s-color:red-500", "border-u-color:red-500", "border-u-color:$color"]);
const borderColorSupportedFormRows = borderColorGuidanceRows.filter((row) => borderColorSupportedClassNames.has(row.className));
const borderColorGlobalKeywordRows = borderColorBaseRows.filter((row) => isGlobalKeywordValue(row.value));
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

const borderColorExampleBaseClassName = "border-width:4 border-style:solid";
const borderColorSourceHint = "border-color:black border-color:white border-t-color:pink-500 border-inline-color:teal-500";

function borderColorSample(className: string, children?: ReactNode, sampleExtraClassName = ""): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `${borderColorExampleBaseClassName} ${className} ${sampleExtraClassName}`,
  };
}

const borderColorSamples = {
  arbitrary: borderColorSample("border-color:[lab(50%_40_59.5)]", "arbitrary", "text-color:white"),
  current: borderColorSample("border-color:current", "currentColor", "text-color:primary-900"),
  functionColor: borderColorSample("border-color:rgb(0,0,0)", "color fn"),
  inlineAxis: borderColorSample("border-inline-color:teal-500", "inline"),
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

const borderImageRepeatGuidanceRows = rowsForGeneratedGuidance(bordersTable, "border-image-repeat", (value) => borderImageRepeatGuidance(value));
const borderImageRepeatCssKeywordValues = new Set(["stretch", "repeat", "round", "space"]);
const borderImageRepeatCssKeywordRows = borderImageRepeatGuidanceRows.filter((row) => borderImageRepeatCssKeywordValues.has(row.value));
const borderImageRepeatSupportedFormRows = borderImageRepeatGuidanceRows.filter((row) => !borderImageRepeatCssKeywordValues.has(row.value) && !isGlobalKeywordValue(row.value));
const borderImageRepeatGlobalKeywordRows = borderImageRepeatGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));

function BorderImageRepeatTokenReference() {
  const groups: RuleReferenceGroup[] = [
    {
      title: tokenReferenceTitles.cssKeywords,
      dataValue: "css-keywords",
      rows: referenceRows(borderImageRepeatCssKeywordRows),
    },
    {
      title: tokenReferenceTitles.supportedForms,
      dataValue: "supported-forms",
      rows: referenceRows(borderImageRepeatSupportedFormRows),
    },
    {
      title: tokenReferenceTitles.globalKeywords,
      dataValue: "global-keywords",
      rows: referenceRows(borderImageRepeatGlobalKeywordRows),
    },
  ];

  return <TokenReferenceGroups anchorPrefix="border-image-repeat" groups={groups} />;
}

const borderImageRepeatSourceUrl = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><path fill="#202020" d="M0 0h30v30H0z"/><path fill="#202020" d="M30 0h30v30H30z"/><circle fill="#fff" cx="45" cy="15" r="6"/><path fill="#b4b4b4" d="M60 0h30v30H60z"/><path fill="#202020" d="M60 30h30v30H60z"/><path fill="#fff" d="m75 36 7 9-7 9-7-9z"/><path fill="#3a3a3a" d="M60 60h30v30H60z"/><path fill="#202020" d="M30 60h30v30H30z"/><path fill="#fff" d="M36 69h18v12H36z"/><path fill="#8d8d8d" d="M0 60h30v30H0z"/><path fill="#202020" d="M0 30h30v30H0z"/><path fill="#fff" d="m6 45 9-7 9 7-9 7z"/></svg>')}`;
const borderImageRepeatAssetStyle = { borderImageSource: `url("${borderImageRepeatSourceUrl}")` } as const;
const borderImageRepeatFixtureClassName = "box-sizing:border-box w:[220px] h:[96px] d:grid place-items:center border-width:14 border-style:solid border-image-slice:30";
const borderImageRepeatSamples = [
  { className: "border-image-repeat:stretch", sampleClassName: "border-image-repeat:stretch", children: "stretch" },
  { className: "border-image-repeat:repeat", sampleClassName: "border-image-repeat:repeat", children: "repeat" },
  { className: "border-image-repeat:round", sampleClassName: "border-image-repeat:round", children: "round" },
  { className: "border-image-repeat:space", sampleClassName: "border-image-repeat:space", children: "space" },
] as const;
const borderImageRepeatExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "border-image-repeat",
    note: "stretch scales each border-image slice to fill the edge. repeat tiles the slices and clips partial tiles.",
    samples: borderImageRepeatSamples.slice(0, 2),
  },
  {
    title: "border-image-repeat",
    note: "round scales whole tiles to fit exactly, while space distributes leftover room between whole tiles.",
    samples: borderImageRepeatSamples.slice(2),
  },
];
const borderImageRepeatExamplesNote = "Each example uses the same border-image source and changes only the repeat mode.";
const borderImageRepeatReferenceNote = "CSS keywords, TeaCSS-supported forms, and global keywords for border-image-repeat via border-image-repeat.";

function BorderImageRepeatExamplesSection() {
  return (
    <CoreExampleGroups
      groups={borderImageRepeatExampleGroups}
      listAttribute="data-borderrepeat-example-list"
      renderSamples={(group) => <BorderSamples dynamicAssetStyle fixture="discrete-nine-slice" samples={group.samples} sampleBaseClassName={borderImageRepeatFixtureClassName} sampleStyle={borderImageRepeatAssetStyle} />}
      rowAttribute="data-borderrepeat-example-row"
    />
  );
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
    title: "Explicit border",
    note: "Width, style, and color are explicit, so the class states the complete visual result.",
    samples: [borderSample("border-width:1 border-style:solid border-color:neutral-500", "theme border"), borderSample("border-width:1 border-style:solid border-color:current", "current")],
  },
  {
    title: "Axis pairs",
    note: "border-x/y target physical left/right and top/bottom pairs; border-a/c target logical inline/block axes.",
    samples: [
      borderSample("border-x-width:1 border-x-style:solid border-color:primary-900", "physical x"),
      borderSample("border-y-width:1 border-y-style:solid border-color:primary-900", "physical y"),
      borderSample("border-inline-width:1 border-inline-style:solid border-color:primary-900", "inline"),
      borderSample("border-block-width:1 border-block-style:solid border-color:primary-900", "block"),
    ],
  },
  {
    title: "Physical sides",
    note: "t, r, b, and l target physical top, right, bottom, and left edges for fixed-direction layouts.",
    samples: [
      borderSample("border-t-width:1 border-t-style:solid border-color:primary-900", "top"),
      borderSample("border-r-width:1 border-r-style:solid border-color:primary-900", "right"),
      borderSample("border-b-width:1 border-b-style:solid border-color:primary-900", "bottom"),
      borderSample("border-l-width:1 border-l-style:solid border-color:primary-900", "left"),
    ],
  },
  {
    title: "Logical sides",
    note: "s, e, u, and n target inline-start, inline-end, block-start, and block-end edges.",
    samples: [
      borderSample("border-s-width:1 border-s-style:solid border-color:primary-900", "inline start"),
      borderSample("border-e-width:1 border-e-style:solid border-color:primary-900", "inline end"),
      borderSample("border-u-width:1 border-u-style:solid border-color:primary-900", "block start"),
      borderSample("border-n-width:1 border-n-style:solid border-color:primary-900", "block end"),
    ],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a value-side variable for complete CSS border shorthand values.",
    samples: [borderSample("border:[2px_solid_currentColor]", "shorthand"), borderSample("border:$panelBorder|2px_solid_currentColor", "fallback")],
  },
];
const borderExamplesNote = "Each example focuses on one explicit border authoring form: longhand composition, axis pairs, physical sides, logical sides, and complete shorthand values.";
const borderReferenceNote = "Complete border shorthand forms, directional border forms, and global keywords. Open when you need the full generated surface.";

function BorderExamplesSection() {
  return (
    <CoreExampleGroups groups={borderExampleGroups} listAttribute="data-border-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-border-example-row" sourceHint="border:[2px_solid_currentColor] border-x-width:1 border-inline-style:solid border-color:primary-900" />
  );
}

const borderWidthExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Scale widths",
    note: "Numeric widths map to pixel values; style and color remain explicit.",
    samples: [borderSample("border-width:1 border-style:solid border-color:neutral-500", "1px"), borderSample("border-width:4 border-style:solid border-color:neutral-500", "4px")],
  },
  {
    title: "Directional widths",
    note: "Physical and logical edge prefixes change one side or axis while style and color remain explicit.",
    samples: [
      borderSample("border-t-width:3 border-t-style:solid border-color:primary-900", "top"),
      borderSample("border-x-width:3 border-x-style:solid border-color:primary-900", "physical x"),
      borderSample("border-inline-width:3 border-inline-style:solid border-color:primary-900", "inline"),
      borderSample("border-u-width:3 border-u-style:solid border-color:primary-900", "block start"),
    ],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the width is not part of the numeric scale.",
    samples: [borderSample("border-width:[3px] border-style:solid border-color:neutral-500", "3px"), borderSample("border-width:$lineWidth|3px border-style:solid border-color:neutral-500", "variable")],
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
    note: "Border style uses the CSS line-style vocabulary. Each sample supplies an explicit width and color.",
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
    samples: [borderSample("border-width:1 border-style:[dashed] border-color:primary-900", "bracket"), borderSample("border-width:1 border-style:$lineStyle|dotted border-color:primary-900", "fallback")],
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
    <DemoCanvasWithReference
      title="border"
      intro="Use explicit longhands or a complete bracket/variable shorthand. Direction prefixes choose the full box, physical pairs, logical axes, physical sides, or logical sides."
      examplesNote={borderExamplesNote}
      reference={<BorderTokenReference />}
      referenceNote={borderReferenceNote}
    >
      <BorderExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderWidthDemo() {
  return (
    <DemoCanvasWithReference title="border-width" intro="Border width changes line thickness. Pair it with explicit border-style and border-color values when the line must be visible." examplesNote={borderWidthExamplesNote} reference={<BorderWidthTokenReference />} referenceNote={borderWidthReferenceNote}>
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
      <BrowserGatedCssNote property="corner" value="14px bevel" effect="live corner shorthand rendering; the radius-only placeholder is only an orientation aid" />
      <CornerExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderShapeDemo() {
  const sampleClassName = `${boxClassName} w:[112px] h:[112px] d:grid place-items:center text-align:center`;
  return (
    <BorderCanvas title="border-shape" intro="Draws the border along one or two CSS basic-shape paths." property="border-shape" label="border-shape:" note="border-shape changes the whole border path. When it is not none, CSS Borders 4 says border-radius and corner-shape are ignored for painting that border.">
      <DemoSection label="border-shape:[circle(50%)]" note="One basic shape paints the border as a stroked path.">
        <div className={`border-shape:[circle(50%)] border-width:4 border-style:solid border-color:primary-900 ${sampleClassName}`}>circle</div>
      </DemoSection>

      <DemoSection label="border-shape:[inset(10%)]" note="Inset shapes keep the path inside the border box.">
        <div className={`border-shape:[inset(10%)] border-width:4 border-style:solid border-color:primary-900 ${sampleClassName}`}>inset</div>
      </DemoSection>

      <DemoSection label="border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]" note="Two shapes paint the area between an outer path and an inner path.">
        <BrowserGatedCssNote property="border-shape" value="circle(50%) padding-box, inset(10%) content-box" effect="a guaranteed live two-path border-shape rendering" />
        <div className={`border-shape:[circle(50%)_padding-box,_inset(10%)_content-box] border-width:4 border-style:solid border-color:primary-900 ${sampleClassName}`}>two paths</div>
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
const outlineColorCssKeywordValues = new Set(["transparent", "current", "black", "white"]);
const outlineColorCssKeywordRows = withAdditionalRows(
  outlineColorPaletteGroups.special.filter((row) => outlineColorCssKeywordValues.has(row.value)),
  [
    outlineColorReferenceRow("red", "red", "Passes the CSS red color keyword through as the outline color."),
    outlineColorReferenceRow("auto", "auto", "Lets the browser choose the outline color."),
    outlineColorReferenceRow("invert", "invert", "Uses the legacy CSS outline-color invert keyword when the browser supports it."),
    ...Array.from(cssNamedColors).map((value) => outlineColorReferenceRow(value, value, `Passes the CSS ${value} color keyword through as the outline color.`)),
  ],
);
const outlineColorSupportedValues = new Set(["[#abc]", "$color", "$color|white", "red-500/50"]);
const outlineColorSupportedRows = outlineColorGuidanceRows.filter((row) => outlineColorSupportedValues.has(row.value));
const outlineColorGlobalRows = outlineColorGuidanceRows.filter((row) => isGlobalKeywordValue(row.value));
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

function outlineSample(className: string, children?: ReactNode): BorderSample {
  return {
    children: children ?? tokenValueFromClassName(className),
    className,
    sampleClassName: `outline-width:1 outline-style:solid outline-color:neutral-500 ${className} ${outlineBoxClassName}`,
  };
}

const outlineExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Explicit outline",
    note: "Width, style, and color are explicit, so the class states the complete visual result.",
    samples: [outlineSample("outline-width:1 outline-style:solid outline-color:neutral-500", "theme outline"), outlineSample("outline-width:1 outline-style:solid outline-color:current", "current")],
  },
  {
    title: "Longhand composition",
    note: "Compose width, style, and color longhands when only one part needs to change.",
    samples: [outlineSample("outline-style:solid outline-width:3 outline-color:primary-900", "width + color"), outlineSample("outline-width:1 outline-style:dashed outline-color:neutral-900", "style + color")],
  },
  {
    title: "Offset outside the border",
    note: "outline-offset moves the painted ring away from the border edge without changing the element's layout size.",
    samples: [outlineSample("outline-offset:0", "tight"), outlineSample("outline-offset:4", "4px gap")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or a value-side variable for complete CSS outline shorthand values.",
    samples: [outlineSample("outline:[2px_solid_currentColor]", "shorthand"), outlineSample("outline:$focusOutline|2px_solid_currentColor", "fallback")],
  },
];
const outlineExamplesNote = "Each example focuses on one explicit outline authoring form: longhand composition, offset spacing, and complete shorthand values.";
const outlineReferenceNote = "Complete outline shorthand forms and global keywords. Open when you need the full generated surface.";

function OutlineExamplesSection() {
  return <CoreExampleGroups groups={outlineExampleGroups} listAttribute="data-outline-example-list" renderSamples={(group) => <BorderSamples samples={group.samples} />} rowAttribute="data-outline-example-row" sourceHint="outline:[2px_solid_currentColor] outline-color:primary-900 outline-offset:4" />;
}

const outlineWidthExampleGroups: readonly CoreExampleGroup<BorderSample>[] = [
  {
    title: "Scale widths",
    note: "Numeric widths map to pixel values; style and color remain explicit.",
    samples: [outlineSample("outline-style:solid outline-width:1", "1px"), outlineSample("outline-style:solid outline-width:4", "4px")],
  },
  {
    title: "CSS keywords",
    note: "thin, medium, and thick pass through as CSS outline-width keywords.",
    samples: [outlineSample("outline-style:solid outline-width:thin", "thin"), outlineSample("outline-style:solid outline-width:thick", "thick")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the width is not part of the numeric scale.",
    samples: [outlineSample("outline-style:solid outline-width:[3px]", "3px"), outlineSample("outline-style:solid outline-width:$outlineWidth|3px", "variable")],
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
    samples: [outlineSample("outline-style:[dashed] outline-color:neutral-900 outline-width:2", "bracket"), outlineSample("outline-style:$lineStyle|dotted outline-color:neutral-900 outline-width:2", "fallback")],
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
    samples: [outlineSample("outline-color:pink-500", "pink"), outlineSample("outline-color:teal-500", "teal")],
  },
  {
    title: "Opacity and currentColor",
    note: "Add /NN for alpha, or use current when the outline should follow the element text color.",
    samples: [outlineSample("outline-color:red-800/50 outline-width:3", "50% alpha"), outlineSample("outline-color:current", "current")],
  },
  {
    title: "Supported value forms",
    note: "Raw CSS color keywords, bracketed arbitrary colors, and value-side variables cover non-palette outline colors.",
    samples: [outlineSample("outline-color:red", "named"), outlineSample("outline-color:[#abc]", "arbitrary"), outlineSample("outline-color:$ring|#0f766e", "fallback")],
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
    samples: [outlineSample("outline-offset:0", "0"), outlineSample("outline-offset:2", "2px"), outlineSample("outline-offset:4", "4px")],
  },
  {
    title: "Supported value forms",
    note: "Use bracket syntax or CSS variables with fallbacks when the offset is not part of the numeric scale.",
    samples: [outlineSample("outline-offset:[10px]", "10px"), outlineSample("outline-offset:$offset|6px", "variable")],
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
      <DemoSection label="divide-y-width:2 divide-style:solid divide-color:primary-900" note="Horizontal dividers between vertically stacked children.">
        <div className={`divide-y-width:2 divide-style:solid divide-color:primary-900 ${surfaceClassName}`}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-x-width:2 divide-style:solid divide-color:primary-900 d:flex" note="Vertical dividers between children laid out in a row.">
        <div className={`divide-x-width:2 divide-style:solid divide-color:primary-900 d:flex ${surfaceClassName}`}>
          <div className="p:2x">col one</div>
          <div className="p:2x">col two</div>
          <div className="p:2x">col three</div>
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function DivideStyleDemo() {
  return (
    <BorderCanvas title="divide-style" intro="Switches the line style of borders inserted between stacked children." property="divide-style" label="divide-style:" note="Divider style uses the same CSS line-style vocabulary as border-style, but applies to the separators inserted between children.">
      <DemoSection label="divide-style:solid divide-y-width:2 divide-color:primary-900" note="Solid divider lines.">
        <div className={`divide-style:solid divide-y-width:2 divide-color:primary-900 ${surfaceClassName}`}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dashed divide-y-width:2 divide-color:primary-900" note="Dashed divider lines.">
        <div className={`divide-style:dashed divide-y-width:2 divide-color:primary-900 ${surfaceClassName}`}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-style:dotted divide-y-width:2 divide-color:primary-900" note="Dotted divider lines.">
        <div className={`divide-style:dotted divide-y-width:2 divide-color:primary-900 ${surfaceClassName}`}>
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
        <div className={`divide-color:teal-500 divide-style:solid divide-y-width:2 ${surfaceClassName}`}>
          <Rows />
        </div>
      </DemoSection>

      <DemoSection label="divide-color:pink-500 divide-style:solid divide-y-width:2" note="A different hue from the same scale.">
        <div className={`divide-color:pink-500 divide-style:solid divide-y-width:2 ${surfaceClassName}`}>
          <Rows />
        </div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function OutlineDemo() {
  return (
    <DemoCanvasWithReference title="outline" intro="Use explicit longhands or a complete bracket/variable shorthand. Outline draws outside the box and does not take layout space." examplesNote={outlineExamplesNote} reference={<OutlineTokenReference />} referenceNote={outlineReferenceNote}>
      <OutlineExamplesSection />
    </DemoCanvasWithReference>
  );
}

export function BorderImageSourceDemo() {
  function SourceSample({ className, source, children }: { className: string; source: "gradient" | "none"; children: ReactNode }) {
    const previewClassName = source === "gradient" ? "bg-image:[linear-gradient(red,blue)]" : "border:[1px_dashed_currentColor] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";

    return (
      <div className="d:flex flex-wrap:wrap align-items:center gap:5x p:5x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] rd:2x">
        <div className="d:grid gap:2x justify-items:center">
          <div className={`d:grid place-items:center w:[120px] h:[64px] rd:1x ${previewClassName}`}>{source === "none" ? "none" : null}</div>
          <span className="font-size:[12px] opacity:70">border-image-source</span>
        </div>
        <span aria-hidden="true" className="font-size:[24px] opacity:50">
          →
        </span>
        <div className="d:grid gap:2x justify-items:center">
          <div className={`${borderImageBoxClassName} w:[240px] h:[104px] border-width:14 border-style:solid border-color:neutral-900 border-image-slice:1 ${className}`} data-border-image-source-box="">
            {children}
          </div>
          <span className="font-size:[12px] opacity:70">Same border box · slice:1</span>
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
  const dynamicAssetStyle = { borderImageSource: nineSliceSource } as const;

  function SliceSample({ className, children, result }: { className: string; children: ReactNode; result: ReactNode }) {
    return (
      <div className="d:flex flex-wrap:wrap align-items:center gap:5x p:5x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] rd:2x">
        <div className="d:grid gap:2x justify-items:center">
          <img src={nineSliceSourceUrl} alt="90 by 90 source split into nine colored regions" width={90} height={90} className="d:block" />
          <span className="font-size:[12px] opacity:70">90×90 source · cut at 30</span>
        </div>
        <span aria-hidden="true" className="font-size:[24px] opacity:50">
          →
        </span>
        <div className="d:grid gap:2x justify-items:center">
          <div className={`${borderImageBoxClassName} w:[240px] h:[126px] border-width:18 border-style:solid ${className}`} style={dynamicAssetStyle} data-border-image-slice-box="" data-dynamic-asset-style="">
            {children}
          </div>
          <span className="font-size:[12px] opacity:70">{result}</span>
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
  function WidthSample({ className, children }: { className: string; children: ReactNode }) {
    return (
      <div className="d:inline-grid gap:[10px] justify-items:center p:5x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] rd:2x">
        <div className="pos:relative">
          <div className={`${borderImageBoxClassName} w:[220px] h:[104px] border-width:8 border-style:solid ${borderImageGradientSourceClassName} border-image-slice:1 ${className}`} data-border-image-width-box="">
            {children}
          </div>
          <div aria-hidden="true" className="pos:absolute i:0 border:[1px_dashed_currentColor] opacity:70 pointer-events:none" />
        </div>
        <span className="font-size:[12px] opacity:70">Dashed line = same border box · color = painted band</span>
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
  function OutsetSample({ className, children }: { className: string; children: ReactNode }) {
    return (
      <div className="d:inline-grid gap:[10px] justify-items:center p:6x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] rd:2x">
        <div className="pos:relative">
          <div className={`${borderImageBoxClassName} w:[184px] h:[76px] border-width:8 border-style:solid ${borderImageGradientSourceClassName} border-image-slice:1 ${className}`} data-border-image-outset-box="">
            {children}
          </div>
          <div aria-hidden="true" className="pos:absolute i:0 border:[1px_dashed_currentColor] opacity:70 pointer-events:none" />
        </div>
        <span className="font-size:[12px] opacity:70">Dashed line = unchanged border box</span>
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
        <div className={`border-image:[linear-gradient(red,blue)_1] border-width:8 border-style:solid ${boxClassName}`}>shorthand border</div>
      </DemoSection>
    </BorderCanvas>
  );
}

export function BorderImageRepeatDemo() {
  return (
    <DemoCanvasWithReference title="border-image-repeat" intro="Controls how a border-image tiles along the edges. It maps to CSS border-image-repeat." examplesNote={borderImageRepeatExamplesNote} reference={<BorderImageRepeatTokenReference />} referenceNote={borderImageRepeatReferenceNote}>
      <BorderImageRepeatExamplesSection />
    </DemoCanvasWithReference>
  );
}
