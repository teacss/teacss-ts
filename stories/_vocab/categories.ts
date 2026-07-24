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
import { timing } from "../../packages-presets/preset-standard/src/themes/transition";

export type VocabGroup = {
  /** Page name for this group — shared values merge into one page (e.g. "width"). */
  property: string;
  /** Class prefixes, e.g. ["p", "p-x", "p-y"]. Ignored when `bare` is true. */
  prefixes: readonly string[];
  /** Every value to enumerate, e.g. spacing-scale keys or palette `name-NN`. */
  values: readonly string[];
  /** When true, the token is the value itself (for example a variable declaration), with no added prefix/colon. */
  bare?: boolean;
  /** TeaCSS choice hierarchy shown in Storybook, independent of W3C publication status. Stable is the default. */
  tier?: "stable" | "advanced" | "experimental";
  /** How the utility relates to the CSS it emits. Direct is the default. */
  kind?: "direct" | "shorthand" | "recipe" | "composer";
  /** Token-level overrides for pages that intentionally mix direct rules with recipes or composers. */
  tokenKinds?: Readonly<Record<string, "direct" | "shorthand" | "recipe" | "composer">>;
  /** Token-level TeaCSS recommendation tier overrides for values whose status differs from the rest of the page. */
  tokenTiers?: Readonly<Record<string, "stable" | "advanced" | "experimental">>;
  /** Token-level browser-support warnings, keyed by complete class token. */
  tokenBrowserGates?: Readonly<Record<string, string>>;
  /** Duplicate public spellings retained for compatibility, expressed as complete class tokens. */
  aliases?: readonly string[];
  /** Distinct semantic recipes on this page may intentionally emit the same declarations. */
  allowEquivalentDeclarations?: boolean;
  /** Concise browser-support warning shown for gated pages. */
  browserGate?: string;
};

// Full palette: every family × every step (`red-500`, `blue-800`, …).
const palette = Object.entries(colors).flatMap(([family, steps]) => Object.keys(steps).map((step) => `${family}-${step}`));
const colorValues = [...palette, "transparent", "current", "black", "white", "[#abc]", "$color", "$color|white", "red-500/50", ...c.globalKeywords];
const directionalColorValues = ["red-500", "transparent", "current", "black", "white", "[#abc]", "$color", "$color|white", "red-500/50", ...c.globalKeywords] as const;
const backgroundColorValues = [...colorValues, "rgb(0,0,0)", "[lab(50%_40_59.5)]", "$color|rgb(0,0,0)", "current/50", "$color/50", "[#abc]/30"] as const;

// 1x…9x. DEFAULT is a theme-internal passthrough key, not a user-facing value.
const spacingValues = Object.keys(spacing).filter((k) => k !== "DEFAULT");
const paddingPrefixes = ["p", "p-x", "p-y", "p-a", "p-c", "p-s", "p-e", "p-u", "p-n", "p-t", "p-r", "p-b", "p-l"];
const marginPrefixes = ["m", "m-x", "m-y", "m-a", "m-c", "m-s", "m-e", "m-u", "m-n", "m-t", "m-r", "m-b", "m-l"];
const paddingReferenceValues = [...spacingValues, "0", "0.5", "10", "10px", "10%", "[2px_4px]", "[calc(1rem_+_2px)]", "$padding", "$padding|2px", ...c.globalKeywords] as const;
const directionalPaddingValues = [...spacingValues, "0", "4", "[2px]", "$padding", ...c.globalKeywords] as const;
const preferredSizingReferenceValues = [...c.sizingValues, "0", "0.5", "4", "1/2", "px", "10px", "[calc(100%_-_2rem)]", "$size", "$size|2px", ...c.globalKeywords] as const;
const maximumSizingReferenceValues = [...c.sizingValues.filter((value) => value !== "auto"), "none", "0", "4", "1/2", "px", "10px", "[calc(100%_-_2rem)]", "$size", "$size|2px", ...c.globalKeywords] as const;
const flexBasisReferenceValues = [...c.flexBasisValues, ...spacingValues, "2", "1/2", "2/3", "[10px]", "$basis", ...c.globalKeywords] as const;
const gapReferenceValues = [...c.gapValues, "normal"] as const;
const gapRuleValues = ["[2px_solid_red]", "[thin_dashed_currentColor]", "[repeat(2,_1px_solid_red,_3px_dotted_blue)]", "$rule", ...c.globalKeywords] as const;
const gapRuleColorValues = [...colorValues, "[red,_blue]", "[repeat(2,_red,_blue)]", "$ruleColor"] as const;
const gapRuleInsetValues = ["0", "1", "1x", "2", "[10%]", "[-5px]", "[2px_4px/6px_8px]", "$inset", ...c.gapRuleInsetValues] as const;
const gapRuleInsetEndpointValues = ["0", "1", "1x", "2", "[10%]", "[-5px]", "[2px]", "$inset", ...c.gapRuleInsetValues] as const;
const gapRuleInsetShorthandValues = [...gapRuleInsetEndpointValues, "[2px_4px]"] as const;
const gapRuleStyleValues = [...c.borderStyleValues, "[solid,_dashed]", "[repeat(auto,_solid,_dashed)]", "$ruleStyle"] as const;
const gapRuleVisibilityItemsValues = [...c.gapRuleVisibilityItemsValues, "$visibility"] as const;
const gapRuleWidthValues = [...c.gapRuleWidthValues, "1", "2", "[1px,_2px]", "[repeat(2,_1px,_3px)]", "$ruleWidth"] as const;
const borderRadiusSidePrefixes = ["radius-t", "radius-r", "radius-b", "radius-l", "radius-s", "radius-e", "radius-u", "radius-n"];
const borderRadiusCornerPrefixes = ["radius-tl", "radius-tr", "radius-br", "radius-bl", "radius-ss", "radius-se", "radius-es", "radius-ee"];
const borderRadiusValues = [...c.borderRadiusValues, "[10px_20px]", "$edgeRadius", "inherit"] as const;
const borderRadiusShorthandValues = [...borderRadiusValues, "[10px_20px/30px_40px]"] as const;
const cornerSidePrefixes = ["corner-t", "corner-r", "corner-b", "corner-l", "corner-s", "corner-e", "corner-u", "corner-n"];
const cornerNamePrefixes = ["corner-tl", "corner-tr", "corner-br", "corner-bl", "corner-ss", "corner-se", "corner-es", "corner-ee"];
const cornerPrefixes = ["corner", ...cornerSidePrefixes, ...cornerNamePrefixes];
const cornerShapePrefixes = ["corner-shape", ...cornerSidePrefixes.map((prefix) => `${prefix}-shape`), ...cornerNamePrefixes.map((prefix) => `${prefix}-shape`)];
const cornerShapeCoreValues = ["round", "scoop", "bevel", "notch", "square", "squircle"] as const;
const cornerShapeValues = [...cornerShapeCoreValues, "[round_scoop]", "[superellipse(2)]", "$cornerShape", ...c.globalKeywords] as const;
const cornerValues = [...c.borderRadiusValues, ...cornerShapeCoreValues, "[10px_bevel]", "[10px_20px_scoop_notch]", "[12px_superellipse(2)]", "$corner", ...c.globalKeywords] as const;
const borderShapeValues = [...c.borderShapeValues, "[circle(50%)]", "[circle(50%)_padding-box,_inset(10%)_content-box]", "$borderShape"] as const;
const gapDecorationStatus = { tier: "experimental", browserGate: "CSS gap decorations are a draft feature with limited browser support." } as const;
const borderShapeStatus = { tier: "experimental", browserGate: "CSS Borders Level 4 shape controls have limited browser support." } as const;
const pagedMediaStatus = { tier: "advanced", browserGate: "Paged-media behavior depends on print engines and document formatters; verify the target renderer." } as const;
const scrollNavigationControlsStatus = { tier: "experimental", browserGate: "CSS Overflow Level 5 scroll navigation controls have limited browser support." } as const;
const scrollInitialTargetStatus = { tier: "experimental", browserGate: "CSS Scroll Snap Level 2 initial target selection has limited browser support." } as const;
const multicolLevel2Status = { tier: "experimental", browserGate: "CSS Multi-column Layout Level 2 properties have limited browser support." } as const;
const textDecorationLevel4Status = { tier: "experimental", browserGate: "CSS Text Decoration Level 4 properties have limited browser support." } as const;
const viewTransitionScopeStatus = { tier: "experimental", browserGate: "CSS View Transitions Level 2 scoped transitions have limited browser support." } as const;
const fieldSizingStatus = { tier: "experimental", browserGate: "CSS Forms Level 1 field sizing has limited browser support." } as const;
const textEmphasisSkipStatus = { tier: "experimental", browserGate: "text-emphasis-skip is a draft property with limited browser support." } as const;
const speechStatus = { tier: "advanced", browserGate: "CSS Speech support varies widely by browser and assistive technology." } as const;
const windowDragStatus = { tier: "experimental", browserGate: "window-drag is experimental and is not broadly supported by browsers." } as const;
const directionalFocusNavigationStatus = { tier: "experimental", browserGate: "CSS Basic UI Level 4 directional-focus navigation properties have limited browser support." } as const;
const spatialNavigationStatus = { tier: "experimental", browserGate: "CSS Spatial Navigation properties have limited browser support." } as const;

// Opacity / filter percents are continuous; enumerate a finite representative ramp.
const percentRamp = ["0", "5", "10", "20", "25", "30", "40", "50", "60", "70", "75", "80", "90", "95", "100"];
const filterPercentRamp = [...percentRamp, "125", "150", "200"];
const animationNames = Object.keys(animation.keyframes);
const timingValues = [...c.easingKeywords, ...Object.keys(timing), "[cubic-bezier(.2,0,.1,1)]", "[steps(4,end)]", "$timing", ...c.globalKeywords] as const;
const animationRangeNames = ["normal", "cover", "contain", "entry", "exit", "entry-crossing", "exit-crossing", "scroll"] as const;
const gradientTypeValues = ["linear", "radial", "conic", "repeating-linear", "repeating-radial", "repeating-conic"] as const;
const maskGradientTypeValues = ["linear", "radial", "conic"] as const;
const maskGradientActivatorValues = ["mask-g-linear", "mask-g-radial", "mask-g-conic"] as const;
const gradientToValues = ["top", "right", "bottom", "left", "top-left", "top-right", "bottom-left", "bottom-right"] as const;
const gradientPlacementValues = ["center", "top", "right", "bottom", "left", "top-left", "top-right", "bottom-left", "bottom-right", "[50%_75%]"] as const;
const gradientAtValues = [...gradientPlacementValues, "$at"] as const;
const gradientPivotValues = [...gradientPlacementValues, "$pivot"] as const;
const gradientAngleValues = ["0deg", "45deg", "-45deg", "0.5turn", "100grad"] as const;
const generatedGradientToValues = [...gradientToValues, "$to"] as const;
const generatedGradientAngleValues = [...gradientAngleValues, "$angle"] as const;
const gradientFromValues = [...gradientAngleValues, "$from"] as const;
const gradientShapeValues = ["circle", "ellipse", "closest-side", "closest-corner", "farthest-side", "farthest-corner", "[circle_closest-side]", "[40px_60%]", "$shape"] as const;
const gradientSpaceValues = ["oklab", "oklch", "srgb", "hsl", "lch", "hwb", "lab", "display-p3", "rec2020", "oklch-longer", "hsl-shorter", "lch-increasing", "hwb-decreasing", "$in"] as const;
const gradientStopPrefixes = ["g-1", "g-2", "g-3", "g-4", "g-5", "g-6", "g-7", "g-8", "g-9"] as const;
const gradientStopColorPrefixes = gradientStopPrefixes.map((prefix) => `${prefix}-color`);
const gradientStopPositionPrefixes = gradientStopPrefixes.map((prefix) => `${prefix}-position`);
const gradientStopAnglePrefixes = gradientStopPrefixes.map((prefix) => `${prefix}-angle`);
const gradientStopColorValues = ["teal-500", "pink-600", "transparent", "current", "black", "white", "[#0f766e]", "$color"] as const;
const gradientStopPositionValues = ["0%", "10%", "50%", "100%", "24px", "[24px]", "$position"] as const;
const gradientStopAngleValues = ["0%", "10%", "50%", "100%", "0deg", "180deg", "0.5turn", "$position"] as const;

export const categories: Record<string, VocabGroup[]> = {
  bases: [
    { property: "variable", bare: true, prefixes: [], values: ["$gap:1rem", "$brand:#0f766e", "$x:$gap", "m:$gap", "p:$gap", "w:$gap"] },
    {
      property: "reset",
      prefixes: ["reset"],
      values: ["h1", "h2", "h3", "h4", "h5", "h6", "a", "button", "select", "textarea", "input-text", "li", "ol", "ul", "menu"],
      kind: "recipe",
      allowEquivalentDeclarations: true,
    },
  ],

  spacing: [
    { property: "padding", prefixes: ["p"], values: paddingReferenceValues },
    { property: "padding", prefixes: paddingPrefixes.slice(1), values: directionalPaddingValues },
    { property: "margin", prefixes: marginPrefixes, values: [...spacingValues, "auto"] },
    { property: "space", prefixes: ["space-x", "space-y", "space-a", "space-c"], values: spacingValues, kind: "composer" },
    { property: "inset", prefixes: ["i", "i-x", "i-y", "i-a", "i-c", "i-s", "i-e", "i-u", "i-n", "i-t", "i-r", "i-b", "i-l"], values: c.insetValues },
  ],

  sizing: [
    { property: "width", prefixes: ["w", "min-w"], values: preferredSizingReferenceValues },
    { property: "width", prefixes: ["max-w"], values: maximumSizingReferenceValues },
    { property: "height", prefixes: ["h", "min-h"], values: preferredSizingReferenceValues },
    { property: "height", prefixes: ["max-h"], values: maximumSizingReferenceValues },
    { property: "inline-size", prefixes: ["inline-size", "min-inline-size"], values: preferredSizingReferenceValues },
    { property: "inline-size", prefixes: ["max-inline-size"], values: maximumSizingReferenceValues },
    { property: "block-size", prefixes: ["block-size", "min-block-size"], values: preferredSizingReferenceValues },
    { property: "block-size", prefixes: ["max-block-size"], values: maximumSizingReferenceValues },
  ],

  layouts: [
    { property: "display", prefixes: ["d"], values: [...c.displayValues, "[inline_flow-root]", "$display", ...c.globalKeywords] },
    { property: "visibility", prefixes: ["vis"], values: c.visibilityValues },
    { property: "position", prefixes: ["position"], values: c.positionValues },
    { property: "box-sizing", prefixes: ["box-sizing"], values: c.boxSizingValues },
    { property: "float", prefixes: ["float"], values: c.floatValues },
    { property: "clear", prefixes: ["clear"], values: c.clearValues },
    { property: "z-index", prefixes: ["z-index"], values: [...c.zIndexValues, "5", "-5", "[5]", "$layer", ...c.globalKeywords] },
    { property: "overlay", prefixes: ["overlay"], values: c.overlayValues },
    { property: "anchor-name", prefixes: ["anchor-name"], values: ["none", "--anchor", "--tooltip", "[--anchor,_--tooltip]", "$anchor", ...c.globalKeywords] },
    { property: "anchor-scope", prefixes: ["anchor-scope"], values: ["none", "all", "--anchor", "[--anchor,_--tooltip]", "$scope", ...c.globalKeywords] },
    { property: "position-anchor", prefixes: ["position-anchor"], values: ["normal", "none", "auto", "match-parent", "--anchor", "--tooltip", "$anchor", ...c.globalKeywords] },
    { property: "position-area", prefixes: ["position-area"], values: [...c.positionAreaValues, "none", "[top_left]", "[bottom_right]", "$area", ...c.globalKeywords] },
    { property: "position-visibility", prefixes: ["position-vis"], values: [...c.positionVisibilityValues, "[anchor-valid_no-overflow]", "$visibility"] },
    { property: "position-try", prefixes: ["position-try"], values: [...c.positionTryValues, "--fallback", "[most-height_flip-block]", "[most-width_flip-inline,_--fallback]", "$try"] },
  ],

  flexbox: [
    { property: "flex", prefixes: ["flex"], values: [...c.flexValues, "2", "[2_2_0%]", "$x", ...c.globalKeywords], kind: "shorthand" },
    { property: "flex-direction", prefixes: ["flex-direction"], values: c.flexDirectionValues },
    { property: "flex-wrap", prefixes: ["flex-wrap"], values: c.flexWrapValues },
    { property: "flex-basis", prefixes: ["flex-basis"], values: flexBasisReferenceValues },
    { property: "flex-grow", prefixes: ["flex-grow"], values: [...c.flexGrowValues, "2", "[--factor]", "$factor", ...c.globalKeywords] },
    { property: "flex-shrink", prefixes: ["flex-shrink"], values: [...c.flexShrinkValues, "2", "[--factor]", "$factor", ...c.globalKeywords] },
    { property: "order", prefixes: ["order"], values: [...c.orderValues, "0", "1", "-2", "[3]", "$order", ...c.globalKeywords] },
  ],

  grids: [
    { property: "grid-areas", prefixes: ["grid-areas"], values: ["none", "[quoted:a_a]", "$layout", ...c.globalKeywords] },
    { property: "grid-columns", prefixes: ["grid-columns"], values: [...c.gridTemplateRowsColumnsValues, "[1fr_2fr]", "$tracks", ...c.globalKeywords] },
    { property: "grid-rows", prefixes: ["grid-rows"], values: [...c.gridTemplateRowsColumnsValues, "[auto_1fr]", "$tracks", ...c.globalKeywords] },
    { property: "grid-auto-flow", prefixes: ["grid-auto-flow"], values: c.gridAutoFlowValues },
    { property: "grid-auto-columns", prefixes: ["grid-auto-columns"], values: [...c.gridAutoRowsColumnsValues, "[minmax(0,_1fr)]", "$track", ...c.globalKeywords] },
    { property: "grid-auto-rows", prefixes: ["grid-auto-rows"], values: [...c.gridAutoRowsColumnsValues, "[minmax(0,_1fr)]", "$track", ...c.globalKeywords] },
    { property: "grid-area", prefixes: ["grid-area"], values: ["[1/1/2/3]", "[a]", "auto", "$area", ...c.globalKeywords] },
    { property: "grid-column", prefixes: ["grid-column"], values: ["[1/3]", "[span_2/auto]", "auto", "$line", ...c.globalKeywords] },
    { property: "grid-column-span", prefixes: ["grid-column-span"], values: ["1", "2", "3", "full"] },
    { property: "grid-column-start", prefixes: ["grid-column-start"], values: ["1", "2", "-1", "auto", "[span_2]", "$line", ...c.globalKeywords] },
    { property: "grid-column-end", prefixes: ["grid-column-end"], values: ["1", "3", "-1", "auto", "[span_2]", "$line", ...c.globalKeywords] },
    { property: "grid-row", prefixes: ["grid-row"], values: ["[1/3]", "[span_2/auto]", "auto", "$line", ...c.globalKeywords] },
    { property: "grid-row-span", prefixes: ["grid-row-span"], values: ["1", "2", "3", "full"] },
    { property: "grid-row-start", prefixes: ["grid-row-start"], values: ["1", "2", "-1", "auto", "[span_2]", "$line", ...c.globalKeywords] },
    { property: "grid-row-end", prefixes: ["grid-row-end"], values: ["1", "3", "-1", "auto", "[span_2]", "$line", ...c.globalKeywords] },
  ],

  alignments: [
    { property: "justify-content", prefixes: ["justify-content"], values: [...c.justifyContentValues, "[safe_start]", "$alignment"] },
    { property: "justify-items", prefixes: ["justify-items"], values: [...c.justifyItemsValues, "[legacy_center]", "$alignment"] },
    { property: "justify-self", prefixes: ["justify-self"], values: [...c.justifySelfValues, "[self-start]", "$alignment"] },
    { property: "align-content", prefixes: ["align-content"], values: [...c.alignContentValues, "[safe_center]", "$alignment"] },
    { property: "align-items", prefixes: ["align-items"], values: [...c.alignItemsValues, "[unsafe_end]", "$alignment"] },
    { property: "align-self", prefixes: ["align-self"], values: [...c.alignSelfValues, "[self-start]", "$alignment"] },
    { property: "place-content", prefixes: ["place-content"], values: [...c.placeContentValues, "[center_space-between]", "$alignment"] },
    { property: "place-items", prefixes: ["place-items"], values: [...c.placeItemsValues, "[normal_stretch]", "$alignment"] },
    { property: "place-self", prefixes: ["place-self"], values: [...c.placeSelfValues, "[auto_center]", "$alignment"] },
  ],

  gutters: [
    { property: "gap", prefixes: ["gap"], values: gapReferenceValues },
    { property: "gap", prefixes: ["gap-column"], values: gapReferenceValues },
    { property: "gap", prefixes: ["gap-row"], values: gapReferenceValues },
    { property: "rule", prefixes: ["rule"], values: gapRuleValues, ...gapDecorationStatus },
    { property: "rule", prefixes: ["rule-column"], values: gapRuleValues, ...gapDecorationStatus },
    { property: "rule", prefixes: ["rule-row"], values: gapRuleValues, ...gapDecorationStatus },
    { property: "rule-break", prefixes: ["rule-break"], values: c.gapRuleBreakValues, ...gapDecorationStatus },
    { property: "rule-break", prefixes: ["rule-column-break"], values: c.gapRuleBreakValues, ...gapDecorationStatus },
    { property: "rule-break", prefixes: ["rule-row-break"], values: c.gapRuleBreakValues, ...gapDecorationStatus },
    { property: "rule-color", prefixes: ["rule-color"], values: gapRuleColorValues, ...gapDecorationStatus },
    { property: "rule-color", prefixes: ["rule-column-color"], values: gapRuleColorValues, ...gapDecorationStatus },
    { property: "rule-color", prefixes: ["rule-row-color"], values: gapRuleColorValues, ...gapDecorationStatus },
    { property: "rule-inset", prefixes: ["rule-inset"], values: gapRuleInsetValues, ...gapDecorationStatus },
    { property: "rule-inset", prefixes: ["rule-column-inset"], values: gapRuleInsetValues, ...gapDecorationStatus },
    { property: "rule-inset", prefixes: ["rule-row-inset"], values: gapRuleInsetValues, ...gapDecorationStatus },
    { property: "rule-inset-cap", prefixes: ["rule-inset-cap", "rule-column-inset-cap", "rule-row-inset-cap"], values: gapRuleInsetShorthandValues, ...gapDecorationStatus },
    { property: "rule-inset-junction", prefixes: ["rule-inset-junction", "rule-column-inset-junction", "rule-row-inset-junction"], values: gapRuleInsetShorthandValues, ...gapDecorationStatus },
    { property: "rule-inset-start", prefixes: ["rule-inset-start", "rule-column-inset-start", "rule-row-inset-start"], values: gapRuleInsetEndpointValues, ...gapDecorationStatus },
    { property: "rule-inset-end", prefixes: ["rule-inset-end", "rule-column-inset-end", "rule-row-inset-end"], values: gapRuleInsetEndpointValues, ...gapDecorationStatus },
    { property: "rule-overlap", prefixes: ["rule-overlap"], values: c.ruleOverlapValues, ...gapDecorationStatus },
    { property: "rule-style", prefixes: ["rule-style"], values: gapRuleStyleValues, ...gapDecorationStatus },
    { property: "rule-style", prefixes: ["rule-column-style"], values: gapRuleStyleValues, ...gapDecorationStatus },
    { property: "rule-style", prefixes: ["rule-row-style"], values: gapRuleStyleValues, ...gapDecorationStatus },
    { property: "rule-visibility-items", prefixes: ["rule-vis"], values: gapRuleVisibilityItemsValues, ...gapDecorationStatus },
    { property: "rule-visibility-items", prefixes: ["rule-column-vis"], values: gapRuleVisibilityItemsValues, ...gapDecorationStatus },
    { property: "rule-visibility-items", prefixes: ["rule-row-vis"], values: gapRuleVisibilityItemsValues, ...gapDecorationStatus },
    { property: "rule-width", prefixes: ["rule-width"], values: gapRuleWidthValues, ...gapDecorationStatus },
    { property: "rule-width", prefixes: ["rule-column-width"], values: gapRuleWidthValues, ...gapDecorationStatus },
    { property: "rule-width", prefixes: ["rule-row-width"], values: gapRuleWidthValues, ...gapDecorationStatus },
  ],

  gradients: [
    { property: "background-gradient", prefixes: ["bg-g"], values: gradientTypeValues, kind: "composer" },
    { property: "background-gradient", prefixes: ["g-to", "bg-g-to"], values: generatedGradientToValues },
    { property: "background-gradient", prefixes: ["g-angle", "bg-g-angle"], values: generatedGradientAngleValues },
    { property: "background-gradient", prefixes: ["g-from", "bg-g-from"], values: gradientFromValues },
    { property: "background-gradient", prefixes: ["g-at", "bg-g-at"], values: gradientAtValues },
    { property: "background-gradient", prefixes: ["g-pivot", "bg-g-pivot"], values: gradientPivotValues },
    { property: "background-gradient", prefixes: ["g-shape", "bg-g-shape"], values: gradientShapeValues },
    { property: "background-gradient", prefixes: ["g-in", "bg-g-in"], values: gradientSpaceValues },
    { property: "background-gradient", prefixes: gradientStopColorPrefixes, values: gradientStopColorValues },
    { property: "background-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `bg-${prefix}`), values: gradientStopColorValues },
    { property: "background-gradient", prefixes: gradientStopPositionPrefixes, values: gradientStopPositionValues },
    { property: "background-gradient", prefixes: gradientStopPositionPrefixes.map((prefix) => `bg-${prefix}`), values: gradientStopPositionValues },
    { property: "background-gradient", prefixes: gradientStopAnglePrefixes, values: gradientStopAngleValues },
    { property: "background-gradient", prefixes: gradientStopAnglePrefixes.map((prefix) => `bg-${prefix}`), values: gradientStopAngleValues },
    { property: "background-gradient", prefixes: gradientStopPrefixes, values: ["none"] },
    { property: "background-gradient", prefixes: gradientStopPrefixes.map((prefix) => `bg-${prefix}`), values: ["none"] },
    { property: "border-gradient", prefixes: ["border-g"], values: gradientTypeValues, kind: "composer" },
    { property: "border-gradient", prefixes: ["g-to", "border-g-to"], values: generatedGradientToValues },
    { property: "border-gradient", prefixes: ["g-angle", "border-g-angle"], values: generatedGradientAngleValues },
    { property: "border-gradient", prefixes: ["g-from", "border-g-from"], values: gradientFromValues },
    { property: "border-gradient", prefixes: ["g-at", "border-g-at"], values: gradientAtValues },
    { property: "border-gradient", prefixes: ["g-pivot", "border-g-pivot"], values: gradientPivotValues },
    { property: "border-gradient", prefixes: ["g-shape", "border-g-shape"], values: gradientShapeValues },
    { property: "border-gradient", prefixes: ["g-in", "border-g-in"], values: gradientSpaceValues },
    { property: "border-gradient", prefixes: gradientStopColorPrefixes, values: gradientStopColorValues },
    { property: "border-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `border-${prefix}`), values: gradientStopColorValues },
    { property: "border-gradient", prefixes: gradientStopPositionPrefixes, values: gradientStopPositionValues },
    { property: "border-gradient", prefixes: gradientStopPositionPrefixes.map((prefix) => `border-${prefix}`), values: gradientStopPositionValues },
    { property: "border-gradient", prefixes: gradientStopAnglePrefixes, values: gradientStopAngleValues },
    { property: "border-gradient", prefixes: gradientStopAnglePrefixes.map((prefix) => `border-${prefix}`), values: gradientStopAngleValues },
    { property: "border-gradient", prefixes: gradientStopPrefixes, values: ["none"] },
    { property: "border-gradient", prefixes: gradientStopPrefixes.map((prefix) => `border-${prefix}`), values: ["none"] },
    { property: "mask-gradient", prefixes: ["mask-g"], values: maskGradientTypeValues, kind: "composer" },
    { property: "mask-gradient", bare: true, prefixes: [], values: maskGradientActivatorValues },
    { property: "mask-gradient", prefixes: ["g-to", "mask-g-to"], values: generatedGradientToValues },
    { property: "mask-gradient", prefixes: ["g-angle", "mask-g-angle"], values: generatedGradientAngleValues },
    { property: "mask-gradient", prefixes: ["g-from", "mask-g-from"], values: gradientFromValues },
    { property: "mask-gradient", prefixes: ["g-at", "mask-g-at"], values: gradientAtValues },
    { property: "mask-gradient", prefixes: ["g-pivot", "mask-g-pivot"], values: gradientPivotValues },
    { property: "mask-gradient", prefixes: ["g-shape", "mask-g-shape"], values: gradientShapeValues },
    { property: "mask-gradient", prefixes: ["g-in", "mask-g-in"], values: gradientSpaceValues },
    { property: "mask-gradient", prefixes: gradientStopColorPrefixes, values: gradientStopColorValues },
    { property: "mask-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `mask-${prefix}`), values: gradientStopColorValues },
    { property: "mask-gradient", prefixes: gradientStopPositionPrefixes, values: gradientStopPositionValues },
    { property: "mask-gradient", prefixes: gradientStopPositionPrefixes.map((prefix) => `mask-${prefix}`), values: gradientStopPositionValues },
    { property: "mask-gradient", prefixes: gradientStopAnglePrefixes, values: gradientStopAngleValues },
    { property: "mask-gradient", prefixes: gradientStopAnglePrefixes.map((prefix) => `mask-${prefix}`), values: gradientStopAngleValues },
    { property: "mask-gradient", prefixes: gradientStopPrefixes, values: ["none"] },
    { property: "mask-gradient", prefixes: gradientStopPrefixes.map((prefix) => `mask-${prefix}`), values: ["none"] },
    { property: "mask-gradient", prefixes: ["mask-g-linear-to"], values: generatedGradientToValues },
    { property: "mask-gradient", prefixes: ["mask-g-linear-angle"], values: generatedGradientAngleValues },
    { property: "mask-gradient", prefixes: ["mask-g-linear-in"], values: gradientSpaceValues },
    { property: "mask-gradient", prefixes: ["mask-g-radial-shape"], values: gradientShapeValues },
    { property: "mask-gradient", prefixes: ["mask-g-radial-at"], values: gradientAtValues },
    { property: "mask-gradient", prefixes: ["mask-g-radial-in"], values: gradientSpaceValues },
    { property: "mask-gradient", prefixes: ["mask-g-conic-from"], values: gradientFromValues },
    { property: "mask-gradient", prefixes: ["mask-g-conic-pivot"], values: gradientPivotValues },
    { property: "mask-gradient", prefixes: ["mask-g-conic-in"], values: gradientSpaceValues },
    { property: "mask-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `mask-g-linear-${prefix.slice(2)}`), values: gradientStopColorValues },
    { property: "mask-gradient", prefixes: gradientStopPositionPrefixes.map((prefix) => `mask-g-linear-${prefix.slice(2)}`), values: gradientStopPositionValues },
    { property: "mask-gradient", prefixes: gradientStopPrefixes.map((prefix) => `mask-g-linear-${prefix.slice(2)}`), values: ["none"] },
    { property: "mask-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `mask-g-radial-${prefix.slice(2)}`), values: gradientStopColorValues },
    { property: "mask-gradient", prefixes: gradientStopPositionPrefixes.map((prefix) => `mask-g-radial-${prefix.slice(2)}`), values: gradientStopPositionValues },
    { property: "mask-gradient", prefixes: gradientStopPrefixes.map((prefix) => `mask-g-radial-${prefix.slice(2)}`), values: ["none"] },
    { property: "mask-gradient", prefixes: gradientStopColorPrefixes.map((prefix) => `mask-g-conic-${prefix.slice(2)}`), values: gradientStopColorValues },
    { property: "mask-gradient", prefixes: gradientStopAnglePrefixes.map((prefix) => `mask-g-conic-${prefix.slice(2)}`), values: gradientStopAngleValues },
    { property: "mask-gradient", prefixes: gradientStopPrefixes.map((prefix) => `mask-g-conic-${prefix.slice(2)}`), values: ["none"] },
    { property: "mask-edges", prefixes: ["mask-t-1-color", "mask-t-9-color", "mask-b-1-color", "mask-b-9-color", "mask-l-1-color", "mask-l-9-color", "mask-r-1-color", "mask-r-9-color", "mask-x-1-color", "mask-x-9-color", "mask-y-1-color", "mask-y-9-color"], values: ["black", "transparent"], kind: "composer" },
    {
      property: "mask-edges",
      prefixes: ["mask-t-1-position", "mask-t-9-position", "mask-b-1-position", "mask-b-9-position", "mask-l-1-position", "mask-l-9-position", "mask-r-1-position", "mask-r-9-position", "mask-x-1-position", "mask-x-9-position", "mask-y-1-position", "mask-y-9-position"],
      values: ["0%", "50%", "100%"],
    },
  ],

  backgrounds: [
    { property: "background-color", prefixes: ["bg-color"], values: backgroundColorValues },
    { property: "background-image", prefixes: ["bg-image"], values: [...c.backgroundImageValues, "[url(image.svg)]", "$image", ...c.globalKeywords] },
    { property: "background-position", prefixes: ["bg-position"], values: [...c.backgroundPositionValues, ...c.placementKeywords, "50%", "10px", "[25%_75%]", "$position"] },
    { property: "background-size", prefixes: ["bg-size"], values: [...c.backgroundSizeValues, "50%", "100px", "[120px_60px]", "$size", ...c.globalKeywords] },
    { property: "background-repeat", prefixes: ["bg-repeat"], values: [...c.backgroundRepeatValues, "[repeat_space]", "$repeat", ...c.globalKeywords] },
    { property: "background-attachment", prefixes: ["bg-attachment"], values: [...c.backgroundAttachmentValues, "[local]", "$attachment", ...c.globalKeywords] },
    { property: "background-origin", prefixes: ["bg-origin"], values: [...c.backgroundOriginValues, "[content-box]", "$origin", ...c.globalKeywords] },
    { property: "background-clip", prefixes: ["bg-clip"], values: [...c.backgroundClipValues, "[content-box]", "$clip", ...c.globalKeywords] },
  ],

  masking: [
    { property: "clip-path", prefixes: ["clip-path"], values: ["none", "[circle(50%)]", "[inset(10%)]", "[polygon(0_0,100%_0,50%_100%)]", "$value", ...c.globalKeywords] },
    { property: "mask-image", prefixes: ["mask-image"], values: [...c.maskImageValues, "[url(mask.svg)]", "$image", ...c.globalKeywords] },
    { property: "mask-position", prefixes: ["mask-position"], values: [...c.backgroundPositionValues, "50%", "10px", "[25%_75%]", "$position"] },
    { property: "mask-size", prefixes: ["mask-size"], values: [...c.maskSizeValues, "50%", "100px", "[120px_60px]", "$size", ...c.globalKeywords] },
    { property: "mask-repeat", prefixes: ["mask-repeat"], values: [...c.maskRepeatValues, "[repeat_space]", "$repeat", ...c.globalKeywords] },
    { property: "mask-origin", prefixes: ["mask-origin"], values: [...c.maskOriginValues, "[content-box]", "$origin", ...c.globalKeywords] },
    { property: "mask-clip", prefixes: ["mask-clip"], values: [...c.maskClipValues, "[content-box]", "$clip", ...c.globalKeywords] },
    { property: "mask-mode", prefixes: ["mask-mode"], values: [...c.maskModeValues, "[alpha]", "$mode", ...c.globalKeywords] },
    { property: "mask-composite", prefixes: ["mask-composite"], values: [...c.maskCompositeValues, "[add,_exclude]", "$composite", ...c.globalKeywords] },
    { property: "mask-type", prefixes: ["mask-type"], values: [...c.maskTypeValues, "[alpha]", "$type", ...c.globalKeywords] },
  ],

  borders: [
    {
      property: "border",
      prefixes: ["border", "border-x", "border-y", "border-a", "border-c", "border-t", "border-r", "border-b", "border-l", "border-s", "border-e", "border-u", "border-n"],
      values: ["[1px_solid_red]", "$border", ...c.globalKeywords],
      kind: "shorthand",
    },
    {
      property: "border-width",
      prefixes: ["border-width", "border-t-width", "border-r-width", "border-b-width", "border-l-width", "border-x-width", "border-y-width", "border-a-width", "border-c-width", "border-s-width", "border-e-width", "border-u-width", "border-n-width"],
      values: [...c.borderWidthValues, ...spacingValues, "[3px]", "$width", ...c.globalKeywords],
    },
    { property: "border-style", prefixes: ["border-style", "border-t-style", "border-r-style", "border-b-style", "border-l-style", "border-x-style", "border-y-style", "border-a-style", "border-c-style", "border-s-style", "border-e-style", "border-u-style", "border-n-style"], values: c.borderStyleValues },
    { property: "border-color", prefixes: ["border-color"], values: colorValues },
    { property: "border-color", prefixes: ["border-t-color", "border-r-color", "border-b-color", "border-l-color", "border-x-color", "border-y-color", "border-a-color", "border-c-color", "border-s-color", "border-e-color", "border-u-color", "border-n-color"], values: directionalColorValues },
    { property: "border-shape", prefixes: ["border-shape"], values: borderShapeValues, ...borderShapeStatus },
    { property: "border-image", prefixes: ["border-image"], values: ["[url(star.png)_30_round]", "[linear-gradient(red,blue)_1]", "$image", ...c.globalKeywords] },
    { property: "border-image-source", prefixes: ["border-image-source"], values: ["none", "[url(star.png)]", "[linear-gradient(red,blue)]", "$source", ...c.globalKeywords] },
    { property: "border-image-slice", prefixes: ["border-image-slice"], values: ["0", "1", "2", "3", "4", "[30_fill]", "$slice", ...c.globalKeywords] },
    { property: "border-image-width", prefixes: ["border-image-width"], values: ["0", "1", "2", "3", "4", "[10px]", "$width", ...c.globalKeywords] },
    { property: "border-image-outset", prefixes: ["border-image-outset"], values: ["0", "1", "2", "3", "4", "[7px]", "$outset", ...c.globalKeywords] },
    { property: "border-repeat", prefixes: ["border-repeat"], values: [...c.borderImageRepeatValues, "[stretch_round]", "$repeat", ...c.globalKeywords] },
    { property: "border-radius", prefixes: ["radius"], values: borderRadiusShorthandValues },
    { property: "border-radius", prefixes: borderRadiusSidePrefixes, values: borderRadiusShorthandValues },
    { property: "border-radius", prefixes: borderRadiusCornerPrefixes, values: borderRadiusValues },
    { property: "corner", prefixes: cornerPrefixes, values: cornerValues },
    { property: "corner-shape", prefixes: cornerShapePrefixes, values: cornerShapeValues, ...borderShapeStatus },
  ],

  outlines: [
    { property: "outline", prefixes: ["outline"], values: ["[2px_solid_red]", "$outline", ...c.globalKeywords], kind: "shorthand" },
    { property: "outline-width", prefixes: ["outline-width"], values: c.borderWidthValues },
    { property: "outline-style", prefixes: ["outline-style"], values: c.outlineStyleValues },
    { property: "outline-color", prefixes: ["outline-color"], values: colorValues },
    { property: "outline-offset", prefixes: ["outline-offset"], values: c.borderWidthValues },
  ],

  dividers: [
    { property: "divide-width", prefixes: ["divide-x-width", "divide-y-width"], values: c.borderWidthValues, kind: "composer" },
    { property: "divide-style", prefixes: ["divide-style"], values: c.borderStyleValues, kind: "composer" },
    { property: "divide-color", prefixes: ["divide-color"], values: colorValues, kind: "composer" },
  ],

  containments: [
    { property: "contain", prefixes: ["contain"], values: c.containValues },
    { property: "content-visibility", prefixes: ["content-vis"], values: c.contentVisibilityValues },
    {
      property: "container-type",
      prefixes: ["container-type"],
      values: [...c.containerTypeValues, "[inline-size_scroll-state]"],
      tokenTiers: { "container-type:scroll-state": "experimental", "container-type:[inline-size_scroll-state]": "experimental" },
      tokenBrowserGates: {
        "container-type:scroll-state": "CSS Conditional Rules Level 5 scroll-state containers have limited browser support.",
        "container-type:[inline-size_scroll-state]": "CSS Conditional Rules Level 5 scroll-state containers have limited browser support.",
      },
    },
    { property: "container-name", prefixes: ["container-name"], values: ["none", "sidebar", "main", "card"] },
    { property: "contain-intrinsic-width", prefixes: ["contain-intrinsic-w"], values: ["none", "1c", "4x", "300px", "[auto_300px]"] },
    { property: "contain-intrinsic-height", prefixes: ["contain-intrinsic-h"], values: ["none", "1c", "4x", "200px", "[auto_200px]"] },
    { property: "contain-intrinsic-block-size", prefixes: ["contain-intrinsic-block-size"], values: ["none", "2c", "3x", "100px", "[auto_100px]"] },
    { property: "contain-intrinsic-inline-size", prefixes: ["contain-intrinsic-inline-size"], values: ["none", "2c", "3x", "50px", "[auto_50px]"] },
    { property: "min-intrinsic-sizing", prefixes: ["min-intrinsic-sizing"], values: [...c.minIntrinsicSizingValues, "[zero-if-scroll_zero-if-extrinsic]"] },
    { property: "interpolate-size", prefixes: ["interpolate-size"], values: c.interpolateSizeValues },
  ],

  tables: [
    { property: "table-layout", prefixes: ["table-layout"], values: c.tableLayoutValues },
    { property: "border-collapse", prefixes: ["border-collapse"], values: c.borderCollapseValues },
    { property: "border-spacing", prefixes: ["border-spacing", "border-spacing-x", "border-spacing-y"], values: spacingValues, kind: "composer" },
    { property: "caption-side", prefixes: ["caption-side"], values: c.captionSideValues },
    { property: "empty-cells", prefixes: ["empty-cells"], values: c.emptyCellsValues },
  ],

  publishing: [
    { property: "columns", prefixes: ["columns"], values: ["auto", "1", "2", "3", "4", "5", "6", "7", "8", "9", ...c.containerKeywords] },
    { property: "column-count", prefixes: ["column-count"], values: ["auto", "1", "2", "3", "4", "5"] },
    { property: "column-height", prefixes: ["column-height"], values: ["auto", "12", "1c", "[20ch]", "$height"], ...multicolLevel2Status },
    { property: "column-width", prefixes: ["column-width"], values: ["auto", "12", "1c", "[20ch]", "$measure"] },
    { property: "column-fill", prefixes: ["column-fill"], values: c.columnFillValues },
    { property: "column-wrap", prefixes: ["column-wrap"], values: ["auto", "nowrap", "wrap", "$wrap", ...c.globalKeywords], ...multicolLevel2Status },
    { property: "column-span", prefixes: ["column-span"], values: c.columnSpanValues },
    { property: "break-before", prefixes: ["break-before"], values: c.breakBeforeValues },
    { property: "break-after", prefixes: ["break-after"], values: c.breakAfterValues },
    { property: "break-inside", prefixes: ["break-inside"], values: c.breakInsideValues },
    { property: "box-decoration-break", prefixes: ["box-decoration-break"], values: c.boxDecorationValues },
    { property: "page", prefixes: ["page"], values: [...c.pageValues, "invoice", "appendix", "$page", "[narrow]"], ...pagedMediaStatus },
    { property: "orphans", prefixes: ["orphans"], values: ["1", "2", "3", "$lines"] },
    { property: "widows", prefixes: ["widows"], values: ["1", "2", "3", "$lines"] },
    { property: "running", prefixes: ["running"], values: ["none", "chapter", "--folio", "$name"], ...pagedMediaStatus },
    { property: "bookmark-level", prefixes: ["bookmark-level"], values: ["none", "1", "2", "3", "$level"], ...pagedMediaStatus },
    { property: "bookmark-label", prefixes: ["bookmark-label"], values: ["[content(text)]", "[attr(title)]", "$label"], ...pagedMediaStatus },
    { property: "bookmark-state", prefixes: ["bookmark-state"], values: ["open", "closed", "$state"], ...pagedMediaStatus },
    { property: "footnote-display", prefixes: ["footnote-display"], values: ["block", "inline", "compact", "$display"], ...pagedMediaStatus },
    { property: "footnote-policy", prefixes: ["footnote-policy"], values: ["auto", "line", "block", "$policy"], ...pagedMediaStatus },
  ],

  wrapping: [
    { property: "shape-outside", prefixes: ["shape-outside"], values: [...c.shapeOutsideValues, "[circle(50%)]", "[url(mask.png)]"] },
    { property: "shape-inside", prefixes: ["shape-inside"], values: [...c.shapeInsideValues, "[circle(50%)]", "[circle(50%)_border-box]", "[url(mask.png)]", "$shape"] },
    { property: "shape-margin", prefixes: ["shape-margin"], values: ["8", "1rem", "10%", "[2px]"] },
    { property: "shape-image-threshold", prefixes: ["shape-image-threshold"], values: ["0", "0.5", "1", "50%"] },
    { property: "border-boundary", prefixes: ["border-boundary"], values: [...c.borderBoundaryValues, "$mode"] },
    { property: "wrap-flow", prefixes: ["wrap-flow"], values: [...c.wrapFlowValues, "[both]", "$flow"] },
    { property: "wrap-through", prefixes: ["wrap-through"], values: [...c.wrapThroughValues, "$mode"] },
  ],

  overflows: [
    { property: "overflow", prefixes: ["overflow", "overflow-x", "overflow-y", "overflow-a", "overflow-c"], values: c.overflowValues },
    { property: "overflow-anchor", prefixes: ["overflow-anchor"], values: ["auto", "none"] },
    {
      property: "overflow-clip-margin",
      prefixes: ["overflow-m", "overflow-m-x", "overflow-m-y", "overflow-m-a", "overflow-m-c", "overflow-m-t", "overflow-m-r", "overflow-m-b", "overflow-m-l", "overflow-m-s", "overflow-m-e", "overflow-m-u", "overflow-m-n"],
      values: ["0", "2", "4", "content-box", "[1rem]", "[content-box_2px]"],
    },
    { property: "text-overflow", prefixes: ["text-overflow"], values: [...c.textOverflowValues, "truncate"], tokenKinds: { "text-overflow:truncate": "recipe" } },
    { property: "line-clamp", prefixes: ["line-clamp"], values: c.lineClampValues, tier: "advanced", kind: "recipe", browserGate: "Uses the legacy WebKit clamp recipe; it is not the standard line-clamp shorthand." },
  ],

  scrolling: [
    { property: "scroll-behavior", prefixes: ["scroll"], values: c.scrollBehaviorValues },
    { property: "overscroll-behavior", prefixes: ["overscroll", "overscroll-x", "overscroll-y", "overscroll-a", "overscroll-c"], values: c.overscrollBehaviorValues },
    { property: "scroll-margin", prefixes: ["scroll-m", "scroll-m-x", "scroll-m-y", "scroll-m-a", "scroll-m-c", "scroll-m-t", "scroll-m-r", "scroll-m-b", "scroll-m-l", "scroll-m-s", "scroll-m-e", "scroll-m-u", "scroll-m-n"], values: [...spacingValues, "[24px]"] },
    { property: "scroll-padding", prefixes: ["scroll-p", "scroll-p-x", "scroll-p-y", "scroll-p-a", "scroll-p-c", "scroll-p-t", "scroll-p-r", "scroll-p-b", "scroll-p-l", "scroll-p-s", "scroll-p-e", "scroll-p-u", "scroll-p-n"], values: spacingValues },
    { property: "scroll-snap-type", prefixes: ["scroll-snap-type"], values: c.scrollSnapTypeValues },
    { property: "scroll-snap-align", prefixes: ["scroll-snap-align"], values: c.scrollSnapAlignValues },
    { property: "scroll-snap-stop", prefixes: ["scroll-snap-stop"], values: c.scrollSnapStopValues },
    { property: "scroll-marker-group", prefixes: ["scroll-marker-group"], values: [...c.scrollMarkerGroupValues, "[before_tabs]"], ...scrollNavigationControlsStatus },
    { property: "scroll-target-group", prefixes: ["scroll-target-group"], values: c.scrollTargetGroupValues, ...scrollNavigationControlsStatus },
    { property: "scroll-initial-target", prefixes: ["scroll-initial-target"], values: c.scrollInitialTargetValues, ...scrollInitialTargetStatus },
    { property: "scroll-timeline-name", prefixes: ["scroll-timeline-name"], values: ["none", "--reveal", "--page"] },
    { property: "scroll-timeline-axis", prefixes: ["scroll-timeline-axis"], values: c.timelineAxisValues },
    { property: "view-timeline-name", prefixes: ["view-timeline-name"], values: ["none", "--reveal", "--page"] },
    { property: "view-timeline-axis", prefixes: ["view-timeline-axis"], values: c.timelineAxisValues },
    { property: "view-timeline-inset", prefixes: ["view-timeline-inset"], values: ["auto", "0", "[10%]", "[auto_20%]"] },
    { property: "timeline-scope", prefixes: ["timeline-scope"], values: ["none", "--reveal", "--page", "[--reveal,--page]", "$scope", ...c.globalKeywords] },
  ],

  scrollbars: [
    { property: "scrollbar-width", prefixes: ["scrollbar-width"], values: ["auto", "thin", "none"] },
    { property: "scrollbar-color", prefixes: ["scrollbar-color"], values: ["auto", "[red_blue]", "$value", ...c.globalKeywords] },
    { property: "scrollbar-thumb", prefixes: ["scrollbar-thumb"], values: colorValues, kind: "composer" },
    { property: "scrollbar-track", prefixes: ["scrollbar-track"], values: colorValues, kind: "composer" },
    { property: "scrollbar-gutter", prefixes: ["scrollbar-gutter"], values: ["auto", "stable", "[stable_both-edges]"] },
  ],

  fonts: [
    { property: "font-family", prefixes: ["font-family"], values: [...c.fontFamilyValues, ...c.fontFamilyKeywords, "[Inter]", "$family"] },
    { property: "font-size", prefixes: ["font-size"], values: [...c.fontSizeValues, ...c.fontSizeKeywords, "20px", "2rem", "1.5em", "50%", "[20px]", "$size"] },
    { property: "font-size-adjust", prefixes: ["font-size-adjust"], values: ["none", "0.5", "0.6", "from-font", "[ex-height_0.5]", "$adjust"] },
    { property: "font-weight", prefixes: ["font-weight"], values: [...c.fontWeightValues, ...c.fontWeightKeywords, "600", "[350]", "$weight"] },
    { property: "font-style", prefixes: ["font-style"], values: [...c.fontStyleValues, "[oblique_14deg]", "$style"] },
    { property: "font-stretch", prefixes: ["font-stretch"], values: [...c.fontStretchValues, "[75%]", "$stretch"] },
    { property: "font-smoothing", prefixes: ["font-smoothing"], values: c.fontSmoothingValues },
    { property: "font-kerning", prefixes: ["font-kerning"], values: [...c.fontKerningValues, "[auto]", "$kerning"] },
    { property: "font-optical-sizing", prefixes: ["font-optical-sizing"], values: [...c.fontOpticalSizingValues, "[none]", "$opticalSizing"] },
    { property: "font-feature-settings", prefixes: ["font-feature"], values: ["normal", '["liga"_1]', '["smcp"]', '["tnum"]', "$features"] },
    { property: "font-variation-settings", prefixes: ["font-variation"], values: ["normal", '["wght"_700]', '["wght"_300]', '["opsz"_48]', "$axes"] },
    { property: "font-variant-numeric", prefixes: ["font-variant-numeric"], values: [...c.fontNumericValues, "[lining-nums_tabular-nums]", "$numeric"] },
    { property: "font-variant-caps", prefixes: ["font-variant-caps"], values: [...c.fontVariantCapsValues, "[all-small-caps]", "$caps"] },
    { property: "font-variant-ligatures", prefixes: ["font-variant-ligatures"], values: [...c.fontVariantLigaturesValues, "[common-ligatures_no-contextual]", "$ligatures"] },
    { property: "font-variant-east-asian", prefixes: ["font-variant-east-asian"], values: [...c.fontVariantEastAsianValues, "[jis83_full-width]", "$eastAsian"] },
    { property: "font-variant-alternates", prefixes: ["font-variant-alternates"], values: [...c.fontVariantAlternatesValues, "[styleset(my-set)]", "$alternates"] },
    { property: "font-variant-position", prefixes: ["font-variant-position"], values: [...c.fontVariantPositionValues, "[sub]", "$position"] },
    { property: "font-variant-emoji", prefixes: ["font-variant-emoji"], values: [...c.fontVariantEmojiValues, "$emoji"] },
    { property: "font-synthesis-weight", prefixes: ["font-synthesis-weight"], values: [...c.fontSynthesisBooleanValues, "$synthesisWeight"] },
    { property: "font-synthesis-style", prefixes: ["font-synthesis-style"], values: [...c.fontSynthesisStyleValues, "$synthesisStyle"] },
    { property: "font-synthesis-small-caps", prefixes: ["font-synthesis-small-caps"], values: [...c.fontSynthesisBooleanValues, "$synthesisSmallCaps"] },
    { property: "font-language-override", prefixes: ["font-language-override"], values: ["normal", '["SRB"]', "$lang", ...c.globalKeywords] },
    { property: "font-palette", prefixes: ["font-palette"], values: [...c.fontPaletteValues, "[--brand]", "[palette-mix(in_oklab,normal_40%,dark)]", "$palette"] },
  ],

  typography: [
    { property: "text-align", prefixes: ["text-align"], values: [...c.textAlignValues, "[center]", "$align", ...c.globalKeywords], kind: "shorthand" },
    { property: "text-align-last", prefixes: ["text-align-last"], values: [...c.textAlignLastValues, "[center]", "$alignLast"], tier: "advanced" },
    { property: "text-align-all", prefixes: ["text-align-all"], values: [...c.textAlignAllValues, "[center]", "$alignAll"], tier: "advanced" },
    { property: "text-group-align", prefixes: ["text-group-align"], values: [...c.textGroupAlignValues, "[end]", "$groupAlign"], tier: "experimental", browserGate: "CSS Text Level 4 draft feature with limited browser support." },
    { property: "text-justify", prefixes: ["text-justify"], values: [...c.textJustifyValues, "[auto]", "$justify"] },
    { property: "text-indent", prefixes: ["text-indent"], values: c.textIndentValues.filter((value) => value !== "1/2") },
    { property: "line-height", prefixes: ["line-height"], values: c.lineHeightValues },
    { property: "initial-letter", prefixes: ["initial-letter"], values: ["normal", "1", "2", "3", "[2_1]", "$initialLetter", ...c.globalKeywords] },
    { property: "initial-letter-align", prefixes: ["initial-letter-align"], values: [...c.initialLetterAlignValues, "[border-box_ideographic]", "$initialLetterAlign"] },
    { property: "initial-letter-wrap", prefixes: ["initial-letter-wrap"], values: [...c.initialLetterWrapValues, "-40%", "[0.1em]", "$initialLetterWrap"] },
    { property: "text-box-trim", prefixes: ["text-box-trim"], values: [...c.textBoxTrimValues, "[trim-start]", "$textBoxTrim"] },
    { property: "text-box-edge", prefixes: ["text-box-edge"], values: [...c.textBoxEdgeValues, "[cap_alphabetic]", "$textBoxEdge"] },
    { property: "text-wrap", prefixes: ["text-wrap"], values: [...c.textWrapValues, "[balance]", "$wrap", ...c.globalKeywords], kind: "shorthand" },
    { property: "text-wrap-mode", prefixes: ["text-wrap-mode"], values: [...c.textWrapModeValues, "[nowrap]", "$wrapMode"], tier: "advanced" },
    { property: "text-wrap-style", prefixes: ["text-wrap-style"], values: [...c.textWrapStyleValues, "[pretty]", "$wrapStyle"], tier: "advanced" },
    { property: "white-space", prefixes: ["white-space"], values: [...c.whiteSpaceValues, "[pre]", "$whiteSpace", ...c.globalKeywords], kind: "shorthand" },
    { property: "white-space-collapse", prefixes: ["white-space-collapse"], values: [...c.whiteSpaceCollapseValues, "[preserve]", "$whiteSpaceCollapse"], tier: "advanced" },
    { property: "white-space-trim", prefixes: ["white-space-trim"], values: [...c.whiteSpaceTrimValues, "[discard-before_discard-after]", "$whiteSpaceTrim"], tier: "advanced" },
    { property: "wrap-before", prefixes: ["wrap-before"], values: [...c.wrapBeforeAfterValues, "[avoid-flex]", "$wrapBefore"] },
    { property: "wrap-after", prefixes: ["wrap-after"], values: [...c.wrapBeforeAfterValues, "[avoid-flex]", "$wrapAfter"] },
    { property: "wrap-inside", prefixes: ["wrap-inside"], values: [...c.wrapInsideValues, "[avoid]", "$wrapInside"] },
    { property: "line-break", prefixes: ["line-break"], values: [...c.lineBreakValues, "[strict]", "$lineBreak"] },
    { property: "overflow-wrap", prefixes: ["overflow-wrap"], values: [...c.overflowWrapValues, "[anywhere]", "$overflowWrap", ...c.globalKeywords] },
    { property: "word-break", prefixes: ["word-break"], values: [...c.wordBreakValues, "[break-all]", "$wordBreak", ...c.globalKeywords] },
    { property: "text-color", prefixes: ["text-color"], values: colorValues },
    { property: "text-transform", prefixes: ["text-transform"], values: [...c.textTransformValues, "[uppercase_full-width]", "$transform", ...c.globalKeywords] },
    { property: "text-autospace", prefixes: ["text-autospace"], values: [...c.textAutospaceValues, "[ideograph-alpha_ideograph-numeric_replace]", "$autospace"] },
    { property: "text-spacing", prefixes: ["text-spacing"], values: [...c.textSpacingValues, "[trim-both_ideograph-alpha]", "$spacing"] },
    { property: "text-spacing-trim", prefixes: ["text-spacing-trim"], values: [...c.textSpacingTrimValues, "[trim-start]", "$spacingTrim"] },
    { property: "letter-spacing", prefixes: ["letter-spacing"], values: c.letterSpacingValues },
    { property: "word-spacing", prefixes: ["word-spacing"], values: [...c.wordSpacingValues, "normal", "0.1em", "2px", "-0.05em", "50%", "1", "[0.1em]", "$wordSpacing", ...c.globalKeywords] },
    { property: "word-space-transform", prefixes: ["word-space-transform"], values: [...c.wordSpaceTransformValues, "[ideographic-space_auto-phrase]", "$wordSpaceTransform"] },
    { property: "tab-size", prefixes: ["tab-size"], values: [...c.tabSizeValues, "4px", "2em", "[4]", "$tabSize", ...c.globalKeywords] },
    { property: "hyphens", prefixes: ["hyphens"], values: [...c.hyphensValues, "[manual]", "$hyphens", ...c.globalKeywords] },
    { property: "hyphenate-character", prefixes: ["hyphenate-character"], values: ["auto", "$hy", ...c.globalKeywords] },
    { property: "hyphenate-limit-zone", prefixes: ["hyphenate-limit-zone"], values: ["0", "2", "25%", "[4em]", "$zone", ...c.globalKeywords] },
    { property: "hyphenate-limit-chars", prefixes: ["hyphenate-limit-chars"], values: ["auto", "0", "2", "6", "[auto_3_4]", "$chars", ...c.globalKeywords] },
    { property: "hyphenate-limit-lines", prefixes: ["hyphenate-limit-lines"], values: ["no-limit", "0", "1", "2", "$lines", ...c.globalKeywords] },
    { property: "hyphenate-limit-last", prefixes: ["hyphenate-limit-last"], values: [...c.hyphenateLimitLastValues, "[spread]", "$last"] },
    { property: "vertical-align", prefixes: ["vertical-align"], values: [...c.verticalAlignValues, "10px", "-0.2em", "50%", "[middle]", "$verticalAlign", ...c.globalKeywords] },
    { property: "line-grid", prefixes: ["line-grid"], values: [...c.lineGridValues, "[create]", "$grid"], tier: "experimental", browserGate: "CSS Rhythmic Sizing draft feature with limited browser support." },
    { property: "line-snap", prefixes: ["line-snap"], values: [...c.lineSnapValues, "[baseline]", "$snap"], tier: "experimental", browserGate: "CSS Rhythmic Sizing draft feature with limited browser support." },
    { property: "line-fit-edge", prefixes: ["line-fit-edge"], values: [...c.lineFitEdgeValues, "[cap_alphabetic]", "$lineFitEdge"] },
    { property: "line-padding", prefixes: ["line-padding"], values: ["0", "2", "0.5em", "[0.5em]", "$linePadding", ...c.globalKeywords] },
    { property: "line-height-step", prefixes: ["line-height-step"], values: ["0", "6", "24px", "[calc(1lh+4px)]", "$step", ...c.globalKeywords] },
    { property: "box-snap", prefixes: ["box-snap"], values: [...c.boxSnapValues, "[baseline]", "$snap"], tier: "experimental", browserGate: "CSS Rhythmic Sizing draft feature with limited browser support." },
    { property: "baseline-source", prefixes: ["baseline-source"], values: [...c.baselineSourceValues, "[first]", "$baselineSource"] },
    { property: "baseline-shift", prefixes: ["baseline-shift"], values: [...c.baselineShiftValues, "10px", "-0.2em", "50%", "[10px]", "$baselineShift"] },
    { property: "dominant-baseline", prefixes: ["dominant-baseline"], values: [...c.dominantBaselineValues, "[central]", "$dominantBaseline"] },
    { property: "alignment-baseline", prefixes: ["alignment-baseline"], values: [...c.alignmentBaselineValues, "[text-before-edge]", "$alignmentBaseline"] },
    { property: "block-step", prefixes: ["block-step"], values: ["[24px_padding-box_start_nearest]", "$value", ...c.globalKeywords] },
    { property: "block-step-size", prefixes: ["block-step-size"], values: [...c.blockStepSizeValues, "0", "6", "24px", "[calc(1lh+4px)]", "$step"] },
    { property: "block-step-insert", prefixes: ["block-step-insert"], values: [...c.blockStepInsertValues, "[padding-box]", "$insert"] },
    { property: "block-step-align", prefixes: ["block-step-align"], values: [...c.blockStepAlignValues, "[center]", "$align"] },
    { property: "block-step-round", prefixes: ["block-step-round"], values: [...c.blockStepRoundValues, "[nearest]", "$round"] },
    { property: "inline-sizing", prefixes: ["inline-sizing"], values: [...c.inlineSizingValues, "[stretch]", "$inlineSizing"] },
    { property: "writing-mode", prefixes: ["writing-mode"], values: [...c.writingModeValues, "[vertical-rl]", "$writingMode", ...c.globalKeywords] },
    { property: "direction", prefixes: ["direction"], values: [...c.directionValues, "[rtl]", "$direction"] },
    { property: "unicode-bidi", prefixes: ["unicode-bidi"], values: [...c.unicodeBidiValues, "[isolate]", "$bidi"] },
    { property: "text-orientation", prefixes: ["text-orientation"], values: [...c.textOrientationValues, "[upright]", "$orientation", ...c.globalKeywords] },
    { property: "text-combine-upright", prefixes: ["text-combine-upright"], values: [...c.textCombineUprightValues, "[digits_2]", "$combine"] },
    { property: "ruby-position", prefixes: ["ruby-position"], values: [...c.rubyPositionValues, "[alternate_under]", "$position"] },
    { property: "ruby-align", prefixes: ["ruby-align"], values: [...c.rubyAlignValues, "[center]", "$align"] },
    { property: "ruby-merge", prefixes: ["ruby-merge"], values: [...c.rubyMergeValues, "[merge]", "$merge"] },
    { property: "ruby-overhang", prefixes: ["ruby-overhang"], values: [...c.rubyOverhangValues, "[auto]", "$overhang"] },
  ],

  decorations: [
    { property: "text-decoration-line", prefixes: ["decoration-line"], values: [...c.decorationLineValues, "[underline_overline]", "$line", ...c.globalKeywords] },
    { property: "text-decoration-color", prefixes: ["decoration-color"], values: colorValues },
    { property: "text-decoration-style", prefixes: ["decoration-style"], values: [...c.decorationStyleValues, "[wavy]", "$style", ...c.globalKeywords] },
    { property: "text-decoration-thickness", prefixes: ["decoration-thickness"], values: [...c.decorationThicknessValues, "2", "4", "50%", "[3px]", "$thickness", ...c.globalKeywords] },
    { property: "text-decoration-skip-ink", prefixes: ["decoration-skip-ink"], values: [...c.textDecorationSkipInkValues, "[auto]", "$skip"] },
    { property: "text-decoration-skip-box", prefixes: ["decoration-skip-box"], values: [...c.textDecorationSkipBoxValues, "[all]", "$skip"], ...textDecorationLevel4Status },
    { property: "text-decoration-skip-self", prefixes: ["decoration-skip-self"], values: [...c.textDecorationSkipSelfValues, "[skip-underline_skip-overline]", "$skip"], ...textDecorationLevel4Status },
    { property: "text-decoration-skip-spaces", prefixes: ["decoration-skip-spaces"], values: [...c.textDecorationSkipSpacesValues, "[start_end]", "$skip"] },
    { property: "text-underline-offset", prefixes: ["underline-offset"], values: [...c.underlineOffsetValues, "2", "4", "50%", "[3px]", "$offset", ...c.globalKeywords] },
    { property: "text-underline-position", prefixes: ["underline-position"], values: [...c.textUnderlinePositionValues, "[under_left]", "$position"] },
    { property: "text-emphasis", prefixes: ["text-emphasis"], values: [...c.textEmphasisStyleValues, "[filled_red]", "$value"], kind: "shorthand" },
    { property: "text-emphasis-style", prefixes: ["text-emphasis-style"], values: [...c.textEmphasisStyleValues, "[filled_dot]", "$style"] },
    { property: "text-emphasis-color", prefixes: ["text-emphasis-color"], values: colorValues },
    { property: "text-emphasis-position", prefixes: ["text-emphasis-position"], values: [...c.textEmphasisPositionValues, "[over_right]", "$position"] },
    { property: "text-emphasis-skip", prefixes: ["text-emphasis-skip"], values: [...c.textEmphasisSkipValues, "[spaces_punctuation]", "$skip"], ...textEmphasisSkipStatus },
    {
      property: "text-stroke",
      prefixes: ["text-stroke"],
      values: ["[1px_currentColor]", "[2px_red]", "$value", ...c.globalKeywords],
      tier: "advanced",
      kind: "shorthand",
      browserGate: "Non-standard WebKit-prefixed shorthand; confirm browser support before production use.",
    },
    { property: "text-stroke-width", prefixes: ["text-stroke-width"], values: [...c.borderWidthValues, "[thin]", "$width", ...c.globalKeywords] },
    { property: "text-stroke-color", prefixes: ["text-stroke-color"], values: colorValues },
  ],

  contents: [
    { property: "content", prefixes: ["content"], values: [...c.contentValues, "empty", "[attr(data-label)]", "$content", ...c.globalKeywords] },
    { property: "quotes", prefixes: ["quotes"], values: [...c.quotesValues, "$q"] },
    { property: "string-set", prefixes: ["string-set"], values: [...c.stringSetValues, "[heading_content(text)]", "[chapter_'_'counter(chapter)]", "$strings"] },
    { property: "list-style-type", prefixes: ["list-style-type"], values: [...c.listStyleTypeValues, "[katakana]", "$listStyleType", ...c.globalKeywords] },
    { property: "list-style-position", prefixes: ["list-style-position"], values: [...c.listStylePositionValues, "[inside]", "$listStylePosition", ...c.globalKeywords] },
    { property: "list-style-image", prefixes: ["list-style-image"], values: ["none", "[url(checkmark.png)]", "$markerImage", ...c.globalKeywords] },
    { property: "marker-side", prefixes: ["marker-side"], values: [...c.markerSideValues, "[match-parent]", "$markerSide"] },
    { property: "counter-increment", prefixes: ["counter-increment"], values: ["none", "section", "[section_2]", "$counterIncrement", ...c.globalKeywords] },
    { property: "counter-reset", prefixes: ["counter-reset"], values: ["none", "section", "[section_4]", "$counterReset", ...c.globalKeywords] },
    { property: "counter-set", prefixes: ["counter-set"], values: ["none", "section", "[section_9]", "$counterSet", ...c.globalKeywords] },
  ],

  speech: [
    { property: "speak", prefixes: ["speak"], values: c.speakValues },
    { property: "voice-family", prefixes: ["voice-family"], values: [...c.voiceFamilyValues, "[announcer]", "[announcer,_old_male]"], ...speechStatus },
    { property: "voice-rate", prefixes: ["voice-rate"], values: [...c.voiceRateValues, "80", "120", "[fast_120%]"], ...speechStatus },
    { property: "voice-pitch", prefixes: ["voice-pitch"], values: [...c.voicePitchRangeValues, "+2st", "50%", "[200Hz_absolute]"], ...speechStatus },
    { property: "voice-range", prefixes: ["voice-range"], values: [...c.voicePitchRangeValues, "+2st", "50%", "[200Hz_absolute]"], ...speechStatus },
    { property: "voice-volume", prefixes: ["voice-volume"], values: [...c.voiceVolumeValues, "-6dB", "+3dB", "[soft_-3dB]"], ...speechStatus },
    { property: "voice-stress", prefixes: ["voice-stress"], values: c.voiceStressValues, ...speechStatus },
    { property: "voice-balance", prefixes: ["voice-balance"], values: [...c.voiceBalanceValues, "-50", "0", "50"], ...speechStatus },
    { property: "voice-duration", prefixes: ["voice-duration"], values: [...c.voiceDurationValues, "500", "1.25s"], ...speechStatus },
    { property: "pause-before", prefixes: ["pause-before"], values: [...c.speechBoundaryValues, "200", "1s"] },
    { property: "pause-after", prefixes: ["pause-after"], values: [...c.speechBoundaryValues, "200", "1s"] },
    { property: "rest-before", prefixes: ["rest-before"], values: [...c.speechBoundaryValues, "120", "1s"] },
    { property: "rest-after", prefixes: ["rest-after"], values: [...c.speechBoundaryValues, "120", "1s"] },
    { property: "cue-before", prefixes: ["cue-before"], values: [...c.cueValues, "url(#chime)", "[url(#chime)_-3dB]"] },
    { property: "cue-after", prefixes: ["cue-after"], values: [...c.cueValues, "url(#chime)", "[url(#chime)_+3dB]"] },
  ],

  shadows: [
    { property: "shadow", prefixes: ["shadow"], values: [...c.boxShadowSizeValues, "px", "[0_6px_18px_#0003]", "$shadow", ...c.globalKeywords], kind: "composer", tokenKinds: Object.fromEntries(c.globalKeywords.map((value) => [`shadow:${value}`, "direct"] as const)) },
    { property: "shadow-color", prefixes: ["shadow-color"], values: colorValues, kind: "composer" },
    { property: "shadow-outline-width", prefixes: ["shadow-outline-width"], values: c.borderWidthValues, kind: "composer" },
    { property: "shadow-outline-color", prefixes: ["shadow-outline-color"], values: colorValues, kind: "composer" },
    { property: "shadow-outline-offset", prefixes: ["shadow-outline-offset"], values: c.borderWidthValues, kind: "composer" },
    { property: "shadow-outline-offset-color", prefixes: ["shadow-outline-offset-color"], values: colorValues, kind: "composer" },
    { property: "inset-shadow", prefixes: ["inset-shadow"], values: ["none", "px", "1x", "2x", "3x", "[inset_0_2px_4px_#0003]", "$insetShadow", ...c.globalKeywords], kind: "composer", tokenKinds: Object.fromEntries(c.globalKeywords.map((value) => [`inset-shadow:${value}`, "direct"] as const)) },
    { property: "inset-shadow-color", prefixes: ["inset-shadow-color"], values: colorValues, kind: "composer" },
    { property: "inset-shadow-outline-width", prefixes: ["inset-shadow-outline-width"], values: c.borderWidthValues, kind: "composer" },
    { property: "inset-shadow-outline-color", prefixes: ["inset-shadow-outline-color"], values: colorValues, kind: "composer" },
    {
      property: "text-shadow",
      prefixes: ["text-shadow"],
      values: ["none", "1x", "2x", "3x", "4x", "5x", "[0_1px_2px_#0003]", "[0_1px_2px_3px_red_inset]", "$textShadow", ...c.globalKeywords],
      kind: "composer",
      tokenKinds: Object.fromEntries(["[0_1px_2px_#0003]", "[0_1px_2px_3px_red_inset]", "$textShadow", ...c.globalKeywords].map((value) => [`text-shadow:${value}`, "direct"] as const)),
      tokenTiers: { "text-shadow:[0_1px_2px_3px_red_inset]": "experimental" },
      tokenBrowserGates: { "text-shadow:[0_1px_2px_3px_red_inset]": "CSS Text Decoration Level 4 spread and inset text shadows have limited browser support." },
    },
    { property: "text-shadow-color", prefixes: ["text-shadow-color"], values: colorValues, kind: "composer" },
  ],

  graphics: [
    { property: "aspect-ratio", prefixes: ["aspect-ratio"], values: [...c.aspectValues, "[auto_16/9]"] },
    { property: "object-fit", prefixes: ["object-fit"], values: [...c.objectFitValues, "[cover_scale-down]"] },
    { property: "object-position", prefixes: ["object-position"], values: [...c.objectPositionValues, "[25%_75%]"] },
    { property: "image-orientation", prefixes: ["image-orientation"], values: c.imageOrientationValues, tier: "experimental", browserGate: "Limited browser support; prefer correctly oriented image assets when possible." },
    { property: "will-change", prefixes: ["will-change"], values: [...c.willChangeValues, "[transform,opacity]"] },
    { property: "dynamic-range-limit", prefixes: ["dynamic-range-limit"], values: [...c.dynamicRangeLimitValues, "[dynamic-range-limit-mix(standard_40%,no-limit_60%)]"] },
    { property: "text-rendering", prefixes: ["text-rendering"], values: c.textRenderingValues },
    { property: "image-rendering", prefixes: ["image-rendering"], values: c.imageRenderingValues },
    { property: "image-resolution", prefixes: ["image-resolution"], values: c.imageResolutionValues },
  ],

  svgs: [
    { property: "fill-color", prefixes: ["fill-color"], values: colorValues },
    { property: "fill-opacity", prefixes: ["fill-opacity"], values: percentRamp },
    { property: "fill-rule", prefixes: ["fill-rule"], values: c.fillRuleValues },
    { property: "stroke-color", prefixes: ["stroke-color"], values: colorValues },
    { property: "stroke-width", prefixes: ["stroke-width"], values: ["0", ...c.strokeWidthValues, "1/2", "[2px]", "[thin,_2px,_10%]", "$strokeWidth", ...c.globalKeywords] },
    { property: "stroke-opacity", prefixes: ["stroke-opacity"], values: percentRamp },
    { property: "stroke-dasharray", prefixes: ["stroke-dasharray"], values: ["none", ...c.strokeArrayValues, "[4px_2px]", "$dasharray", ...c.globalKeywords] },
    { property: "stroke-dashoffset", prefixes: ["stroke-dashoffset"], values: ["0", "-2", ...c.strokeOffsetValues, "[2px]", "$dashoffset", ...c.globalKeywords] },
    { property: "stroke-linecap", prefixes: ["stroke-linecap"], values: c.strokeLinecapValues },
    { property: "stroke-linejoin", prefixes: ["stroke-linejoin"], values: [...c.strokeLinejoinValues, "[miter_round]"] },
    { property: "stroke-miterlimit", prefixes: ["stroke-miterlimit"], values: ["1", "2", "4", "10"] },
    { property: "clip-rule", prefixes: ["clip-rule"], values: c.fillRuleValues },
    { property: "paint-order", prefixes: ["paint-order"], values: c.paintOrderValues },
    { property: "marker-start", prefixes: ["marker-start"], values: [...c.markerValues, "url(#arrow-start)", "[url(#arrow-start)]"] },
    { property: "marker-mid", prefixes: ["marker-mid"], values: [...c.markerValues, "url(#marker-dot)", "[url(#marker-dot)]"] },
    { property: "marker-end", prefixes: ["marker-end"], values: [...c.markerValues, "url(#arrow-end)", "[url(#arrow-end)]"] },
  ],

  filters: [
    { property: "blur", prefixes: ["blur"], values: c.blurValues, kind: "composer" },
    { property: "brightness", prefixes: ["brightness"], values: filterPercentRamp, kind: "composer" },
    { property: "contrast", prefixes: ["contrast"], values: filterPercentRamp, kind: "composer" },
    { property: "grayscale", prefixes: ["grayscale"], values: filterPercentRamp, kind: "composer" },
    { property: "invert", prefixes: ["invert"], values: filterPercentRamp, kind: "composer" },
    { property: "filter-opacity", prefixes: ["filter-opacity"], values: filterPercentRamp, kind: "composer" },
    { property: "saturate", prefixes: ["saturate"], values: filterPercentRamp, kind: "composer" },
    { property: "sepia", prefixes: ["sepia"], values: filterPercentRamp, kind: "composer" },
    { property: "hue-rotate", prefixes: ["hue-rotate"], values: ["0", "45", "90", "180", "270"], kind: "composer" },
    { property: "drop-shadow", prefixes: ["drop-shadow"], values: c.dropShadowValues, kind: "composer" },
    { property: "filter", prefixes: ["filter"], values: c.filterValues },
    { property: "backdrop-blur", prefixes: ["backdrop-blur"], values: c.blurValues, kind: "composer" },
    { property: "backdrop-brightness", prefixes: ["backdrop-brightness"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-contrast", prefixes: ["backdrop-contrast"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-grayscale", prefixes: ["backdrop-grayscale"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-invert", prefixes: ["backdrop-invert"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-saturate", prefixes: ["backdrop-saturate"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-sepia", prefixes: ["backdrop-sepia"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-hue-rotate", prefixes: ["backdrop-hue-rotate"], values: ["0", "45", "90", "180", "270"], kind: "composer" },
    { property: "backdrop-opacity", prefixes: ["backdrop-opacity"], values: filterPercentRamp, kind: "composer" },
    { property: "backdrop-filter", prefixes: ["backdrop-filter"], values: c.filterValues },
    { property: "color-interpolation-filters", prefixes: ["color-interpolation-filters"], values: c.colorInterpolationFiltersValues },
    { property: "flood-color", prefixes: ["flood-color"], values: colorValues },
    { property: "flood-opacity", prefixes: ["flood-opacity"], values: percentRamp },
    { property: "lighting-color", prefixes: ["lighting-color"], values: colorValues },
  ],

  compositing: [
    { property: "opacity", prefixes: ["opacity"], values: percentRamp },
    { property: "mix-blend-mode", prefixes: ["mix-blend-mode"], values: c.mixBlendModeValues },
    { property: "background-blend-mode", prefixes: ["bg-blend-mode"], values: c.backgroundBlendModeValues },
    { property: "isolation", prefixes: ["isolation"], values: c.isolationValues },
  ],

  transforms: [
    { property: "transform", prefixes: ["transform"], values: [...c.transformValues, "[translateX(6px)_rotate(12deg)_scale(1.1)]", "$transform", ...c.globalKeywords] },
    { property: "transform-origin", prefixes: ["transform-origin"], values: [...c.transformOriginValues, "[20%_30%]", "$origin"] },
    { property: "transform-box", prefixes: ["transform-box"], values: [...c.transformBoxValues, "[fill-box]", "$transformBox"] },
    { property: "transform-style", prefixes: ["transform-style"], values: [...c.transformStyleValues, "[preserve-3d]", "$transformStyle"] },
    {
      property: "translate",
      prefixes: ["translate"],
      values: [...c.translateValues, "none", "1", "1/2", "[8px_4px]", "[8px_4px_2px]", "$translate", ...c.globalKeywords],
      tokenKinds: Object.fromEntries(["full", "1", "1/2", "[8px_4px]", "[8px_4px_2px]"].map((value) => [`translate:${value}`, "composer"] as const)),
    },
    { property: "translate-x", prefixes: ["translate-x"], values: ["1", "2", "4", "8", "1/2", "full", "[12px]", "$translateX"], tier: "advanced", kind: "composer" },
    { property: "translate-y", prefixes: ["translate-y"], values: ["1", "2", "4", "8", "1/2", "full", "[12px]", "$translateY"], tier: "advanced", kind: "composer" },
    { property: "translate-z", prefixes: ["translate-z"], values: ["1", "2", "4", "8", "[12px]", "[-12px]", "$translateZ"], tier: "advanced", kind: "composer" },
    {
      property: "scale",
      prefixes: ["scale"],
      values: [...c.scaleValues, "50", "100", "150", "[1.25]", "[1.25_0.75]", "[1.25_0.75_1]", "$scale", ...c.globalKeywords],
      tokenKinds: Object.fromEntries(["50", "100", "150", "[1.25]", "[1.25_0.75]", "[1.25_0.75_1]"].map((value) => [`scale:${value}`, "composer"] as const)),
    },
    { property: "scale-x", prefixes: ["scale-x"], values: ["50", "75", "90", "100", "110", "125", "[1.25]", "$scaleX"], tier: "advanced", kind: "composer" },
    { property: "scale-y", prefixes: ["scale-y"], values: ["50", "75", "90", "100", "110", "125", "[1.25]", "$scaleY"], tier: "advanced", kind: "composer" },
    { property: "scale-z", prefixes: ["scale-z"], values: ["50", "75", "90", "100", "110", "125", "[1.25]", "$scaleZ"], tier: "advanced", kind: "composer" },
    { property: "rotate", prefixes: ["rotate"], values: [...c.rotateValues, "[x_45deg]", "[1_0_0_45deg]", "$rotate", ...c.globalKeywords] },
    { property: "rotate-x", prefixes: ["rotate-x"], values: ["45", "90", "180", "270", "[0.5turn]", "$rotateX"], tier: "advanced", kind: "composer" },
    { property: "rotate-y", prefixes: ["rotate-y"], values: ["45", "90", "180", "270", "[0.5turn]", "$rotateY"], tier: "advanced", kind: "composer" },
    { property: "rotate-z", prefixes: ["rotate-z"], values: ["45", "90", "180", "270", "[0.5turn]", "$rotateZ"], tier: "advanced", kind: "composer" },
    { property: "skew", prefixes: ["skew"], values: ["3", "6", "12", "45", "[12deg_6deg]", "$skew"], kind: "composer" },
    { property: "skew-x", prefixes: ["skew-x"], values: ["3", "6", "12", "45", "[0.5turn]", "$skewX"], tier: "advanced", kind: "composer" },
    { property: "skew-y", prefixes: ["skew-y"], values: ["3", "6", "12", "45", "[0.5turn]", "$skewY"], tier: "advanced", kind: "composer" },
    { property: "perspective", prefixes: ["perspective"], values: c.perspectiveValues.filter((value) => value !== "800px") },
    { property: "perspective-origin", prefixes: ["perspective-origin"], values: [...c.transformOriginValues, "[20%_30%]", "$perspectiveOrigin"] },
    { property: "backface-visibility", prefixes: ["backface-vis"], values: [...c.backfaceVisibilityValues, "[visible]", "$backfaceVisibility"] },
    { property: "zoom", prefixes: ["zoom"], values: ["0.5", "1", "1.5", "2", "50%", "100%", "150%", "200%", "[calc(1_+_0.25)]", "$zoom", ...c.globalKeywords] },
  ],

  motions: [
    { property: "offset-path", prefixes: ["offset-path"], values: ["none", "[ray(90deg_farthest-side)]", "[circle(32px_at_center)]", "border-box"] },
    { property: "offset-distance", prefixes: ["offset-distance"], values: ["0", "10", "50%", "100%"] },
    { property: "offset-rotate", prefixes: ["offset-rotate"], values: ["auto", "reverse", "90", "[auto_90deg]"] },
    { property: "offset-anchor", prefixes: ["offset-anchor"], values: ["auto", "center", "top-left"] },
    { property: "offset-position", prefixes: ["offset-position"], values: ["normal", "auto", "[16px_16px]"] },
  ],

  transitions: [
    { property: "transition", prefixes: ["transition"], values: ["full", "none", "all", "colors", "opacity", "shadow", "transform", "[opacity_200ms_ease]", "$transition", ...c.globalKeywords], kind: "shorthand" },
    { property: "transition-property", prefixes: ["transition-property"], values: [...c.transitionPropertyValues, "[color,_opacity]", "$property"] },
    { property: "transition-duration", prefixes: ["transition-duration"], values: ["0", "75", "100", "150", "200", "300", "500", "700", "1000", "[250ms]", "$duration", ...c.globalKeywords] },
    { property: "transition-timing-function", prefixes: ["transition-timing"], values: timingValues },
    { property: "transition-delay", prefixes: ["transition-delay"], values: ["0", "-75", "75", "100", "150", "200", "300", "500", "700", "1000", "[calc(1s_-_200ms)]", "$delay", ...c.globalKeywords] },
    { property: "transition-behavior", prefixes: ["transition-behavior"], values: [...c.transitionBehaviorValues, "[normal,_allow-discrete]", "$behavior"] },
    {
      property: "view-transition-name",
      prefixes: ["view-transition-name"],
      values: ["none", "auto", "match-element", "header", "[hero-card]", "$viewTransitionName", ...c.globalKeywords],
      tokenTiers: { "view-transition-name:auto": "experimental" },
      tokenBrowserGates: { "view-transition-name:auto": "CSS View Transitions Level 2 automatic naming has limited browser support." },
    },
    { property: "view-transition-class", prefixes: ["view-transition-class"], values: ["none", "card", "[card_featured]", "$viewTransitionClass", ...c.globalKeywords] },
    { property: "view-transition-group", prefixes: ["view-transition-group"], values: [...c.viewTransitionGroupValues, "gallery", "[gallery]", "$viewTransitionGroup"] },
    { property: "view-transition-scope", prefixes: ["view-transition-scope"], values: [...c.viewTransitionScopeValues, "[none]", "$viewTransitionScope"], ...viewTransitionScopeStatus },
  ],

  animations: [
    { property: "animation", prefixes: ["animation"], values: [...c.animationValues, ...animationNames, "[fade-in_1s_ease-in]", "$animation", ...c.globalKeywords], kind: "shorthand" },
    { property: "animation-name", prefixes: ["animation-name"], values: ["none", ...animationNames, "custom-animation", "[slide-in,_fade-out]", "$animationName", ...c.globalKeywords] },
    { property: "animation-duration", prefixes: ["animation-duration"], values: ["auto", "0", "200", "300", "500", "700", "1000", "[2s]", "$duration", ...c.globalKeywords] },
    { property: "animation-timing-function", prefixes: ["animation-timing"], values: timingValues },
    { property: "animation-delay", prefixes: ["animation-delay"], values: ["0", "-200", "200", "300", "500", "700", "1000", "[calc(1s_-_200ms)]", "$delay", ...c.globalKeywords] },
    { property: "animation-iteration-count", prefixes: ["animation-iteration"], values: ["infinite", "0", "1", "2", "2.5", "3", "[2,_infinite]", "$iterations", ...c.globalKeywords] },
    { property: "animation-direction", prefixes: ["animation-direction"], values: ["normal", "reverse", "alternate", "alternate-reverse", "[normal,_reverse]", "$direction", ...c.globalKeywords] },
    { property: "animation-fill-mode", prefixes: ["animation-fill"], values: ["none", "forwards", "backwards", "both", "[none,_both]", "$fillMode", ...c.globalKeywords] },
    { property: "animation-play-state", prefixes: ["animation-play"], values: ["paused", "running", "[running,_paused]", "$playState", ...c.globalKeywords] },
    { property: "animation-composition", prefixes: ["animation-composition"], values: [...c.animationCompositionValues, "[replace,_add]", "$composition"] },
    { property: "animation-timeline", prefixes: ["animation-timeline"], values: ["auto", "none", "--reveal", "[scroll()]", "[view()]", "$timeline", ...c.globalKeywords] },
    { property: "animation-range-start", prefixes: ["animation-range-start"], values: [...animationRangeNames, "10%", "[entry_20%]", "$rangeStart", ...c.globalKeywords] },
    { property: "animation-range-end", prefixes: ["animation-range-end"], values: [...animationRangeNames, "90%", "[exit_80%]", "$rangeEnd", ...c.globalKeywords] },
  ],

  adjustments: [
    { property: "cursor", prefixes: ["cursor"], values: [...c.cursorValues, "[url(cursor.svg)_4_12,_pointer]", "$cursor"] },
    { property: "pointer-events", prefixes: ["pointer-events"], values: [...c.pointerEventsValues, "[visiblePainted]", "$pointerEvents"] },
    { property: "user-select", prefixes: ["user-select"], values: [...c.userSelectValues, "[contain]", "$userSelect"] },
    { property: "touch-action", prefixes: ["touch-action"], values: [...c.touchActionValues, "[pan-x_pinch-zoom]", "$touchAction"] },
    { property: "resize", prefixes: ["resize"], values: [...c.resizeValues, "[block]", "$resize"] },
    { property: "interactivity", prefixes: ["interactivity"], values: [...c.interactivityValues, "[inert]", "$interactivity"] },
    { property: "interest-delay-start", prefixes: ["interest-delay-start"], values: ["normal", "100", "200", "[0.4s]", "$interestDelayStart", ...c.globalKeywords] },
    { property: "interest-delay-end", prefixes: ["interest-delay-end"], values: ["normal", "100", "200", "[0.4s]", "$interestDelayEnd", ...c.globalKeywords] },
    { property: "window-drag", prefixes: ["window-drag"], values: [...c.windowDragValues, "[move]", "$windowDrag"], ...windowDragStatus },
    {
      property: "appearance",
      prefixes: ["appearance"],
      values: [...c.appearanceValues, "[base-select]", "$appearance"],
      tokenTiers: { "appearance:base-select": "experimental" },
      tokenBrowserGates: { "appearance:base-select": "CSS Basic UI Level 4 base-select appearance has limited browser support." },
    },
    { property: "field-sizing", prefixes: ["field-sizing"], values: [...c.fieldSizingValues, "[content]", "$fieldSizing"], ...fieldSizingStatus },
    { property: "accent-color", prefixes: ["accent-color"], values: ["auto", ...colorValues] },
    {
      property: "caret-color",
      prefixes: ["caret-color"],
      values: ["auto", ...colorValues, "[black_white]"],
      tokenTiers: { "caret-color:[black_white]": "experimental" },
      tokenBrowserGates: { "caret-color:[black_white]": "CSS Basic UI Level 4 two-color caret syntax has limited browser support." },
    },
    { property: "caret-shape", prefixes: ["caret-shape"], values: [...c.caretShapeValues, "[bar]", "$caretShape"] },
    { property: "caret-animation", prefixes: ["caret-animation"], values: [...c.caretAnimationValues, "[manual]", "$caretAnimation"] },
    { property: "color-scheme", prefixes: ["color-scheme"], values: [...c.colorSchemeValues, "[light_dark_only]", "$colorScheme"] },
    { property: "forced-color-adjust", prefixes: ["forced-color-adjust"], values: [...c.forcedColorAdjustValues, "[preserve-parent-color]", "$forcedColorAdjust"] },
    { property: "print-color-adjust", prefixes: ["print-color-adjust"], values: [...c.printColorAdjustValues, "[exact]", "$printColorAdjust"] },
  ],

  navigations: [
    { property: "screen-reader", prefixes: ["sr"], values: c.screenReadersValues, kind: "recipe" },
    { property: "reading-flow", prefixes: ["reading-flow"], values: c.readingFlowValues },
    { property: "reading-order", prefixes: ["reading-order"], values: ["-1", "0", "1", "2", "$order"] },
    { property: "nav-up", prefixes: ["nav-up"], values: ["auto", "[#next_current]"], ...directionalFocusNavigationStatus },
    { property: "nav-right", prefixes: ["nav-right"], values: ["auto", "[#next_current]"], ...directionalFocusNavigationStatus },
    { property: "nav-down", prefixes: ["nav-down"], values: ["auto", "[#next_current]"], ...directionalFocusNavigationStatus },
    { property: "nav-left", prefixes: ["nav-left"], values: ["auto", "[#next_current]"], ...directionalFocusNavigationStatus },
    { property: "spatial-navigation-contain", prefixes: ["spatial-nav-contain"], values: c.spatialNavigationContainValues, ...spatialNavigationStatus },
    { property: "spatial-navigation-action", prefixes: ["spatial-nav-action"], values: c.spatialNavigationActionValues, ...spatialNavigationStatus },
    { property: "spatial-navigation-function", prefixes: ["spatial-nav-function"], values: c.spatialNavigationFunctionValues, ...spatialNavigationStatus },
  ],
};
