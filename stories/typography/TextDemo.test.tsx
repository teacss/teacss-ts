import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TextAlignDemo, TextDecorationSkipBoxDemo, TextDecorationSkipInkDemo, TextDecorationSkipSpacesDemo, TextEmphasisSkipDemo, TextIndentDemo, TextOverflowDemo, TextTransformDemo, TextUnderlinePositionDemo, TextWrapDemo, TextWrapModeDemo, TextWrapStyleDemo } from "./TextDemo";

describe("text demos", () => {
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
    expect(indentHtml.includes("two character widths")).toEqual(false);
    expect(skipBoxHtml.includes('style="')).toEqual(false);
    expect(skipBoxHtml.includes("d:inline-block p-x:1x bg-color:[color-mix(in_oklab,currentColor_12%,transparent)]")).toEqual(true);
    expect(skipBoxHtml.includes("decoration-skip-box:all")).toEqual(true);
    expect(skipBoxHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(skipInkHtml.includes("decoration-skip-ink:auto")).toEqual(true);
    expect(skipSpacesHtml.includes("decoration-skip-spaces:[start_end]")).toEqual(true);
    expect(skipSpacesHtml.includes("white-space:pre")).toEqual(true);
    expect(skipSpacesHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(underlinePositionHtml.includes("underline-position:[under_left]")).toEqual(true);
    expect(emphasisSkipHtml.includes("emphasis-skip:[spaces_punctuation]")).toEqual(true);
  });

  it("uses TeaCSS layout contexts while retaining browser-gated advanced values", () => {
    const transformHtml = renderToStaticMarkup(<TextTransformDemo />);
    const underlineHtml = renderToStaticMarkup(<TextUnderlinePositionDemo />);
    const wrapStyleHtml = renderToStaticMarkup(<TextWrapStyleDemo />);

    expect(transformHtml.includes('style="')).toEqual(false);
    expect(transformHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(underlineHtml.includes('style="')).toEqual(false);
    expect(underlineHtml.includes("underline-position:[under_left] writing-mode:vertical-rl h:[140px]")).toEqual(true);
    expect(wrapStyleHtml.includes('style="')).toEqual(false);
    expect(wrapStyleHtml.includes('data-support="browser-gated"')).toEqual(true);
  });
});
