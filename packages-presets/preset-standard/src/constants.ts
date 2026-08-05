export { globalKeywords } from "@teacss/rule-helpers/constants";

export const breakpointKeywords = ["xs", "sm", "md", "lg", "xl"] as const;
export const magnitudeKeywords = ["mini", "small", "medium", "large", "wide"] as const;
export const placementKeywords = ["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"] as const;
export const multiplierKeywords = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
/** @deprecated Use `multiplierKeywords` instead. */
export const multiplerKeywords = multiplierKeywords;
export const containerKeywords = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
export const arabicnumKeywords = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const lineWidthKeywords = ["thin", "medium", "thick"] as const;

// colors
export const primaryColors = ["gold", "bronze", "brown", "yellow", "amber", "orange", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "lime", "mint", "sky"] as const;
export const neutralColors = ["gray", "mauve", "slate", "sage", "olive", "sand"] as const;
export const primaryColorValues = ["gray", ...primaryColors] as const;
export const neutralColorValues = ["auto", ...neutralColors] as const;

// layout
export const aspectValues = ["auto", "square", "video"] as const; // ok
// CSS Fragmentation L4 full value set (generic | page | column | region).
export const breakBeforeValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region"] as const;
export const breakInsideValues = ["auto", "avoid", "avoid-page", "avoid-column", "avoid-region"] as const;
export const breakAfterValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region"] as const;
export const boxDecorationValues = ["slice", "clone"] as const;
export const boxSizingValues = ["border-box", "content-box"] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const displayValues = ["block", "inline", "inline-block", "inline-flex", "inline-grid", "inline-table", "flex", "grid", "table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row", "table-row-group", "flow", "flow-root", "ruby", "ruby-base", "ruby-text", "ruby-base-container", "ruby-text-container", "list-item", "contents", "none"] as const;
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
export const overflowValues = ["auto", "hidden", "clip", "visible", "scroll"] as const;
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

// flexbox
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

// spacing & sizing
export const paddingValues = ["0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const marginValues = ["auto", "0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "-1x", "-2x", "-3x", "-4x", "-5x", "-6x", "-7x", "-8x", "-9x"] as const;
export const insetValues = marginValues;
export const sizingValues = ["auto", "full", ...containerKeywords, ...multiplierKeywords, "screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", "stretch", "contain"] as const;

// typography
export const fontFamilyValues = ["sans", "classic", "mono"] as const;
// W3C <generic-family> keywords (pass through verbatim); `serif` also resolves as a theme key first.
export const fontFamilyKeywords = ["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math", "fangsong"] as const;
export const fontWeightValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
// W3C font-weight keywords (pass through verbatim); `bold` is also a theme key (resolves to its var first).
export const fontWeightKeywords = ["normal", "bold", "bolder", "lighter"] as const;
export const fontSizeValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
// W3C <absolute-size> + <relative-size> keywords (pass through verbatim).
export const fontSizeKeywords = ["xx-small", "x-small", "small", "medium", "large", "x-large", "xx-large", "xxx-large", "larger", "smaller"] as const;
export const fontStyleValues = ["normal", "italic", "oblique"] as const;
export const fontStretchValues = ["normal", "ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded"] as const;
export const fontNumericValues = ["normal", "ordinal", "slashed-zero", "lining-nums", "oldstyle-nums", "proportional-nums", "tabular-nums", "diagonal-fractions", "stacked-fractions"] as const;
export const fontSynthesisBooleanValues = ["auto", "none"] as const;
export const fontSynthesisStyleValues = ["auto", "none", "oblique-only"] as const;
export const fontKerningValues = ["auto", "normal", "none"] as const;
export const fontOpticalSizingValues = ["auto", "none"] as const;
export const fontPaletteValues = ["normal", "light", "dark"] as const;
export const fontVariantCapsValues = ["normal", "small-caps", "all-small-caps", "petite-caps", "all-petite-caps", "unicase", "titling-caps"] as const;
export const fontVariantEmojiValues = ["normal", "text", "emoji", "unicode"] as const;
export const fontVariantLigaturesValues = ["normal", "none", "common-ligatures", "no-common-ligatures", "discretionary-ligatures", "no-discretionary-ligatures", "historical-ligatures", "no-historical-ligatures", "contextual", "no-contextual"] as const;
export const fontVariantEastAsianValues = ["normal", "jis78", "jis83", "jis90", "jis04", "simplified", "traditional", "full-width", "proportional-width", "ruby"] as const;
export const fontVariantAlternatesValues = ["normal", "historical-forms"] as const;
export const fontVariantPositionValues = ["normal", "sub", "super"] as const;
export const textAlignValues = ["left", "center", "right", "justify", "start", "end", "match-parent", "justify-all"] as const;
export const textAlignAllValues = ["start", "end", "left", "right", "center", "justify", "match-parent"] as const;
export const textGroupAlignValues = ["none", "start", "end", "left", "right", "center"] as const;
export const textWrapValues = ["wrap", "nowrap", "balance", "pretty", "stable"] as const;
export const textWrapModeValues = ["wrap", "nowrap"] as const;
export const textWrapStyleValues = ["auto", "balance", "stable", "pretty", "avoid-orphans"] as const;
export const textJustifyValues = ["auto", "none", "inter-word", "inter-character", "ruby", "no-compress"] as const;
export const textAutospaceValues = ["normal", "auto", "no-autospace", "ideograph-alpha", "ideograph-numeric", "punctuation", "insert", "replace"] as const;
export const textSpacingTrimValues = ["space-all", "normal", "space-first", "trim-start", "trim-both", "trim-all", "auto"] as const;
export const textSpacingValues = ["none", "auto", "normal", "space-all", "space-first", "trim-start", "trim-both", "trim-all", "no-autospace", "ideograph-alpha", "ideograph-numeric", "punctuation", "insert", "replace"] as const;
export const textUnderlinePositionValues = ["auto", "under", "left", "right"] as const;
export const textDecorationSkipBoxValues = ["none", "all"] as const;
export const textDecorationSkipInkValues = ["auto", "none", "all"] as const;
export const textDecorationSkipSelfValues = ["auto", "skip-all", "skip-underline", "skip-overline", "skip-line-through", "no-skip"] as const;
export const textDecorationSkipSpacesValues = ["none", "all", "start", "end"] as const;
export const textEmphasisSkipValues = ["spaces", "punctuation", "symbols", "narrow"] as const;
export const textColorValues = ["transparent", "current", "black", "white"] as const;
export const textOrientationValues = ["mixed", "upright", "sideways"] as const;
export const textTransformValues = ["none", "uppercase", "lowercase", "capitalize", "full-width", "full-size-kana", "math-auto"] as const;
export const textOverflowValues = ["clip", "ellipsis"] as const;
export const textIndentValues = ["px", "2", "8", "16", "50%", "1/2", "[2em]", "[2em_hanging]", "[2em_each-line]", "$indent"] as const;
export const decorationLineValues = ["underline", "overline", "line-through", "spelling-error", "grammar-error", "none"] as const;
export const decorationStyleValues = ["solid", "double", "dotted", "dashed", "wavy"] as const;
export const decorationThicknessValues = ["auto", "from-font"] as const;
export const underlineOffsetValues = ["auto"] as const;
export const underlinePositionValues = ["auto", "under", "left", "right"] as const;
// The `Nx` ladder pairs optically with the `font-size` ladder — larger steps
// are tighter. The intent keywords are the width-ordered spellings.
export const letterSpacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "tighter", "tight", "wide", "wider", "normal", "0.1em", "2px", "-0.1em", "1", "[0.1em]", "$letterSpacing"] as const;
export const leadingTrimValues = ["normal", "start", "end", "both"] as const;
export const lineHeightValues = ["1", "normal", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "1.5", "24px", "50%", "[1.4]", "$lineHeight"] as const;
export const lineClampValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const lineGridValues = ["match-parent", "create"] as const;
export const lineSnapValues = ["none", "baseline", "contain"] as const;
export const boxSnapValues = ["none", "block-start", "block-end", "center", "baseline", "last-baseline"] as const;
export const blockStepSizeValues = ["none"] as const;
export const blockStepInsertValues = ["margin-box", "padding-box", "content-box"] as const;
export const blockStepAlignValues = ["auto", "center", "start", "end"] as const;
export const blockStepRoundValues = ["up", "down", "nearest"] as const;
// globals omitted from the static set on purpose: they route through the `list-style-type:` prefix's `.global` fallback.
export const listStyleTypeValues = ["none", "disc", "circle", "square", "decimal", "decimal-leading-zero", "lower-roman", "upper-roman", "lower-greek", "lower-latin", "upper-latin", "armenian", "georgian", "lower-alpha", "upper-alpha", "upper-greek"] as const;
export const listStylePositionValues = ["inside", "outside"] as const;
export const markerSideValues = ["match-self", "match-parent"] as const;
// W3C `baseline | sub | super | text-top | text-bottom | middle | top | bottom`; `<length>`/`<percentage>`/globals handled by the dynamic fallback.
export const verticalAlignValues = ["baseline", "sub", "super", "text-top", "text-bottom", "middle", "top", "bottom"] as const;
export const dominantBaselineValues = ["auto", "text-bottom", "alphabetic", "ideographic", "middle", "central", "mathematical", "hanging", "text-top"] as const;
export const baselineSourceValues = ["auto", "first", "last"] as const;
export const alignmentBaselineValues = ["baseline", "text-bottom", "alphabetic", "ideographic", "middle", "central", "mathematical", "text-top"] as const;
export const baselineShiftValues = ["sub", "super", "top", "center", "bottom"] as const;
export const lineFitEdgeValues = ["leading", "text", "ideographic", "ideographic-ink"] as const;
export const textBoxTrimValues = ["none", "trim-start", "trim-end", "trim-both"] as const;
export const textBoxEdgeValues = ["auto", "text", "ideographic", "ideographic-ink"] as const;
export const inlineSizingValues = ["normal", "stretch"] as const;
export const initialLetterAlignValues = ["alphabetic", "ideographic", "hanging", "leading", "border-box"] as const;
export const initialLetterWrapValues = ["none", "first", "all", "grid"] as const;
// W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`. Globals handled by the dynamic fallback.
export const writingModeValues = ["horizontal-tb", "vertical-rl", "vertical-lr", "sideways-rl", "sideways-lr"] as const;
export const textCombineUprightValues = ["none", "all", "digits"] as const;
// W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`. Globals handled by the dynamic fallback.
export const whiteSpaceValues = ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"] as const;
export const whiteSpaceCollapseValues = ["collapse", "discard", "preserve", "preserve-breaks", "preserve-spaces", "break-spaces"] as const;
export const whiteSpaceTrimValues = ["none", "discard-before", "discard-after", "discard-inner"] as const;
// W3C `normal | break-all | keep-all | auto-phrase | manual`. Globals handled by the dynamic fallback.
export const wordBreakValues = ["normal", "break-all", "keep-all", "auto-phrase", "manual"] as const;
export const wordSpaceTransformValues = ["none", "space", "ideographic-space", "auto-phrase"] as const;
export const lineBreakValues = ["auto", "loose", "normal", "strict", "anywhere"] as const;
export const wrapBeforeAfterValues = ["auto", "avoid", "avoid-line", "avoid-flex", "line", "flex"] as const;
export const wrapInsideValues = ["auto", "avoid"] as const;
export const wordSpacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
// W3C `none | manual | auto`. Globals handled by the dynamic fallback.
export const hyphensValues = ["none", "manual", "auto"] as const;
export const hyphenateLimitLastValues = ["none", "always", "column", "page", "spread"] as const;
export const hyphenateLimitLinesValues = ["no-limit"] as const;
export const unicodeBidiValues = ["normal", "embed", "isolate", "bidi-override", "isolate-override", "plaintext"] as const;
export const rubyPositionValues = ["alternate", "over", "under", "inter-character"] as const;
export const rubyMergeValues = ["separate", "merge", "auto"] as const;
export const rubyAlignValues = ["start", "center", "space-between", "space-around"] as const;
export const rubyOverhangValues = ["auto", "spaces", "none"] as const;
// CSS `content` keywords: W3C `normal | none | open-quote | close-quote | no-open-quote | no-close-quote`. `empty`→`""`, strings/images/counters/attr (`[…]`), `$var` and globals go through the dynamic rule.
export const contentValues = ["normal", "none", "open-quote", "close-quote", "no-open-quote", "no-close-quote"] as const;
// `quotes`: W3C `none | auto | [<string> <string>]+`. Custom quote-pair strings need quotes which `[…]` cannot emit, so they must come through a `$var`.
export const quotesValues = ["none", "auto"] as const;
export const stringSetValues = ["none"] as const;
export const bookmarkLevelValues = ["none"] as const;
export const bookmarkStateValues = ["open", "closed"] as const;
export const runningValues = ["none"] as const;
export const footnoteDisplayValues = ["block", "inline", "compact"] as const;
export const footnotePolicyValues = ["auto", "line", "block"] as const;
export const tabSizeValues = ["0", "1", "2", "4", "8"] as const;

// backgrounds
export const backgroundPositionValues = [...placementKeywords] as const;
// W3C `<blend-mode>` (16 modes) + `plus-lighter`. Globals via the dynamic fallback.
export const backgroundBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"] as const;
// W3C `scroll | fixed | local`. Globals via the dynamic fallback.
export const backgroundAttachmentValues = ["fixed", "local", "scroll"] as const;
// W3C `border-box | padding-box | content-box | text`. Globals via the dynamic fallback.
export const backgroundClipValues = ["border-box", "padding-box", "content-box", "text"] as const;
// W3C `none | <image>`; images (url / gradient / image-set …) go through the dynamic rule as arbitrary `[…]`. Globals via the dynamic fallback.
export const backgroundImageValues = ["none"] as const;
export const backgroundColorValues = ["transparent", "current", "black", "white"] as const;
// W3C `border-box | padding-box | content-box`. Globals via the dynamic fallback.
export const backgroundOriginValues = ["border-box", "padding-box", "content-box"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`. Globals via the dynamic fallback.
export const backgroundRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%` (valueMap). <length-percentage>/globals via the dynamic fallback.
export const backgroundSizeValues = ["auto", "cover", "contain", "full"] as const;

// borders and tables
export const borderStyleValues = ["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none"] as const;
// outline-style (W3C): `auto` + the line styles — no `hidden` (invalid for outline).
export const outlineStyleValues = ["auto", "none", "dotted", "dashed", "solid", "double", "groove", "ridge", "inset", "outset"] as const;
export const outlineWidthValues = [...lineWidthKeywords] as const;
export const borderColorValues = ["transparent", "current", "black", "white"] as const;
export const borderCollapseValues = ["collapse", "separate"] as const;
export const borderRadiusValues = ["none", "full", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const cornerShapeValues = ["round", "scoop", "bevel", "notch", "square", "squircle"] as const;
export const borderShapeValues = ["none"] as const;
export const radiusFactorValues = ["none", ...magnitudeKeywords, "full"] as const;
export const borderWidthValues = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const borderSpacingValues = ["none"] as const;
export const tableLayoutValues = ["auto", "fixed"] as const;
export const captionSideValues = ["top", "bottom", "inline-start", "inline-end"] as const;
export const emptyCellsValues = ["show", "hide"] as const;

// effects
export const boxShadowSizeValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
// W3C `<blend-mode>` (16) + `plus-lighter`. Globals via the dynamic fallback.
export const mixBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-lighter"] as const;
// W3C `<geometry-box> | no-clip`. Globals via the dynamic fallback.
export const maskClipValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "no-clip"] as const;
// W3C `add | subtract | intersect | exclude`. Globals via the dynamic fallback.
export const maskCompositeValues = ["add", "subtract", "intersect", "exclude"] as const;
export const maskImageValues = ["none"] as const;
// W3C `alpha | luminance | match-source`. Globals via the dynamic fallback.
export const maskModeValues = ["alpha", "luminance", "match-source"] as const;
// W3C `<coord-box>`. Globals via the dynamic fallback.
export const maskOriginValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`. Globals via the dynamic fallback.
export const maskRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%`. <length-percentage>/globals via the dynamic fallback.
export const maskSizeValues = ["auto", "cover", "contain", "full"] as const;
// W3C `luminance | alpha`. Globals via the dynamic fallback.
export const maskTypeValues = ["luminance", "alpha"] as const;
export const maskRadialShapeValues = ["circle", "ellipse", "closest-side", "closest-corner", "farthest-corner", "farthest-side"] as const;
// image-resolution: W3C `[ from-image || <resolution> ] && snap?`. Common single values direct; `snap` combinations use `[…]`.
export const imageResolutionValues = ["from-image", "1dppx", "2dppx", "96dpi", "300dpi"] as const;

// filter
export const filterValues = ["none"] as const;
export const blurValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const dropShadowValues = ["none", "1x", "2x", "3x", "4x", "5x"] as const;
export const animationValues = ["none", "spin", "ping", "pulse", "bounce"] as const;

// transforms
export const backfaceVisibilityValues = ["visible", "hidden"] as const;
export const perspectiveValues = ["none", "0", "800", "1.5", "800px", "2rem", "[800px]", "[calc(100px_+_1rem)]", "$perspective"] as const;
export const transformOriginValues = [...placementKeywords] as const;
export const transformStyleValues = ["flat", "preserve-3d"] as const;
export const transformValues = ["none"] as const;
export const transformBoxValues = ["border-box", "content-box", "fill-box", "stroke-box", "view-box"] as const;
export const rotateValues = ["none", "0", "45", "90", "180", "270", "360", "-45", "-90", "-180", "-270", "-360"] as const;
export const scaleValues = ["none"] as const;
export const translateValues = ["full"] as const;

// transitions
export const transitionPropertyValues = ["none", "all", "colors", "opacity", "shadow", "transform"] as const;
export const transitionBehaviorValues = ["normal", "allow-discrete"] as const;
// Bare easing keywords accepted by `timing:` / `animation-timing:` (besides theme curves,
// brackets, cssvars, and globals). Functions like `steps()` / `cubic-bezier()` use `[…]`.
export const easingKeywords = ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"] as const;

// interactivity
// biome-ignore format: display-array-line-length: display array has many values
export const appearanceValues = ["none", "auto", "base", "base-select", "textfield", "menulist-button", "button", "searchfield", "textarea", "checkbox", "radio", "menulist", "listbox", "meter", "progress-bar"] as const;
export const colorSchemeValues = ["normal", "dark", "light", "light-dark", "dark-light", "only-dark", "only-light"] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const cursorValues = ["auto", "default", "none", "context-menu", "help", "pointer", "progress", "wait", "cell", "crosshair", "text", "vertical-text", "alias", "copy", "move", "no-drop", "not-allowed", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out"] as const;
export const fieldSizingValues = ["fixed", "content"] as const;
export const pointerEventsValues = ["auto", "none", "visiblePainted", "visibleFill", "visibleStroke", "visible", "painted", "fill", "stroke", "all", "bounding-box"] as const;
export const resizeValues = ["none", "both", "horizontal", "vertical", "block", "inline"] as const;
export const scrollBehaviorValues = ["auto", "smooth"] as const;
export const scrollSnapAlignValues = ["none", "start", "end", "center"] as const;
export const scrollSnapStopValues = ["normal", "always"] as const;
export const scrollSnapStrictnessValues = ["proximity", "mandatory"] as const;
// Axis alone, plus axis-strictness combos (`x-mandatory` → `x mandatory`).
export const scrollSnapTypeValues = ["none", "x", "y", "both", "block", "inline", "x-mandatory", "y-mandatory", "both-mandatory", "block-mandatory", "inline-mandatory", "x-proximity", "y-proximity", "both-proximity", "block-proximity", "inline-proximity"] as const;
export const touchActionValues = ["auto", "none", "pan-x", "pan-y", "pan-left", "pan-right", "pan-up", "pan-down", "pinch-zoom", "manipulation"] as const;
export const userSelectValues = ["auto", "text", "none", "contain", "all"] as const;
export const willChangeValues = ["auto", "scroll-position", "contents", "transform"] as const;
export const containValues = ["none", "strict", "content", "size", "inline-size", "layout", "style", "paint"] as const;

// optimization
export const textRenderingValues = ["auto", "optimizeSpeed", "optimizeLegibility", "geometricPrecision"] as const;
// No standard `font-smoothing` property exists, so global keywords are omitted —
// they would emit a bogus `font-smoothing: inherit`. Only the two vendor-pair utilities.
export const fontSmoothingValues = ["antialiased", "subpixel-antialiased"] as const;

// svgs
export const strokeWidthValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ...lineWidthKeywords] as const;
export const strokeArrayValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const strokeOffsetValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
// W3C standard values only (no non-standard `auto`/`clip` aliases).
export const strokeLinecapValues = ["butt", "round", "square"] as const;
// Current Fill and Stroke 3 grammar: `[ crop | arcs | miter ] || [ bevel | round | fallback ]`.
export const strokeLinejoinValues = ["miter", "round", "bevel", "crop", "arcs", "fallback"] as const;
// fill-rule / clip-rule share the same value set; paint-order combos beyond these use `[…]`.
export const fillRuleValues = ["nonzero", "evenodd"] as const;
export const paintOrderValues = ["normal", "fill", "stroke", "markers"] as const;
export const markerValues = ["none"] as const;
export const colorInterpolationFiltersValues = ["auto", "sRGB", "linearRGB"] as const;

// containment / container queries (definition side; `@container-*` handles querying)
export const containerTypeValues = ["normal", "size", "inline-size", "scroll-state"] as const;

// P2 additions
export const directionValues = ["ltr", "rtl"] as const;
export const textAlignLastValues = ["auto", "start", "end", "left", "right", "center", "justify", "match-parent"] as const;
export const borderImageRepeatValues = ["stretch", "repeat", "round", "space"] as const;
export const textEmphasisStyleValues = ["none", "filled", "open", "dot", "circle", "double-circle", "triangle", "sesame"] as const;
export const textEmphasisPositionValues = ["over", "under"] as const;

// cutting-edge: scroll-driven animations, anchor positioning, misc
export const animationCompositionValues = ["replace", "add", "accumulate"] as const;
export const timelineAxisValues = ["block", "inline", "x", "y"] as const; // scroll-timeline-axis / view-timeline-axis
export const overflowAnchorValues = ["auto", "none"] as const;
export const wrapFlowValues = ["auto", "both", "start", "end", "minimum", "maximum", "clear"] as const;
export const wrapThroughValues = ["wrap", "none"] as const;
export const pageValues = ["auto"] as const;
export const anchorScopeValues = ["none", "all"] as const;
export const positionTryOrderValues = ["normal", "most-width", "most-height", "most-block-size", "most-inline-size"] as const;
// Anchor Positioning renamed the plural keywords to singular; shipped
// browsers still implement the plural generation, so both pass through
// verbatim until major engines accept the singular forms.
export const positionVisibilityValues = ["always", "anchor-valid", "anchor-visible", "anchors-valid", "anchors-visible", "no-overflow"] as const;
export const minIntrinsicSizingValues = ["legacy", "zero-if-scroll", "zero-if-extrinsic"] as const;
export const interpolateSizeValues = ["numeric-only", "allow-keywords"] as const;
export const scrollMarkerGroupValues = ["none", "before", "after", "links", "tabs"] as const;
export const scrollTargetGroupValues = ["auto", "none"] as const;
export const scrollInitialTargetValues = ["none", "nearest"] as const;
export const caretAnimationValues = ["auto", "manual"] as const;
export const interactivityValues = ["auto", "inert"] as const;
export const interestDelayValues = ["normal"] as const;
export const navValues = ["auto"] as const;
export const windowDragValues = ["none", "move"] as const;
export const spatialNavigationContainValues = ["auto", "contain"] as const;
export const spatialNavigationActionValues = ["auto", "focus", "scroll"] as const;
export const spatialNavigationFunctionValues = ["normal", "grid"] as const;
export const dynamicRangeLimitValues = ["standard", "no-limit", "constrained"] as const;
export const viewTransitionGroupValues = ["normal", "contain", "nearest"] as const;
export const viewTransitionScopeValues = ["none", "all"] as const;
// `position-area` single keywords (CSS anchor positioning); two-keyword combinations go via `[…]`.
export const positionAreaValues = [
  "center",
  "top",
  "bottom",
  "left",
  "right",
  "span-top",
  "span-bottom",
  "span-left",
  "span-right",
  "start",
  "end",
  "self-start",
  "self-end",
  "span-start",
  "span-end",
  "span-self-start",
  "span-self-end",
  "span-all",
  "x-start",
  "x-end",
  "span-x-start",
  "span-x-end",
  "self-x-start",
  "self-x-end",
  "span-self-x-start",
  "span-self-x-end",
  "y-start",
  "y-end",
  "span-y-start",
  "span-y-end",
  "self-y-start",
  "self-y-end",
  "span-self-y-start",
  "span-self-y-end",
  "block-start",
  "block-end",
  "span-block-start",
  "span-block-end",
  "self-block-start",
  "self-block-end",
  "span-self-block-start",
  "span-self-block-end",
  "inline-start",
  "inline-end",
  "span-inline-start",
  "span-inline-end",
  "self-inline-start",
  "self-inline-end",
  "span-self-inline-start",
  "span-self-inline-end",
] as const;
export const positionTryValues = ["none", "flip-block", "flip-inline", "flip-start", "flip-x", "flip-y", ...positionAreaValues] as const;
export const caretShapeValues = ["auto", "bar", "block", "underscore"] as const;
export const printColorAdjustValues = ["economy", "exact"] as const;

// CSS Speech Level 1
export const speechBoundaryValues = ["none", "x-weak", "weak", "medium", "strong", "x-strong"] as const;
export const cueValues = ["none"] as const;
export const speakValues = ["auto", "never", "always"] as const;
export const voiceBalanceValues = ["left", "center", "right", "leftwards", "rightwards"] as const;
export const voiceDurationValues = ["auto"] as const;
export const voiceFamilyValues = ["preserve", "male", "female", "neutral"] as const;
export const voicePitchRangeValues = ["x-low", "low", "medium", "high", "x-high"] as const;
export const voiceRateValues = ["normal", "x-slow", "slow", "medium", "fast", "x-fast"] as const;
export const voiceStressValues = ["normal", "strong", "moderate", "none", "reduced"] as const;
export const voiceVolumeValues = ["silent", "x-soft", "soft", "medium", "loud", "x-loud"] as const;

// accessibility
export const forcedColorAdjustValues = ["auto", "none", "preserve-parent-color"] as const;
export const imageRenderingValues = ["auto", "crisp-edges", "pixelated", "smooth", "high-quality"] as const;
export const screenReadersValues = ["only", "visible"] as const;
