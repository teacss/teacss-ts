import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  TextAlignDemo,
  TextAlignLastDemo,
  TextColorDemo,
  TextDecorationColorDemo,
  TextDecorationLineDemo,
  TextDecorationSkipInkDemo,
  TextDecorationStyleDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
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
  TextWrapDemo,
  TextWrapModeDemo,
  TextWrapStyleDemo,
} from "./TextDemo";

const textTable = { ...tables.paragraphs, ...tables.textflow, ...tables.characters, ...tables.overflows, ...tables.decorations, ...tables.writing } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => textTable[property]?.map((row) => row.class) ?? [];
const dataTokenMarkup = (token: string) => `data-token="${token.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`;

const beginnerTextDemos: [string, ComponentType][] = [
  ["text-align", TextAlignDemo],
  ["text-align-last", TextAlignLastDemo],
  ["text-indent", TextIndentDemo],
  ["text-transform", TextTransformDemo],
  ["text-wrap", TextWrapDemo],
  ["text-wrap-mode", TextWrapModeDemo],
  ["text-wrap-style", TextWrapStyleDemo],
  ["text-justify", TextJustifyDemo],
  ["text-overflow", TextOverflowDemo],
  ["text-color", TextColorDemo],
  ["text-orientation", TextOrientationDemo],
  ["text-decoration-line", TextDecorationLineDemo],
  ["text-decoration-style", TextDecorationStyleDemo],
  ["text-decoration-color", TextDecorationColorDemo],
  ["text-decoration-thickness", TextDecorationThicknessDemo],
  ["text-underline-offset", TextUnderlineOffsetDemo],
  ["text-decoration-skip-ink", TextDecorationSkipInkDemo],
  ["text-emphasis-style", TextEmphasisStyleDemo],
  ["text-emphasis-position", TextEmphasisPositionDemo],
  ["text-emphasis-color", TextEmphasisColorDemo],
  ["text-emphasis", TextEmphasisDemo],
  ["text-stroke-width", TextStrokeWidthDemo],
  ["text-stroke-color", TextStrokeColorDemo],
  ["text-stroke", TextStrokeDemo],
];

test.each(beginnerTextDemos)("%s demo renders every generated token as a visible example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(dataTokenMarkup(token));
});

test.each(beginnerTextDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(dataTokenMarkup(token)));

  expect(missingTokens).toEqual([]);
});

test("text demos mark unsupported visual rows as browser-gated references", () => {
  const html = renderToStaticMarkup(
    <>
      <TextAlignDemo />
      <TextTransformDemo />
    </>,
  );

  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
  expect(html).toContain("justify-all");
  expect(html).toContain("full-width");
  expect(html).toContain("full-size-kana");
});

test("text wrapping demos compare the same prose across subtle wrap values", () => {
  const comparisonText = "A well-composed heading needs enough words to wrap into several readable lines without leaving a lonely final word.";
  const wrapHtml = renderToStaticMarkup(<TextWrapDemo />);
  const styleHtml = renderToStaticMarkup(<TextWrapStyleDemo />);

  expect(wrapHtml.split(comparisonText).length - 1).toBe(5);
  expect(styleHtml.split(comparisonText).length - 1).toBe(2);
});
