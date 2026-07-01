import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { AnchorNameDemo, BoxDecorationBreakDemo, BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, PositionAnchorDemo, PositionAreaDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "./PositioningDemo";
import { BoxSizing, Clear, Display, Float, PositionArea, Visibility, ZIndex } from "./positioning.stories";

const positioningTable = tables.positioning as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => positioningTable[property]?.map((row) => row.class) ?? [];
const positioningDemos: [string, ComponentType][] = [
  ["display", DisplayDemo],
  ["box-sizing", BoxSizingDemo],
  ["box-decoration-break", BoxDecorationBreakDemo],
  ["visibility", VisibilityDemo],
  ["position", PositionDemo],
  ["inset", InsetDemo],
  ["z-index", ZIndexDemo],
  ["float", FloatDemo],
  ["clear", ClearDemo],
  ["anchor-name", AnchorNameDemo],
  ["position-anchor", PositionAnchorDemo],
  ["position-area", PositionAreaDemo],
];

function renderStory(story: typeof PositionArea) {
  const args = { title: "standard rules/positioning" };
  return renderToStaticMarkup(story.render?.(args, { args, globals: {}, loaded: {}, parameters: {} } as never) ?? null);
}

function expectCssDeclaration(html: string, property: string, value: string) {
  expect(html).toContain(`<span class="syntax-property">${property}</span><span class="syntax-punctuation">:</span> ${value}<span class="syntax-punctuation">;</span>`);
}

test.each(positioningDemos)("%s demo teaches every generated positioning token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("display renders its reference before the visual examples", () => {
  const html = renderToStaticMarkup(<DisplayDemo />);

  expect(html).toContain("display: / display</code>");
  expect(html).toContain(`aria-label="display:flex"`);
  expect(html).toContain(`aria-label="hidden"`);
  expect(html).toContain(`class="display:flex"`);
  expectCssDeclaration(html, "display", "flex");
  expect(html.indexOf("display: / display</code>")).toBeLessThan(html.indexOf(`class="display:flex"`));
});

test("display story uses the authored front reference instead of injecting another one", () => {
  const html = renderStory(Display);

  expect(html.match(/display: \/ display<\/code>/g)?.length).toBe(1);
  expect(html.indexOf("display: / display</code>")).toBeLessThan(html.indexOf(`class="display:flex"`));
});

test("box-sizing renders bare values as a separate token group", () => {
  const html = renderToStaticMarkup(<BoxSizingDemo />);

  expect(html).toContain("box-sizing:</code>");
  expect(html).toContain(">bare values</p>");
  expect(html).toContain(`aria-label="box-sizing:border"`);
  expect(html).toContain(`aria-label="border-box"`);
  expect(html).toContain(`aria-label="content-box"`);
  expect(html.indexOf(`aria-label="box-sizing:unset"`)).toBeLessThan(html.indexOf(">bare values</p>"));
  expect(html.indexOf(">bare values</p>")).toBeLessThan(html.indexOf(`aria-label="border-box"`));
});

test("box-sizing story keeps the authored bare value grouping", () => {
  const html = renderStory(BoxSizing);

  expect(html.match(/box-sizing:<\/code>/g)?.length).toBe(1);
  expect(html.match(/>bare values<\/p>/g)?.length).toBe(1);
  expect(html.indexOf(">bare values</p>")).toBeLessThan(html.indexOf(`aria-label="border-box"`));
});

test("position-area keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<PositionAreaDemo />);

  expect(html).toContain("position-area:</code>");
  expect(html).toContain(`aria-label="position-area:top"`);
  expect(html).toContain(`class="position-area:top"`);
  expectCssDeclaration(html, "position-area", "top left");
  expect(html.indexOf(`aria-label="position-area:top"`)).toBeLessThan(html.indexOf("top region"));
});

test("position-area story uses the authored combined reference instead of injecting another one", () => {
  const html = renderStory(PositionArea);

  expect(html.match(/position-area:<\/code>/g)?.length).toBe(1);
  expect(html).toContain("top region");
});

test("clear keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<ClearDemo />);

  expect(html).toContain("clear:</code>");
  expect(html).toContain(`aria-label="clear:both"`);
  expect(html).toContain(`class="clear:both"`);
  expectCssDeclaration(html, "clear", "inline-start");
  expect(html.indexOf(`aria-label="clear:both"`)).toBeLessThan(html.indexOf("This line clears both sides"));
});

test("clear story uses the authored combined reference instead of injecting another one", () => {
  const html = renderStory(Clear);

  expect(html.match(/clear:<\/code>/g)?.length).toBe(1);
  expect(html).toContain("This line clears both sides");
});

test("float keeps its visual examples inside the rule reference section", () => {
  const html = renderToStaticMarkup(<FloatDemo />);

  expect(html).toContain("float:</code>");
  expect(html).toContain(`aria-label="float:left"`);
  expect(html).toContain(`class="float:left"`);
  expect(html).toContain(`class="float:right"`);
  expectCssDeclaration(html, "float", "inline-start");
  expect(html.indexOf(`aria-label="float:left"`)).toBeLessThan(html.indexOf("Surrounding text flows around"));
});

test("float story uses the authored combined reference instead of injecting another one", () => {
  const html = renderStory(Float);

  expect(html.match(/float:<\/code>/g)?.length).toBe(1);
  expect(html).toContain("Surrounding text flows around");
});

test("z-index keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<ZIndexDemo />);

  expect(html).toContain("z:</code>");
  expect(html).toContain(`aria-label="z:1"`);
  expect(html).toContain(`class="absolute z:1"`);
  expect(html).toContain(`class="absolute z:100"`);
  expectCssDeclaration(html, "z-index", `<span class="syntax-number">100</span>`);
  expect(html.indexOf(`aria-label="z:1"`)).toBeLessThan(html.indexOf(`class="absolute z:1"`));
});

test("z-index story uses the authored combined reference instead of injecting another one", () => {
  const html = renderStory(ZIndex);

  expect(html.match(/z:<\/code>/g)?.length).toBe(1);
  expect(html).toContain(`class="absolute z:100"`);
});

test("visibility keeps its visual demos inside the rule reference section", () => {
  const html = renderToStaticMarkup(<VisibilityDemo />);

  expect(html).toContain("vis:</code>");
  expect(html).toContain(`aria-label="vis:hidden"`);
  expect(html).toContain(`aria-label="invisible"`);
  expect(html).toContain(`class="vis:hidden"`);
  expect(html).toContain(`class="invisible"`);
  expect(html).toContain(`class="vis:collapse"`);
  expectCssDeclaration(html, "visibility", "hidden");
  expect(html.indexOf(`aria-label="vis:hidden"`)).toBeLessThan(html.indexOf(`class="vis:hidden"`));
});

test("visibility story uses the authored combined reference instead of injecting another one", () => {
  const html = renderStory(Visibility);

  expect(html.match(/vis:<\/code>/g)?.length).toBe(1);
  expect(html).toContain(`class="vis:collapse"`);
});
