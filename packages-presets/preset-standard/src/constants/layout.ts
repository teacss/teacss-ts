import { arabicnumKeywords, containerKeywords, lineWidthKeywords, multiplerKeywords, placementKeywords } from "./foundations";

export const aspectValues = ["auto", "square", "video"] as const; // ok
// CSS Fragmentation L4 full value set (generic | page | column | region).
export const breakBeforeValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region"] as const;
export const breakInsideValues = ["auto", "avoid", "avoid-page", "avoid-column", "avoid-region"] as const;
export const breakAfterValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region"] as const;
export const boxDecorationValues = ["slice", "clone"] as const;
export const boxSizingValues = ["border-box", "content-box"] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const displayValues = ["block", "inline", "inline-block", "inline-flex", "inline-grid", "inline-table","flex", "grid", "table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row", "table-row-group", "flow", "flow-root", "ruby", "ruby-base", "ruby-text", "ruby-base-container", "ruby-text-container", "list-item", "contents", "none"] as const;
export const floatValues = ["left", "right", "inline-start", "inline-end", "none"] as const;
export const clearValues = ["left", "right", "both", "inline-start", "inline-end", "none"] as const;
export const isolationValues = ["auto", "isolate"] as const;
export const columnCountValues = ["auto"] as const;
export const columnFillValues = ["auto", "balance", "balance-all"] as const;
export const columnHeightValues = ["auto"] as const;
export const columnSpanValues = ["none", "all"] as const;
export const columnWidthValues = ["auto"] as const;
export const columnWrapValues = ["auto", "nowrap", "wrap"] as const;
// No globals in the static set — globals go through the `object-fit:` / `object-position:` dynamic fallbacks.
export const objectFitValues = ["contain", "cover", "fill", "none", "scale-down"] as const;
export const objectPositionValues = [...placementKeywords] as const;
export const overflowValues = ["auto", "hidden", "clip", "visible", "scroll", "overlay"] as const;
// W3C `normal | break-word | anywhere`. Globals handled by the dynamic fallback.
export const overflowWrapValues = ["normal", "break-word", "anywhere"] as const;
export const overscrollBehaviorValues = ["auto", "contain", "none"] as const;
export const positionValues = ["static", "fixed", "absolute", "relative", "sticky"] as const;
export const readingFlowValues = ["normal", "source-order", "flex-visual", "flex-flow", "grid-rows", "grid-columns", "grid-order"] as const;
export const visibilityValues = ["visible", "hidden", "collapse"] as const;
// W3C `visible | auto | hidden`. Globals handled by the dynamic fallback.
export const contentVisibilityValues = ["visible", "hidden", "auto"] as const;
// CSS Shapes: `shape-outside` shape-box keywords + `none`; basic-shape/image values go through the dynamic `[…]` fallback.
export const shapeOutsideValues = ["none", "margin-box", "border-box", "padding-box", "content-box"] as const;
export const shapeInsideValues = ["auto", "outside-shape", "display", "margin-box", "border-box", "padding-box", "content-box"] as const;
export const borderBoundaryValues = ["none", "parent", "display"] as const;
export const zIndexValues = ["auto", "1", "10", "100", "-1"] as const;

export const flexDirectionValues = ["row", "row-reverse", "column", "column-reverse"] as const;
export const flexBasisValues = ["auto", "full", "content", "min", "max", "fit", "stretch", "contain", "px", ...containerKeywords] as const;
export const flexWrapValues = ["wrap", "nowrap", "wrap-reverse"] as const;
export const flexShrinkValues = ["0", "1"] as const;
export const flexGrowValues = ["0", "1"] as const;
export const flexValues = ["1", "none", "auto"] as const;
export const orderValues = ["first", "last"] as const;
export const gapValues = ["0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const gapRuleBreakValues = ["normal", "none", "intersection"] as const;
export const ruleOverlapValues = ["row-over-column", "column-over-row"] as const;
export const gapRuleInsetValues = ["overlap-join"] as const;
export const gapRuleVisibilityItemsValues = ["all", "around", "between", "normal"] as const;
export const gapRuleWidthValues = [...lineWidthKeywords] as const;
export const gridAreaValues = ["auto"] as const;
export const gridTemplateRowsColumnsValues = ["none", "subgrid", "stretch", ...arabicnumKeywords] as const;
export const gridColRowStartAndEnd = ["auto", "span-full", ...arabicnumKeywords] as const;
export const gridColRowStartOrEnd = ["auto", ...arabicnumKeywords] as const;
export const gridAutoRowsColumnsValues = ["auto", "min", "max", "fr"] as const;
export const gridAutoFlowValues = ["row", "column", "dense", "row-dense", "column-dense"] as const;
export const justifyContentValues = ["center", "safe-center", "start", "end", "safe-end", "normal", "space-between", "space-around", "space-evenly", "stretch"] as const;
export const justifyItemsValues = ["center", "safe-center", "start", "end", "safe-end", "normal", "stretch"] as const;
export const justifySelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "stretch"] as const;
export const alignContentValues = ["center", "start", "end", "normal", "space-between", "space-around", "space-evenly", "baseline", "stretch"] as const;
export const alignItemsValues = ["center", "safe-center", "start", "end", "safe-end", "baseline", "last", "stretch"] as const;
export const alignSelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "baseline", "last", "stretch"] as const;
export const placeContentValues = ["center", "safe-center", "start", "end", "safe-end", "space-between", "space-around", "space-evenly", "stretch"] as const;
export const placeItemsValues = ["center", "safe-center", "start", "end", "safe-end", "baseline", "stretch"] as const;
export const placeSelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "stretch"] as const;

export const paddingValues = ["0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const marginValues = ["auto", "0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "-1x", "-2x", "-3x", "-4x", "-5x", "-6x", "-7x", "-8x", "-9x"] as const;
export const insetValues = marginValues;
export const sizingValues = ["auto", "full", ...containerKeywords, ...multiplerKeywords, "screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", "stretch", "contain"] as const;
