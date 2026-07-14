import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HyphenateLimitLastDemo, HyphenateLimitZoneDemo, LinePaddingDemo, RubyAlignDemo, RubyMergeDemo, RubyOverhangDemo, RubyPositionDemo, TextAlignAllDemo, TextAutospaceDemo, TextSpacingTrimDemo, UnicodeBidiDemo, WordSpaceTransformDemo, WrapAfterDemo, WrapBeforeDemo, WrapInsideDemo } from "./ExtendedTypographyDemo";
import {
  BaselineSourceDemo,
  BlockStepAlignDemo,
  BlockStepDemo,
  BlockStepInsertDemo,
  BlockStepRoundDemo,
  BlockStepSizeDemo,
  DominantBaselineDemo,
  InitialLetterAlignDemo,
  InlineSizingDemo,
  LetterSpacingDemo,
  LineBreakDemo,
  LineFitEdgeDemo,
  LineGridDemo,
  LineHeightDemo,
  LineHeightStepDemo,
  OverflowWrapDemo,
  TabSizeDemo,
  TextBoxEdgeDemo,
  TextBoxTrimDemo,
  TextCombineUprightDemo,
  VerticalAlignDemo,
  WhiteSpaceCollapseDemo,
  WhiteSpaceDemo,
  WordBreakDemo,
  WordSpacingDemo,
} from "./TypographyDemo";
import { isSupportedTypographyForm, isThemeTypographyRow } from "./TypographyExamples";

function coreExamples(html: string) {
  return html.slice(0, html.indexOf('data-token-reference="collapsed"'));
}

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("typography demos", () => {
  it("groups complete keyword examples with the same taxonomy as fonts", () => {
    const html = coreExamples(renderToStaticMarkup(<WhiteSpaceDemo />));

    expect(countOccurrences(html, 'data-typography-example-row=""')).toEqual(1);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes(">white-space</h4>")).toEqual(false);
    expect(html.includes('data-typography-core-token="white-space:normal"')).toEqual(true);
    expect(html.includes('data-typography-core-token="white-space:nowrap"')).toEqual(true);
    expect(html.includes('data-typography-core-token="white-space:pre"')).toEqual(true);
    expect(html.includes('data-typography-core-token="white-space:pre-line"')).toEqual(true);
    expect(html.includes('data-typography-core-token="white-space:pre-wrap"')).toEqual(true);
    expect(html.includes('data-typography-core-token="white-space:break-spaces"')).toEqual(true);
  });

  it("lists every line-height theme token before every CSS keyword", () => {
    const html = coreExamples(renderToStaticMarkup(<LineHeightDemo />));

    expect(countOccurrences(html, 'data-typography-example-row=""')).toEqual(2);
    expect(html.indexOf(">Theme tokens</h4>") < html.indexOf(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:1x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:2x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:3x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:4x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:5x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:6x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:7x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:8x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:9x"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:none"')).toEqual(true);
    expect(html.includes('data-typography-core-token="line-height:normal"')).toEqual(true);
  });

  it("orders the complete token reference with the same taxonomy as fonts", () => {
    const html = renderToStaticMarkup(<LineHeightDemo />);
    const themeIndex = html.indexOf('data-reference-group="theme-tokens"');
    const keywordIndex = html.indexOf('data-reference-group="css-keywords"');
    const supportedIndex = html.indexOf('data-reference-group="supported-forms"');
    const globalIndex = html.indexOf('data-reference-group="global-keywords"');

    expect(themeIndex < keywordIndex).toEqual(true);
    expect(keywordIndex < supportedIndex).toEqual(true);
    expect(supportedIndex < globalIndex).toEqual(true);
    expect(html.includes("line-height:1x")).toEqual(true);
    expect(html.includes("line-height:normal")).toEqual(true);
    expect(html.includes("line-height:$lineHeight")).toEqual(true);
    expect(html.includes("line-height:inherit")).toEqual(true);
  });

  it("completes extended typography keywords through the shared wrapper", () => {
    const html = coreExamples(renderToStaticMarkup(<TextAlignAllDemo />));

    expect(countOccurrences(html, 'data-typography-example-row=""')).toEqual(1);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:start"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:end"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:left"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:right"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:center"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:justify"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align-all:match-parent"')).toEqual(true);
  });

  it("classifies the block-step default and complete shorthand values as supported forms", () => {
    const html = renderToStaticMarkup(<BlockStepDemo />);
    const examples = coreExamples(html);

    expect(examples.includes(">Supported forms</h4>")).toEqual(true);
    expect(examples.includes(">CSS keywords</h4>")).toEqual(false);
    expect(examples.includes('data-typography-core-token="block-step"')).toEqual(true);
    expect(examples.includes('data-typography-core-token="block-step:[24px_padding-box_start_nearest]"')).toEqual(true);
    expect(examples.includes('data-typography-core-token="block-step:$value"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="css-keywords"')).toEqual(false);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
  });

  it("keeps palette opacity modifiers in supported forms only", () => {
    const row = {
      className: "text-color:red-500/50",
      css: "color: color-mix(in srgb, var(--color-red-500) 50%, transparent);",
      guidance: null,
      value: "red-500/50",
    };

    expect(isThemeTypographyRow(row)).toEqual(false);
    expect(isSupportedTypographyForm(row)).toEqual(true);
  });

  it("styles text measures and sample layout with TeaCSS classes", () => {
    const html = renderToStaticMarkup(<WhiteSpaceDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("white-space:nowrap overflow:hidden w:[180px] max-w:full")).toEqual(true);
    expect(html.includes("d:flex flex-wrap:wrap gap:2x align-items:start gap:3x")).toEqual(true);
    expect(html.includes('class="min-w:0 max-w:full"><div class="d:flex flex-wrap:wrap')).toEqual(true);
  });

  it("describes supported value forms before property keyword guidance", () => {
    const whiteSpaceHtml = renderToStaticMarkup(<WhiteSpaceDemo />);
    const whiteSpaceCollapseHtml = renderToStaticMarkup(<WhiteSpaceCollapseDemo />);
    const wordBreakHtml = renderToStaticMarkup(<WordBreakDemo />);
    const tabSizeHtml = renderToStaticMarkup(<TabSizeDemo />);
    const letterSpacingHtml = renderToStaticMarkup(<LetterSpacingDemo />);
    const wordSpacingHtml = renderToStaticMarkup(<WordSpacingDemo />);
    const lineHeightHtml = renderToStaticMarkup(<LineHeightDemo />);
    const verticalAlignHtml = renderToStaticMarkup(<VerticalAlignDemo />);

    expect(whiteSpaceHtml.includes("Uses an explicit CSS value for white-space")).toEqual(true);
    expect(whiteSpaceHtml.includes("Reads white-space from a CSS variable")).toEqual(true);
    expect(whiteSpaceHtml.includes("Uses the parent element&#x27;s white-space value")).toEqual(true);
    expect(whiteSpaceCollapseHtml.includes("Removes the authored whitespace")).toEqual(true);
    expect(wordBreakHtml.includes("Reads word-break from a CSS variable")).toEqual(true);
    expect(tabSizeHtml.includes("Sets each tab to an explicit 4px length")).toEqual(true);
    expect(letterSpacingHtml.includes("letter-spacing theme token 2x")).toEqual(true);
    expect(letterSpacingHtml.includes("base spacing value by 1 for letter spacing")).toEqual(true);
    expect(letterSpacingHtml.includes("explicit CSS value 0.1em")).toEqual(true);
    expect(wordSpacingHtml.includes("explicit CSS value 50%")).toEqual(true);
    expect(lineHeightHtml.includes("unitless CSS line-height 1.5")).toEqual(true);
    expect(lineHeightHtml.includes("explicit CSS value 24px")).toEqual(true);
    expect(verticalAlignHtml.includes("explicit CSS value -0.2em")).toEqual(true);
  });

  it("keeps legacy word-breaking spellings out of core examples", () => {
    const wordBreakHtml = renderToStaticMarkup(<WordBreakDemo />);
    const overflowWrapHtml = renderToStaticMarkup(<OverflowWrapDemo />);
    const wordBreakExamples = coreExamples(wordBreakHtml);
    const overflowWrapExamples = coreExamples(overflowWrapHtml);

    expect(wordBreakExamples.includes('data-typography-core-token="word-break:all"')).toEqual(false);
    expect(wordBreakExamples.includes('data-typography-core-token="word-break:keep"')).toEqual(false);
    expect(overflowWrapExamples.includes('data-typography-core-token="overflow-wrap:break"')).toEqual(false);
    expect(wordBreakHtml.includes("Compatibility aliases")).toEqual(true);
    expect(wordBreakHtml.includes("Prefer word-break:break-all.")).toEqual(true);
    expect(overflowWrapHtml.includes("Prefer overflow-wrap:break-word.")).toEqual(true);
  });

  it("styles rhythm samples with inspectable TeaCSS background utilities", () => {
    const html = renderToStaticMarkup(<LineGridDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("bg-image:[linear-gradient(to_bottom,transparent_23px,color-mix(in_oklab,currentColor_24%,transparent)_24px)]")).toEqual(true);
    expect(html.includes("bg-size:[100%_24px]")).toEqual(true);
    expect(html.includes('data-line-grid-source="create" class="line-grid:create"')).toEqual(true);
    expect(html.indexOf('data-line-grid-source="create"') < html.indexOf("line-grid:match-parent line-height:4x")).toEqual(true);
  });

  it("applies block-step controls to the visible bordered block", () => {
    const insertHtml = renderToStaticMarkup(<BlockStepInsertDemo />);
    const alignHtml = renderToStaticMarkup(<BlockStepAlignDemo />);
    const roundHtml = renderToStaticMarkup(<BlockStepRoundDemo />);

    expect(insertHtml.includes('data-block-step-target="block-step-insert:margin-box" class="block-step-size:6 block-step-insert:margin-box border-width:1')).toEqual(true);
    expect(alignHtml.includes('data-block-step-target="block-step-align:center" class="block-step-size:6 block-step-align:center border-width:1')).toEqual(true);
    expect(roundHtml.includes('data-block-step-target="block-step-round:nearest" class="block-step-size:6 block-step-round:nearest border-width:1')).toEqual(true);
  });

  it("teaches the block-step default and complete shorthand value forms", () => {
    const html = renderToStaticMarkup(<BlockStepDemo />);

    expect(html.includes('data-block-step-target="block-step" class="block-step border-width:1')).toEqual(true);
    expect(html.includes("The bare class emits block-step:1lh.")).toEqual(true);
    expect(html.includes("Applies the TeaCSS project default 1lh block rhythm step, matching one computed line height.")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;block-step&quot;, &quot;1lh&quot;)")).toEqual(true);
    expect(html.includes("block-step:none")).toEqual(false);
    expect(html.includes("block-step:6")).toEqual(false);
    expect(html.includes('data-block-step-target="block-step:[24px_padding-box_start_nearest]" class="block-step:[24px_padding-box_start_nearest] border-width:1')).toEqual(true);
    expect(html.includes('data-block-step-target="block-step:$value" class="block-step:$value border-width:1')).toEqual(true);
  });

  it("keeps baseline target properties free from inline typography overrides", () => {
    const verticalAlignHtml = renderToStaticMarkup(<VerticalAlignDemo />);
    const svgBaselineHtml = renderToStaticMarkup(<DominantBaselineDemo />);

    expect(verticalAlignHtml.includes('style="')).toEqual(false);
    expect(verticalAlignHtml.includes("vertical-align:super d:inline-block bg-color:[#0f766e]")).toEqual(true);
    expect(svgBaselineHtml.includes('style="')).toEqual(false);
    expect(svgBaselineHtml.includes("dominant-baseline:central font-size:[28px] fill-color:current font-weight:7x")).toEqual(true);
  });

  it("uses a fixed inline metric surface for line-fit-edge", () => {
    const html = renderToStaticMarkup(<LineFitEdgeDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes('data-inline-metric-target="line-fit-edge:leading" class="line-fit-edge:leading d:inline')).toEqual(true);
  });

  it("renders extended typography widths as responsive TeaCSS utilities", () => {
    const alignmentHtml = renderToStaticMarkup(<TextAlignAllDemo />);
    const hyphenationHtml = renderToStaticMarkup(<HyphenateLimitZoneDemo />);

    expect(alignmentHtml.includes('style="')).toEqual(false);
    expect(alignmentHtml.includes("text-align-all:center w:[240px]")).toEqual(true);
    expect(hyphenationHtml.includes('style="')).toEqual(false);
    expect(hyphenationHtml.includes("hyphenate-limit-zone:25% w:[150px]")).toEqual(true);
  });

  it("renders shared browser notes and a CSS support result for each labeled sample", () => {
    const lineGridHtml = renderToStaticMarkup(<LineGridDemo />);
    const alignmentHtml = renderToStaticMarkup(<TextAlignAllDemo />);

    expect(lineGridHtml.includes('role="note" data-support="browser-gated"')).toEqual(true);
    expect(lineGridHtml.includes('data-support-property="line-grid" data-support-value="create"')).toEqual(true);
    expect(alignmentHtml.includes('role="note" data-support="browser-gated"')).toEqual(true);
    expect(alignmentHtml.includes('data-support-property="text-align-all" data-support-value="center"')).toEqual(true);
  });

  it("puts baseline-source on a multiline inline-block inside a baseline context", () => {
    const html = renderToStaticMarkup(<BaselineSourceDemo />);

    expect(html.includes('data-baseline-source-context="baseline-source:first"')).toEqual(true);
    expect(html.includes('data-baseline-source-target="baseline-source:first" class="baseline-source:first d:inline-block')).toEqual(true);
    expect(html.includes('data-support-property="baseline-source" data-support-value="first"')).toEqual(true);
  });

  it("keeps text metric targets free from frame padding and uses a visible inline sizing target", () => {
    const trimHtml = renderToStaticMarkup(<TextBoxTrimDemo />);
    const edgeHtml = renderToStaticMarkup(<TextBoxEdgeDemo />);
    const inlineSizingHtml = renderToStaticMarkup(<InlineSizingDemo />);
    const trimTarget = trimHtml.match(/<p data-text-metric-target="text-box-trim:trim-start"[^>]*>/)?.[0];
    const edgeTarget = edgeHtml.match(/<p data-text-metric-target="text-box-edge:text"[^>]*>/)?.[0];

    expect(trimTarget?.includes("p:3x")).toEqual(false);
    expect(trimTarget?.includes("border-width:")).toEqual(false);
    expect(trimTarget?.includes("data-support")).toEqual(false);
    expect(edgeTarget?.includes("p:3x")).toEqual(false);
    expect(edgeTarget?.includes("border-width:")).toEqual(false);
    expect(edgeTarget?.includes("data-support")).toEqual(false);
    expect(inlineSizingHtml.includes('data-inline-sizing-target="inline-sizing:stretch" class="inline-sizing:stretch d:inline')).toEqual(true);
  });

  it("uses identical fixed-font metric samples and explains TeaCSS rhythm conversions", () => {
    const lineFitHtml = renderToStaticMarkup(<LineFitEdgeDemo />);
    const blockStepHtml = renderToStaticMarkup(<BlockStepSizeDemo />);
    const lineHeightStepHtml = renderToStaticMarkup(<LineHeightStepDemo />);

    expect(lineFitHtml.split("Ágypq").length - 1).toEqual(3);
    expect(lineFitHtml.includes("font-family:sans font-size:[32px] line-height:[48px]")).toEqual(true);
    expect(blockStepHtml.includes("block-step-size:6 rounds the outer height to a 1.5rem rhythm step")).toEqual(true);
    expect(blockStepHtml.includes("there is no positive step interval for block-height rounding")).toEqual(true);
    expect(lineHeightStepHtml.includes("line-height-step:6 rounds each line box to a 1.5rem rhythm step")).toEqual(true);
  });

  it("adds explicit language context to language-sensitive line breaking", () => {
    const wordBreakHtml = renderToStaticMarkup(<WordBreakDemo />);
    const lineBreakHtml = renderToStaticMarkup(<LineBreakDemo />);
    const hyphenationHtml = renderToStaticMarkup(<HyphenateLimitZoneDemo />);
    const initialLetterHtml = renderToStaticMarkup(<InitialLetterAlignDemo />);

    expect(wordBreakHtml.includes('lang="ko"')).toEqual(true);
    expect(/<p class="word-break:keep-all[^"]*" lang="ko">/.test(wordBreakHtml)).toEqual(true);
    expect(wordBreakHtml.includes("한국어 문장의 줄바꿈을 유지합니다")).toEqual(true);
    expect(wordBreakHtml.includes('lang="ja"')).toEqual(true);
    expect(lineBreakHtml.includes('lang="ja"')).toEqual(true);
    expect(hyphenationHtml.includes('lang="en"')).toEqual(true);
    expect(initialLetterHtml.includes("形に合わせて和文の頭文字を配置します")).toEqual(true);
  });

  it("preserves authored comparison context while grouping core examples", () => {
    const lineBreakHtml = coreExamples(renderToStaticMarkup(<LineBreakDemo />));
    const overflowWrapHtml = coreExamples(renderToStaticMarkup(<OverflowWrapDemo />));
    const comparisonStart = overflowWrapHtml.indexOf('data-min-content-comparison="overflow-wrap"');
    const comparisonEnd = overflowWrapHtml.indexOf('data-support="comparison-context"', comparisonStart);
    const minContentComparison = overflowWrapHtml.slice(comparisonStart, comparisonEnd);

    expect(countOccurrences(lineBreakHtml, 'data-support="comparison-context"')).toEqual(1);
    expect(lineBreakHtml.includes("Comparison context: loose and strict use identical punctuation-heavy CJK copy")).toEqual(true);
    expect(countOccurrences(overflowWrapHtml, 'data-min-content-comparison="overflow-wrap"')).toEqual(1);
    expect(countOccurrences(overflowWrapHtml, 'data-support="comparison-context"')).toEqual(1);
    expect(minContentComparison.includes("overflow-wrap:break-word min-content")).toEqual(true);
    expect(minContentComparison.includes("overflow-wrap:anywhere min-content")).toEqual(true);
  });

  it("keeps Japanese typography samples in Japanese language context", () => {
    const autospaceHtml = renderToStaticMarkup(<TextAutospaceDemo />);
    const spacingTrimHtml = renderToStaticMarkup(<TextSpacingTrimDemo />);
    const wordSpaceHtml = renderToStaticMarkup(<WordSpaceTransformDemo />);
    const rubyAlignHtml = renderToStaticMarkup(<RubyAlignDemo />);

    expect(autospaceHtml.includes("漢字ABC123、句読点")).toEqual(true);
    expect(autospaceHtml.includes("漢字ABC123、punctuation")).toEqual(false);
    expect(spacingTrimHtml.includes("「漢字」、句読点の間隔。")).toEqual(true);
    expect(wordSpaceHtml.includes("漢字 語句 間隔")).toEqual(true);
    expect(wordSpaceHtml.includes("漢字 word spacing")).toEqual(false);
    expect(rubyAlignHtml.includes("東京<rt>とうきょう</rt>")).toEqual(true);
    expect(rubyAlignHtml.includes("<rt>Tokyo</rt>")).toEqual(false);
  });

  it("teaches the complete text-combine-upright keyword grammar", () => {
    const html = renderToStaticMarkup(<TextCombineUprightDemo />);

    expect(html.includes('data-typography-core-token="text-combine-upright:digits"')).toEqual(true);
    expect(html.includes('data-support-property="text-combine-upright" data-support-value="digits"')).toEqual(true);
  });

  it("puts wrap controls on inline targets with surrounding boundary text", () => {
    const beforeHtml = renderToStaticMarkup(<WrapBeforeDemo />);
    const afterHtml = renderToStaticMarkup(<WrapAfterDemo />);
    const insideHtml = renderToStaticMarkup(<WrapInsideDemo />);

    expect(beforeHtml.includes('data-inline-typography-target="wrap-before:avoid" class="wrap-before:avoid"')).toEqual(true);
    expect(beforeHtml.includes('data-inline-typography-context="wrap-before:avoid"')).toEqual(true);
    expect(afterHtml.includes('data-inline-typography-target="wrap-after:avoid" class="wrap-after:avoid"')).toEqual(true);
    expect(insideHtml.includes('data-inline-typography-target="wrap-inside:avoid" class="wrap-inside:avoid"')).toEqual(true);
  });

  it("puts line-padding on an inline target with visible edge context", () => {
    const html = renderToStaticMarkup(<LinePaddingDemo />);

    expect(html.includes('data-inline-typography-context="line-padding:0.5em"')).toEqual(true);
    expect(html.includes('data-inline-typography-target="line-padding:0.5em" class="line-padding:0.5em" lang="en"')).toEqual(true);
    expect(html.includes("before [<span")).toEqual(true);
    expect(html.includes("</span>] after")).toEqual(true);
  });

  it("teaches the correct last-line hyphenation semantics with live support metadata", () => {
    const html = renderToStaticMarkup(<HyphenateLimitLastDemo />);

    expect(html.includes("none imposes no restriction")).toEqual(true);
    expect(html.includes("always protects the element&#x27;s last full line and every internal column, page, or spread boundary")).toEqual(true);
    expect(html.includes("column protects column, page, and spread boundaries; page protects page and spread; spread protects spread only")).toEqual(true);
    expect(html.includes("hyphenate-limit-last:always")).toEqual(true);
    expect(html.includes("hyphenate-limit-last:column w:[300px] columns:2 gap-column:3x")).toEqual(true);
    expect(html.includes('data-support-property="hyphenate-limit-last" data-support-value="always"')).toEqual(true);
    expect(html.includes('lang="en"')).toEqual(true);
  });

  it("gives bidi and ruby controls the surrounding structure they need", () => {
    const bidiHtml = renderToStaticMarkup(<UnicodeBidiDemo />);
    const mergeHtml = renderToStaticMarkup(<RubyMergeDemo />);
    const overhangHtml = renderToStaticMarkup(<RubyOverhangDemo />);
    const positionHtml = renderToStaticMarkup(<RubyPositionDemo />);
    const bidiContext = bidiHtml.match(/<p data-inline-typography-context="unicode-bidi:isolate direction:rtl"[^>]*>/)?.[0];
    const bidiTarget = bidiHtml.match(/<span data-inline-typography-target="unicode-bidi:isolate direction:rtl"[^>]*>/)?.[0];

    expect(bidiHtml.includes('data-inline-typography-context="unicode-bidi:isolate direction:rtl"')).toEqual(true);
    expect(bidiHtml.includes('data-inline-typography-target="unicode-bidi:isolate direction:rtl" class="unicode-bidi:isolate direction:rtl"')).toEqual(true);
    expect(bidiContext?.includes('lang="he"')).toEqual(false);
    expect(bidiTarget?.includes('lang="he"')).toEqual(true);
    expect(mergeHtml.includes('lang="ja"')).toEqual(true);
    expect(mergeHtml.includes("東<rt>とう</rt>京<rt>きょう</rt>")).toEqual(true);
    expect(overhangHtml.includes("前の文字<ruby>漢字<rt>かんじ</rt></ruby>後の文字")).toEqual(true);
    expect(overhangHtml.includes("allows overhang only across adjacent spaces")).toEqual(true);
    expect(overhangHtml.includes('data-typography-core-token="ruby-overhang:spaces"')).toEqual(true);
    expect(overhangHtml.includes("Legacy alias for spaces")).toEqual(true);
    expect(positionHtml.includes("漢<rt>かん</rt>")).toEqual(true);
    expect(positionHtml.includes("two nested annotation levels")).toEqual(true);
    expect(positionHtml.includes("<ruby><ruby>漢<rt>かん</rt></ruby><rt>文字</rt></ruby>")).toEqual(true);
    expect(positionHtml.includes('data-support-property="ruby-position" data-support-value="alternate under"')).toEqual(true);
  });
});
