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
