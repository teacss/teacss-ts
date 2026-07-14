import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  TextDecorationLineDemo,
  TextDecorationSkipBoxDemo,
  TextDecorationSkipInkDemo,
  TextDecorationSkipSelfDemo,
  TextDecorationSkipSpacesDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisSkipDemo,
  TextEmphasisStyleDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextUnderlineOffsetDemo,
  TextUnderlinePositionDemo,
} from "./DecorationsDemo";

function coreExamples(html: string) {
  return html.slice(0, html.indexOf('data-token-reference="collapsed"'));
}

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("decoration demos", () => {
  it("teaches draft decoration values in the CSS contexts where they apply", () => {
    const skipBoxHtml = renderToStaticMarkup(<TextDecorationSkipBoxDemo />);
    const skipInkHtml = renderToStaticMarkup(<TextDecorationSkipInkDemo />);
    const skipSelfHtml = renderToStaticMarkup(<TextDecorationSkipSelfDemo />);
    const skipSpacesHtml = renderToStaticMarkup(<TextDecorationSkipSpacesDemo />);
    const underlinePositionHtml = renderToStaticMarkup(<TextUnderlinePositionDemo />);
    const emphasisSkipHtml = renderToStaticMarkup(<TextEmphasisSkipDemo />);

    expect(skipBoxHtml.includes('style="')).toEqual(false);
    expect(skipBoxHtml.includes("d:inline-block m-x:1x p-x:1x")).toEqual(true);
    expect(skipBoxHtml.includes("decoration-skip-box:all")).toEqual(true);
    expect(skipBoxHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(skipBoxHtml.includes('role="note"')).toEqual(true);
    expect(skipBoxHtml.includes('data-support-property="text-decoration-skip-box" data-support-value="all"')).toEqual(true);
    expect(skipBoxHtml.includes('data-support-property="text-decoration-skip-box" data-support-value="none"')).toEqual(true);
    expect(skipBoxHtml.includes('data-decoration-ancestor-sample="decoration-skip-box:all"')).toEqual(true);
    expect(skipBoxHtml.includes('data-decoration-target="decoration-skip-box:all"')).toEqual(true);
    expect(countOccurrences(skipBoxHtml, "Ancestor decoration crosses the target element; all limits the line to its content box.")).toEqual(1);
    expect(skipInkHtml.includes("decoration-skip-ink:auto")).toEqual(true);
    expect(skipSelfHtml.includes('data-decoration-ancestor-sample="decoration-skip-self:skip-underline"')).toEqual(true);
    expect(skipSelfHtml.includes('data-decoration-target="decoration-skip-self:skip-underline"')).toEqual(true);
    expect(countOccurrences(skipSelfHtml, "These values control decoration lines propagated from an ancestor, not lines created by the target itself.")).toEqual(1);
    expect(skipSpacesHtml.includes("decoration-skip-spaces:[start_end]")).toEqual(true);
    expect(skipSpacesHtml.includes("white-space:pre")).toEqual(true);
    expect(skipSpacesHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(underlinePositionHtml.includes("underline-position:[under_left]")).toEqual(true);
    expect(emphasisSkipHtml.includes("text-emphasis-skip:[spaces_punctuation]")).toEqual(true);
  });

  it("uses complete text-emphasis shorthand forms and full longhand prefixes", () => {
    const emphasisHtml = renderToStaticMarkup(<TextEmphasisDemo />);
    const emphasisExamples = coreExamples(emphasisHtml);
    const styleHtml = renderToStaticMarkup(<TextEmphasisStyleDemo />);
    const colorHtml = renderToStaticMarkup(<TextEmphasisColorDemo />);
    const positionHtml = renderToStaticMarkup(<TextEmphasisPositionDemo />);
    const skipHtml = renderToStaticMarkup(<TextEmphasisSkipDemo />);
    const allHtml = `${emphasisHtml}${styleHtml}${colorHtml}${positionHtml}${skipHtml}`;

    expect(emphasisHtml.includes('lang="ja" class="text-emphasis:filled ')).toEqual(true);
    expect(emphasisHtml.includes('data-decorations-core-token="text-emphasis"')).toEqual(false);
    expect(emphasisExamples.includes("text-emphasis:[filled_red]")).toEqual(true);
    expect(emphasisExamples.includes("text-emphasis:$value")).toEqual(true);
    expect(emphasisHtml.includes("text-emphasis:inherit")).toEqual(true);
    expect(emphasisHtml.includes("Applies the default filled emphasis marks using --color-emphasis")).toEqual(true);
    expect((emphasisHtml.match(/Applies the default filled emphasis marks using --color-emphasis/g) ?? []).length).toEqual(2);
    expect(styleHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500")).toEqual(true);
    expect(colorHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500")).toEqual(true);
    expect(positionHtml.includes("text-emphasis-style:filled text-emphasis-color:red-500 text-emphasis-position:over")).toEqual(true);
    expect(skipHtml.includes("text-emphasis-style:dot text-emphasis-skip:spaces")).toEqual(true);
    expect(/[>"'\s]emphasis-(?:style|color|position|skip):/.test(allHtml)).toEqual(false);
  });

  it("uses only complete text-stroke shorthand forms", () => {
    const html = renderToStaticMarkup(<TextStrokeDemo />);
    const examples = coreExamples(html);

    expect(html.includes('class="text-stroke:[1px_currentColor] font-size:[40px]')).toEqual(true);
    expect(html.includes('data-decorations-core-token="text-stroke"')).toEqual(false);
    expect(examples.includes("text-stroke:[2px_red]")).toEqual(true);
    expect(examples.includes("text-stroke:$value")).toEqual(true);
    expect(html.includes("text-stroke:inherit")).toEqual(true);
    expect((html.match(/Applies an explicit 1px glyph outline using the current text color\./g) ?? []).length).toEqual(1);
  });

  it("uses the fonts taxonomy for decorations core examples", () => {
    const lineHtml = coreExamples(renderToStaticMarkup(<TextDecorationLineDemo />));
    const emphasisHtml = coreExamples(renderToStaticMarkup(<TextEmphasisDemo />));
    const strokeHtml = coreExamples(renderToStaticMarkup(<TextStrokeDemo />));

    expect(lineHtml.includes('data-decorations-example-row=""')).toEqual(true);
    expect(lineHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(lineHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(lineHtml.includes(">decoration-line:underline</h4>")).toEqual(false);
    expect(lineHtml.includes('data-decorations-core-token="decoration-line:strikeline"')).toEqual(true);
    expect(lineHtml.indexOf('data-decorations-core-token="decoration-line:underline"') < lineHtml.indexOf(">Supported forms</h4>")).toEqual(true);
    expect(lineHtml.indexOf(">Supported forms</h4>") < lineHtml.indexOf('data-decorations-core-token="decoration-line:strikeline"')).toEqual(true);
    expect(lineHtml.includes('data-decorations-core-token="decoration-line:spelling-error"')).toEqual(true);
    expect(lineHtml.includes('data-decorations-core-token="decoration-line:grammar-error"')).toEqual(true);
    expect(lineHtml.includes('data-decorations-core-token="underline"')).toEqual(false);
    expect(lineHtml.includes('data-decorations-core-token="overline"')).toEqual(false);
    expect(lineHtml.includes('data-decorations-core-token="strikeline"')).toEqual(false);
    expect(lineHtml.includes('data-decorations-core-token="blinkline"')).toEqual(false);
    expect(lineHtml.includes('data-decorations-core-token="noneline"')).toEqual(false);
    expect(lineHtml.includes("Bare shorthands")).toEqual(false);
    expect(lineHtml.includes("Draws an underline decoration line.")).toEqual(true);
    expect(lineHtml.includes("The deprecated blink value may remain visually static because conforming browsers may ignore the blinking effect.")).toEqual(true);
    expect(emphasisHtml.includes(">CSS keywords</h4>")).toEqual(true);
    expect(emphasisHtml.includes(">Supported forms</h4>")).toEqual(true);
    expect(emphasisHtml.indexOf(">CSS keywords</h4>") < emphasisHtml.indexOf('data-decorations-core-token="text-emphasis:filled"')).toEqual(true);
    expect(emphasisHtml.indexOf('data-decorations-core-token="text-emphasis:filled"') < emphasisHtml.indexOf(">Supported forms</h4>")).toEqual(true);
    expect(strokeHtml.indexOf(">Supported forms</h4>") < strokeHtml.indexOf('data-decorations-core-token="text-stroke:[1px_currentColor]"')).toEqual(true);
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

  it("uses a vertical writing context for combined underline positions", () => {
    const html = renderToStaticMarkup(<TextUnderlinePositionDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("underline-position:[under_left] writing-mode:vertical-rl h:[140px]")).toEqual(true);
    expect(html.includes('lang="ja"')).toEqual(true);
    expect(html.includes("縦書きの下線位置")).toEqual(true);
  });

  it("uses accurate stroke sample copy", () => {
    const html = renderToStaticMarkup(<TextStrokeColorDemo />);

    expect(html.includes("text-stroke-color:teal-500")).toEqual(true);
    expect(html.includes(">TEAL<")).toEqual(true);
    expect(html.includes(">VIOLET<")).toEqual(false);
  });
});
