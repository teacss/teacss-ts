// The single authored input for the generated vocabulary reference tables.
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

// Full palette: every family × every step (`red-06`, `blue-09`, …).
const palette = Object.entries(colors).flatMap(([family, steps]) => Object.keys(steps).map((step) => `${family}-${step}`));
const colorValues = [...palette, "transparent", "current", "black", "white"];

// 1x…9x. DEFAULT is a theme-internal passthrough key, not a user-facing value.
const spacingValues = Object.keys(spacing).filter((k) => k !== "DEFAULT");
const paddingPrefixes = ["p", "px", "py", "pt", "pr", "pb", "pl", "ps", "pe", "pbs", "pbe", "pis", "pie"];
const marginPrefixes = paddingPrefixes.map((p) => `m${p.slice(1)}`);

// Opacity / filter percents are continuous; enumerate a finite representative ramp.
const percentRamp = ["0", "5", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "90", "95", "100"];

export const categories: Record<string, VocabGroup[]> = {
  spacings: [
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
    { property: "size", prefixes: ["size"], values: c.sizingValues },
    { property: "min-size", prefixes: ["min-size"], values: c.sizingValues },
    { property: "max-size", prefixes: ["max-size"], values: c.sizingValues },
    { property: "inline-size", prefixes: ["inline-size"], values: c.sizingValues },
    { property: "block-size", prefixes: ["block-size"], values: c.sizingValues },
    { property: "min-inline-size", prefixes: ["min-inline-size"], values: c.sizingValues },
    { property: "max-inline-size", prefixes: ["max-inline-size"], values: c.sizingValues },
    { property: "min-block-size", prefixes: ["min-block-size"], values: c.sizingValues },
    { property: "max-block-size", prefixes: ["max-block-size"], values: c.sizingValues },
  ],

  layouts: [
    { property: "column-span", prefixes: ["column-span"], values: c.columnSpanValues },
    { property: "direction", prefixes: ["direction"], values: c.directionValues },
    { property: "break-before", prefixes: ["break-before"], values: c.breakBeforeValues },
    { property: "break-after", prefixes: ["break-after"], values: c.breakAfterValues },
    { property: "break-inside", prefixes: ["break-inside"], values: c.breakInsideValues },
    { property: "box-decoration-break", prefixes: ["box-decoration-break", "box"], values: c.boxDecorationValues },
    { property: "box-sizing", prefixes: ["box-sizing"], values: c.boxSizingValues },
    { property: "display", prefixes: ["display", "d"], values: c.displayValues },
    { property: "display", bare: true, prefixes: [], values: c.displayValues },
    { property: "float", prefixes: ["float"], values: c.floatValues },
    { property: "clear", prefixes: ["clear"], values: c.clearValues },
    { property: "isolation", prefixes: ["isolation", "iso"], values: c.isolationValues },
    { property: "object-fit", prefixes: ["object-fit", "object"], values: c.objectFitValues },
    { property: "object-position", prefixes: ["object-position", "object"], values: c.objectPositionValues },
    { property: "overflow", prefixes: ["overflow", "overflow-x", "overflow-y"], values: c.overflowValues },
    { property: "position", prefixes: ["position"], values: c.positionValues },
    { property: "position", bare: true, prefixes: [], values: c.positionValues },
    { property: "visibility", prefixes: ["visibility", "vis"], values: c.visibilityValues },
    { property: "z-index", prefixes: ["z-index", "z"], values: c.zIndexValues },
    { property: "inset", prefixes: ["inset", "inset-x", "inset-y", "top", "right", "bottom", "left", "start", "end"], values: c.positionEdgeValues },
    { property: "aspect-ratio", prefixes: ["aspect-ratio", "aspect"], values: c.aspectValues },
    { property: "container-type", prefixes: ["container-type"], values: c.containerTypeValues },
  ],

  flexbox: [
    { property: "flex-direction", prefixes: ["flex-direction"], values: c.flexDirectionValues },
    { property: "flex-direction", bare: true, prefixes: [], values: c.flexDirectionValues.map((v) => `flex-${v}`) },
    { property: "flex-wrap", prefixes: ["flex-wrap"], values: c.flexWrapValues },
    { property: "flex-wrap", bare: true, prefixes: [], values: c.flexWrapValues.map((v) => `flex-${v}`) },
    { property: "flex", prefixes: ["flex"], values: c.flexValues },
    { property: "flex-basis", prefixes: ["flex-basis", "basis"], values: c.flexBasisValues },
    { property: "flex-grow", prefixes: ["flex-grow", "grow"], values: c.flexGrowValues },
    { property: "flex-shrink", prefixes: ["flex-shrink", "shrink"], values: c.flexShrinkValues },
    { property: "order", prefixes: ["order"], values: c.orderValues },
    { property: "gap", prefixes: ["gap", "gap-x", "gap-y"], values: c.gapValues },
    { property: "grid-template", prefixes: ["grid-columns", "grid-rows"], values: c.gridTemplateRowsColumnsValues },
    { property: "grid-auto-flow", prefixes: ["grid-auto-flow", "auto-flow"], values: c.gridAutoFlowValues },
    { property: "grid-auto", prefixes: ["grid-auto-columns", "auto-columns", "grid-auto-rows", "auto-rows"], values: c.gridAutoRowsColumnsValues },
    { property: "justify-content", prefixes: ["justify-content", "justify-c"], values: c.justifyContentValues },
    { property: "justify-items", prefixes: ["justify-items", "justify-i"], values: c.justifyItemsValues },
    { property: "justify-self", prefixes: ["justify-self", "justify-s"], values: c.justifySelfValues },
    { property: "align-content", prefixes: ["align-content", "align-c"], values: c.alignContentValues },
    { property: "align-items", prefixes: ["align-items", "align-i"], values: c.alignItemsValues },
    { property: "align-self", prefixes: ["align-self", "align-s"], values: c.alignSelfValues },
    { property: "place-content", prefixes: ["place-content", "place-c"], values: c.placeContentValues },
    { property: "place-items", prefixes: ["place-items", "place-i"], values: c.placeItemsValues },
    { property: "place-self", prefixes: ["place-self", "place-s"], values: c.placeSelfValues },
  ],

  typography: [
    { property: "line-height", prefixes: ["line-height", "line-h"], values: c.lineHeightValues },
    { property: "line-clamp", prefixes: ["line-clamp", "line-c"], values: c.lineClampValues },
    { property: "list-style-position", prefixes: ["list-style-position", "list-style"], values: c.listStylePositionValues },
    { property: "list-style-type", prefixes: ["list-style-type", "list-style"], values: c.listStyleTypeValues },
    { property: "letter-spacing", prefixes: ["letter-spacing", "lsp"], values: c.letterSpacingValues },
    { property: "word-spacing", prefixes: ["word-spacing", "wsp"], values: c.wordSpacingValues },
    { property: "word-break", prefixes: ["word-break"], values: c.wordBreakValues },
    { property: "overflow-wrap", prefixes: ["overflow-wrap"], values: c.overflowWrapValues },
    { property: "white-space", prefixes: ["white-space"], values: c.whiteSpaceValues },
    { property: "vertical-align", prefixes: ["vertical-align", "align"], values: c.verticalAlignValues },
    { property: "writing-mode", prefixes: ["writing-mode"], values: c.writingModeValues },
    { property: "hyphens", prefixes: ["hyphens"], values: c.hyphensValues },
    { property: "content", prefixes: ["content"], values: c.contentValues },
    { property: "tab-size", prefixes: ["tab-size", "tab"], values: c.tabSizeValues },
    { property: "content-visibility", prefixes: ["content-visibility", "content-vis"], values: c.contentVisibilityValues },
  ],

  texts: [
    { property: "text-align", prefixes: ["text-align", "text"], values: c.textAlignValues },
    { property: "text-transform", prefixes: ["text-transform", "text"], values: c.textTransformValues },
    { property: "text-wrap", prefixes: ["text-wrap", "text"], values: c.textWrapValues },
    { property: "text-orientation", prefixes: ["text-orientation", "text"], values: c.textOrientationValues },
    { property: "text-overflow", prefixes: ["text-overflow", "text"], values: c.textOverflowValues },
    { property: "text-align-last", prefixes: ["text-align-last"], values: c.textAlignLastValues },
    { property: "text-color", prefixes: ["text-color", "text"], values: colorValues },
    { property: "text-indent", prefixes: ["text-indent"], values: c.textIndentValues },
    { property: "text-decoration-line", prefixes: ["decoration-line", "decoration"], values: c.decorationLineValues },
    { property: "text-decoration-style", prefixes: ["decoration-style", "decoration"], values: c.decorationStyleValues },
    { property: "text-decoration-color", prefixes: ["decoration-color", "decoration"], values: colorValues },
    { property: "text-decoration-thickness", prefixes: ["decoration-thickness"], values: c.decorationThicknessValues },
    { property: "text-underline-offset", prefixes: ["underline-offset"], values: c.underlineOffsetValues },
    { property: "text-emphasis-style", prefixes: ["text-emphasis-style"], values: c.textEmphasisStyleValues },
    { property: "text-emphasis-position", prefixes: ["text-emphasis-position"], values: c.textEmphasisPositionValues },
  ],

  fonts: [
    { property: "font-style", prefixes: ["font-style", "fsy"], values: c.fontStyleValues },
    { property: "font-weight", prefixes: ["font-weight", "fwt"], values: [...c.fontWeightValues, ...c.fontWeightKeywords] },
    { property: "font-family", prefixes: ["font-family", "ffm"], values: [...c.fontFamilyValues, ...c.fontFamilyKeywords] },
    { property: "font-stretch", prefixes: ["font-stretch", "fsr"], values: c.fontStretchValues },
    { property: "font-size", prefixes: ["font-size", "fsz"], values: [...c.fontSizeValues, ...c.fontSizeKeywords] },
    { property: "font-variant-numeric", prefixes: ["font-numeric", "fvn"], values: c.fontNumericValues },
    { property: "font-smoothing", prefixes: ["font-smoothing", "fsm"], values: c.fontSmoothingValues },
    { property: "font-synthesis", prefixes: ["font-synthesis", "fsn"], values: c.fontSynthesisValues },
  ],

  backgrounds: [
    { property: "background-color", prefixes: ["bg-color", "bg"], values: colorValues },
    { property: "background-position", prefixes: ["bg-position", "bg"], values: [...c.backgroundPositionValues, ...c.placementKeywords] },
    { property: "background-origin", prefixes: ["bg-origin"], values: c.backgroundOriginValues },
    { property: "background-repeat", prefixes: ["bg-repeat"], values: c.backgroundRepeatValues },
    { property: "background-clip", prefixes: ["bg-clip"], values: c.backgroundClipValues },
    { property: "background-image", prefixes: ["bg-image"], values: c.backgroundImageValues },
    { property: "background-attachment", prefixes: ["bg-attach"], values: c.backgroundAttachmentValues },
    { property: "background-blend-mode", prefixes: ["bg-blend"], values: c.backgroundBlendModeValues },
    { property: "background-size", prefixes: ["bg-size"], values: c.backgroundSizeValues },
  ],

  borders: [
    { property: "border-width", prefixes: ["border-width", "border"], values: c.borderWidthValues },
    { property: "border-color", prefixes: ["border-color", "border"], values: colorValues },
    { property: "border-style", prefixes: ["border-style", "border"], values: c.borderStyleValues },
    { property: "border-radius", prefixes: ["border-radius", "rounded"], values: c.borderRadiusValues },
    { property: "outline-width", prefixes: ["outline-width", "outline"], values: c.borderWidthValues },
    { property: "outline-style", prefixes: ["outline-style", "outline"], values: c.outlineStyleValues },
    { property: "outline-color", prefixes: ["outline-color", "outline"], values: colorValues },
    { property: "divide-width", prefixes: ["divide-x", "divide-y"], values: c.borderWidthValues },
    { property: "divide-style", prefixes: ["divide-style"], values: c.borderStyleValues },
    { property: "divide-color", prefixes: ["divide-color"], values: colorValues },
    { property: "border-image-repeat", prefixes: ["border-image-repeat"], values: c.borderImageRepeatValues },
  ],

  effects: [
    { property: "opacity", prefixes: ["opacity", "op"], values: percentRamp },
    { property: "mix-blend-mode", prefixes: ["mix-blend-mode", "mix-blend"], values: c.mixBlendModeValues },
  ],

  shadow: [
    { property: "box-shadow", prefixes: ["shadow"], values: c.boxShadowSizeValues },
    { property: "inset-shadow", prefixes: ["inset-shadow"], values: c.boxShadowSizeValues },
    { property: "text-shadow", prefixes: ["text-shadow"], values: c.boxShadowSizeValues },
    { property: "ring", prefixes: ["ring", "inset-ring", "ring-offset"], values: c.borderWidthValues },
    { property: "ring-color", prefixes: ["shadow-color", "ring-color", "inset-ring-color", "ring-offset-color"], values: colorValues },
  ],

  filters: [
    { property: "blur", prefixes: ["blur", "backdrop-blur"], values: c.blurValues },
    { property: "drop-shadow", prefixes: ["drop-shadow"], values: c.dropShadowValues },
    { property: "brightness", prefixes: ["brightness", "contrast", "saturate", "backdrop-brightness", "backdrop-contrast", "backdrop-saturate"], values: percentRamp },
    { property: "grayscale", prefixes: ["grayscale", "invert", "sepia", "backdrop-opacity", "backdrop-grayscale", "backdrop-invert", "backdrop-sepia"], values: percentRamp },
    { property: "hue-rotate", prefixes: ["hue-rotate", "backdrop-hue-rotate"], values: ["0", "45", "90", "180", "270"] },
    { property: "filter", prefixes: ["filter", "backdrop-filter"], values: c.filterValues },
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
    { property: "backface-visibility", prefixes: ["backface-visibility", "backface-vis"], values: c.backfaceVisibilityValues },
  ],

  transitions: [
    { property: "transition", bare: true, prefixes: [], values: ["transition"] },
    { property: "transition-property", prefixes: ["transition-property", "property"], values: c.transitionPropertyValues },
    { property: "transition-behavior", prefixes: ["transition-behavior"], values: c.transitionBehaviorValues },
    { property: "transition-timing-function", prefixes: ["transition-timing-function", "timing"], values: c.easingKeywords },
    { property: "transition-duration", prefixes: ["transition-duration", "duration"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
    { property: "transition-delay", prefixes: ["transition-delay", "delay"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
  ],

  animations: [
    { property: "animation", prefixes: ["animate"], values: [...c.animateValues, ...Object.keys(animation)] },
    { property: "animation-timing-function", prefixes: ["animation-timing-function", "animation-timing"], values: c.easingKeywords },
    { property: "animation-direction", prefixes: ["animation-direction"], values: ["normal", "reverse", "alternate", "alternate-reverse"] },
    { property: "animation-fill-mode", prefixes: ["animation-fill-mode", "animation-fill"], values: ["none", "forwards", "backwards", "both"] },
    { property: "animation-play-state", prefixes: ["animation-play-state", "animation-play"], values: ["paused", "running"] },
    { property: "animation-iteration-count", prefixes: ["animation-iteration-count", "animation-count"], values: ["infinite", "1", "2", "3"] },
    { property: "animation-composition", prefixes: ["animation-composition"], values: c.animationCompositionValues },
  ],

  "background-gradients": [
    { property: "gradient", bare: true, prefixes: [], values: ["bg-linear", "bg-radial", "bg-conic"] },
    { property: "gradient-stops", prefixes: ["bg-from", "bg-via", "bg-to"], values: colorValues },
  ],

  "mask-gradients": [
    { property: "mask-gradient", bare: true, prefixes: [], values: ["mask-linear", "mask-radial", "mask-conic"] },
    {
      property: "mask-stops",
      prefixes: ["mask-linear-from", "mask-linear-to", "mask-linear-via", "mask-radial-from", "mask-radial-to", "mask-radial-via", "mask-conic-from", "mask-conic-to", "mask-conic-via", "mask-x-from", "mask-x-to", "mask-y-from", "mask-y-to", "mask-t-from", "mask-t-to", "mask-b-from", "mask-b-to", "mask-l-from", "mask-l-to", "mask-r-from", "mask-r-to"],
      values: colorValues,
    },
  ],

  masks: [
    { property: "mask-clip", prefixes: ["mask-clip"], values: c.maskClipValues },
    { property: "mask-origin", prefixes: ["mask-origin"], values: c.maskOriginValues },
    { property: "mask-repeat", prefixes: ["mask-repeat"], values: c.maskRepeatValues },
    { property: "mask-type", prefixes: ["mask-type"], values: c.maskTypeValues },
    { property: "mask-mode", prefixes: ["mask-mode"], values: c.maskModeValues },
    { property: "mask-composite", prefixes: ["mask-composite"], values: c.maskCompositeValues },
    { property: "mask-size", prefixes: ["mask-size"], values: c.maskSizeValues },
    { property: "mask-position", prefixes: ["mask-position"], values: c.backgroundPositionValues },
    { property: "mask-image", prefixes: ["mask-image"], values: c.maskImageValues },
  ],

  interactivity: [
    { property: "appearance", prefixes: ["appearance"], values: c.appearanceValues },
    { property: "color-scheme", prefixes: ["color-scheme", "scheme"], values: c.colorSchemeValues },
    { property: "cursor", prefixes: ["cursor"], values: c.cursorValues },
    { property: "field-sizing", prefixes: ["field-sizing"], values: c.fieldSizingValues },
    { property: "pointer-events", prefixes: ["pointer-events"], values: c.pointerEventsValues },
    { property: "resize", prefixes: ["resize"], values: c.resizeValues },
    { property: "touch-action", prefixes: ["touch-action"], values: c.touchActionValues },
    { property: "user-select", prefixes: ["user-select"], values: c.userSelectValues },
    { property: "user-drag", prefixes: ["user-drag"], values: c.userDragValues },
    { property: "caret-shape", prefixes: ["caret-shape"], values: c.caretShapeValues },
    { property: "print-color-adjust", prefixes: ["print-color-adjust"], values: c.printColorAdjustValues },
    { property: "accent-color", prefixes: ["accent-color", "accent"], values: colorValues },
    { property: "caret-color", prefixes: ["caret-color", "caret"], values: colorValues },
  ],

  scroll: [
    { property: "scroll-behavior", prefixes: ["scroll-behavior", "scroll"], values: c.scrollBehaviorValues },
    { property: "overscroll-behavior", prefixes: ["overscroll-behavior", "overscroll", "overscroll-behavior-x", "overscroll-x", "overscroll-behavior-y", "overscroll-y"], values: c.overscrollBehaviorValues },
    { property: "scroll-snap-type", prefixes: ["scroll-snap-type", "snap-type"], values: c.scrollSnapTypeValues },
    { property: "scroll-snap-align", prefixes: ["scroll-snap-align", "snap-align"], values: c.scrollSnapAlignValues },
    { property: "scroll-snap-stop", prefixes: ["scroll-snap-stop", "snap-stop"], values: c.scrollSnapStopValues },
    { property: "scroll-timeline-axis", prefixes: ["scroll-timeline-axis", "view-timeline-axis"], values: c.timelineAxisValues },
    { property: "scrollbar-width", prefixes: ["scrollbar-width"], values: ["auto", "thin", "none"] },
    { property: "scroll-margin", prefixes: ["scroll-m", "scroll-mx", "scroll-my", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"], values: spacingValues },
    { property: "scroll-padding", prefixes: ["scroll-p", "scroll-px", "scroll-py", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"], values: spacingValues },
  ],

  svg: [
    { property: "fill", prefixes: ["fill"], values: colorValues },
    { property: "stroke", prefixes: ["stroke-color", "stroke"], values: colorValues },
    { property: "stroke-width", prefixes: ["stroke-width", "stroke"], values: c.strokeWidthValues },
    { property: "stroke-dasharray", prefixes: ["stroke-dasharray"], values: c.strokeArrayValues },
    { property: "stroke-dashoffset", prefixes: ["stroke-dashoffset"], values: c.strokeOffsetValues },
    { property: "stroke-linecap", prefixes: ["stroke-linecap"], values: c.strokeLinecapValues },
    { property: "stroke-linejoin", prefixes: ["stroke-linejoin"], values: c.strokeLinejoinValues },
    { property: "fill-rule", prefixes: ["fill-rule"], values: c.fillRuleValues },
    { property: "clip-rule", prefixes: ["clip-rule"], values: c.fillRuleValues },
    { property: "paint-order", prefixes: ["paint-order"], values: c.paintOrderValues },
    { property: "fill-opacity", prefixes: ["fill-opacity", "stroke-opacity"], values: percentRamp },
  ],

  tables: [
    { property: "border-collapse", prefixes: ["border-collapse"], values: c.borderCollapseValues },
    { property: "border-collapse", bare: true, prefixes: [], values: ["border-collapse", "border-separate"] },
    { property: "table-layout", prefixes: ["table-layout"], values: c.tableLayoutValues },
    { property: "caption-side", prefixes: ["caption-side"], values: c.captionSideValues },
    { property: "empty-cells", prefixes: ["cells-empty"], values: c.emptyCellsValues },
    { property: "border-spacing", prefixes: ["border-spacing", "bsp", "border-spacing-x", "bsp-x", "border-spacing-y", "bsp-y"], values: spacingValues },
  ],

  optimization: [
    { property: "will-change", prefixes: ["will-change"], values: c.willChangeValues },
    { property: "contain", prefixes: ["contain"], values: c.containValues },
    { property: "text-rendering", prefixes: ["text-rendering"], values: c.textRenderingValues },
    { property: "image-rendering", prefixes: ["image-rendering"], values: c.imageRenderingValues },
  ],

  accessibility: [
    { property: "forced-color-adjust", prefixes: ["forced-color-adjust"], values: c.forcedColorAdjustValues },
    { property: "screen-reader", prefixes: ["screen-reader", "sr"], values: c.screenReadersValues },
  ],

  // `$name:value` defines a custom property; a value-side `$name` references it.
  variable: [
    { property: "variable", bare: true, prefixes: [], values: ["$gap:1rem", "$brand:#7c3aed", "$x:$gap", "m:$gap", "p:$gap", "w:$gap"] },
  ],
};
