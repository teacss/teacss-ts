// The single authored input for the generated vocabulary reference tables.
//
// For each rule category, list the prefix(es) and the value-set(s) they accept.
// `gen-vocab.mjs` expands these to tokens (`<prefix>:<value>`, or the bare value
// when `bare: true`), runs each through presetStandard, and writes the emitted
// CSS. Reference theme/constant value sets by import so enumeration follows the
// code; tokens that yield no CSS are dropped by the generator.

import * as c from "../../packages/preset-standard/src/constants";
import { animation } from "../../packages/preset-standard/src/themes/animation";
import { colors } from "../../packages/preset-standard/src/themes/colors";
import { spacing } from "../../packages/preset-standard/src/themes/spacing";

export type VocabGroup = {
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
    { prefixes: paddingPrefixes, values: spacingValues },
    { prefixes: marginPrefixes, values: [...spacingValues, "auto"] },
    { prefixes: ["space-x", "space-y"], values: spacingValues },
  ],

  sizing: [
    {
      prefixes: ["w", "h", "min-w", "max-w", "min-h", "max-h", "size", "min-size", "max-size", "inline-size", "block-size", "min-inline-size", "max-inline-size", "min-block-size", "max-block-size"],
      values: c.sizingValues,
    },
  ],

  layouts: [
    { prefixes: ["column-span"], values: c.columnSpanValues },
    { prefixes: ["direction"], values: c.directionValues },
    { prefixes: ["break-before"], values: c.breakBeforeValues },
    { prefixes: ["break-after"], values: c.breakAfterValues },
    { prefixes: ["break-inside"], values: c.breakInsideValues },
    { prefixes: ["box-decoration-break", "box"], values: c.boxDecorationValues },
    { prefixes: ["box-sizing"], values: c.boxSizingValues },
    { prefixes: ["display", "d"], values: c.displayValues },
    { bare: true, prefixes: [], values: c.displayValues },
    { prefixes: ["float"], values: c.floatValues },
    { prefixes: ["clear"], values: c.clearValues },
    { prefixes: ["isolation", "iso"], values: c.isolationValues },
    { prefixes: ["object-fit", "object"], values: c.objectFitValues },
    { prefixes: ["object-position", "object"], values: c.objectPositionValues },
    { prefixes: ["overflow", "overflow-x", "overflow-y"], values: c.overflowValues },
    { prefixes: ["position"], values: c.positionValues },
    { bare: true, prefixes: [], values: c.positionValues },
    { prefixes: ["visibility", "vis"], values: c.visibilityValues },
    { prefixes: ["z-index", "z"], values: c.zIndexValues },
    { prefixes: ["inset", "inset-x", "inset-y", "top", "right", "bottom", "left", "start", "end"], values: c.positionEdgeValues },
    { prefixes: ["aspect-ratio", "aspect"], values: c.aspectValues },
    { prefixes: ["container-type"], values: c.containerTypeValues },
  ],

  flexbox: [
    { prefixes: ["flex-direction"], values: c.flexDirectionValues },
    { prefixes: ["flex-wrap"], values: c.flexWrapValues },
    { bare: true, prefixes: [], values: [...c.flexDirectionValues.map((v) => `flex-${v}`), ...c.flexWrapValues.map((v) => `flex-${v}`)] },
    { prefixes: ["flex"], values: c.flexValues },
    { prefixes: ["flex-basis", "basis"], values: c.flexBasisValues },
    { prefixes: ["flex-grow", "grow"], values: c.flexGrowValues },
    { prefixes: ["flex-shrink", "shrink"], values: c.flexShrinkValues },
    { prefixes: ["order"], values: c.orderValues },
    { prefixes: ["gap", "gap-x", "gap-y"], values: c.gapValues },
    { prefixes: ["grid-columns", "grid-rows"], values: c.gridTemplateRowsColumnsValues },
    { prefixes: ["grid-auto-flow", "auto-flow"], values: c.gridAutoFlowValues },
    { prefixes: ["grid-auto-columns", "auto-columns", "grid-auto-rows", "auto-rows"], values: c.gridAutoRowsColumnsValues },
    { prefixes: ["justify-content", "justify-c"], values: c.justifyContentValues },
    { prefixes: ["justify-items", "justify-i"], values: c.justifyItemsValues },
    { prefixes: ["justify-self", "justify-s"], values: c.justifySelfValues },
    { prefixes: ["align-content", "align-c"], values: c.alignContentValues },
    { prefixes: ["align-items", "align-i"], values: c.alignItemsValues },
    { prefixes: ["align-self", "align-s"], values: c.alignSelfValues },
    { prefixes: ["place-content", "place-c"], values: c.placeContentValues },
    { prefixes: ["place-items", "place-i"], values: c.placeItemsValues },
    { prefixes: ["place-self", "place-s"], values: c.placeSelfValues },
  ],

  typography: [
    { prefixes: ["line-height", "line-h"], values: c.lineHeightValues },
    { prefixes: ["line-clamp", "line-c"], values: c.lineClampValues },
    { prefixes: ["list-style-position", "list-style"], values: c.listStylePositionValues },
    { prefixes: ["list-style-type", "list-style"], values: c.listStyleTypeValues },
    { prefixes: ["letter-spacing", "lsp"], values: c.letterSpacingValues },
    { prefixes: ["word-spacing", "wsp"], values: c.wordSpacingValues },
    { prefixes: ["word-break"], values: c.wordBreakValues },
    { prefixes: ["overflow-wrap"], values: c.overflowWrapValues },
    { prefixes: ["white-space"], values: c.whiteSpaceValues },
    { prefixes: ["vertical-align", "align"], values: c.verticalAlignValues },
    { prefixes: ["writing-mode"], values: c.writingModeValues },
    { prefixes: ["hyphens"], values: c.hyphensValues },
    { prefixes: ["content"], values: c.contentValues },
    { prefixes: ["tab-size", "tab"], values: c.tabSizeValues },
    { prefixes: ["content-visibility", "content-vis"], values: c.contentVisibilityValues },
  ],

  texts: [
    { prefixes: ["text-align", "text"], values: c.textAlignValues },
    { prefixes: ["text-transform", "text"], values: c.textTransformValues },
    { prefixes: ["text-wrap", "text"], values: c.textWrapValues },
    { prefixes: ["text-orientation", "text"], values: c.textOrientationValues },
    { prefixes: ["text-overflow", "text"], values: c.textOverflowValues },
    { prefixes: ["text-align-last"], values: c.textAlignLastValues },
    { prefixes: ["text-color", "text"], values: colorValues },
    { prefixes: ["text-indent"], values: c.textIndentValues },
    { prefixes: ["decoration-line", "decoration"], values: c.decorationLineValues },
    { prefixes: ["decoration-style", "decoration"], values: c.decorationStyleValues },
    { prefixes: ["decoration-color", "decoration"], values: colorValues },
    { prefixes: ["decoration-thickness"], values: c.decorationThicknessValues },
    { prefixes: ["underline-offset"], values: c.underlineOffsetValues },
    { prefixes: ["text-emphasis-style"], values: c.textEmphasisStyleValues },
    { prefixes: ["text-emphasis-position"], values: c.textEmphasisPositionValues },
  ],

  fonts: [
    { prefixes: ["font-style", "fsy"], values: c.fontStyleValues },
    { prefixes: ["font-weight", "fwt"], values: [...c.fontWeightValues, ...c.fontWeightKeywords] },
    { prefixes: ["font-family", "ffm"], values: [...c.fontFamilyValues, ...c.fontFamilyKeywords] },
    { prefixes: ["font-stretch", "fsr"], values: c.fontStretchValues },
    { prefixes: ["font-size", "fsz"], values: [...c.fontSizeValues, ...c.fontSizeKeywords] },
    { prefixes: ["font-numeric", "fvn"], values: c.fontNumericValues },
    { prefixes: ["font-smoothing", "fsm"], values: c.fontSmoothingValues },
    { prefixes: ["font-synthesis", "fsn"], values: c.fontSynthesisValues },
  ],

  backgrounds: [
    { prefixes: ["bg-color", "bg"], values: colorValues },
    { prefixes: ["bg-position"], values: c.backgroundPositionValues },
    { prefixes: ["bg"], values: c.placementKeywords },
    { prefixes: ["bg-origin"], values: c.backgroundOriginValues },
    { prefixes: ["bg-repeat"], values: c.backgroundRepeatValues },
    { prefixes: ["bg-clip"], values: c.backgroundClipValues },
    { prefixes: ["bg-image"], values: c.backgroundImageValues },
    { prefixes: ["bg-attach"], values: c.backgroundAttachmentValues },
    { prefixes: ["bg-blend"], values: c.backgroundBlendModeValues },
    { prefixes: ["bg-size"], values: c.backgroundSizeValues },
  ],

  borders: [
    { prefixes: ["border-width", "border"], values: c.borderWidthValues },
    { prefixes: ["border-color", "border"], values: colorValues },
    { prefixes: ["border-style", "border"], values: c.borderStyleValues },
    { prefixes: ["border-radius", "rounded"], values: c.borderRadiusValues },
    { prefixes: ["outline-width", "outline"], values: c.borderWidthValues },
    { prefixes: ["outline-style", "outline"], values: c.outlineStyleValues },
    { prefixes: ["outline-color", "outline"], values: colorValues },
    { prefixes: ["divide-x", "divide-y"], values: c.borderWidthValues },
    { prefixes: ["divide-style"], values: c.borderStyleValues },
    { prefixes: ["divide-color"], values: colorValues },
    { prefixes: ["border-image-repeat"], values: c.borderImageRepeatValues },
  ],

  effects: [
    { prefixes: ["opacity", "op"], values: percentRamp },
    { prefixes: ["mix-blend-mode", "mix-blend"], values: c.mixBlendModeValues },
  ],

  shadow: [
    { prefixes: ["shadow"], values: c.boxShadowSizeValues },
    { prefixes: ["inset-shadow"], values: c.boxShadowSizeValues },
    { prefixes: ["text-shadow"], values: c.boxShadowSizeValues },
    { prefixes: ["ring", "inset-ring", "ring-offset"], values: c.borderWidthValues },
    { prefixes: ["shadow-color", "ring-color", "inset-ring-color", "ring-offset-color"], values: colorValues },
  ],

  filters: [
    { prefixes: ["blur", "backdrop-blur"], values: c.blurValues },
    { prefixes: ["drop-shadow"], values: c.dropShadowValues },
    { prefixes: ["brightness", "contrast", "saturate", "backdrop-brightness", "backdrop-contrast", "backdrop-saturate"], values: percentRamp },
    { prefixes: ["grayscale", "invert", "sepia", "backdrop-opacity", "backdrop-grayscale", "backdrop-invert", "backdrop-sepia"], values: percentRamp },
    { prefixes: ["hue-rotate", "backdrop-hue-rotate"], values: ["0", "45", "90", "180", "270"] },
    { prefixes: ["filter", "backdrop-filter"], values: c.filterValues },
  ],

  transforms: [
    { prefixes: ["rotate"], values: c.rotateValues },
    { prefixes: ["scale"], values: c.scaleValues },
    { prefixes: ["translate"], values: c.translateValues },
    { prefixes: ["transform"], values: c.transformValues },
    { prefixes: ["transform-box"], values: c.transformBoxValues },
    { prefixes: ["transform-style"], values: c.transformStyleValues },
    { prefixes: ["transform-origin"], values: c.transformOriginValues },
    { prefixes: ["perspective"], values: c.perspectiveValues },
    { prefixes: ["perspective-origin"], values: c.transformOriginValues },
    { prefixes: ["backface-visibility", "backface-vis"], values: c.backfaceVisibilityValues },
  ],

  transitions: [
    { bare: true, prefixes: [], values: ["transition"] },
    { prefixes: ["transition-property", "property"], values: c.transitionPropertyValues },
    { prefixes: ["transition-behavior"], values: c.transitionBehaviorValues },
    { prefixes: ["transition-timing-function", "timing"], values: c.easingKeywords },
    { prefixes: ["transition-duration", "duration"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
    { prefixes: ["transition-delay", "delay"], values: ["75", "100", "150", "200", "300", "500", "700", "1000"] },
  ],

  animations: [
    { prefixes: ["animate"], values: [...c.animateValues, ...Object.keys(animation)] },
    { prefixes: ["animation-timing-function", "animation-timing"], values: c.easingKeywords },
    { prefixes: ["animation-direction"], values: ["normal", "reverse", "alternate", "alternate-reverse"] },
    { prefixes: ["animation-fill-mode", "animation-fill"], values: ["none", "forwards", "backwards", "both"] },
    { prefixes: ["animation-play-state", "animation-play"], values: ["paused", "running"] },
    { prefixes: ["animation-iteration-count", "animation-count"], values: ["infinite", "1", "2", "3"] },
    { prefixes: ["animation-composition"], values: c.animationCompositionValues },
  ],

  "background-gradients": [
    { bare: true, prefixes: [], values: ["bg-linear", "bg-radial", "bg-conic"] },
    { prefixes: ["bg-from", "bg-via", "bg-to"], values: colorValues },
  ],

  "mask-gradients": [
    { bare: true, prefixes: [], values: ["mask-linear", "mask-radial", "mask-conic"] },
    {
      prefixes: ["mask-linear-from", "mask-linear-to", "mask-linear-via", "mask-radial-from", "mask-radial-to", "mask-radial-via", "mask-conic-from", "mask-conic-to", "mask-conic-via", "mask-x-from", "mask-x-to", "mask-y-from", "mask-y-to", "mask-t-from", "mask-t-to", "mask-b-from", "mask-b-to", "mask-l-from", "mask-l-to", "mask-r-from", "mask-r-to"],
      values: colorValues,
    },
  ],

  masks: [
    { prefixes: ["mask-clip"], values: c.maskClipValues },
    { prefixes: ["mask-origin"], values: c.maskOriginValues },
    { prefixes: ["mask-repeat"], values: c.maskRepeatValues },
    { prefixes: ["mask-type"], values: c.maskTypeValues },
    { prefixes: ["mask-mode"], values: c.maskModeValues },
    { prefixes: ["mask-composite"], values: c.maskCompositeValues },
    { prefixes: ["mask-size"], values: c.maskSizeValues },
    { prefixes: ["mask-position"], values: c.backgroundPositionValues },
    { prefixes: ["mask-image"], values: c.maskImageValues },
  ],

  interactivity: [
    { prefixes: ["appearance"], values: c.appearanceValues },
    { prefixes: ["color-scheme", "scheme"], values: c.colorSchemeValues },
    { prefixes: ["cursor"], values: c.cursorValues },
    { prefixes: ["field-sizing"], values: c.fieldSizingValues },
    { prefixes: ["pointer-events"], values: c.pointerEventsValues },
    { prefixes: ["resize"], values: c.resizeValues },
    { prefixes: ["touch-action"], values: c.touchActionValues },
    { prefixes: ["user-select"], values: c.userSelectValues },
    { prefixes: ["user-drag"], values: c.userDragValues },
    { prefixes: ["caret-shape"], values: c.caretShapeValues },
    { prefixes: ["print-color-adjust"], values: c.printColorAdjustValues },
    { prefixes: ["accent-color", "accent"], values: colorValues },
    { prefixes: ["caret-color", "caret"], values: colorValues },
  ],

  scroll: [
    { prefixes: ["scroll-behavior", "scroll"], values: c.scrollBehaviorValues },
    { prefixes: ["overscroll-behavior", "overscroll", "overscroll-behavior-x", "overscroll-x", "overscroll-behavior-y", "overscroll-y"], values: c.overscrollBehaviorValues },
    { prefixes: ["scroll-snap-type", "snap-type"], values: c.scrollSnapTypeValues },
    { prefixes: ["scroll-snap-align", "snap-align"], values: c.scrollSnapAlignValues },
    { prefixes: ["scroll-snap-stop", "snap-stop"], values: c.scrollSnapStopValues },
    { prefixes: ["scroll-timeline-axis", "view-timeline-axis"], values: c.timelineAxisValues },
    { prefixes: ["scrollbar-width"], values: ["auto", "thin", "none"] },
    { prefixes: ["scroll-m", "scroll-mx", "scroll-my", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"], values: spacingValues },
    { prefixes: ["scroll-p", "scroll-px", "scroll-py", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"], values: spacingValues },
  ],

  svg: [
    { prefixes: ["fill"], values: colorValues },
    { prefixes: ["stroke-color", "stroke"], values: colorValues },
    { prefixes: ["stroke-width", "stroke"], values: c.strokeWidthValues },
    { prefixes: ["stroke-dasharray"], values: c.strokeArrayValues },
    { prefixes: ["stroke-dashoffset"], values: c.strokeOffsetValues },
    { prefixes: ["stroke-linecap"], values: c.strokeLinecapValues },
    { prefixes: ["stroke-linejoin"], values: c.strokeLinejoinValues },
    { prefixes: ["fill-rule"], values: c.fillRuleValues },
    { prefixes: ["clip-rule"], values: c.fillRuleValues },
    { prefixes: ["paint-order"], values: c.paintOrderValues },
    { prefixes: ["fill-opacity", "stroke-opacity"], values: percentRamp },
  ],

  tables: [
    { prefixes: ["border-collapse"], values: c.borderCollapseValues },
    { bare: true, prefixes: [], values: ["border-collapse", "border-separate"] },
    { prefixes: ["table-layout"], values: c.tableLayoutValues },
    { prefixes: ["caption-side"], values: c.captionSideValues },
    { prefixes: ["cells-empty"], values: c.emptyCellsValues },
    { prefixes: ["border-spacing", "bsp", "border-spacing-x", "bsp-x", "border-spacing-y", "bsp-y"], values: spacingValues },
  ],

  optimization: [
    { prefixes: ["will-change"], values: c.willChangeValues },
    { prefixes: ["contain"], values: c.containValues },
    { prefixes: ["text-rendering"], values: c.textRenderingValues },
    { prefixes: ["image-rendering"], values: c.imageRenderingValues },
  ],

  accessibility: [
    { prefixes: ["forced-color-adjust"], values: c.forcedColorAdjustValues },
    { prefixes: ["screen-reader", "sr"], values: c.screenReadersValues },
  ],

  // `$name:value` defines a custom property; a value-side `$name` references it.
  // No enumerable value set — a few representative examples (all still generated).
  variable: [
    { bare: true, prefixes: [], values: ["$gap:1rem", "$brand:#7c3aed", "$x:$gap", "m:$gap", "p:$gap", "w:$gap"] },
  ],
};
