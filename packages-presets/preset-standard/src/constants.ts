import { globalKeywords } from "@teacss/rule-helpers/constants";

export { globalKeywords };

export const breakpointKeywords = ["xs", "sm", "md", "lg", "xl"] as const;
export const magnitudeKeywords = ["mini", "small", "medium", "large", "wide"] as const;
export const placementKeywords = ["top", "bottom", "left", "right", "center", "top-left", "top-right", "bottom-left", "bottom-right"] as const;
export const multiplerKeywords = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const containerKeywords = ["1c", "2c", "3c", "4c", "5c", "6c", "7c", "8c", "9c"] as const;
export const arabicnumKeywords = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

// colors
export const primaryColors = ["gold", "bronze", "brown", "yellow", "amber", "orange", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "lime", "mint", "sky"] as const;
export const neutralColors = ["gray", "mauve", "slate", "sage", "olive", "sand"] as const;
export const primaryColorValues = ["gray", ...primaryColors] as const;
export const neutralColorValues = ["auto", ...neutralColors] as const;

// layout
export const aspectValues = ["auto", "square", "video"] as const; // ok
// CSS Fragmentation L4 full value set (generic | page | column | region) + global keywords.
export const breakBeforeValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region", ...globalKeywords] as const;
export const breakInsideValues = ["auto", "avoid", "avoid-page", "avoid-column", "avoid-region", ...globalKeywords] as const;
export const breakAfterValues = ["auto", "avoid", "always", "all", "avoid-page", "page", "left", "right", "recto", "verso", "avoid-column", "column", "avoid-region", "region", ...globalKeywords] as const;
export const boxDecorationValues = ["slice", "clone", ...globalKeywords] as const;
// `border`/`content` are aliases; the canonical `border-box`/`content-box` pass through as-is.
export const boxSizingValues = ["border", "content", "border-box", "content-box", ...globalKeywords] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const displayValues = ["block", "inline", "inline-block", "inline-flex", "inline-grid", "inline-table","flex", "grid", "table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row", "table-row-group", "flow", "flow-root", "ruby", "ruby-base", "ruby-text", "ruby-base-container", "ruby-text-container", "list-item", "contents", "none", "hidden"] as const;
// `start`/`end` are logical aliases; the literal `inline-start`/`inline-end` pass through.
export const floatValues = ["left", "right", "start", "end", "inline-start", "inline-end", "none", ...globalKeywords] as const;
// `start`/`end` are logical aliases; the literal `inline-start`/`inline-end` pass through.
export const clearValues = ["left", "right", "both", "start", "end", "inline-start", "inline-end", "none", ...globalKeywords] as const;
export const isolationValues = ["auto", "isolate", ...globalKeywords] as const;
export const allValues = [...globalKeywords] as const;
export const columnCountValues = ["auto", ...globalKeywords] as const;
export const columnFillValues = ["auto", "balance", "balance-all", ...globalKeywords] as const;
export const columnSpanValues = ["none", "all", ...globalKeywords] as const;
export const columnWidthValues = ["auto", ...globalKeywords] as const;
export const marginTrimValues = ["none", "block", "inline", "block-start", "inline-start", "block-end", "inline-end", ...globalKeywords] as const;
// No globals in the static set — globals go through the `object-fit:` / `object-position:` dynamic fallbacks.
export const objectFitValues = ["contain", "cover", "fill", "none", "scale-down"] as const;
export const objectPositionValues = [...placementKeywords] as const;
export const overflowValues = ["auto", "hidden", "clip", "visible", "scroll", "overlay", ...globalKeywords] as const;
// W3C `normal | break-word | anywhere`; `break` is an abbrev for `break-word` (see valueMap). Globals handled by the dynamic fallback.
export const overflowWrapValues = ["normal", "break-word", "anywhere", "break"] as const;
export const overscrollBehaviorValues = ["auto", "contain", "none", ...globalKeywords] as const;
export const positionValues = ["static", "fixed", "absolute", "relative", "sticky", ...globalKeywords] as const;
export const positionEdgeValues = ["auto", "full", "0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "-1x", "-2x", "-3x", "-4x", "-5x", "-6x", "-7x", "-8x", "-9x"] as const;
export const readingFlowValues = ["normal", "source-order", "flex-visual", "flex-flow", "grid-rows", "grid-columns", "grid-order", ...globalKeywords] as const;
export const visibilityValues = ["visible", "hidden", "collapse", ...globalKeywords] as const;
// W3C `visible | auto | hidden`. Globals handled by the dynamic fallback.
export const contentVisibilityValues = ["visible", "hidden", "auto"] as const;
// CSS Shapes: `shape-outside` shape-box keywords + `none`; basic-shape/image values go through the dynamic `[…]` fallback.
export const shapeOutsideValues = ["none", "margin-box", "border-box", "padding-box", "content-box", ...globalKeywords] as const;
export const shapeInsideValues = ["auto", "outside-shape", "display", "margin-box", "border-box", "padding-box", "content-box", ...globalKeywords] as const;
export const borderBoundaryValues = ["none", "parent", "display", ...globalKeywords] as const;
export const zIndexValues = ["auto", "1", "10", "100", "-1"] as const;

// flexbox
export const flexDirectionValues = ["row", "row-reverse", "column", "column-reverse"] as const;
export const flexBasisValues = ["auto", "full", "content", "min", "max", "fit", "stretch", "px", ...containerKeywords] as const;
export const flexWrapValues = ["wrap", "nowrap", "wrap-reverse"] as const;
export const flexShrinkValues = ["0", "1", "none"] as const;
export const flexGrowValues = ["0", "1"] as const;
export const flexValues = ["none", "initial", "auto"] as const;
export const orderValues = ["first", "last", "none"] as const;
export const gapValues = ["0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const gapRuleBreakValues = ["normal", "none", "intersection", ...globalKeywords] as const;
export const ruleOverlapValues = ["row-over-column", "column-over-row", ...globalKeywords] as const;
export const gapRuleInsetValues = ["overlap-join", ...globalKeywords] as const;
export const gapRuleVisibilityItemsValues = ["all", "around", "between", "normal", ...globalKeywords] as const;
export const gapRuleWidthValues = ["thin", "medium", "thick", ...globalKeywords] as const;
export const gridAreaValues = ["auto"] as const;
export const gridTemplateRowsColumnsValues = ["none", "subgrid", "stretch", ...arabicnumKeywords] as const;
export const gridColRowStartAndEnd = ["auto", "span-full", ...arabicnumKeywords] as const;
export const gridColRowStartOrEnd = ["auto", ...arabicnumKeywords] as const;
export const gridAutoRowsColumnsValues = ["auto", "min", "max", "fr", ...containerKeywords] as const;
export const gridAutoFlowValues = ["row", "column", "dense", "row-dense", "column-dense", ...globalKeywords] as const;
export const itemDirectionValues = ["auto", "row", "column", "row-reverse", "column-reverse", ...globalKeywords] as const;
export const itemWrapValues = ["auto", "nowrap", "wrap", "normal", "reverse", "wrap-reverse", ...globalKeywords] as const;
export const itemPackValues = ["normal", "dense", "balance", "dense-balance", ...globalKeywords] as const;
export const flowToleranceValues = ["normal", "infinite", ...globalKeywords] as const;
export const justifyContentValues = ["center", "safe-center", "start", "end", "safe-end", "normal", "between", "around", "evenly", "stretch", ...globalKeywords] as const;
export const justifyItemsValues = ["center", "safe-center", "start", "end", "safe-end", "normal", "stretch", ...globalKeywords] as const;
export const justifySelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "stretch", ...globalKeywords] as const;
export const alignContentValues = ["center", "start", "end", "normal", "between", "around", "evenly", "baseline", "stretch", ...globalKeywords] as const;
export const alignItemsValues = ["center", "safe-center", "start", "end", "safe-end", "baseline", "last", "stretch", ...globalKeywords] as const;
export const alignSelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "baseline", "last", "stretch", ...globalKeywords] as const;
export const placeContentValues = ["center", "safe-center", "start", "end", "safe-end", "between", "around", "evenly", "stretch", ...globalKeywords] as const;
export const placeItemsValues = ["center", "safe-center", "start", "end", "safe-end", "baseline", "stretch", ...globalKeywords] as const;
export const placeSelfValues = ["auto", "center", "safe-center", "start", "end", "safe-end", "stretch", ...globalKeywords] as const;

// spacing & sizing
export const paddingValues = ["0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const marginValues = ["auto", "0", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "-1x", "-2x", "-3x", "-4x", "-5x", "-6x", "-7x", "-8x", "-9x"] as const;
export const sizingValues = ["auto", "full", ...containerKeywords, ...multiplerKeywords, "screen", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", "stretch"] as const;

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
export const fontStretchValues = ["normal", "ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", ...globalKeywords] as const;
export const fontWidthValues = [...fontStretchValues] as const;
export const fontNumericValues = ["normal-nums", "ordinal-nums", "slashed-zero", "lining-nums", "oldstyle-nums", "proportional-nums", "tabular-nums", "diagonal-fractions", "stacked-fractions", ...globalKeywords] as const;
export const fontSynthesisValues = ["weight", "style", "small-caps", "position", "none", ...globalKeywords] as const;
export const fontSynthesisBooleanValues = ["auto", "none", ...globalKeywords] as const;
export const fontSynthesisStyleValues = ["auto", "none", "oblique-only", ...globalKeywords] as const;
export const fontKerningValues = ["auto", "normal", "none", ...globalKeywords] as const;
export const fontOpticalSizingValues = ["auto", "none", ...globalKeywords] as const;
export const fontPaletteValues = ["normal", "light", "dark", ...globalKeywords] as const;
export const fontVariantCapsValues = ["normal", "small-caps", "all-small-caps", "petite-caps", "all-petite-caps", "unicase", "titling-caps", ...globalKeywords] as const;
export const fontVariantEmojiValues = ["normal", "text", "emoji", "unicode", ...globalKeywords] as const;
export const fontVariantLigaturesValues = ["normal", "none", "common-ligatures", "no-common-ligatures", "discretionary-ligatures", "no-discretionary-ligatures", "historical-ligatures", "no-historical-ligatures", "contextual", "no-contextual", ...globalKeywords] as const;
export const fontVariantEastAsianValues = ["normal", "jis78", "jis83", "jis90", "jis04", "simplified", "traditional", "full-width", "proportional-width", "ruby", ...globalKeywords] as const;
export const fontVariantAlternatesValues = ["normal", "historical-forms", ...globalKeywords] as const;
export const fontVariantPositionValues = ["normal", "sub", "super", ...globalKeywords] as const;
export const textAlignValues = ["left", "center", "right", "justify", "start", "end", "match-parent", "justify-all"] as const;
export const textAlignAllValues = ["start", "end", "left", "right", "center", "justify", "match-parent", ...globalKeywords] as const;
export const textGroupAlignValues = ["none", "start", "end", "left", "right", "center", ...globalKeywords] as const;
export const textWrapValues = ["wrap", "nowrap", "balance", "pretty", "stable"] as const;
export const textWrapModeValues = ["wrap", "nowrap", ...globalKeywords] as const;
export const textWrapStyleValues = ["auto", "balance", "stable", "pretty", ...globalKeywords] as const;
export const textJustifyValues = ["auto", "none", "inter-word", "inter-character", ...globalKeywords] as const;
export const textAutospaceValues = ["normal", "auto", "no-autospace", "ideograph-alpha", "ideograph-numeric", "punctuation", "insert", "replace", ...globalKeywords] as const;
export const textSpacingTrimValues = ["space-all", "normal", "space-first", "trim-start", "trim-both", "trim-all", "auto", ...globalKeywords] as const;
export const textSpacingValues = ["none", "auto", "normal", "space-all", "space-first", "trim-start", "trim-both", "trim-all", "no-autospace", "ideograph-alpha", "ideograph-numeric", "punctuation", "insert", "replace", ...globalKeywords] as const;
export const textUnderlinePositionValues = ["auto", "under", "left", "right", ...globalKeywords] as const;
export const textDecorationSkipValues = ["none", "auto", ...globalKeywords] as const;
export const textDecorationSkipBoxValues = ["none", "all", ...globalKeywords] as const;
export const textDecorationSkipInsetValues = ["none", "auto", ...globalKeywords] as const;
export const textDecorationSkipInkValues = ["auto", "none", "all", ...globalKeywords] as const;
export const textDecorationSkipSelfValues = ["auto", "skip-all", "skip-underline", "skip-overline", "skip-line-through", "no-skip", ...globalKeywords] as const;
export const textDecorationSkipSpacesValues = ["none", "all", "start", "end", ...globalKeywords] as const;
export const textEmphasisSkipValues = ["spaces", "punctuation", "symbols", "narrow", ...globalKeywords] as const;
export const textColorValues = ["transparent", "current", "black", "white"] as const;
export const textOrientationValues = ["mixed", "upright", "sideways", "sideways-right", "use-glyph-orientation"] as const;
export const textTransformValues = ["none", "uppercase", "lowercase", "capitalize", "normalcase", "full-width", "full-size-kana"] as const;
export const textOverflowValues = ["clip", "ellipsis", "truncate"] as const;
export const textIndentValues = ["px", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const decorationLineValues = ["underline", "overline", "strikeline", "blink", "none"] as const;
export const decorationStyleValues = ["solid", "double", "dotted", "dashed", "wavy"] as const;
export const decorationThicknessValues = ["auto", "from-font"] as const;
export const underlineOffsetValues = ["auto"] as const;
export const underlinePositionValues = ["auto", "under", "left", "right"] as const;
export const letterSpacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "packed", "snugly", "narrow", "normal", "spaced", "looser", "widest"] as const;
export const leadingTrimValues = ["normal", "start", "end", "both"] as const;
export const lineHeightValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "tight", "dense", "basic", "loose", "spacy", "roomy"] as const;
export const lineClampValues = ["none", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const lineGridValues = ["match-parent", "create", ...globalKeywords] as const;
export const lineSnapValues = ["none", "baseline", "contain", ...globalKeywords] as const;
export const boxSnapValues = ["none", "block-start", "block-end", "center", "first-baseline", "last-baseline", ...globalKeywords] as const;
export const blockStepSizeValues = ["none", ...globalKeywords] as const;
export const blockStepInsertValues = ["margin-box", "padding-box", "content-box", ...globalKeywords] as const;
export const blockStepAlignValues = ["auto", "center", "start", "end", ...globalKeywords] as const;
export const blockStepRoundValues = ["up", "down", "nearest", ...globalKeywords] as const;
export const blockStepValues = ["none", "margin-box", "padding-box", "content-box", "auto", "center", "start", "end", "up", "down", "nearest", ...globalKeywords] as const;
// globals omitted from the static set on purpose: they route through the `list-style-type:` prefix's `.global` fallback.
export const listStyleTypeValues = ["none", "disc", "circle", "square", "decimal", "decimal-leading-zero", "lower-roman", "upper-roman", "lower-greek", "lower-latin", "upper-latin", "armenian", "georgian", "lower-alpha", "upper-alpha", "upper-greek", "zero"] as const;
export const listStylePositionValues = ["inside", "outside"] as const;
export const markerSideValues = ["match-self", "match-parent", ...globalKeywords] as const;
// W3C `baseline | sub | super | text-top | text-bottom | middle | top | bottom`; `<length>`/`<percentage>`/globals handled by the dynamic fallback.
export const verticalAlignValues = ["baseline", "sub", "super", "text-top", "text-bottom", "middle", "top", "bottom"] as const;
export const dominantBaselineValues = ["auto", "text-bottom", "alphabetic", "ideographic", "middle", "central", "mathematical", "hanging", "text-top", ...globalKeywords] as const;
export const baselineSourceValues = ["auto", "first", "last", ...globalKeywords] as const;
export const alignmentBaselineValues = ["baseline", "text-bottom", "alphabetic", "ideographic", "middle", "central", "mathematical", "text-top", ...globalKeywords] as const;
export const baselineShiftValues = ["sub", "super", "top", "center", "bottom", ...globalKeywords] as const;
export const lineFitEdgeValues = ["leading", "text", "ideographic", "ideographic-ink", ...globalKeywords] as const;
export const textBoxTrimValues = ["none", "trim-start", "trim-end", "trim-both", ...globalKeywords] as const;
export const textBoxEdgeValues = ["auto", "text", "ideographic", "ideographic-ink", ...globalKeywords] as const;
export const inlineSizingValues = ["normal", "stretch", ...globalKeywords] as const;
export const initialLetterAlignValues = ["alphabetic", "ideographic", "hanging", "leading", "border-box", ...globalKeywords] as const;
export const initialLetterWrapValues = ["none", "first", "all", "grid", ...globalKeywords] as const;
// W3C `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`; `normal` is a convenience alias for `horizontal-tb` (see valueMap). Globals handled by the dynamic fallback.
export const writingModeValues = ["horizontal-tb", "vertical-rl", "vertical-lr", "sideways-rl", "sideways-lr", "normal"] as const;
export const textCombineUprightValues = ["none", "all", ...globalKeywords] as const;
export const hangingPunctuationValues = ["none", "first", "last", "force-end", "allow-end", ...globalKeywords] as const;
// W3C `normal | pre | nowrap | pre-wrap | pre-line | break-spaces`. Globals handled by the dynamic fallback.
export const whiteSpaceValues = ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"] as const;
export const whiteSpaceCollapseValues = ["collapse", "discard", "preserve", "preserve-breaks", "preserve-spaces", "break-spaces", ...globalKeywords] as const;
export const whiteSpaceTrimValues = ["none", "discard-before", "discard-after", "discard-inner", ...globalKeywords] as const;
// W3C `normal | break-all | keep-all | auto-phrase` + legacy `break-word`; `all`/`keep` are abbrevs (see wordBreakMap). Globals handled by the dynamic fallback.
export const wordBreakValues = ["normal", "break-all", "keep-all", "break-word", "auto-phrase", "all", "keep"] as const;
export const wordSpaceTransformValues = ["none", "space", "ideographic-space", "auto-phrase", ...globalKeywords] as const;
export const lineBreakValues = ["auto", "loose", "normal", "strict", "anywhere", ...globalKeywords] as const;
export const wrapBeforeAfterValues = ["auto", "avoid", "avoid-line", "avoid-flex", "line", "flex", ...globalKeywords] as const;
export const wrapInsideValues = ["auto", "avoid", ...globalKeywords] as const;
export const wordSpacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
// W3C `none | manual | auto`. Globals handled by the dynamic fallback.
export const hyphensValues = ["none", "manual", "auto"] as const;
export const hyphenateLimitLastValues = ["none", "always", "column", "page", "spread", ...globalKeywords] as const;
export const hyphenateLimitLinesValues = ["no-limit", ...globalKeywords] as const;
export const unicodeBidiValues = ["normal", "embed", "isolate", "bidi-override", "isolate-override", "plaintext", ...globalKeywords] as const;
export const rubyPositionValues = ["alternate", "over", "under", "inter-character", ...globalKeywords] as const;
export const rubyMergeValues = ["separate", "merge", "auto", ...globalKeywords] as const;
export const rubyAlignValues = ["start", "center", "space-between", "space-around", ...globalKeywords] as const;
export const rubyOverhangValues = ["auto", "none", ...globalKeywords] as const;
// CSS `content` keywords: W3C `normal | none | open-quote | close-quote | no-open-quote | no-close-quote`. `empty`→`""`, strings/images/counters/attr (`[…]`), `$var` and globals go through the dynamic rule.
export const contentValues = ["normal", "none", "open-quote", "close-quote", "no-open-quote", "no-close-quote"] as const;
// `quotes`: W3C `none | auto | [<string> <string>]+`. Custom quote-pair strings need quotes which `[…]` cannot emit, so they must come through a `$var`.
export const quotesValues = ["none", "auto", ...globalKeywords] as const;
export const stringSetValues = ["none", ...globalKeywords] as const;
export const bookmarkLevelValues = ["none", ...globalKeywords] as const;
export const bookmarkStateValues = ["open", "closed", ...globalKeywords] as const;
export const runningValues = ["none", ...globalKeywords] as const;
export const footnoteDisplayValues = ["block", "inline", "compact", ...globalKeywords] as const;
export const footnotePolicyValues = ["auto", "line", "block", ...globalKeywords] as const;
export const tabSizeValues = ["0", "1", "2", "4", "8"] as const;

// backgrounds
export const backgroundPositionValues = [...placementKeywords, ...globalKeywords] as const;
export const backgroundPositionXValues = ["left", "center", "right", ...globalKeywords] as const;
export const backgroundPositionYValues = ["top", "center", "bottom", ...globalKeywords] as const;
// W3C `<blend-mode>` (16 modes). Globals via the dynamic fallback.
export const backgroundBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"] as const;
// W3C `scroll | fixed | local`. Globals via the dynamic fallback.
export const backgroundAttachmentValues = ["fixed", "local", "scroll"] as const;
// W3C `border-box | padding-box | content-box | text`; `border`/`padding`/`content` are abbrevs (boxMap). Globals via the dynamic fallback.
export const backgroundClipValues = ["border-box", "padding-box", "content-box", "text", "border", "padding", "content"] as const;
// W3C `none | <image>`; images (url / gradient / image-set …) go through the dynamic rule as arbitrary `[…]`. Globals via the dynamic fallback.
export const backgroundImageValues = ["none"] as const;
export const backgroundColorValues = ["transparent", "current", "black", "white"] as const;
// W3C `border-box | padding-box | content-box`; `border`/`padding`/`content` are abbrevs (boxMap). Globals via the dynamic fallback.
export const backgroundOriginValues = ["border-box", "padding-box", "content-box", "border", "padding", "content"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`; `both`/`x`/`y`/`none` are abbrevs (repeatMap). Globals via the dynamic fallback.
export const backgroundRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round", "both", "x", "y", "none"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%` (valueMap). <length-percentage>/globals via the dynamic fallback.
export const backgroundSizeValues = ["auto", "cover", "contain", "full"] as const;

// borders and tables
export const borderStyleValues = ["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "hidden", "none", ...globalKeywords] as const;
// outline-style (W3C): `auto` + the line styles — no `hidden` (invalid for outline).
export const outlineStyleValues = ["auto", "none", "dotted", "dashed", "solid", "double", "groove", "ridge", "inset", "outset", ...globalKeywords] as const;
export const outlineWidthValues = ["thin", "medium", "thick", ...globalKeywords] as const;
export const borderColorValues = ["transparent", "current", "black", "white"] as const;
export const borderCollapseValues = ["collapse", "separate", ...globalKeywords] as const;
export const borderRadiusValues = ["none", "full", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const cornerShapeValues = ["round", "scoop", "bevel", "notch", "square", "squircle", ...globalKeywords] as const;
export const borderShapeValues = ["none", ...globalKeywords] as const;
export const radiusFactorValues = ["none", ...magnitudeKeywords, "full"] as const;
export const borderWidthValues = ["px", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const borderSpacingValues = ["none"] as const;
export const tableLayoutValues = ["auto", "fixed", ...globalKeywords] as const;
export const captionSideValues = ["top", "bottom", "inline-start", "inline-end", ...globalKeywords] as const;
export const emptyCellsValues = ["show", "hide", ...globalKeywords] as const;

// effects
export const boxShadowSizeValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x"] as const;
export const boxShadowPositionValues = ["outset", "inset", ...globalKeywords] as const;
// W3C `<blend-mode>` (16) + `plus-darker` | `plus-lighter`. Globals via the dynamic fallback.
export const mixBlendModeValues = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity", "plus-darker", "plus-lighter"] as const;
// W3C `<geometry-box> | no-clip`; `border`/`padding`/`content`/`fill`/`stroke`/`view` are abbrevs (boxMap), `none`→`no-clip`. Globals via the dynamic fallback.
export const maskClipValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "no-clip", "border", "padding", "content", "fill", "stroke", "view", "none"] as const;
// W3C `add | subtract | intersect | exclude`. Globals via the dynamic fallback.
export const maskCompositeValues = ["add", "subtract", "intersect", "exclude"] as const;
export const maskImageValues = ["none"] as const;
// W3C `alpha | luminance | match-source`; `match`→`match-source`. Globals via the dynamic fallback.
export const maskModeValues = ["alpha", "luminance", "match-source", "match"] as const;
// W3C `<coord-box>`; `border`/`padding`/`content`/`fill`/`stroke`/`view` are abbrevs (boxMap). Globals via the dynamic fallback.
export const maskOriginValues = ["border-box", "padding-box", "content-box", "fill-box", "stroke-box", "view-box", "border", "padding", "content", "fill", "stroke", "view"] as const;
// W3C `repeat | repeat-x | repeat-y | space | round | no-repeat`; `both`/`x`/`y`/`none` are abbrevs (repeatMap). Globals via the dynamic fallback.
export const maskRepeatValues = ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round", "both", "x", "y", "none"] as const;
// W3C `cover | contain | [ <length-percentage> | auto ]{1,2}`; `full`→`100%`. <length-percentage>/globals via the dynamic fallback.
export const maskSizeValues = ["auto", "cover", "contain", "full"] as const;
// W3C `luminance | alpha`. Globals via the dynamic fallback.
export const maskTypeValues = ["luminance", "alpha"] as const;
export const maskRadialShapeValues = ["circle", "ellipse", "closest-side", "closest-corner", "farthest-corner", "farthest-side"] as const;
// mask-border-repeat: W3C `[stretch | repeat | round | space]{1,2}`. Combos via `[…]`; globals via the dynamic fallback.
export const maskBorderRepeatValues = ["stretch", "repeat", "round", "space", ...globalKeywords] as const;
// mask-border-mode: W3C `luminance | alpha`. Globals via the dynamic fallback.
export const maskBorderModeValues = ["luminance", "alpha", ...globalKeywords] as const;
// image-orientation: W3C `from-image | none | [<angle>? flip?]`. Angle/flip via `[…]`; globals via the dynamic fallback.
export const imageOrientationValues = ["from-image", "none", ...globalKeywords] as const;
// image-resolution: W3C `[ from-image || <resolution> ] && snap?`. Common single values direct; `snap` combinations use `[…]`.
export const imageResolutionValues = ["from-image", "1dppx", "2dppx", "96dpi", "300dpi", ...globalKeywords] as const;

// filter
export const filterValues = ["none", ...globalKeywords] as const;
export const blurValues = ["none", "1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"] as const;
export const dropShadowValues = ["none", "1x", "2x", "3x", "4x", "5x"] as const;
export const animationValues = ["none", "spin", "ping", "pulse", "bounce"] as const;

// transforms
export const backfaceVisibilityValues = ["visible", "hidden", ...globalKeywords] as const;
export const perspectiveValues = ["dramatic", "near", "normal", "midrange", "distant", "none"] as const;
export const transformOriginValues = [...placementKeywords, ...globalKeywords] as const;
export const transformStyleValues = ["flat", "3d"] as const;
export const transformValues = ["none", "gpu", "cpu"] as const;
export const transformBoxValues = ["border", "content", "fill", "stroke", "view"] as const;
export const rotateValues = ["none", "0", "45", "90", "180", "270", "360", "-45", "-90", "-180", "-270", "-360"] as const;
export const scaleValues = ["none"] as const;
export const translateValues = ["full"] as const;

// transitions
export const transitionPropertyValues = ["none", "all", "colors", "opacity", "shadow", "transform", ...globalKeywords] as const;
export const transitionDurationValues = ["initial"] as const;
export const transitionBehaviorValues = ["normal", "discrete", ...globalKeywords] as const;
// Bare easing keywords accepted by `timing:` / `animation-timing:` (besides theme curves,
// brackets, cssvars, and globals). Functions like `steps()` / `cubic-bezier()` use `[…]`.
export const easingKeywords = ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"] as const;

// interactivity
// biome-ignore format: display-array-line-length: display array has many values
export const appearanceValues = ["none", "auto", "base", "base-select", "textfield", "menulist-button", "button", "searchfield", "textarea", "push-button", "slider-horizontal", "checkbox", "radio", "square-button", "menulist", "listbox", "meter", "progress-bar", ...globalKeywords] as const;
export const colorSchemeValues = ["normal", "dark", "light", "light-dark", "dark-light", "only-dark", "only-light", ...globalKeywords] as const;
// biome-ignore format: display-array-line-length: display array has many values
export const cursorValues = ["auto", "default", "none", "context-menu", "help", "pointer", "progress", "wait", "cell", "crosshair", "text", "vertical-text", "alias", "copy", "move", "no-drop", "not-allowed","grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", ...globalKeywords] as const;
export const fieldSizingValues = ["fixed", "content", ...globalKeywords] as const;
export const pointerEventsValues = ["auto", "none", "visiblePainted", "visibleFill", "visibleStroke", "visible", "painted", "fill", "stroke", "all", "bounding-box", ...globalKeywords] as const;
export const resizeValues = ["none", "both", "horizontal", "vertical", "block", "inline", "x", "y", ...globalKeywords] as const;
export const scrollBehaviorValues = ["auto", "smooth", ...globalKeywords] as const;
export const scrollSnapAlignValues = ["none", "start", "end", "center", ...globalKeywords] as const;
export const scrollSnapStopValues = ["normal", "always", ...globalKeywords] as const;
export const scrollSnapStrictnessValues = ["proximity", "mandatory"] as const;
// Axis alone, plus axis-strictness combos (`x-mandatory` → `x mandatory`).
export const scrollSnapTypeValues = ["none", "x", "y", "both", "block", "inline", "x-mandatory", "y-mandatory", "both-mandatory", "block-mandatory", "inline-mandatory", "x-proximity", "y-proximity", "both-proximity", "block-proximity", "inline-proximity", ...globalKeywords] as const;
export const touchActionValues = ["auto", "none", "pan-x", "pan-y", "pan-left", "pan-right", "pan-up", "pan-down", "pinch-zoom", "manipulation", ...globalKeywords] as const;
export const userSelectValues = ["auto", "text", "none", "contain", "all", ...globalKeywords] as const;
export const userDragValues = ["auto", "element", "none", ...globalKeywords] as const;
export const willChangeValues = ["auto", "scroll", "contents", "transform", ...globalKeywords] as const;
export const containValues = ["none", "strict", "content", "size", "inline-size", "layout", "style", "paint", ...globalKeywords] as const;

// optimization
export const textRenderingValues = ["auto", "optimizeSpeed", "speed", "optimizeLegibility", "legibility", "geometricPrecision", "precision", ...globalKeywords] as const;
// No standard `font-smoothing` property exists, so global keywords are omitted —
// they would emit a bogus `font-smoothing: inherit`. Only the two vendor-pair utilities.
export const fontSmoothingValues = ["antialiased", "subpixel-antialiased"] as const;

// svgs
export const strokeWidthValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const strokeArrayValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const strokeOffsetValues = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
// W3C standard values only (no non-standard `auto`/`clip` aliases).
export const strokeLinecapValues = ["butt", "round", "square", ...globalKeywords] as const;
export const strokeLinejoinValues = ["miter", "round", "bevel", "arcs", "miter-clip", ...globalKeywords] as const;
// fill-rule / clip-rule share the same value set; paint-order combos beyond these use `[…]`.
export const fillRuleValues = ["nonzero", "evenodd", ...globalKeywords] as const;
export const paintOrderValues = ["normal", "fill", "stroke", "markers", ...globalKeywords] as const;
export const markerValues = ["none", ...globalKeywords] as const;
export const colorInterpolationFiltersValues = ["auto", "sRGB", "linearRGB", ...globalKeywords] as const;

// containment / container queries (definition side; `@container-*` handles querying)
export const containerTypeValues = ["normal", "size", "inline-size", ...globalKeywords] as const;

// P2 additions
export const directionValues = ["ltr", "rtl", ...globalKeywords] as const;
export const textAlignLastValues = ["auto", "start", "end", "left", "right", "center", "justify", ...globalKeywords] as const;
export const borderImageRepeatValues = ["stretch", "repeat", "round", "space", ...globalKeywords] as const;
export const textEmphasisStyleValues = ["none", "filled", "open", "dot", "circle", "double-circle", "triangle", "sesame", ...globalKeywords] as const;
export const textEmphasisPositionValues = ["over", "under", ...globalKeywords] as const;

// cutting-edge: scroll-driven animations, anchor positioning, misc
export const animationCompositionValues = ["replace", "add", "accumulate", ...globalKeywords] as const;
export const timelineAxisValues = ["block", "inline", "x", "y", ...globalKeywords] as const; // scroll-timeline-axis / view-timeline-axis
export const overflowAnchorValues = ["auto", "none", ...globalKeywords] as const;
export const blockEllipsisValues = ["no-ellipsis", "auto", ...globalKeywords] as const;
export const continueValues = ["auto", "discard", "collapse", ...globalKeywords] as const;
export const wrapFlowValues = ["auto", "both", "start", "end", "minimum", "maximum", "clear", ...globalKeywords] as const;
export const wrapThroughValues = ["wrap", "none", ...globalKeywords] as const;
export const pageValues = ["auto", ...globalKeywords] as const;
export const overlayValues = ["auto", "none", ...globalKeywords] as const;
export const anchorScopeValues = ["none", "all", ...globalKeywords] as const;
export const positionTryOrderValues = ["normal", "most-width", "most-height", "most-block-size", "most-inline-size", ...globalKeywords] as const;
export const positionVisibilityValues = ["always", "anchors-valid", "anchors-visible", "no-overflow", ...globalKeywords] as const;
export const minIntrinsicSizingValues = ["legacy", "zero-if-scroll", "zero-if-extrinsic", ...globalKeywords] as const;
export const interpolateSizeValues = ["numeric-only", "allow-keywords", ...globalKeywords] as const;
export const scrollMarkerGroupValues = ["none", "before", "after", "links", "tabs", ...globalKeywords] as const;
export const scrollTargetGroupValues = ["auto", "none", ...globalKeywords] as const;
export const scrollStartTargetValues = ["none", "auto", ...globalKeywords] as const;
export const scrollInitialTargetValues = ["none", "nearest", ...globalKeywords] as const;
export const caretAnimationValues = ["auto", "manual", ...globalKeywords] as const;
export const interactivityValues = ["auto", "inert", ...globalKeywords] as const;
export const interestDelayValues = ["normal", ...globalKeywords] as const;
export const navValues = ["auto", ...globalKeywords] as const;
export const windowDragValues = ["none", "move", ...globalKeywords] as const;
export const spatialNavigationContainValues = ["auto", "contain", ...globalKeywords] as const;
export const spatialNavigationActionValues = ["auto", "focus", "scroll", ...globalKeywords] as const;
export const spatialNavigationFunctionValues = ["normal", "grid", ...globalKeywords] as const;
export const dynamicRangeLimitValues = ["standard", "no-limit", "constrained", ...globalKeywords] as const;
export const viewTransitionGroupValues = ["normal", "contain", "nearest", ...globalKeywords] as const;
export const viewTransitionScopeValues = ["none", "all", ...globalKeywords] as const;
// `position-area` single keywords (CSS anchor positioning); two-keyword combinations go via `[…]`.
export const positionAreaValues = [
  "center",
  "top",
  "bottom",
  "left",
  "right",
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
  "y-start",
  "y-end",
  "span-y-start",
  "span-y-end",
  "block-start",
  "block-end",
  "span-block-start",
  "span-block-end",
  "inline-start",
  "inline-end",
  "span-inline-start",
  "span-inline-end",
] as const;
export const positionTryFallbackValues = ["none", "flip-block", "flip-inline", "flip-start", "flip-x", "flip-y", ...positionAreaValues, ...globalKeywords] as const;
export const positionTryValues = ["none", "flip-block", "flip-inline", "flip-start", "flip-x", "flip-y", ...positionAreaValues, "normal", "most-width", "most-height", "most-block-size", "most-inline-size", ...globalKeywords] as const;
export const caretShapeValues = ["auto", "bar", "block", "underscore", ...globalKeywords] as const;
export const printColorAdjustValues = ["economy", "exact", ...globalKeywords] as const;

// CSS Speech Level 1
export const speechBoundaryValues = ["none", "x-weak", "weak", "medium", "strong", "x-strong", ...globalKeywords] as const;
export const cueValues = ["none", ...globalKeywords] as const;
export const speakValues = ["auto", "never", "always", ...globalKeywords] as const;
export const speakAsValues = ["normal", "spell-out", "digits", "literal-punctuation", "no-punctuation", ...globalKeywords] as const;
export const voiceBalanceValues = ["left", "center", "right", "leftwards", "rightwards", ...globalKeywords] as const;
export const voiceDurationValues = ["auto", ...globalKeywords] as const;
export const voiceFamilyValues = ["preserve", "male", "female", "neutral", ...globalKeywords] as const;
export const voicePitchRangeValues = ["x-low", "low", "medium", "high", "x-high", ...globalKeywords] as const;
export const voiceRateValues = ["normal", "x-slow", "slow", "medium", "fast", "x-fast", ...globalKeywords] as const;
export const voiceStressValues = ["normal", "strong", "moderate", "none", "reduced", ...globalKeywords] as const;
export const voiceVolumeValues = ["silent", "x-soft", "soft", "medium", "loud", "x-loud", ...globalKeywords] as const;

// accessibility
export const forcedColorAdjustValues = ["auto", "none", "preserve-parent-color", ...globalKeywords] as const;
// `edge` is an alias for the standard `crisp-edges` (see optimization.ts valueMap).
export const imageRenderingValues = ["auto", "edge", "crisp-edges", "pixelated", "smooth", "high-quality", ...globalKeywords] as const;
export const screenReadersValues = ["only", "visible"] as const;
