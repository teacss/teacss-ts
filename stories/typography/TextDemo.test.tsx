import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  TextAlignDemo,
  TextColorDemo,
  TextDecorationLineDemo,
  TextDecorationSkipBoxDemo,
  TextDecorationSkipInkDemo,
  TextDecorationSkipSpacesDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisSkipDemo,
  TextEmphasisStyleDemo,
  TextIndentDemo,
  TextJustifyDemo,
  TextOrientationDemo,
  TextOverflowDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextTransformDemo,
  TextUnderlineOffsetDemo,
  TextUnderlinePositionDemo,
  TextWrapDemo,
  TextWrapModeDemo,
  TextWrapStyleDemo,
} from "./TextDemo";

function coreExamples(html: string) {
  return html.slice(0, html.indexOf('data-token-reference="collapsed"'));
}

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("text demos", () => {
  it("uses the fonts taxonomy for typography core examples", () => {
    const html = coreExamples(renderToStaticMarkup(<TextAlignDemo />));

    expect(countOccurrences(html, 'data-typography-example-row=""')).toEqual(1);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes(">text-align</h4>")).toEqual(false);
    expect(html.includes(">text-align:</code>")).toEqual(false);
    expect(html.includes('data-typography-core-token="text-align:left"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:center"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:right"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:justify"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:start"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:end"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:match-parent"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-align:justify-all"')).toEqual(true);
  });

  it("preserves authored section notes without restoring property headings", () => {
    const textAlignHtml = coreExamples(renderToStaticMarkup(<TextAlignDemo />));
    const textTransformHtml = coreExamples(renderToStaticMarkup(<TextTransformDemo />));
    const textWrapHtml = coreExamples(renderToStaticMarkup(<TextWrapDemo />));

    expect(countOccurrences(textAlignHtml, "justify spreads words so full lines touch both sides")).toEqual(1);
    expect(countOccurrences(textTransformHtml, "Use this for visual casing only: the DOM text stays the same")).toEqual(1);
    expect(countOccurrences(textWrapHtml, "wrap/nowrap decide whether soft line breaks are allowed")).toEqual(1);
    expect(textAlignHtml.includes(">text-align:</code>")).toEqual(false);
    expect(textTransformHtml.includes(">text-transform:</code>")).toEqual(false);
    expect(textWrapHtml.includes(">text-wrap:</code>")).toEqual(false);
  });

  it("keeps text-color core examples representative while documenting the full reference taxonomy", () => {
    const fullHtml = renderToStaticMarkup(<TextColorDemo />);
    const html = coreExamples(fullHtml);
    const cssKeywordIndex = fullHtml.indexOf('data-reference-group="css-color-keywords"');
    const supportedIndex = fullHtml.indexOf('data-reference-group="supported-forms"');
    const globalIndex = fullHtml.indexOf('data-reference-group="global-keywords"');
    const cssKeywordReference = fullHtml.slice(cssKeywordIndex, supportedIndex);
    const supportedReference = fullHtml.slice(supportedIndex, globalIndex);

    expect(html.includes(">Theme tokens</h4>")).toEqual(true);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes('data-typography-core-token="text-color:red-900"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-color:green-900"')).toEqual(true);
    expect(html.includes('data-typography-core-token="text-color:current"')).toEqual(true);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(countOccurrences(html, 'data-typography-core-token="text-color:')).toEqual(6);
    expect(fullHtml.includes("Representative theme tokens and CSS color keywords are shown here; the complete palette and keyword surface remains in Token reference.")).toEqual(true);
    expect(fullHtml.includes("Theme palette tokens, CSS color keywords, TeaCSS-supported forms, and global keywords for text-color.")).toEqual(true);
    expect(fullHtml.includes('data-reference-group="red"')).toEqual(true);
    expect(fullHtml.includes('data-reference-group="css-color-keywords"')).toEqual(true);
    expect(fullHtml.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(fullHtml.includes('data-reference-group="global-keywords"')).toEqual(true);
    expect(cssKeywordReference.includes("text-color:red-500/50")).toEqual(false);
    expect(supportedReference.includes("text-color:red-500/50")).toEqual(true);
  });

  it("classifies the text-indent px shortcut as a supported form", () => {
    const html = renderToStaticMarkup(<TextIndentDemo />);

    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.indexOf('data-reference-group="supported-forms"') < html.indexOf("text-indent:px")).toEqual(true);
  });

  it("uses real direction and parent contexts for text alignment", () => {
    const html = renderToStaticMarkup(<TextAlignDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes('data-text-sample="text-align:start"')).toEqual(true);
    expect(html.includes('data-text-sample="text-align:end"')).toEqual(true);
    expect(html.includes('dir="rtl"')).toEqual(true);
    expect(html.includes('class="text-align:right"><p class="text-align:match-parent')).toEqual(true);
    expect(html.includes("text-align:justify w:[220px] max-w:full")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes('role="note"')).toEqual(true);
    expect(html.includes('data-support-status="browser-gated"')).toEqual(true);
    expect(html.includes('data-support-property="text-align" data-support-value="match-parent"')).toEqual(true);
    expect(html.includes('data-support-property="text-align" data-support-value="justify-all"')).toEqual(true);
    expect(html.indexOf('data-support-value="justify-all"') < html.indexOf('data-text-sample="text-align:justify-all"')).toEqual(true);
    expect(html.includes("Uses an explicit CSS value for text-align")).toEqual(true);
    expect(html.includes("Reads text-align from a CSS variable")).toEqual(true);
  });

  it("contains nowrap and overflow examples inside responsive local measures", () => {
    const wrapHtml = renderToStaticMarkup(<TextWrapDemo />);
    const overflowHtml = renderToStaticMarkup(<TextOverflowDemo />);
    const modeHtml = renderToStaticMarkup(<TextWrapModeDemo />);

    expect(wrapHtml.includes('style="')).toEqual(false);
    expect(wrapHtml.includes("text-wrap:nowrap overflow:hidden text-overflow:clip w:[260px] max-w:full")).toEqual(true);
    expect(overflowHtml.includes('style="')).toEqual(false);
    expect(overflowHtml.includes("text-overflow:ellipsis w:[220px] max-w:full")).toEqual(true);
    expect(overflowHtml.includes("min-w:0 max-w:full overflow-x:auto grid-columns:[minmax(0,1fr)]")).toEqual(true);
    expect(modeHtml.includes('style="')).toEqual(false);
    expect(modeHtml.includes("text-wrap-mode:nowrap overflow:hidden text-overflow:clip w:[200px] max-w:full")).toEqual(true);
  });

  it("keeps indentation and draft decoration teaching honest", () => {
    const indentHtml = renderToStaticMarkup(<TextIndentDemo />);
    const skipBoxHtml = renderToStaticMarkup(<TextDecorationSkipBoxDemo />);
    const skipInkHtml = renderToStaticMarkup(<TextDecorationSkipInkDemo />);
    const skipSpacesHtml = renderToStaticMarkup(<TextDecorationSkipSpacesDemo />);
    const underlinePositionHtml = renderToStaticMarkup(<TextUnderlinePositionDemo />);
    const emphasisSkipHtml = renderToStaticMarkup(<TextEmphasisSkipDemo />);

    expect(indentHtml.includes('style="')).toEqual(false);
    expect(indentHtml.includes("text-indent:8 w:[280px] max-w:full")).toEqual(true);
    expect(indentHtml.includes("2rem first-line indent")).toEqual(true);
    expect(indentHtml.includes("Converts the TeaCSS fraction 1/2 to a 50% first-line indent")).toEqual(true);
    expect(indentHtml.includes("two character widths")).toEqual(false);
    expect(skipBoxHtml.includes('style="')).toEqual(false);
    expect(skipBoxHtml.includes("d:inline-block p-x:1x bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]")).toEqual(true);
    expect(skipBoxHtml.includes("decoration-skip-box:all")).toEqual(true);
    expect(skipBoxHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(skipBoxHtml.includes('role="note"')).toEqual(true);
    expect(skipBoxHtml.includes('data-support-property="text-decoration-skip-box" data-support-value="all"')).toEqual(true);
    expect(skipBoxHtml.includes('data-support-property="text-decoration-skip-box" data-support-value="none"')).toEqual(true);
    expect(skipInkHtml.includes("decoration-skip-ink:auto")).toEqual(true);
    expect(skipSpacesHtml.includes("decoration-skip-spaces:[start_end]")).toEqual(true);
    expect(skipSpacesHtml.includes("white-space:pre")).toEqual(true);
    expect(skipSpacesHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(underlinePositionHtml.includes("underline-position:[under_left]")).toEqual(true);
    expect(emphasisSkipHtml.includes("text-emphasis-skip:[spaces_punctuation]")).toEqual(true);
  });

  it("uses the bare text-emphasis default, complete shorthand forms, and full longhand prefixes", () => {
    const emphasisHtml = renderToStaticMarkup(<TextEmphasisDemo />);
    const emphasisExamples = coreExamples(emphasisHtml);
    const styleHtml = renderToStaticMarkup(<TextEmphasisStyleDemo />);
    const colorHtml = renderToStaticMarkup(<TextEmphasisColorDemo />);
    const positionHtml = renderToStaticMarkup(<TextEmphasisPositionDemo />);
    const skipHtml = renderToStaticMarkup(<TextEmphasisSkipDemo />);
    const allHtml = `${emphasisHtml}${styleHtml}${colorHtml}${positionHtml}${skipHtml}`;

    expect(emphasisHtml.includes('lang="ja" class="text-emphasis ')).toEqual(true);
    expect(emphasisExamples.includes("text-emphasis:[filled_red]")).toEqual(true);
    expect(emphasisExamples.includes("text-emphasis:$value")).toEqual(true);
    expect(emphasisHtml.includes("text-emphasis:inherit")).toEqual(true);
    expect(emphasisHtml.includes("Applies the default filled emphasis marks")).toEqual(true);
    expect((emphasisHtml.match(/Applies the default filled emphasis marks/g) ?? []).length).toEqual(2);
    expect(styleHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500")).toEqual(true);
    expect(colorHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500")).toEqual(true);
    expect(positionHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500 text-emphasis-position:over")).toEqual(true);
    expect(skipHtml.includes("text-emphasis-style:dot text-emphasis-skip:spaces")).toEqual(true);
    expect(/[>"'\s]emphasis-(?:style|color|position|skip):/.test(allHtml)).toEqual(false);
  });

  it("uses the bare text-stroke default and complete shorthand forms", () => {
    const html = renderToStaticMarkup(<TextStrokeDemo />);
    const examples = coreExamples(html);

    expect(html.includes('class="text-stroke font-size:[40px]')).toEqual(true);
    expect(examples.includes("text-stroke:[2px_red]")).toEqual(true);
    expect(examples.includes("text-stroke:$value")).toEqual(true);
    expect(html.includes("text-stroke:inherit")).toEqual(true);
    expect((html.match(/Applies the default 1px glyph outline using the current text color\./g) ?? []).length).toEqual(2);
  });

  it("uses the fonts taxonomy for decorations core examples", () => {
    const lineHtml = coreExamples(renderToStaticMarkup(<TextDecorationLineDemo />));
    const emphasisHtml = coreExamples(renderToStaticMarkup(<TextEmphasisDemo />));
    const strokeHtml = coreExamples(renderToStaticMarkup(<TextStrokeDemo />));

    expect(lineHtml.includes('data-decorations-example-row=""')).toEqual(true);
    expect(lineHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(lineHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(lineHtml.includes(">decoration-line:underline</h4>")).toEqual(false);
    expect(emphasisHtml.includes(">CSS keywords</h4>")).toEqual(false);
    expect(emphasisHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(emphasisHtml.indexOf(">Supported forms</h4>") < emphasisHtml.indexOf('data-decorations-core-token="text-emphasis"')).toEqual(true);
    expect(strokeHtml.indexOf(">Supported forms</h4>") < strokeHtml.indexOf('data-decorations-core-token="text-stroke"')).toEqual(true);
  });

  it("keeps every authored decoration measurement in Core examples and Token reference", () => {
    const thicknessHtml = renderToStaticMarkup(<TextDecorationThicknessDemo />);
    const offsetHtml = renderToStaticMarkup(<TextUnderlineOffsetDemo />);
    const thicknessCore = coreExamples(thicknessHtml);
    const offsetCore = coreExamples(offsetHtml);
    const thicknessReference = thicknessHtml.slice(thicknessHtml.indexOf('data-token-reference="collapsed"'));
    const offsetReference = offsetHtml.slice(offsetHtml.indexOf('data-token-reference="collapsed"'));

    expect(thicknessCore.includes('data-decorations-core-token="decoration-thickness:2"')).toEqual(true);
    expect(thicknessCore.includes('data-decorations-core-token="decoration-thickness:4"')).toEqual(true);
    expect(thicknessReference.includes("decoration-thickness:2")).toEqual(true);
    expect(thicknessReference.includes("decoration-thickness:4")).toEqual(true);
    expect(offsetCore.includes('data-decorations-core-token="underline-offset:2"')).toEqual(true);
    expect(offsetCore.includes('data-decorations-core-token="underline-offset:4"')).toEqual(true);
    expect(offsetReference.includes("underline-offset:2")).toEqual(true);
    expect(offsetReference.includes("underline-offset:4")).toEqual(true);
  });

  it("teaches emphasis with Japanese text and a real vertical position comparison", () => {
    const styleHtml = coreExamples(renderToStaticMarkup(<TextEmphasisStyleDemo />));
    const colorHtml = coreExamples(renderToStaticMarkup(<TextEmphasisColorDemo />));
    const positionHtml = coreExamples(renderToStaticMarkup(<TextEmphasisPositionDemo />));
    const skipHtml = coreExamples(renderToStaticMarkup(<TextEmphasisSkipDemo />));

    expect(styleHtml.includes('lang="ja"')).toEqual(true);
    expect(colorHtml.includes('lang="ja"')).toEqual(true);
    expect(positionHtml.includes('lang="ja"')).toEqual(true);
    expect(positionHtml.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(positionHtml.includes("text-emphasis-position:[over_right]")).toEqual(true);
    expect(skipHtml.includes('lang="ja"')).toEqual(true);
    expect(styleHtml.includes('data-decorations-generated-sample="text-emphasis-style:none"')).toEqual(true);
  });

  it("gives generated decoration keyword samples the context needed to show their effect", () => {
    const skipSpacesHtml = coreExamples(renderToStaticMarkup(<TextDecorationSkipSpacesDemo />));

    expect(/data-decorations-generated-sample="decoration-skip-spaces:start"[^>]*class="[^"]*decoration-line:underline/.test(skipSpacesHtml)).toEqual(true);
    expect(/data-decorations-generated-sample="decoration-skip-spaces:end"[^>]*class="[^"]*decoration-line:underline/.test(skipSpacesHtml)).toEqual(true);
  });

  it("labels every text-stroke page as a non-standard WebKit-prefixed surface", () => {
    const shorthandHtml = renderToStaticMarkup(<TextStrokeDemo />);
    const widthHtml = renderToStaticMarkup(<TextStrokeWidthDemo />);
    const colorHtml = renderToStaticMarkup(<TextStrokeColorDemo />);

    expect(shorthandHtml.includes("non-standard")).toEqual(true);
    expect(shorthandHtml.includes("-webkit-text-stroke")).toEqual(true);
    expect(widthHtml.includes("non-standard")).toEqual(true);
    expect(widthHtml.includes("-webkit-text-stroke-width")).toEqual(true);
    expect(colorHtml.includes("non-standard")).toEqual(true);
    expect(colorHtml.includes("-webkit-text-stroke-color")).toEqual(true);
  });

  it("uses TeaCSS layout contexts while retaining browser-gated advanced values", () => {
    const transformHtml = renderToStaticMarkup(<TextTransformDemo />);
    const underlineHtml = renderToStaticMarkup(<TextUnderlinePositionDemo />);
    const wrapStyleHtml = renderToStaticMarkup(<TextWrapStyleDemo />);

    expect(transformHtml.includes('style="')).toEqual(false);
    expect(transformHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(transformHtml.includes('data-support-property="text-transform" data-support-value="full-width"')).toEqual(true);
    expect(transformHtml.includes('data-support-property="text-transform" data-support-value="full-size-kana"')).toEqual(true);
    expect(/<p[^>]*data-text-sample="text-transform:full-width"[^>]*lang="ja"/.test(transformHtml)).toEqual(true);
    expect(/<p[^>]*data-text-sample="text-transform:full-size-kana"[^>]*lang="ja"/.test(transformHtml)).toEqual(true);
    expect(transformHtml.includes("日本語ABC123")).toEqual(true);
    expect(transformHtml.includes("Latin 123 kana")).toEqual(false);
    expect(transformHtml.indexOf('data-support-value="full-size-kana"') < transformHtml.indexOf('data-text-sample="text-transform:full-size-kana"')).toEqual(true);
    expect(transformHtml.includes("Uses an explicit CSS value for text-transform")).toEqual(true);
    expect(transformHtml.includes("Reads text-transform from a CSS variable")).toEqual(true);
    expect(underlineHtml.includes('style="')).toEqual(false);
    expect(underlineHtml.includes("underline-position:[under_left] writing-mode:vertical-rl h:[140px]")).toEqual(true);
    expect(underlineHtml.includes('lang="ja"')).toEqual(true);
    expect(underlineHtml.includes("縦書きの下線位置")).toEqual(true);
    expect(wrapStyleHtml.includes('style="')).toEqual(false);
    expect(wrapStyleHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(wrapStyleHtml.includes('data-support-property="text-wrap-style" data-support-value="pretty"')).toEqual(true);
    expect(wrapStyleHtml.includes("Reads text-wrap-style from a CSS variable")).toEqual(true);
  });

  it("labels browser-dependent text orientation samples with their language and exact support value", () => {
    const html = renderToStaticMarkup(<TextOrientationDemo />);
    const justifyHtml = renderToStaticMarkup(<TextJustifyDemo />);

    expect(html.includes("text-orientation:use-glyph-orientation")).toEqual(true);
    expect(html.includes('data-support-property="text-orientation" data-support-value="mixed"')).toEqual(true);
    expect(html.includes('data-support-property="text-orientation" data-support-value="upright"')).toEqual(true);
    expect(html.includes('data-support-property="text-orientation" data-support-value="use-glyph-orientation"')).toEqual(true);
    expect(html.includes('lang="ja"')).toEqual(true);
    expect(html.split("縦書きABC123").length - 1).toEqual(3);
    expect(html.includes("mixed 縦書き text")).toEqual(false);
    expect(html.includes('role="note"')).toEqual(true);
    expect(justifyHtml.includes('lang="en" class="text-align:justify text-justify:inter-word')).toEqual(true);
  });

  it("uses accessible light-background text colors and accurate stroke sample copy", () => {
    const colorHtml = renderToStaticMarkup(<TextColorDemo />);
    const strokeHtml = renderToStaticMarkup(<TextStrokeColorDemo />);

    expect(colorHtml.includes('class="text-color:red-900 ')).toEqual(true);
    expect(colorHtml.includes('class="text-color:green-900 ')).toEqual(true);
    expect(colorHtml.includes('class="text-color:red-500 ')).toEqual(false);
    expect(colorHtml.includes('class="text-color:green-600 ')).toEqual(false);
    expect(strokeHtml.includes("text-stroke-color:teal-500")).toEqual(true);
    expect(strokeHtml.includes(">TEAL<")).toEqual(true);
    expect(strokeHtml.includes(">VIOLET<")).toEqual(false);
  });
});
