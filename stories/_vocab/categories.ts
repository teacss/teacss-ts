// The single authored input for the generated vocabulary reference data.
//
// For each rule category, list one group per page (`property`), the prefix(es),
// and the value-set(s). `gen-vocab.mjs` expands these to tokens
// (`<prefix>:<value>`, or the bare value when `bare`), runs each through
// presetStandard, and writes the emitted CSS grouped by `property` — one
// reference page per property. Groups sharing a `property` merge into one page.

import * as c from "../../packages-presets/preset-standard/src/constants";
import { animation } from "../../packages-presets/preset-standard/src/themes/animation";
import { colors } from "../../packages-presets/preset-standard/src/themes/colors";
import { spacing } from "../../packages-presets/preset-standard/src/themes/spacing";

export type VocabGroup = {
  /** Page name for this group — the CSS property (e.g. "width", "min-width"). */
  property: string;
  /** Class prefixes, e.g. ["p", "px", "py"]. Ignored when `bare` is true. */
  prefixes: string[];
  /** Every value to enumerate, e.g. spacing-scale keys or palette `name-NN`. */
  values: readonly string[];
  /** When true, the token is the bare value itself (e.g. `flex`), no prefix/colon. */
  bare?: boolean;
};

// Full palette: every family × every step (`red-500`, `blue-800`, …).
const palette = Object.entries(colors).flatMap(([family, steps]) => Object.keys(steps).map((step) => `${family}-${step}`));
const colorValues = [...palette, "transparent", "current", "black", "white"];

// 1x…9x. DEFAULT is a theme-internal passthrough key, not a user-facing value.
const spacingValues = Object.keys(spacing).filter((k) => k !== "DEFAULT");
const paddingPrefixes = ["p", "px", "py", "pt", "pr", "pb", "pl", "pis", "pie", "pbs", "pbe"];
const marginPrefixes = paddingPrefixes.map((p) => `m${p.slice(1)}`);
const gapReferenceValues = [...c.gapValues, "normal"] as const;

// Opacity / filter percents are continuous; enumerate a finite representative ramp.
const percentRamp = ["0", "5", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "90", "95", "100"];

export const categories: Record<string, VocabGroup[]> = {
  spacing: [
    { property: "padding", prefixes: paddingPrefixes, values: spacingValues },
    { property: "margin", prefixes: marginPrefixes, values: [...spacingValues, "auto"] },
    { property: "space", prefixes: ["space-x", "space-y"], values: spacingValues },
  ],

  sizing: [
    { property: "width", prefixes: ["w"], values: c.sizingValues },
    { property: "min-width", prefixes: ["min-w"], values: c.sizingValues },
    { property: "max-width", prefixes: ["max-w"], values: c.sizingValues },
    { property: "height", prefixes: ["h"], values: c.sizingValues },
    { property: "min-height", prefixes: ["min-h"], values: c.sizingValues },
    { property: "max-height", prefixes: ["max-h"], values: c.sizingValues },
    { property: "square", prefixes: ["square"], values: c.sizingValues },
    { property: "min-square", prefixes: ["min-square"], values: c.sizingValues },
    { property: "max-square", prefixes: ["max-square"], values: c.sizingValues },
    { property: "inline-size", prefixes: ["inline-size"], values: c.sizingValues },
    { property: "block-size", prefixes: ["block-size"], values: c.sizingValues },
    { property: "min-inline-size", prefixes: ["min-inline-size"], values: c.sizingValues },
    { property: "max-inline-size", prefixes: ["max-inline-size"], values: c.sizingValues },
    { property: "min-block-size", prefixes: ["min-block-size"], values: c.sizingValues },
    { property: "max-block-size", prefixes: ["max-block-size"], values: c.sizingValues },
  ],

  positioning: [
    // display
    { property: "display", prefixes: ["display"], values: c.displayValues },
    { property: "display", bare: true, prefixes: [], values: c.displayValues },
    { property: "box-sizing", prefixes: ["box-sizing"], values: c.boxSizingValues },
    { property: "box-sizing", bare: true, prefixes: [], values: ["border-box", "content-box"] },
    { property: "box-decoration-break", prefixes: ["box-decoration"], values: c.boxDecorationValues },
    { property: "visibility", prefixes: ["vis"], values: c.visibilityValues },
    { property: "visibility", bare: true, prefixes: [], values: ["visible", "invisible", "collapse"] },
    // positioned layout
    { property: "position", prefixes: ["position"], values: c.positionValues },
    { property: "position", bare: true, prefixes: [], values: c.positionValues },
    { property: "inset", prefixes: ["inset", "inset-x", "inset-y", "top", "right", "bottom", "left", "start", "end"], values: c.positionEdgeValues },
    { property: "z-index", prefixes: ["z"], values: c.zIndexValues },
    { property: "float", prefixes: ["float"], values: c.floatValues },
    { property: "clear", prefixes: ["clear"], values: c.clearValues },
    { property: "anchor-name", prefixes: ["anchor-name"], values: ["none", "--anchor", "--tooltip"] },
    { property: "position-anchor", prefixes: ["position-anchor"], values: ["auto", "--anchor", "--tooltip"] },
    { property: "position-area", prefixes: ["position-area"], values: ["top", "bottom", "left", "right", "center", "start", "end", "span-all", "block-start", "inline-end", "none", "[top_left]", "[bottom_right]"] },
  ],

  layout: [
    { property: "columns", prefixes: ["columns"], values: ["auto", "1", "2", "3", "4", "5", "6", "7", "8", "9", ...c.containerKeywords] },
    { property: "column-span", prefixes: ["column-span"], values: c.columnSpanValues },
    { property: "break-before", prefixes: ["break-before"], values: c.breakBeforeValues },
    { property: "break-after", prefixes: ["break-after"], values: c.breakAfterValues },
    { property: "break-inside", prefixes: ["break-inside"], values: c.breakInsideValues },
    { property: "overflow", prefixes: ["overflow", "overflow-x", "overflow-y"], values: c.overflowValues },
    { property: "overflow-anchor", prefixes: ["overflow-anchor"], values: ["auto", "none"] },
    { property: "overflow-clip-margin", prefixes: ["overflow-clip-margin"], values: ["0", "2", "4", "[1rem]", "[content-box_2px]"] },
    { property: "object-fit", prefixes: ["object-fit"], values: c.objectFitValues },
    { property: "object-position", prefixes: ["object-position"], values: c.objectPositionValues },
    { property: "aspect-ratio", prefixes: ["aspect-ratio"], values: c.aspectValues },
    { property: "shape-outside", prefixes: ["shape-outside"], values: [...c.shapeOutsideValues, "[circle(50%)]", "[url(mask.png)]"] },
    { property: "shape-margin", prefixes: ["shape-margin"], values: ["8", "1rem", "10%", "[2px]"] },
    { property: "shape-image-threshold", prefixes: ["shape-image-threshold"], values: ["0", "0.5", "1", "50%"] },
  ],

  containment: [
    { property: "contain", prefixes: ["contain"], values: c.containValues },
    { property: "content-visibility", prefixes: ["content-vis"], values: c.contentVisibilityValues },
    { property: "container-type", prefixes: ["container-type"], values: c.containerTypeValues },
    { property: "container-name", prefixes: ["container-name"], values: ["none", "sidebar", "main", "card"] },
    { property: "contain-intrinsic-size", prefixes: ["contain-intrinsic-size"], values: ["none", "300px", "300", "[auto_300px]"] },
    { property: "contain-intrinsic-width", prefixes: ["contain-intrinsic-width"], values: ["none", "300px", "300", "[auto_300px]"] },
    { property: "contain-intrinsic-height", prefixes: ["contain-intrinsic-height"], values: ["none", "200px", "200", "[auto_200px]"] },
    { property: "contain-intrinsic-block-size", prefixes: ["contain-intrinsic-block-size"], values: ["none", "100px", "100", "[auto_100px]"] },
    { property: "contain-intrinsic-inline-size", prefixes: ["contain-intrinsic-inline-size"], values: ["none", "50px", "50", "[auto_50px]"] },
  ],

  flexbox: [
    { property: "flex-direction", prefixes: ["flex-direction"], values: c.flexDirectionValues },
    { property: "flex-direction", bare: true, prefixes: [], values: c.flexDirectionValues.map((v) => `flex-${v}`) },
    { property: "flex-wrap", prefixes: ["flex-wrap"], values: c.flexWrapValues },
    { property: "flex-wrap", bare: true, prefixes: [], values: c.flexWrapValues.map((v) => `flex-${v}`) },
    { property: "flex", prefixes: ["flex"], values: c.flexValues },
    { property: "flex-basis", prefixes: ["flex-basis"], values: c.flexBasisValues },
    { property: "flex-grow", prefixes: ["flex-grow"], values: c.flexGrowValues },
    { property: "flex-shrink", prefixes: ["flex-shrink"], values: c.flexShrinkValues },
    { property: "order", prefixes: ["order"], values: c.orderValues },
    { property: "gap", prefixes: ["gap", "gap-x", "gap-y"], values: gapReferenceValues },
  ],

  grid: [
    { property: "grid-columns", prefixes: ["grid-columns"], values: c.gridTemplateRowsColumnsValues },
    { property: "grid-rows", prefixes: ["grid-rows"], values: c.gridTemplateRowsColumnsValues },
    { property: "grid-auto-flow", prefixes: ["grid-auto-flow"], values: c.gridAutoFlowValues },
    { property: "grid-auto-columns", prefixes: ["grid-auto-columns"], values: c.gridAutoRowsColumnsValues },
    { property: "grid-auto-rows", prefixes: ["grid-auto-rows"], values: c.gridAutoRowsColumnsValues },
    { property: "grid-area", prefixes: ["grid-area"], values: ["[1/1/2/3]", "[a]", "auto"] },
    { property: "grid-column", prefixes: ["grid-column"], values: ["[1/3]", "[span_2/auto]", "auto"] },
    { property: "grid-row", prefixes: ["grid-row"], values: ["[1/3]", "[span_2/auto]", "auto"] },
    { property: "grid-column-span", prefixes: ["grid-column-span"], values: ["1", "2", "3", "full"] },
    { property: "grid-row-span", prefixes: ["grid-row-span"], values: ["1", "2", "3", "full"] },
    { property: "grid-column-start", prefixes: ["grid-column-start"], values: ["1", "2", "-1", "auto", "[span_2]"] },
    { property: "grid-column-end", prefixes: ["grid-column-end"], values: ["1", "3", "-1", "auto", "[span_2]"] },
    { property: "grid-row-start", prefixes: ["grid-row-start"], values: ["1", "2", "-1", "auto", "[span_2]"] },
    { property: "grid-row-end", prefixes: ["grid-row-end"], values: ["1", "3", "-1", "auto", "[span_2]"] },
    { property: "grid-template-areas", prefixes: ["grid-template-areas"], values: ["none", "$layout"] },
  ],

  alignments: [
    { property: "justify-content", prefixes: ["justify-content"], values: c.justifyContentValues },
    { property: "justify-items", prefixes: ["justify-items"], values: c.justifyItemsValues },
    { property: "justify-self", prefixes: ["justify-self"], values: c.justifySelfValues },
    { property: "align-content", prefixes: ["align-content"], values: c.alignContentValues },
    { property: "align-items", prefixes: ["align-items"], values: c.alignItemsValues },
    { property: "align-self", prefixes: ["align-self"], values: c.alignSelfValues },
    { property: "place-content", prefixes: ["place-content"], values: c.placeContentValues },
    { property: "place-items", prefixes: ["place-items"], values: c.placeItemsValues },
    { property: "place-self", prefixes: ["place-self"], values: c.placeSelfValues },
  ],

  typography: [
    { property: "white-space", prefixes: ["white-space"], values: c.whiteSpaceValues },
    { property: "white-space-collapse", prefixes: ["white-space-collapse"], values: c.whiteSpaceCollapseValues },
    { property: "word-break", prefixes: ["word-break"], values: c.wordBreakValues },
    { property: "line-break", prefixes: ["line-break"], values: c.lineBreakValues },
    { property: "overflow-wrap", prefixes: ["overflow-wrap"], values: c.overflowWrapValues },
    { property: "hyphens", prefixes: ["hyphens"], values: c.hyphensValues },
    { property: "hyphenate-character", prefixes: ["hyphenate-character"], values: ["auto", "$hy"] },
    { property: "tab-size", prefixes: ["tab-size"], values: c.tabSizeValues },
    { property: "letter-spacing", prefixes: ["letter-spacing"], values: c.letterSpacingValues },
    { property: "word-spacing", prefixes: ["word-spacing"], values: c.wordSpacingValues },
    { property: "line-height", prefixes: ["line-height"], values: c.lineHeightValues },
    { property: "line-clamp", prefixes: ["line-clamp"], values: c.lineClampValues },
    { property: "line-clamp", bare: true, prefixes: [], values: ["text-truncate"] },
    { property: "initial-letter", prefixes: ["initial-letter"], values: ["normal", "1", "2", "3", "[2_1]"] },
    { property: "vertical-align", prefixes: ["vertical-align"], values: c.verticalAlignValues },
    { property: "direction", prefixes: ["direction"], values: c.directionValues },
    { property: "writing-mode", prefixes: ["writing-mode"], values: c.writingModeValues },
    { property: "text-combine-upright", prefixes: ["text-combine-upright"], values: c.textCombineUprightValues },
    { property: "hanging-punctuation", prefixes: ["hanging-punctuation"], values: [...c.hangingPunctuationValues, "[first_force-end]"] },
  ],

  counters: [
    { property: "list-style-position", prefixes: ["list-style-position"], values: c.listStylePositionValues },
    { property: "list-style-type", prefixes: ["list-style-type"], values: c.listStyleTypeValues },
    { property: "list-style-image", prefixes: ["list-style-image"], values: ["[url(checkmark.png)]", "none"] },
    { property: "counter-increment", prefixes: ["counter-increment"], values: ["[section]", "[section_2]", "none"] },
    { property: "counter-reset", prefixes: ["counter-reset"], values: ["[section]", "[section_0]", "none"] },
    { property: "counter-set", prefixes: ["counter-set"], values: ["[section]", "[section_1]", "none"] },
    { property: "content", prefixes: ["content"], values: c.contentValues },
    { property: "quotes", prefixes: ["quotes"], values: ["none", "auto", "$q"] },
  ],

  text: [
    { property: "text-align", prefixes: ["text-align"], values: c.textAlignValues },
    { property: "text-transform", prefixes: ["text-transform"], values: c.textTransformValues },
    { property: "text-wrap", prefixes: ["text-wrap"], values: c.textWrapValues },
    { property: "text-wrap-mode", prefixes: ["text-wrap-mode"], values: c.textWrapModeValues },
    { property: "text-wrap-style", prefixes: ["text-wrap-style"], values: c.textWrapStyleValues },
    { property: "text-orientation", prefixes: ["text-orientation"], values: c.textOrientationValues },
    { property: "text-overflow", prefixes: ["text-overflow"], values: c.textOverflowValues },
    { property: "text-align-last", prefixes: ["text-align-last"], values: c.textAlignLastValues },
    { property: "text-justify", prefixes: ["text-justify"], values: c.textJustifyValues },
    { property: "text-color", prefixes: ["text-color"], values: colorValues },
    { property: "text-indent", prefixes: ["text-indent"], values: c.textIndentValues },
    { property: "text-decoration-line", prefixes: ["decoration-line"], values: c.decorationLineValues },
    { property: "text-decoration-line", bare: true, prefixes: [], values: ["underline", "overline", "strikeline", "blinkline", "noneline"] },
    { property: "text-decoration-style", prefixes: ["decoration-style"], values: c.decorationStyleValues },
    { property: "text-decoration-color", prefixes: ["decoration-color"], values: colorValues },
    { property: "text-decoration-thickness", prefixes: ["decoration-thickness"], values: c.decorationThicknessValues },
    { property: "text-underline-offset", prefixes: ["underline-offset"], values: c.underlineOffsetValues },
    { property: "text-decoration-skip-ink", prefixes: ["text-decoration-skip-ink"], values: c.textDecorationSkipInkValues },
    { property: "text-emphasis-style", prefixes: ["emphasis-style"], values: c.textEmphasisStyleValues },
    { property: "text-emphasis-position", prefixes: ["emphasis-position"], values: c.textEmphasisPositionValues },
    { property: "text-emphasis-color", prefixes: ["emphasis-color"], values: colorValues },
    { property: "text-emphasis", prefixes: ["text-emphasis"], values: ["none", "[filled_red]", "[open_dot]", "inherit"] },
    { property: "text-stroke-width", prefixes: ["text-stroke-width"], values: c.borderWidthValues },
    { property: "text-stroke-color", prefixes: ["text-stroke-color"], values: colorValues },
    { property: "text-stroke", prefixes: ["text-stroke"], values: ["0", "1", "2", "[2px_red]", "inherit"] },
  ],

  fonts: [
    { property: "font-style", prefixes: ["font-style"], values: c.fontStyleValues },
    { property: "font-weight", prefixes: ["font-weight"], values: [...c.fontWeightValues, ...c.fontWeightKeywords] },
    { property: "font-family", prefixes: ["font-family"], values: [...c.fontFamilyValues, ...c.fontFamilyKeywords] },
    { property: "font-stretch", prefixes: ["font-stretch"], values: c.fontStretchValues },
    { property: "font-size", prefixes: ["font-size"], values: [...c.fontSizeValues, ...c.fontSizeKeywords] },
    { property: "font-variant-numeric", prefixes: ["font-variant-numeric"], values: c.fontNumericValues },
    { property: "font-variant-caps", prefixes: ["font-variant-caps"], values: c.fontVariantCapsValues },
    { property: "font-variant-ligatures", prefixes: ["font-variant-ligatures"], values: c.fontVariantLigaturesValues },
    { property: "font-variant-east-asian", prefixes: ["font-variant-east-asian"], values: c.fontVariantEastAsianValues },
    { property: "font-variant-alternates", prefixes: ["font-variant-alternates"], values: [...c.fontVariantAlternatesValues, "[styleset(my-set)]"] },
    { property: "font-variant-position", prefixes: ["font-variant-position"], values: c.fontVariantPositionValues },
    { property: "font-smoothing", prefixes: ["font-smoothing"], values: c.fontSmoothingValues },
    { property: "font-synthesis", prefixes: ["font-synthesis"], values: c.fontSynthesisValues },
    { property: "font-feature-settings", prefixes: ["font-feature"], values: ["normal", "[liga_1]", "[smcp]", "[tnum]"] },
    { property: "font-variation-settings", prefixes: ["font-variation"], values: ["normal", "[wght_700]", "[wght_300]", "[opsz_48]"] },
    { property: "font-kerning", prefixes: ["font-kerning"], values: c.fontKerningValues },
    { property: "font-optical-sizing", prefixes: ["font-optical-sizing"], values: c.fontOpticalSizingValues },
    { property: "font-size-adjust", prefixes: ["font-size-adjust"], values: ["none", "0.5", "0.6", "from-font", "[ex-height_0.5]"] },
  ],

  backgrounds: [
    { property: "background-color", prefixes: ["bg-color"], values: colorValues },
    { property: "background-position", prefixes: ["bg-position"], values: [...c.backgroundPositionValues, ...c.placementKeywords] },
    { property: "background-origin", prefixes: ["bg-origin"], values: c.backgroundOriginValues },
    { property: "background-repeat", prefixes: ["bg-repeat"], values: c.backgroundRepeatValues },
    { property: "background-clip", prefixes: ["bg-clip"], values: c.backgroundClipValues },
    { property: "background-image", prefixes: ["bg-image"], values: c.backgroundImageValues },
    { property: "background-attachment", prefixes: ["bg-attachment"], values: c.backgroundAttachmentValues },
    { property: "background-size", prefixes: ["bg-size"], values: c.backgroundSizeValues },
    // gradients (merged in from the former background-gradients category)
    // one page per gradient type — each merges the bare class, geometry values, and its direction/position prefix.
    { property: "bg-linear", bare: true, prefixes: [], values: ["bg-linear"] },
    { property: "bg-linear", prefixes: ["bg-linear"], values: ["45", "90", "135", "180", "[0.5turn]", "oklch", "longer"] },
    { property: "bg-linear", prefixes: ["bg-linear-to"], values: ["top", "right", "bottom", "left", "top-right", "bottom-left"] },
    { property: "bg-radial", bare: true, prefixes: [], values: ["bg-radial"] },
    { property: "bg-radial", prefixes: ["bg-radial"], values: ["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"] },
    { property: "bg-radial", prefixes: ["bg-radial-at"], values: [...c.placementKeywords] },
    { property: "bg-conic", bare: true, prefixes: [], values: ["bg-conic"] },
    { property: "bg-conic", prefixes: ["bg-conic"], values: ["45", "90", "135", "180", "[0.5turn]"] },
    { property: "bg-conic", prefixes: ["bg-conic-at"], values: [...c.placementKeywords] },
    // one page per color stop — each merges the color prefix with its `-position:` prefix.
    { property: "bg-from", prefixes: ["bg-from"], values: colorValues },
    { property: "bg-from", prefixes: ["bg-from-position"], values: ["0%", "25%", "50%"] },
    { property: "bg-via", prefixes: ["bg-via"], values: colorValues },
    { property: "bg-via", prefixes: ["bg-via-position"], values: ["25%", "50%", "75%"] },
    { property: "bg-to", prefixes: ["bg-to"], values: colorValues },
    { property: "bg-to", prefixes: ["bg-to-position"], values: ["50%", "75%", "100%"] },
  ],

  borders: [
    { property: "border-width", prefixes: ["border-width", "border-t-width", "border-r-width", "border-b-width", "border-l-width", "border-x-width", "border-y-width", "border-is-width", "border-ie-width", "border-bs-width", "border-be-width"], values: c.borderWidthValues },
    { property: "border-width", bare: true, prefixes: [], values: ["border", "border-x", "border-y", "border-t", "border-r", "border-b", "border-l", "border-is", "border-ie", "border-bs", "border-be"] },
    { property: "border-color", prefixes: ["border-color", "border-t-color", "border-r-color", "border-b-color", "border-l-color", "border-x-color", "border-y-color", "border-is-color", "border-ie-color", "border-bs-color", "border-be-color"], values: colorValues },
    { property: "border-style", prefixes: ["border-style", "border-t-style", "border-r-style", "border-b-style", "border-l-style", "border-x-style", "border-y-style", "border-is-style", "border-ie-style", "border-bs-style", "border-be-style"], values: c.borderStyleValues },
    {
      property: "border-radius",
      prefixes: ["border-radius", "rounded", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-tl", "rounded-tr", "rounded-bl", "rounded-br", "rounded-bs", "rounded-be", "rounded-is", "rounded-ie", "rounded-bs-is", "rounded-bs-ie", "rounded-be-is", "rounded-be-ie"],
      values: c.borderRadiusValues,
    },
    { property: "outline-width", prefixes: ["outline-width"], values: c.borderWidthValues },
    { property: "outline-width", bare: true, prefixes: [], values: ["outline"] },
    { property: "outline-style", prefixes: ["outline-style"], values: c.outlineStyleValues },
    { property: "outline-color", prefixes: ["outline-color"], values: colorValues },
    { property: "divide-width", prefixes: ["divide-x-width", "divide-y-width"], values: c.borderWidthValues },
    { property: "divide-style", prefixes: ["divide-style"], values: c.borderStyleValues },
    { property: "divide-color", prefixes: ["divide-color"], values: colorValues },
    { property: "border-repeat", prefixes: ["border-repeat"], values: c.borderImageRepeatValues },
    { property: "outline-offset", prefixes: ["outline-offset"], values: c.borderWidthValues },
    { property: "border-image-source", prefixes: ["border-image-source"], values: ["none", "[url(star.png)]", "[linear-gradient(red,blue)]", "inherit"] },
    { property: "border-image-slice", prefixes: ["border-image-slice"], values: ["0", "1", "2", "3", "4", "[30_fill]"] },
    { property: "border-image-width", prefixes: ["border-image-width"], values: ["0", "1", "2", "3", "4", "[10px]"] },
    { property: "border-image-outset", prefixes: ["border-image-outset"], values: ["0", "1", "2", "3", "4", "[7px]"] },
    { property: "border-image", prefixes: ["border-image"], values: ["[url(star.png)_30_round]", "[linear-gradient(red,blue)_1]", "inherit"] },
    // gradient borders — composable engine (→ border-image-source); pair with a width.
    { property: "border-linear", bare: true, prefixes: [], values: ["border-linear"] },
    { property: "border-linear", prefixes: ["border-linear"], values: ["45", "90", "135", "180", "[0.5turn]", "oklch", "longer"] },
    { property: "border-linear", prefixes: ["border-linear-to"], values: ["top", "right", "bottom", "left", "top-right", "bottom-left"] },
    { property: "border-radial", bare: true, prefixes: [], values: ["border-radial"] },
    { property: "border-radial", prefixes: ["border-radial"], values: ["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner"] },
    { property: "border-radial", prefixes: ["border-radial-at"], values: [...c.placementKeywords] },
    { property: "border-conic", bare: true, prefixes: [], values: ["border-conic"] },
    { property: "border-conic", prefixes: ["border-conic"], values: ["45", "90", "135", "180", "[0.5turn]"] },
    { property: "border-conic", prefixes: ["border-conic-at"], values: [...c.placementKeywords] },
    { property: "border-from", prefixes: ["border-from"], values: colorValues },
    { property: "border-from", prefixes: ["border-from-position"], values: ["0%", "25%", "50%"] },
    { property: "border-via", prefixes: ["border-via"], values: colorValues },
    { property: "border-via", prefixes: ["border-via-position"], values: ["25%", "50%", "75%"] },
    { property: "border-to", prefixes: ["border-to"], values: colorValues },
    { property: "border-to", prefixes: ["border-to-position"], values: ["50%", "75%", "100%"] },
  ],

  compositing: [
    { property: "isolation", prefixes: ["isolation"], values: c.isolationValues },
    { property: "mix-blend-mode", prefixes: ["mix-blend-mode"], values: c.mixBlendModeValues },
    { property: "background-blend-mode", prefixes: ["bg-blend-mode"], values: c.backgroundBlendModeValues },
    { property: "opacity", prefixes: ["opacity"], values: percentRamp },
  ],

  shadows: [
    { property: "box-shadow", prefixes: ["box-shadow"], values: c.boxShadowSizeValues },
    { property: "inset-shadow", prefixes: ["inset-shadow"], values: c.boxShadowSizeValues },
    { property: "text-shadow", prefixes: ["text-shadow"], values: c.boxShadowSizeValues },
    { property: "ring-width", prefixes: ["ring-width"], values: c.borderWidthValues },
    { property: "ring-width", bare: true, prefixes: [], values: ["ring"] },
    { property: "inset-ring-width", prefixes: ["inset-ring-width"], values: c.borderWidthValues },
    { property: "inset-ring-width", bare: true, prefixes: [], values: ["inset-ring"] },
    { property: "ring-offset", prefixes: ["ring-offset"], values: c.borderWidthValues },
    { property: "shadow-color", prefixes: ["shadow-color"], values: colorValues },
    { property: "inset-shadow-color", prefixes: ["inset-shadow-color"], values: colorValues },
    { property: "text-shadow-color", prefixes: ["text-shadow-color"], values: colorValues },
    { property: "ring-color", prefixes: ["ring-color"], values: colorValues },
    { property: "inset-ring-color", prefixes: ["inset-ring-color"], values: colorValues },
    { property: "ring-offset-color", prefixes: ["ring-offset-color"], values: colorValues },
  ],

  // One page per filter function: each prefix emits its own `--T-*` variable
  // (or the `filter`/`backdrop-filter` shorthand), so they are distinct
  // utilities, not one shared property.
  filters: [
    { property: "blur", prefixes: ["blur"], values: c.blurValues },
    { property: "brightness", prefixes: ["brightness"], values: percentRamp },
    { property: "contrast", prefixes: ["contrast"], values: percentRamp },
    { property: "drop-shadow", prefixes: ["drop-shadow"], values: c.dropShadowValues },
    { property: "grayscale", prefixes: ["grayscale"], values: percentRamp },
    { property: "hue-rotate", prefixes: ["hue-rotate"], values: ["0", "45", "90", "180", "270"] },
    { property: "invert", prefixes: ["invert"], values: percentRamp },
    { property: "saturate", prefixes: ["saturate"], values: percentRamp },
    { property: "sepia", prefixes: ["sepia"], values: percentRamp },
    { property: "filter", prefixes: ["filter"], values: c.filterValues },
    { property: "filter", bare: true, prefixes: [], values: ["filter"] },
    { property: "backdrop-blur", prefixes: ["backdrop-blur"], values: c.blurValues },
    { property: "backdrop-brightness", prefixes: ["backdrop-brightness"], values: percentRamp },
    { property: "backdrop-contrast", prefixes: ["backdrop-contrast"], values: percentRamp },
    { property: "backdrop-grayscale", prefixes: ["backdrop-grayscale"], values: percentRamp },
    { property: "backdrop-hue-rotate", prefixes: ["backdrop-hue-rotate"], values: ["0", "45", "90", "180", "270"] },
    { property: "backdrop-invert", prefixes: ["backdrop-invert"], values: percentRamp },
    { property: "backdrop-opacity", prefixes: ["backdrop-opacity"], values: percentRamp },
    { property: "backdrop-saturate", prefixes: ["backdrop-saturate"], values: percentRamp },
    { property: "backdrop-sepia", prefixes: ["backdrop-sepia"], values: percentRamp },
    { property: "backdrop-filter", prefixes: ["backdrop-filter"], values: c.filterValues },
    { property: "backdrop-filter", bare: true, prefixes: [], values: ["backdrop-filter"] },
  ],

  transforms: [
    { property: "rotate", prefixes: ["rotate"], values: c.rotateValues },
    { property: "scale", prefixes: ["scale"], values: c.scaleValues },
    { property: "translate", prefixes: ["translate"], values: c.translateValues },
    { property: "transform", prefixes: ["transform"], values: c.transformValues },
    { property: "transform-box", prefixes: ["transform-box"], values: c.transformBoxValues },
    { property: "transform-style", prefixes: ["transform-style"], values: c.transformStyleValues },
    { property: "transform-origin", prefixes: ["transform-origin"], values: c.transformOriginValues },
    { property: "perspective", prefixes: ["perspective"], values: c.perspectiveValues },
    { property: "perspective-origin", prefixes: ["perspective-origin"], values: c.transformOriginValues },
    { property: "backface-visibility", prefixes: ["backface-vis"], values: c.backfaceVisibilityValues },
    { property: "skew", prefixes: ["skew"], values: ["3", "6", "12", "45"] },
    { property: "skew-x", prefixes: ["skew-x"], values: ["3", "6", "12", "45"] },
    { property: "skew-y", prefixes: ["skew-y"], values: ["3", "6", "12", "45"] },
    { property: "rotate-x", prefixes: ["rotate-x"], values: ["45", "90", "180", "270"] },
    { property: "rotate-y", prefixes: ["rotate-y"], values: ["45", "90", "180", "270"] },
    { property: "rotate-z", prefixes: ["rotate-z"], values: ["45", "90", "180", "270"] },
    { property: "scale-x", prefixes: ["scale-x"], values: ["50", "75", "90", "100", "110", "125"] },
    { property: "scale-y", prefixes: ["scale-y"], values: ["50", "75", "90", "100", "110", "125"] },
    { property: "scale-z", prefixes: ["scale-z"], values: ["50", "75", "90", "100", "110", "125"] },
    { property: "translate-x", prefixes: ["translate-x"], values: ["1", "2", "4", "8", "full"] },
    { property: "translate-y", prefixes: ["translate-y"], values: ["1", "2", "4", "8", "full"] },
    { property: "translate-z", prefixes: ["translate-z"], values: ["1", "2", "4", "8", "full"] },
    { property: "zoom", prefixes: ["zoom"], values: ["50", "100", "150", "200"] },
    { property: "offset-path", prefixes: ["offset-path"], values: ["none", "[ray(45deg)]", "[circle(50%)]", "border-box"] },
    { property: "offset-distance", prefixes: ["offset-distance"], values: ["0", "10", "50%", "100%"] },
    { property: "offset-rotate", prefixes: ["offset-rotate"], values: ["auto", "reverse", "90deg", "[auto_90deg]"] },
    { property: "offset-anchor", prefixes: ["offset-anchor"], values: ["auto", "center", "[top_left]"] },
    { property: "offset-position", prefixes: ["offset-position"], values: ["normal", "auto", "[top_left]"] },
  ],

  transitions: [
    { property: "transition", bare: true, prefixes: [], values: ["transition"] },
    { property: "transition-property", prefixes: ["transition-property", "property"], values: c.transitionPropertyValues },
    { property: "transition-behavior", prefixes: ["transition-behavior"], values: c.transitionBehaviorValues },
    { property: "transition-timing-function", prefixes: ["transition-timing"], values: c.easingKeywords },
    { property: "transition-duration", prefixes: ["transition-duration"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
    { property: "transition-delay", prefixes: ["transition-delay"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
  ],

  animations: [
    { property: "animation", prefixes: ["animation"], values: [...c.animationValues, ...Object.keys(animation)] },
    { property: "animation-name", prefixes: ["animation-name"], values: ["none", "spin", "pulse", "fade-in"] },
    { property: "animation-timing-function", prefixes: ["animation-timing"], values: c.easingKeywords },
    { property: "animation-direction", prefixes: ["animation-direction"], values: ["normal", "reverse", "alternate", "alternate-reverse"] },
    { property: "animation-fill-mode", prefixes: ["animation-fill"], values: ["none", "forwards", "backwards", "both"] },
    { property: "animation-play-state", prefixes: ["animation-play"], values: ["paused", "running"] },
    { property: "animation-iteration-count", prefixes: ["animation-iteration"], values: ["infinite", "1", "2", "3"] },
    { property: "animation-composition", prefixes: ["animation-composition"], values: c.animationCompositionValues },
    { property: "animation-delay", prefixes: ["animation-delay"], values: ["0", "200", "300", "500", "700", "1000"] },
    { property: "animation-duration", prefixes: ["animation-duration"], values: ["200", "300", "500", "700", "1000"] },
    { property: "animation-timeline", prefixes: ["animation-timeline"], values: ["auto", "none", "[scroll()]", "[view()]"] },
    { property: "animation-range", prefixes: ["animation-range"], values: ["normal", "[cover]", "[entry]", "[exit]"] },
    { property: "animation-range-start", prefixes: ["animation-range-start"], values: ["normal", "[cover]", "[entry]", "[exit]"] },
    { property: "animation-range-end", prefixes: ["animation-range-end"], values: ["normal", "[cover]", "[entry]", "[exit]"] },
  ],

  masking: [
    { property: "mask-clip", prefixes: ["mask-clip"], values: c.maskClipValues },
    { property: "mask-origin", prefixes: ["mask-origin"], values: c.maskOriginValues },
    { property: "mask-repeat", prefixes: ["mask-repeat"], values: c.maskRepeatValues },
    { property: "mask-type", prefixes: ["mask-type"], values: c.maskTypeValues },
    { property: "mask-mode", prefixes: ["mask-mode"], values: c.maskModeValues },
    { property: "mask-composite", prefixes: ["mask-composite"], values: c.maskCompositeValues },
    { property: "mask-size", prefixes: ["mask-size"], values: c.maskSizeValues },
    { property: "mask-position", prefixes: ["mask-position"], values: c.backgroundPositionValues },
    { property: "mask-image", prefixes: ["mask-image"], values: c.maskImageValues },
    { property: "mask-border-source", prefixes: ["mask-border-source"], values: ["none", "[url(m.png)]", "[linear-gradient(black,transparent)]"] },
    { property: "mask-border-slice", prefixes: ["mask-border-slice"], values: ["30", "30%", "[30_fill]"] },
    { property: "mask-border-width", prefixes: ["mask-border-width"], values: ["auto", "10", "10px", "[10px_20px]"] },
    { property: "mask-border-outset", prefixes: ["mask-border-outset"], values: ["0", "2", "[2_4]"] },
    { property: "mask-border-repeat", prefixes: ["mask-border-repeat"], values: c.maskBorderRepeatValues },
    { property: "mask-border-mode", prefixes: ["mask-border-mode"], values: c.maskBorderModeValues },
    { property: "clip-path", prefixes: ["clip-path"], values: ["none", "[circle(50%)]", "[inset(10%)]", "[polygon(0_0,100%_0,50%_100%)]", "inherit"] },
    // gradient masks — one page per type (geometry + position + its own from/via/to
    // stops), plus a dedicated edge-fade page. Stops only care about alpha, so the
    // reference lists the meaningful values (black = keep, transparent = hide), not the palette.
    { property: "mask-linear", bare: true, prefixes: [], values: ["mask-linear"] },
    { property: "mask-linear", prefixes: ["mask-linear"], values: ["0", "45", "90", "180", "[0.5turn]"] },
    { property: "mask-linear", prefixes: ["mask-linear-from", "mask-linear-via", "mask-linear-to"], values: ["black", "transparent", "white", "current"] },
    { property: "mask-radial", bare: true, prefixes: [], values: ["mask-radial"] },
    { property: "mask-radial", prefixes: ["mask-radial"], values: ["circle", "ellipse", "closest-side", "farthest-corner"] },
    { property: "mask-radial", prefixes: ["mask-radial-at"], values: [...c.placementKeywords] },
    { property: "mask-radial", prefixes: ["mask-radial-from", "mask-radial-via", "mask-radial-to"], values: ["black", "transparent", "white", "current"] },
    { property: "mask-conic", bare: true, prefixes: [], values: ["mask-conic"] },
    { property: "mask-conic", prefixes: ["mask-conic"], values: ["0", "45", "90", "180"] },
    { property: "mask-conic", prefixes: ["mask-conic-at"], values: [...c.placementKeywords] },
    { property: "mask-conic", prefixes: ["mask-conic-from", "mask-conic-via", "mask-conic-to"], values: ["black", "transparent", "white", "current"] },
    { property: "mask-edges", prefixes: ["mask-t-from", "mask-t-to", "mask-b-from", "mask-b-to", "mask-l-from", "mask-l-to", "mask-r-from", "mask-r-to", "mask-x-from", "mask-x-to", "mask-y-from", "mask-y-to"], values: ["black", "transparent"] },
  ],

  interactivity: [
    { property: "appearance", prefixes: ["appearance"], values: c.appearanceValues },
    { property: "color-scheme", prefixes: ["color-scheme"], values: c.colorSchemeValues },
    { property: "cursor", prefixes: ["cursor"], values: c.cursorValues },
    { property: "field-sizing", prefixes: ["field-sizing"], values: c.fieldSizingValues },
    { property: "pointer-events", prefixes: ["pointer-events"], values: c.pointerEventsValues },
    { property: "resize", prefixes: ["resize"], values: c.resizeValues },
    { property: "touch-action", prefixes: ["touch-action"], values: c.touchActionValues },
    { property: "user-select", prefixes: ["user-select"], values: c.userSelectValues },
    { property: "user-drag", prefixes: ["user-drag"], values: c.userDragValues },
    { property: "caret-shape", prefixes: ["caret-shape"], values: c.caretShapeValues },
    { property: "print-color-adjust", prefixes: ["print-color-adjust"], values: c.printColorAdjustValues },
    { property: "accent-color", prefixes: ["accent-color"], values: colorValues },
    { property: "caret-color", prefixes: ["caret-color"], values: colorValues },
  ],

  scrolling: [
    { property: "scroll-behavior", prefixes: ["scroll-behavior"], values: c.scrollBehaviorValues },
    { property: "overscroll-behavior", prefixes: ["overscroll-behavior", "overscroll-behavior-x", "overscroll-behavior-y"], values: c.overscrollBehaviorValues },
    { property: "scroll-snap-type", prefixes: ["snap-type"], values: c.scrollSnapTypeValues },
    { property: "scroll-snap-align", prefixes: ["snap-align"], values: c.scrollSnapAlignValues },
    { property: "scroll-snap-stop", prefixes: ["snap-stop"], values: c.scrollSnapStopValues },
    { property: "scroll-timeline-axis", prefixes: ["scroll-timeline-axis"], values: c.timelineAxisValues },
    { property: "view-timeline-axis", prefixes: ["view-timeline-axis"], values: c.timelineAxisValues },
    { property: "scrollbar-color", prefixes: ["scrollbar-color"], values: colorValues },
    { property: "scrollbar-thumb", prefixes: ["scrollbar-thumb"], values: colorValues },
    { property: "scrollbar-track", prefixes: ["scrollbar-track"], values: colorValues },
    { property: "scrollbar-gutter", prefixes: ["scrollbar-gutter"], values: ["auto", "stable", "both-edges"] },
    { property: "scroll-timeline-name", prefixes: ["scroll-timeline-name"], values: ["none", "--reveal", "--page"] },
    { property: "scroll-timeline", prefixes: ["scroll-timeline"], values: ["none", "--reveal", "--page"] },
    { property: "view-timeline-name", prefixes: ["view-timeline-name"], values: ["none", "--reveal", "--page"] },
    { property: "view-timeline", prefixes: ["view-timeline"], values: ["none", "--reveal", "--page"] },
    { property: "view-timeline-inset", prefixes: ["view-timeline-inset"], values: ["auto", "0", "[10%]", "[auto_20%]"] },
    { property: "scrollbar-width", prefixes: ["scrollbar-width"], values: ["auto", "thin", "none"] },
    { property: "scroll-margin", prefixes: ["scroll-m", "scroll-mx", "scroll-my", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml", "scroll-mis", "scroll-mie", "scroll-mbs", "scroll-mbe"], values: spacingValues },
    { property: "scroll-padding", prefixes: ["scroll-p", "scroll-px", "scroll-py", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl", "scroll-pis", "scroll-pie", "scroll-pbs", "scroll-pbe"], values: spacingValues },
  ],

  svg: [
    { property: "fill-color", prefixes: ["fill-color"], values: colorValues },
    { property: "stroke-color", prefixes: ["stroke-color"], values: colorValues },
    { property: "stroke-width", prefixes: ["stroke-width"], values: c.strokeWidthValues },
    { property: "stroke-dasharray", prefixes: ["stroke-dasharray"], values: c.strokeArrayValues },
    { property: "stroke-dashoffset", prefixes: ["stroke-dashoffset"], values: c.strokeOffsetValues },
    { property: "stroke-linecap", prefixes: ["stroke-linecap"], values: c.strokeLinecapValues },
    { property: "stroke-linejoin", prefixes: ["stroke-linejoin"], values: c.strokeLinejoinValues },
    { property: "fill-rule", prefixes: ["fill-rule"], values: c.fillRuleValues },
    { property: "clip-rule", prefixes: ["clip-rule"], values: c.fillRuleValues },
    { property: "paint-order", prefixes: ["paint-order"], values: c.paintOrderValues },
    { property: "fill-opacity", prefixes: ["fill-opacity"], values: percentRamp },
    { property: "stroke-opacity", prefixes: ["stroke-opacity"], values: percentRamp },
    { property: "stroke-miterlimit", prefixes: ["stroke-miterlimit"], values: ["1", "2", "4", "10"] },
  ],

  tables: [
    { property: "border-collapse", prefixes: ["border-collapse"], values: c.borderCollapseValues },
    { property: "border-collapse", bare: true, prefixes: [], values: ["border-collapse", "border-separate"] },
    { property: "table-layout", prefixes: ["table-layout"], values: c.tableLayoutValues },
    { property: "caption-side", prefixes: ["caption-side"], values: c.captionSideValues },
    { property: "empty-cells", prefixes: ["cells-empty"], values: c.emptyCellsValues },
    { property: "border-spacing", prefixes: ["border-spacing", "border-spacing-x", "border-spacing-y"], values: spacingValues },
  ],

  rendering: [
    { property: "will-change", prefixes: ["will-change"], values: c.willChangeValues },
    { property: "text-rendering", prefixes: ["text-rendering"], values: c.textRenderingValues },
    { property: "image-rendering", prefixes: ["image-rendering"], values: c.imageRenderingValues },
    { property: "image-orientation", prefixes: ["image-orientation"], values: c.imageOrientationValues },
    { property: "view-transition-name", prefixes: ["view-transition-name"], values: ["none", "header", "[a]"] },
  ],

  a11y: [
    { property: "screen-reader", prefixes: ["sr"], values: c.screenReadersValues },
    { property: "forced-color-adjust", prefixes: ["forced-color-adjust"], values: c.forcedColorAdjustValues },
  ],

  // `$name:value` defines a custom property; a value-side `$name` references it.
  variable: [{ property: "variable", bare: true, prefixes: [], values: ["$gap:1rem", "$brand:#7c3aed", "$x:$gap", "m:$gap", "p:$gap", "w:$gap"] }],
};
