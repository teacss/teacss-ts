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
export const textOrientationValues = ["mixed", "upright", "sideways", "sideways-right"] as const;
export const textTransformValues = ["none", "uppercase", "lowercase", "capitalize", "full-width", "full-size-kana", "math-auto"] as const;
export const textOverflowValues = ["clip", "ellipsis"] as const;
export const textIndentValues = ["px", "2", "8", "16", "50%", "1/2", "[2em]", "[2em_hanging]", "[2em_each-line]", "$indent"] as const;
export const decorationLineValues = ["underline", "overline", "line-through", "blink", "spelling-error", "grammar-error", "none"] as const;
export const decorationStyleValues = ["solid", "double", "dotted", "dashed", "wavy"] as const;
export const decorationThicknessValues = ["auto", "from-font"] as const;
export const underlineOffsetValues = ["auto"] as const;
export const underlinePositionValues = ["auto", "under", "left", "right"] as const;
export const letterSpacingValues = ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x", "normal", "0.1em", "2px", "-0.05em", "1", "[0.1em]", "$letterSpacing"] as const;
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
// W3C `normal | break-all | keep-all | auto-phrase` + legacy `break-word`. Globals handled by the dynamic fallback.
export const wordBreakValues = ["normal", "break-all", "keep-all", "break-word", "auto-phrase", "manual"] as const;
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
