import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  AlignmentBaselineDemo,
  BaselineShiftDemo,
  BaselineSourceDemo,
  BlockStepAlignDemo,
  BlockStepDemo,
  BlockStepInsertDemo,
  BlockStepRoundDemo,
  BlockStepSizeDemo,
  BoxSnapDemo,
  DirectionDemo,
  DominantBaselineDemo,
  HangingPunctuationDemo,
  HyphenateCharacterDemo,
  HyphensDemo,
  InitialLetterAlignDemo,
  InitialLetterDemo,
  InitialLetterWrapDemo,
  InlineSizingDemo,
  LetterSpacingDemo,
  LineBreakDemo,
  LineClampDemo,
  LineFitEdgeDemo,
  LineGridDemo,
  LineHeightDemo,
  LineHeightStepDemo,
  LineSnapDemo,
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
  WritingModeDemo,
} from "./TypographyDemo";

const typographyTable = { ...tables.paragraphs, ...tables.textflow, ...tables.characters, ...tables.hyphenation, ...tables.inlineflow, ...tables.writing, ...tables.overflows } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => typographyTable[property]?.map((row) => row.class) ?? [];

const typographyDemos: [string, ComponentType][] = [
  ["white-space", WhiteSpaceDemo],
  ["white-space-collapse", WhiteSpaceCollapseDemo],
  ["word-break", WordBreakDemo],
  ["line-break", LineBreakDemo],
  ["overflow-wrap", OverflowWrapDemo],
  ["hyphens", HyphensDemo],
  ["hyphenate-character", HyphenateCharacterDemo],
  ["tab-size", TabSizeDemo],
  ["letter-spacing", LetterSpacingDemo],
  ["word-spacing", WordSpacingDemo],
  ["line-height", LineHeightDemo],
  ["line-clamp", LineClampDemo],
  ["line-grid", LineGridDemo],
  ["line-snap", LineSnapDemo],
  ["box-snap", BoxSnapDemo],
  ["block-step-size", BlockStepSizeDemo],
  ["block-step-insert", BlockStepInsertDemo],
  ["block-step-align", BlockStepAlignDemo],
  ["block-step-round", BlockStepRoundDemo],
  ["block-step", BlockStepDemo],
  ["line-height-step", LineHeightStepDemo],
  ["initial-letter", InitialLetterDemo],
  ["vertical-align", VerticalAlignDemo],
  ["dominant-baseline", DominantBaselineDemo],
  ["baseline-source", BaselineSourceDemo],
  ["alignment-baseline", AlignmentBaselineDemo],
  ["baseline-shift", BaselineShiftDemo],
  ["line-fit-edge", LineFitEdgeDemo],
  ["text-box-trim", TextBoxTrimDemo],
  ["text-box-edge", TextBoxEdgeDemo],
  ["inline-sizing", InlineSizingDemo],
  ["initial-letter-align", InitialLetterAlignDemo],
  ["initial-letter-wrap", InitialLetterWrapDemo],
  ["direction", DirectionDemo],
  ["writing-mode", WritingModeDemo],
  ["text-combine-upright", TextCombineUprightDemo],
  ["hanging-punctuation", HangingPunctuationDemo],
];

test.each(typographyDemos)("%s demo teaches every generated typography token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("typography demos explain text layout contexts for beginners", () => {
  const html = renderToStaticMarkup(
    <>
      <WhiteSpaceDemo />
      <LineClampDemo />
      <LineGridDemo />
      <LineSnapDemo />
      <BoxSnapDemo />
      <BlockStepSizeDemo />
      <BlockStepDemo />
      <LineHeightStepDemo />
      <WritingModeDemo />
      <TextCombineUprightDemo />
      <InitialLetterDemo />
      <DominantBaselineDemo />
      <LineFitEdgeDemo />
      <InitialLetterWrapDemo />
    </>,
  );

  expect(html).toContain("wrapping");
  expect(html).toContain("vertical text");
  expect(html).toContain("drop cap");
  expect(html).toContain("baseline");
  expect(html).toContain("baseline grid");
  expect(html).toContain("vertical rhythm");
  expect(html).toContain("step unit");
  expect(html).toContain("text-edge");
  expect(html).toContain("contour");
});

test("letter and word spacing demos avoid implying every scale step adds room", () => {
  const html = renderToStaticMarkup(
    <>
      <LetterSpacingDemo />
      <WordSpacingDemo />
    </>,
  );

  expect(html).toContain("Theme letter-spacing steps");
  expect(html).toContain("Theme word-spacing steps");
  expect(html).toContain("TRACKING SAMPLE");
  expect(html).toContain("word spacing sample text");
  expect(html).not.toContain("SPACED OUT");
  expect(html).not.toContain("WIDE OPEN");
  expect(html).not.toContain("MAX TRACKING");
  expect(html).not.toContain("a little room between words");
  expect(html).not.toContain("more room between every word");
  expect(html).not.toContain("maximum room between words");
});

test("draft rhythm, inline sizing, initial letter, and hanging punctuation demos are browser-gated", () => {
  const html = renderToStaticMarkup(
    <>
      <LineGridDemo />
      <LineSnapDemo />
      <BoxSnapDemo />
      <BlockStepSizeDemo />
      <BlockStepInsertDemo />
      <BlockStepAlignDemo />
      <BlockStepRoundDemo />
      <BlockStepDemo />
      <LineHeightStepDemo />
      <LineFitEdgeDemo />
      <InlineSizingDemo />
      <InitialLetterDemo />
      <InitialLetterAlignDemo />
      <InitialLetterWrapDemo />
      <HangingPunctuationDemo />
    </>,
  );

  expect(html.split('data-support="browser-gated"').length - 1).toBe(15);
  expect(html).toContain("CSS.supports");
  expect(html).toContain("line-grid");
  expect(html).toContain("line-snap");
  expect(html).toContain("block-step-size");
  expect(html).toContain("line-fit-edge");
  expect(html).toContain("inline-sizing");
  expect(html).toContain("initial-letter-align");
  expect(html).toContain("hanging-punctuation");
});

test("line-break and overflow-wrap demos isolate subtle wrapping differences", () => {
  const lineBreakHtml = renderToStaticMarkup(<LineBreakDemo />);
  const overflowWrapHtml = renderToStaticMarkup(<OverflowWrapDemo />);

  expect(lineBreakHtml.split("「約物」や、句読点。禁則処理を比較します。").length - 1).toBe(2);
  expect(lineBreakHtml).toContain("width:112px");
  expect(lineBreakHtml).toContain('data-support="comparison-context"');
  expect(lineBreakHtml).toContain("identical punctuation-heavy CJK copy");

  expect(overflowWrapHtml).toContain('data-min-content-comparison="overflow-wrap"');
  expect(overflowWrapHtml).toContain("width:min-content");
  expect(overflowWrapHtml).toContain("Min-content reference");
  expect(overflowWrapHtml).toContain("intrinsic sizing");
});
