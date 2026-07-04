import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import { NavDownDemo, NavLeftDemo, NavRightDemo, NavUpDemo, ReadingFlowDemo, ReadingOrderDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./NavigationsDemo";

const navigationsTable = tables.navigations as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => navigationsTable[property]?.map((row) => row.class) ?? [];

const navigationDemos = [
  ["reading-flow", ReadingFlowDemo, ["reading-flow:flex-visual", "visual flex order"]],
  ["reading-order", ReadingOrderDemo, ["reading-order:-1", "priority item"]],
  ["nav-up", NavUpDemo, ["nav-up:[#next_current]", "up target"]],
  ["nav-right", NavRightDemo, ["nav-right:[#next_current]", "right target"]],
  ["nav-down", NavDownDemo, ["nav-down:[#next_current]", "down target"]],
  ["nav-left", NavLeftDemo, ["nav-left:[#next_current]", "left target"]],
  ["spatial-navigation-contain", SpatialNavigationContainDemo, ["spatial-navigation-contain:contain", "local focus boundary"]],
  ["spatial-navigation-action", SpatialNavigationActionDemo, ["spatial-navigation-action:scroll", "scroll container"]],
  ["spatial-navigation-function", SpatialNavigationFunctionDemo, ["spatial-navigation-function:grid", "grid-oriented movement"]],
] as const;

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
}

test.each(navigationDemos)("%s navigation demo renders authored cases instead of generated token cards", (property, Demo, markers) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const marker of markers) expect(html).toContain(marker);
  expect(html).not.toContain("Representative tokens");
  expect(html).not.toContain(`${property}:</code>`);
  expect(html).not.toContain('data-example-mode="generated-preview"');
});

test.each(navigationDemos)("%s navigation story keeps generated tokens in token reference", (property, Demo) => {
  const Render = propRender("navigations", property, Demo);
  const html = renderToStaticMarkup(<Render />);
  const coreHtml = coreExamplesHtml(html);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token.replace(/"/g, "&quot;")}`));

  expect(missingTokens).toEqual([]);
  expect(coreHtml).not.toContain("Representative tokens");
  expect(coreHtml).not.toContain(`${property}:</code>`);
  expect(coreHtml).not.toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-token-reference="collapsed"');
});
