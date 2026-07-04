import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import { AnchorNameDemo, BoxDecorationBreakDemo, BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, OverlayDemo, PositionAnchorDemo, PositionAreaDemo, PositionDemo, PositionTryFallbacksDemo, PositionTryOrderDemo, PositionVisibilityDemo, VisibilityDemo, ZIndexDemo } from "./PositioningDemo";

const positioningTable = { ...tables.layouts, ...tables.anchors, ...tables.publishing, ...tables.navigations } as Record<string, VocabRow[]>;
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

function expectCssDeclaration(html: string, property: string, value: string) {
  expect(html).toContain(`<span class="syntax-property">${property}</span><span class="syntax-punctuation">:</span> ${value}<span class="syntax-punctuation">;</span>`);
}

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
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

test("position-area keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<PositionAreaDemo />);

  expect(html).toContain("position-area:</code>");
  expect(html).toContain(`aria-label="position-area:top"`);
  expect(html).toContain(`class="absolute position-anchor:--anchor position-area:top"`);
  expect(html).toContain(`class="absolute position-anchor:--anchor position-area:bottom"`);
  expectCssDeclaration(html, "position-area", "top left");
  expect(html.indexOf(`aria-label="position-area:top"`)).toBeLessThan(html.indexOf("top region"));
});

test("position-visibility explains valid, invisible, overflow, and combined anchor states", () => {
  const html = renderToStaticMarkup(<PositionVisibilityDemo />);

  expect(html).toContain(`class="position-vis:always"`);
  expect(html).toContain(`class="position-vis:anchors-valid"`);
  expect(html).toContain(`class="position-vis:anchors-visible"`);
  expect(html).toContain(`class="position-vis:no-overflow"`);
  expect(html).toContain(`class="position-vis:[anchors-valid_no-overflow]"`);
  expect(html).toContain("missing anchor");
  expect(html).toContain("hidden anchor");
  expect(html).toContain("viewport edge");
  expect(html).toContain("two guards");
  expect(html).not.toContain("floating panel</strong><span");
  expect(html).not.toContain("position-vis:</code>");
  expect(html).not.toContain("Position visibility is a safety gate");
});

test("position-visibility story keeps token guidance in reference instead of core examples", () => {
  const Render = propRender("anchors", "position-visibility", PositionVisibilityDemo);
  const html = renderToStaticMarkup(<Render />);

  const missingTokens = generatedTokens("position-visibility").filter((token) => !html.includes(`data-token="${token}"`));
  const coreHtml = coreExamplesHtml(html);

  expect(missingTokens).toEqual([]);
  expect(coreHtml).toContain(`class="position-vis:anchors-valid"`);
  expect(coreHtml).not.toContain("position-vis:</code>");
  expect(coreHtml).not.toContain("Position visibility is a safety gate");
  expect(html).toContain(`data-token="position-vis:[anchors-valid_no-overflow]"`);
  expectCssDeclaration(html, "position-visibility", "anchors-valid no-overflow");
});

test("position-try-fallbacks explains concrete fallback placements", () => {
  const html = renderToStaticMarkup(<PositionTryFallbacksDemo />);

  expect(html).toContain(`class="position-try-fallbacks:none"`);
  expect(html).toContain(`class="position-try-fallbacks:flip-block"`);
  expect(html).toContain(`class="position-try-fallbacks:flip-inline"`);
  expect(html).toContain(`class="position-try-fallbacks:--fallback"`);
  expect(html).toContain(`class="position-try-fallbacks:[flip-inline_flip-block,_--fallback]"`);
  expect(html).toContain("preferred overflows");
  expect(html).toContain("flipped block");
  expect(html).toContain("flipped inline");
  expect(html).toContain("named try option");
  expect(html).toContain("ordered fallback");
  expect(html).not.toContain("position-try-fallbacks:</code>");
  expect(html).not.toContain("floating panel</strong><span");
});

test("position-try-fallbacks story keeps full token list in reference", () => {
  const Render = propRender("anchors", "position-try-fallbacks", PositionTryFallbacksDemo);
  const html = renderToStaticMarkup(<Render />);
  const missingTokens = generatedTokens("position-try-fallbacks").filter((token) => !html.includes(`data-token="${token}"`));
  const coreHtml = coreExamplesHtml(html);

  expect(missingTokens).toEqual([]);
  expect(coreHtml).toContain(`class="position-try-fallbacks:flip-block"`);
  expect(coreHtml).not.toContain("position-try-fallbacks:</code>");
  expect(coreHtml).not.toContain("Representative tokens");
  expect(html).toContain(`data-token="position-try-fallbacks:[flip-inline_flip-block,_--fallback]"`);
  expect(html).toContain(`<span class="syntax-property">position-try-fallbacks</span>`);
  expect(html).toContain("flip-inline flip-block");
  expect(html).toContain(`<span class="syntax-variable">--fallback</span>`);
});

test("position-try-order explains fallback ranking modes", () => {
  const html = renderToStaticMarkup(<PositionTryOrderDemo />);

  expect(html).toContain(`class="position-try-order:normal"`);
  expect(html).toContain(`class="position-try-order:most-width"`);
  expect(html).toContain(`class="position-try-order:most-height"`);
  expect(html).toContain(`class="position-try-order:most-block-size"`);
  expect(html).toContain(`class="position-try-order:most-inline-size"`);
  expect(html).toContain("source order");
  expect(html).toContain("more width");
  expect(html).toContain("more height");
  expect(html).toContain("block axis");
  expect(html).toContain("inline axis");
  expect(html).not.toContain("position-try-order:</code>");
  expect(html).not.toContain("floating panel</strong><span");
});

test("position-try-order story keeps full token list in reference", () => {
  const Render = propRender("anchors", "position-try-order", PositionTryOrderDemo);
  const html = renderToStaticMarkup(<Render />);
  const missingTokens = generatedTokens("position-try-order").filter((token) => !html.includes(`data-token="${token}"`));
  const coreHtml = coreExamplesHtml(html);

  expect(missingTokens).toEqual([]);
  expect(coreHtml).toContain(`class="position-try-order:most-width"`);
  expect(coreHtml).not.toContain("position-try-order:</code>");
  expect(coreHtml).not.toContain("Representative tokens");
  expect(html).toContain(`data-token="position-try-order:revert-layer"`);
  expectCssDeclaration(html, "position-try-order", "most-inline-size");
});

test("position examples let TeaCSS own the position property", () => {
  const html = renderToStaticMarkup(<PositionDemo />);
  const sticky = html.match(/class="sticky top:0" style="([^"]*)"/);

  expect(sticky?.[1]?.includes("position:")).toEqual(false);
});

test("clear keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<ClearDemo />);

  expect(html).toContain("clear:</code>");
  expect(html).toContain(`aria-label="clear:both"`);
  expect(html).toContain(`class="clear:both"`);
  expectCssDeclaration(html, "clear", "inline-start");
  expect(html.indexOf(`aria-label="clear:both"`)).toBeLessThan(html.indexOf("This line clears both sides"));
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

test("z-index keeps its visual example inside the rule reference section", () => {
  const html = renderToStaticMarkup(<ZIndexDemo />);

  expect(html).toContain("z:</code>");
  expect(html).toContain(`aria-label="z:1"`);
  expect(html).toContain(`class="absolute z:1"`);
  expect(html).toContain(`class="absolute z:100"`);
  expectCssDeclaration(html, "z-index", `<span class="syntax-number">100</span>`);
  expect(html.indexOf(`aria-label="z:1"`)).toBeLessThan(html.indexOf(`class="absolute z:1"`));
});

test("overlay explains top-layer rendering with auto and none examples", () => {
  const html = renderToStaticMarkup(<OverlayDemo />);

  expect(html).toContain(">overlay:auto</code>");
  expect(html).toContain(">overlay:none</code>");
  expect(html).toContain(`class="overlay:auto"`);
  expect(html).toContain(`class="overlay:none"`);
  expect(html).toContain("top-layer panel");
  expect(html).toContain("discrete exit");
  expect(html).not.toContain("overlay:</code>");
  expect(html).not.toContain("Overlay applies to top-layer UI");
  expect(html.indexOf(">overlay:auto</code>")).toBeLessThan(html.indexOf(`class="overlay:auto"`));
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
