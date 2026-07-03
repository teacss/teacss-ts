import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo } from "./TransitionsDemo";

const transitionTable = tables.transitions as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => transitionTable[property]?.map((row) => row.class) ?? [];

const transitionDemos: [string, ComponentType][] = [
  ["transition", TransitionDemo],
  ["transition-property", TransitionPropertyDemo],
  ["transition-behavior", TransitionBehaviorDemo],
  ["transition-timing-function", TransitionTimingFunctionDemo],
  ["transition-duration", TransitionDurationDemo],
  ["transition-delay", TransitionDelayDemo],
];

test.each(transitionDemos)("%s demo teaches every generated transition token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("transition demos explain state changes, easing, and discrete behavior", () => {
  const html = renderToStaticMarkup(
    <>
      <TransitionDemo />
      <TransitionBehaviorDemo />
      <TransitionTimingFunctionDemo />
    </>,
  );

  expect(html).toContain("state change");
  expect(html).toContain("easing");
  expect(html).toContain("discrete");
});

test("transition behavior and timing examples let TeaCSS own the changed property", () => {
  const behaviorHtml = renderToStaticMarkup(<TransitionBehaviorDemo />);
  const behaviorSamples = Array.from(behaviorHtml.matchAll(/class="[^"]*display:none@hover[^"]*" style="([^"]*)"/g));

  expect(behaviorSamples.length).toEqual(2);
  for (const sample of behaviorSamples) expect(sample[1]?.includes("display:")).toEqual(false);

  const timingHtml = renderToStaticMarkup(<TransitionTimingFunctionDemo />);
  expect(timingHtml).toContain("translate:[18px_0]@hover");
  expect(timingHtml).not.toContain("translate:[18px,0]@hover");
});
