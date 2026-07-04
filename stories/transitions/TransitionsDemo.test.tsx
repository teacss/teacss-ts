import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo, ViewTransitionClassDemo, ViewTransitionGroupDemo, ViewTransitionScopeDemo } from "./TransitionsDemo";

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

const authoredTransitionDemos = [
  ["view-transition-scope", ViewTransitionScopeDemo, ["view-transition-scope:all", "captures the page shell"]],
  ["view-transition-group", ViewTransitionGroupDemo, ["view-transition-group:contain", "contained card group"]],
  ["view-transition-class", ViewTransitionClassDemo, ["view-transition-class:[card_featured]", "featured transition class"]],
] as const;

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
}

test.each(transitionDemos)("%s demo teaches every generated transition token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test.each(authoredTransitionDemos)("%s transition demo renders authored cases instead of generated token cards", (property, Demo, markers) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const marker of markers) expect(html).toContain(marker);
  expect(html).not.toContain("Representative tokens");
  expect(html).not.toContain(`${property}:</code>`);
  expect(html).not.toContain('data-example-mode="generated-preview"');
});

test.each(authoredTransitionDemos)("%s transition story keeps generated tokens in token reference", (property, Demo) => {
  const Render = propRender("transitions", property, Demo);
  const html = renderToStaticMarkup(<Render />);
  const coreHtml = coreExamplesHtml(html);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token.replace(/"/g, "&quot;")}`));

  expect(missingTokens).toEqual([]);
  expect(coreHtml).not.toContain("Representative tokens");
  expect(coreHtml).not.toContain(`${property}:</code>`);
  expect(coreHtml).not.toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-token-reference="collapsed"');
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
