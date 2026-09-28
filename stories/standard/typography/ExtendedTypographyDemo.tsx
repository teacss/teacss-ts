import { SimpleTypographyDemo } from "./TypographyDemo";

const hyphenationComparisonText = "Extraordinary communication demonstrates automatic hyphenation in narrow editorial columns.";
const hyphenateLastComparisonText = `${hyphenationComparisonText} ${hyphenationComparisonText}`;

export function TextAlignAllDemo() {
  return (
    <SimpleTypographyDemo
      property="text-align-all"
      intro="Sets alignment for every line, including lines that normal text-align-last behavior may treat specially."
      note="Use this when all lines in a block should share one alignment model: logical, physical, center-flex, justified, or inherited."
      samples={[
        { label: "text-align-all:start", className: "text-align-all:start", children: "Start follows writing direction across every line.", layoutClassName: "w:[240px]" },
        { label: "text-align-all:center", className: "text-align-all:center", children: "Every line is center-flex inside the measure.", layoutClassName: "w:[240px]" },
        { label: "text-align-all:justify", className: "text-align-all:justify", children: "Justified copy spreads words across the full line measure.", layoutClassName: "w:[240px]" },
      ]}
      supportNote={{ value: "center", effect: "identical all-line alignment in every engine" }}
    />
  );
}

export function TextGroupAlignDemo() {
  return (
    <SimpleTypographyDemo
      property="text-group-align"
      intro="Aligns text as a group when the CSS Text group alignment model is available."
      note="Use none to disable group alignment, or side/center keywords when grouped inline content needs a shared edge."
      samples={[
        { label: "text-group-align:none", className: "text-group-align:none", children: "No group alignment is requested.", layoutClassName: "w:[240px]" },
        { label: "text-group-align:start", className: "text-group-align:start", children: "Group content aligns to the logical start side.", layoutClassName: "w:[240px]" },
        { label: "text-group-align:center", className: "text-group-align:center", children: "Group content aligns around the center.", layoutClassName: "w:[240px]" },
      ]}
      supportNote={{ value: "center", effect: "a guaranteed grouped-line alignment" }}
    />
  );
}

export function WhiteSpaceTrimDemo() {
  return (
    <SimpleTypographyDemo
      property="white-space-trim"
      intro="Trims whitespace before, after, or inside preserved white-space runs."
      note="Use discard-before/after for edge whitespace, discard-inner for internal preserved whitespace, and bracket syntax to combine trims."
      samples={[
        { label: "white-space-trim:none", className: "white-space:pre-wrap white-space-trim:none", children: "  leading and trailing spaces stay visible  ", layoutClassName: "w:[260px]" },
        { label: "white-space-trim:discard-before", className: "white-space:pre-wrap white-space-trim:discard-before", children: "  leading spaces are trim candidates", layoutClassName: "w:[260px]" },
        { label: "white-space-trim:[discard-before_discard-after]", className: "white-space:pre-wrap white-space-trim:[discard-before_discard-after]", children: "  both edges can trim  ", layoutClassName: "w:[260px]" },
      ]}
      supportNote={{ value: "discard-before", effect: "guaranteed live white-space trimming" }}
    />
  );
}

export function WrapBeforeDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-before"
      intro="Requests a soft wrap or avoids wrapping immediately before an inline box."
      note="Use avoid values to keep a boundary together, or line/flex values when a boundary should encourage wrapping."
      samples={[
        { label: "wrap-before:auto", className: "wrap-before:auto", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
        { label: "wrap-before:avoid", className: "wrap-before:avoid", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
        { label: "wrap-before:line", className: "wrap-before:line", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
      ]}
      supportNote={{ value: "avoid", effect: "a guaranteed wrap-before boundary" }}
    />
  );
}

export function WrapAfterDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-after"
      intro="Requests a soft wrap or avoids wrapping immediately after an inline box."
      note="Use avoid values to keep content together after this point, or line/flex values when a following wrap should be encouraged."
      samples={[
        { label: "wrap-after:auto", className: "wrap-after:auto", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
        { label: "wrap-after:avoid", className: "wrap-after:avoid", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
        { label: "wrap-after:line", className: "wrap-after:line", children: "target phrase", layoutClassName: "w:[230px]", target: "inline", before: "before boundary ", after: " after boundary" },
      ]}
      supportNote={{ value: "avoid", effect: "a guaranteed wrap-after boundary" }}
    />
  );
}

export function WrapInsideDemo() {
  return (
    <SimpleTypographyDemo
      property="wrap-inside"
      intro="Controls whether wrapping is allowed inside a selected inline region."
      note="Use avoid when a term, label, or short phrase should stay together if possible."
      samples={[
        { label: "wrap-inside:auto", className: "wrap-inside:auto", children: "target phrase may wrap", layoutClassName: "w:[220px]", target: "inline", before: "before boundary ", after: " after boundary" },
        { label: "wrap-inside:avoid", className: "wrap-inside:avoid", children: "target phrase may wrap", layoutClassName: "w:[220px]", target: "inline", before: "before boundary ", after: " after boundary" },
      ]}
      supportNote={{ value: "avoid", effect: "a guaranteed inline wrap-inside boundary" }}
    />
  );
}

export function TextAutospaceDemo() {
  return (
    <SimpleTypographyDemo
      property="text-autospace"
      intro="Controls automatic spacing inserted between scripts, ideographs, numbers, and punctuation."
      note="Use auto/normal for browser defaults, no-autospace to disable, or precise ideograph/punctuation categories for CJK typography."
      samples={[
        { label: "text-autospace:auto", className: "text-autospace:auto", children: "漢字ABC123、句読点", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-autospace:no-autospace", className: "text-autospace:no-autospace", children: "漢字ABC123、句読点", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-autospace:[ideograph-alpha_ideograph-numeric_replace]", className: "text-autospace:[ideograph-alpha_ideograph-numeric_replace]", children: "漢字ABC123", layoutClassName: "w:[260px]", lang: "ja" },
      ]}
      supportNote={{ value: "auto", effect: "guaranteed automatic script spacing" }}
    />
  );
}

export function TextSpacingDemo() {
  return (
    <SimpleTypographyDemo
      property="text-spacing"
      intro="Shorthand for CJK text spacing and trimming behavior."
      note="Use normal/auto for defaults, trim-* for punctuation spacing, and ideograph-* values when Latin or numeric runs meet ideographs."
      samples={[
        { label: "text-spacing:normal", className: "text-spacing:normal", children: "「漢字」ABC123、かな", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-spacing:trim-both", className: "text-spacing:trim-both", children: "「漢字」ABC123、かな", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-spacing:[trim-both_ideograph-alpha]", className: "text-spacing:[trim-both_ideograph-alpha]", children: "「漢字」ABC", layoutClassName: "w:[260px]", lang: "ja" },
      ]}
      supportNote={{ value: "normal", effect: "guaranteed CJK shorthand spacing" }}
    />
  );
}

export function TextSpacingTrimDemo() {
  return (
    <SimpleTypographyDemo
      property="text-spacing-trim"
      intro="Controls trimming around punctuation and spaces in CJK text spacing."
      note="Use space-* values to preserve spacing and trim-* values to compress punctuation edges."
      samples={[
        { label: "text-spacing-trim:space-all", className: "text-spacing-trim:space-all", children: "「漢字」、句読点の間隔。", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-spacing-trim:trim-start", className: "text-spacing-trim:trim-start", children: "「漢字」、句読点の間隔。", layoutClassName: "w:[260px]", lang: "ja" },
        { label: "text-spacing-trim:trim-both", className: "text-spacing-trim:trim-both", children: "「漢字」、句読点の間隔。", layoutClassName: "w:[260px]", lang: "ja" },
      ]}
      supportNote={{ value: "trim-both", effect: "guaranteed CJK punctuation trimming" }}
    />
  );
}

export function WordSpaceTransformDemo() {
  return (
    <SimpleTypographyDemo
      property="word-space-transform"
      intro="Transforms word spaces into script-aware spacing forms."
      note="Use space for normal spaces, ideographic-space for CJK spacing, and auto-phrase when phrase-aware spacing is available."
      samples={[
        { label: "word-space-transform:none", className: "word-space-transform:none", children: "漢字 語句 間隔", layoutClassName: "w:[240px]", lang: "ja" },
        { label: "word-space-transform:ideographic-space", className: "word-space-transform:ideographic-space", children: "漢字 語句 間隔", layoutClassName: "w:[240px]", lang: "ja" },
        { label: "word-space-transform:[ideographic-space_auto-phrase]", className: "word-space-transform:[ideographic-space_auto-phrase]", children: "漢字 語句 間隔", layoutClassName: "w:[240px]", lang: "ja" },
      ]}
      supportNote={{ value: "ideographic-space", effect: "guaranteed script-aware word-space transformation" }}
    />
  );
}

export function HyphenateLimitZoneDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-zone"
      intro="Sets the ragged-edge zone where hyphenation is allowed to improve line fit."
      note="Use numbers, percentages, lengths, arbitrary values, or CSS variables depending on how tightly the column should hyphenate."
      samples={[
        { label: "hyphenate-limit-zone:0", className: "hyphens:auto hyphenate-limit-zone:0", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-zone:25%", className: "hyphens:auto hyphenate-limit-zone:25%", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-zone:[4em]", className: "hyphens:auto hyphenate-limit-zone:[4em]", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
      ]}
      supportNote={{ value: "25%", effect: "guaranteed ragged-edge hyphenation limits" }}
    />
  );
}

export function HyphenateLimitCharsDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-chars"
      intro="Controls the minimum word length and before/after fragments allowed for hyphenation."
      note="Use auto for browser defaults, 0 to remove a numeric minimum, another integer for minimum word length, or bracket syntax for full before/after control."
      samples={[
        { label: "hyphenate-limit-chars:auto", className: "hyphens:auto hyphenate-limit-chars:auto", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-chars:0", className: "hyphens:auto hyphenate-limit-chars:0", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-chars:6", className: "hyphens:auto hyphenate-limit-chars:6", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-chars:[auto_3_4]", className: "hyphens:auto hyphenate-limit-chars:[auto_3_4]", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
      ]}
    />
  );
}

export function HyphenateLimitLinesDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-lines"
      intro="Limits how many consecutive lines may end with hyphenation."
      note="Use no-limit when consecutive hyphenation is acceptable, 0 to disallow consecutive hyphenated lines, or another integer to cap the ladder."
      samples={[
        { label: "hyphenate-limit-lines:no-limit", className: "hyphens:auto hyphenate-limit-lines:no-limit", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-lines:0", className: "hyphens:auto hyphenate-limit-lines:0", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
        { label: "hyphenate-limit-lines:2", className: "hyphens:auto hyphenate-limit-lines:2", children: hyphenationComparisonText, layoutClassName: "w:[150px]", lang: "en" },
      ]}
      supportNote={{ value: "2", effect: "guaranteed consecutive-line hyphenation limits" }}
    />
  );
}

export function HyphenateLimitLastDemo() {
  return (
    <SimpleTypographyDemo
      property="hyphenate-limit-last"
      intro="Controls whether text may hyphenate on the last line of an element or fragmentation boundary."
      note="none imposes no restriction; always protects the element's last full line and every internal column, page, or spread boundary; column protects column, page, and spread boundaries; page protects page and spread; spread protects spread only."
      samples={[
        { label: "hyphenate-limit-last:none", className: "hyphens:auto hyphenate-limit-last:none", children: hyphenateLastComparisonText, layoutClassName: "w:[300px] columns:2 gap-column:3x", lang: "en" },
        { label: "hyphenate-limit-last:always", className: "hyphens:auto hyphenate-limit-last:always", children: hyphenateLastComparisonText, layoutClassName: "w:[300px] columns:2 gap-column:3x", lang: "en" },
        { label: "hyphenate-limit-last:column", className: "hyphens:auto hyphenate-limit-last:column", children: hyphenateLastComparisonText, layoutClassName: "w:[300px] columns:2 gap-column:3x", lang: "en" },
      ]}
      supportNote={{ value: "always", effect: "guaranteed last-line hyphenation limits" }}
    />
  );
}

export function LinePaddingDemo() {
  return (
    <SimpleTypographyDemo
      property="line-padding"
      intro="Adds inline padding at line edges for line layout systems that support it."
      note="Use numbers, lengths, arbitrary values, or variables when line edge breathing room should be explicit."
      samples={[
        { label: "line-padding:0", className: "line-padding:0", children: "inline padding target", layoutClassName: "w:[220px]", lang: "en", target: "inline", before: "before [", after: "] after" },
        { label: "line-padding:2", className: "line-padding:2", children: "inline padding target", layoutClassName: "w:[220px]", lang: "en", target: "inline", before: "before [", after: "] after" },
        { label: "line-padding:0.5em", className: "line-padding:0.5em", children: "inline padding target", layoutClassName: "w:[220px]", lang: "en", target: "inline", before: "before [", after: "] after" },
      ]}
      supportNote={{ value: "0.5em", effect: "guaranteed line-edge padding" }}
    />
  );
}

export function UnicodeBidiDemo() {
  return (
    <SimpleTypographyDemo
      property="unicode-bidi"
      intro="Controls bidirectional text isolation and override behavior together with direction."
      note="Use isolate for embedded bidirectional runs, plaintext for user-generated text, and override values only when the glyph order must be forced."
      samples={[
        { label: "unicode-bidi:normal", className: "unicode-bidi:normal", children: "אבג 123", layoutClassName: "w:[240px]", lang: "he", target: "inline", before: "LTR before [", after: "] LTR after" },
        { label: "unicode-bidi:isolate direction:rtl", className: "unicode-bidi:isolate direction:rtl", children: "אבג 123", layoutClassName: "w:[240px]", lang: "he", target: "inline", before: "LTR before [", after: "] LTR after" },
        { label: "unicode-bidi:plaintext", className: "unicode-bidi:plaintext", children: "אבג 123", layoutClassName: "w:[240px]", lang: "he", target: "inline", before: "LTR before [", after: "] LTR after" },
      ]}
    />
  );
}

export function RubyPositionDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-position"
      intro="Places ruby annotations over, under, or between base text."
      note="Use over/under for common annotation placement and bracket syntax for combined alternation. The alternate under sample has two nested annotation levels: the first starts under and the next alternates over."
      samples={[
        {
          label: "ruby-position:over",
          className: "ruby-position:over",
          lang: "ja",
          children: (
            <ruby>
              漢<rt>かん</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-position:under",
          className: "ruby-position:under",
          lang: "ja",
          children: (
            <ruby>
              漢<rt>かん</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-position:[alternate_under]",
          className: "ruby-position:[alternate_under]",
          lang: "ja",
          children: (
            <ruby>
              <ruby>
                漢<rt>かん</rt>
              </ruby>
              <rt>文字</rt>
            </ruby>
          ),
        },
      ]}
      supportNote={{ value: "alternate under", effect: "guaranteed first-level under placement and alternation of additional annotation levels" }}
    />
  );
}

export function RubyAlignDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-align"
      intro="Aligns ruby annotations relative to their base text."
      note="Use start/center for short annotations and space-* values when ruby text should distribute across the base."
      samples={[
        {
          label: "ruby-align:start",
          className: "ruby-align:start",
          lang: "ja",
          children: (
            <ruby>
              東京<rt>とうきょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-align:center",
          className: "ruby-align:center",
          lang: "ja",
          children: (
            <ruby>
              東京<rt>とうきょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-align:space-between",
          className: "ruby-align:space-between",
          lang: "ja",
          children: (
            <ruby>
              東京<rt>とうきょう</rt>
            </ruby>
          ),
        },
      ]}
    />
  );
}

export function RubyMergeDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-merge"
      intro="Controls whether adjacent ruby annotations remain separate or merge across bases."
      note="Use separate for independent annotations, merge for shared annotation spans, and auto for browser behavior."
      samples={[
        {
          label: "ruby-merge:separate",
          className: "ruby-merge:separate",
          lang: "ja",
          children: (
            <ruby>
              東<rt>とう</rt>京<rt>きょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-merge:merge",
          className: "ruby-merge:merge",
          lang: "ja",
          children: (
            <ruby>
              東<rt>とう</rt>京<rt>きょう</rt>
            </ruby>
          ),
        },
        {
          label: "ruby-merge:auto",
          className: "ruby-merge:auto",
          lang: "ja",
          children: (
            <ruby>
              東<rt>とう</rt>京<rt>きょう</rt>
            </ruby>
          ),
        },
      ]}
      supportNote={{ value: "merge", effect: "guaranteed merged ruby annotation spacing" }}
    />
  );
}

export function RubyOverhangDemo() {
  return (
    <SimpleTypographyDemo
      property="ruby-overhang"
      intro="Controls whether ruby annotations may overhang adjacent text."
      note="Use auto for browser-managed overhang; spaces allows overhang only across adjacent spaces. Legacy alias for spaces: none remains available for compatibility."
      samples={[
        {
          label: "ruby-overhang:auto",
          className: "ruby-overhang:auto",
          lang: "ja",
          children: (
            <>
              前の文字
              <ruby>
                漢字<rt>かんじ</rt>
              </ruby>
              後の文字
            </>
          ),
        },
        {
          label: "ruby-overhang:spaces",
          className: "ruby-overhang:spaces",
          lang: "ja",
          children: (
            <>
              前の文字
              <ruby>
                漢字<rt>かんじ</rt>
              </ruby>
              後の文字
            </>
          ),
        },
        {
          label: "ruby-overhang:none",
          className: "ruby-overhang:none",
          lang: "ja",
          children: (
            <>
              前の文字
              <ruby>
                漢字<rt>かんじ</rt>
              </ruby>
              後の文字
            </>
          ),
        },
      ]}
      supportNote={{ value: "auto", effect: "guaranteed annotation overhang into neighboring text" }}
    />
  );
}
