import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import { AnimationRangeDemo, AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo, KeyframesDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";

const animationsTable = tables.animations as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => animationsTable[property]?.map((row) => row.class) ?? [];

const animationDemos: [string, ComponentType][] = [
  ["animation", AnimationDemo],
  ["animation-name", AnimationNameDemo],
  ["animation-timing-function", AnimationTimingFunctionDemo],
  ["animation-direction", AnimationDirectionDemo],
  ["animation-fill-mode", AnimationFillModeDemo],
  ["animation-play-state", AnimationPlayStateDemo],
  ["animation-iteration-count", AnimationIterationCountDemo],
  ["animation-composition", AnimationCompositionDemo],
  ["animation-delay", AnimationDelayDemo],
  ["animation-duration", AnimationDurationDemo],
];

const authoredAnimationDemos = [
  ["keyframes", KeyframesDemo, ["keyframes:spin", "named keyframes"]],
  ["animation-timeline", AnimationTimelineDemo, ["animation-timeline:[scroll()]", "scroll progress"]],
  ["animation-range", AnimationRangeDemo, ["animation-range:[entry]", "entry phase"]],
  ["animation-range-start", AnimationRangeStartDemo, ["animation-range-start:[entry]", "start boundary"]],
  ["animation-range-end", AnimationRangeEndDemo, ["animation-range-end:[exit]", "end boundary"]],
] as const;

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
}

test.each(animationDemos)("%s demo teaches every generated animation token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test.each(authoredAnimationDemos)("%s animation demo renders authored cases instead of generated token cards", (property, Demo, markers) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const marker of markers) expect(html).toContain(marker);
  expect(html).not.toContain("Representative tokens");
  expect(html).not.toContain(`${property}:</code>`);
  expect(html).not.toContain('data-example-mode="generated-preview"');
});

test.each(authoredAnimationDemos)("%s animation story keeps generated tokens in token reference", (property, Demo) => {
  const Render = propRender("animations", property, Demo);
  const html = renderToStaticMarkup(<Render />);
  const coreHtml = coreExamplesHtml(html);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token.replace(/"/g, "&quot;")}`));

  expect(missingTokens).toEqual([]);
  expect(coreHtml).not.toContain("Representative tokens");
  expect(coreHtml).not.toContain(`${property}:</code>`);
  expect(coreHtml).not.toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-token-reference="collapsed"');
});

test("animation demos teach named animations, keyframe names, and timing controls", () => {
  const html = renderToStaticMarkup(
    <>
      <AnimationDemo />
      <AnimationNameDemo />
      <AnimationTimingFunctionDemo />
      <AnimationDurationDemo />
      <AnimationDelayDemo />
    </>,
  );

  expectTokens(html, [
    "animation:none",
    "animation:spin",
    "animation:ping",
    "animation:pulse",
    "animation:bounce",
    "animation-name:none",
    "animation-name:spin",
    "animation-name:pulse",
    "animation-name:fade-in",
    "animation-timing:linear",
    "animation-timing:ease",
    "animation-timing:ease-in",
    "animation-timing:ease-out",
    "animation-timing:ease-in-out",
    "animation-timing:step-start",
    "animation-timing:step-end",
    "animation-duration:200",
    "animation-duration:300",
    "animation-duration:500",
    "animation-duration:700",
    "animation-duration:1000",
    "animation-delay:0",
    "animation-delay:200",
    "animation-delay:300",
    "animation-delay:500",
    "animation-delay:700",
    "animation-delay:1000",
  ]);
  expect(html).toContain("keyframes");
  expect(html).toContain("baseline");
});

test("animation longhand demos compare every static control value", () => {
  const html = renderToStaticMarkup(
    <>
      <AnimationDirectionDemo />
      <AnimationFillModeDemo />
      <AnimationPlayStateDemo />
      <AnimationIterationCountDemo />
      <AnimationCompositionDemo />
    </>,
  );

  expectTokens(html, [
    "animation-direction:normal",
    "animation-direction:reverse",
    "animation-direction:alternate",
    "animation-direction:alternate-reverse",
    "animation-fill:none",
    "animation-fill:forwards",
    "animation-fill:backwards",
    "animation-fill:both",
    "animation-play:paused",
    "animation-play:running",
    "animation-iteration:infinite",
    "animation-iteration:1",
    "animation-iteration:2",
    "animation-iteration:3",
    "animation-composition:replace",
    "animation-composition:add",
    "animation-composition:accumulate",
  ]);
  expect(html).toContain("before");
  expect(html).toContain("after");
});

test("scroll-driven animation demos explain timelines and range phases", () => {
  const html = renderToStaticMarkup(
    <>
      <AnimationTimelineDemo />
      <AnimationRangeDemo />
      <AnimationRangeStartDemo />
      <AnimationRangeEndDemo />
    </>,
  );

  expectTokens(html, [
    "animation-timeline:auto",
    "animation-timeline:none",
    "animation-timeline:[scroll()]",
    "animation-timeline:[view()]",
    "animation-range:normal",
    "animation-range:[cover]",
    "animation-range:[entry]",
    "animation-range:[exit]",
    "animation-range-start:normal",
    "animation-range-start:[cover]",
    "animation-range-start:[entry]",
    "animation-range-start:[exit]",
    "animation-range-end:normal",
    "animation-range-end:[cover]",
    "animation-range-end:[entry]",
    "animation-range-end:[exit]",
  ]);
  expect(html).toContain("scroll-driven");
  expect(html).toContain("view timeline");
});

test("animation core examples never render a classless generated sample", () => {
  const html = renderToStaticMarkup(
    <>
      <AnimationDemo />
      <AnimationCompositionDemo />
    </>,
  );

  expect(html).not.toContain('class=""');
  expect(html).toContain('data-token="animation:bounce-alt"');
  expect(html).not.toContain('class="animation:bounce-alt"');
  expect(html).toContain('data-token="animation-composition:inherit"');
  expect(html).not.toContain('class="animation-composition:inherit"');
});
