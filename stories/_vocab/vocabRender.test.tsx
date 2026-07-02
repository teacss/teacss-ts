import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas } from "../_shared/DemoCanvas";
import tables from "./tables.generated.json";
import { propRender } from "./vocabRender";

function dataTokenAttribute(token: string) {
  const html = renderToStaticMarkup(<span data-token={token} />);
  const match = html.match(/data-token="[^"]*"/);
  if (!match) throw new Error(`Could not render data-token for ${token}`);
  return match[0];
}

test("propRender keeps large vocab pages as token coverage", () => {
  const Render = propRender("borders", "border-color");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("border-color");
  expect(html).toContain("Full token set. Hover a token for usage and emitted CSS.");
  expect(html).toContain("border-color:gray-100");
  expect(html).toContain(`data-token="border-color:gray-100"`);
  expect(html).toContain("Read TeaCSS tokens left to right");
  expect(html).toContain("border-color: var(--color-gray-100)");
  expect(html).toContain("Applies a design-system color token as the border color.");
  expect(html).toContain("rg-token");
  expect(html).not.toContain("vt-root");
  expect(html).not.toContain("Reference");
});

test("propRender places compact class references after DemoCanvas examples", () => {
  const Demo = () => (
    <DemoCanvas title="space" intro="Sets sibling spacing on one axis.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("spacing", "space", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("space-x:1x");
  expect(html).toContain(`data-token="space-x:1x"`);
  expect(html).toContain("Hover a token for usage and emitted CSS.");
  expect(html).toContain("space-x:1x</code> emits <code>margin-inline-start:");
  expect(html).not.toContain("space-x:1x</code> emits <code>--T-space-x-reverse:");
  expect(html).toContain("Sets margin-inline-start and margin-inline-end together.");
  expect(html).toContain("rg-token");
  expect(html).not.toContain("Sets <code>space</code>");
  expect(html).not.toContain("<table");
  expect(html.indexOf("demo body")).toBeLessThan(html.indexOf(">Token reference</span>"));
  expect(html.indexOf(">Token reference</span>")).toBeLessThan(html.indexOf(`data-token="space-x:1x"`));
});

test("propRender does not duplicate categories with authored guidance", () => {
  const Demo = () => (
    <DemoCanvas title="font-style" intro="Chooses the font face style.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("fonts", "font-style", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).not.toContain("Available font-style classes");
});

test("propRender does not prepend duplicate references for flexbox learning demos", () => {
  const Demo = () => (
    <DemoCanvas title="flex-direction" intro="Sets the main axis.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("flexbox", "flex-direction", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).not.toContain("Available flex-direction classes");
});

test("propRender does not prepend duplicate references for alignment learning demos", () => {
  const Demo = () => (
    <DemoCanvas title="justify-content" intro="Distributes free space.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("alignments", "justify-content", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).not.toContain("Available justify-content classes");
});

test("propRender does not prepend duplicate references for grid learning demos", () => {
  const Demo = () => (
    <DemoCanvas title="grid-auto-flow" intro="Controls automatic grid placement.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("grid", "grid-auto-flow", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).not.toContain("Available grid-auto-flow classes");
});

test("propRender does not prepend duplicate references for restored current story groups", () => {
  const samples = [
    ["grids", "grid-auto-flow"],
    ["gradients", "bg-linear"],
    ["svgs", "fill-color"],
  ] as const;

  for (const [category, property] of samples) {
    const Demo = () => (
      <DemoCanvas title={property} intro="Restored authored examples already cover this property.">
        <div>{`${category}:${property}`}</div>
      </DemoCanvas>
    );
    const Render = propRender(category, property, Demo);
    const html = renderToStaticMarkup(<Render />);

    expect(html).toContain(`${category}:${property}`);
    expect(html).not.toContain(`Available ${property} classes`);
  }
});

test("propRender keeps references for restored current story groups that need token coverage", () => {
  const Demo = () => (
    <DemoCanvas title="column-rule-break" intro="Authored examples explain the layout context.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("gutters", "column-rule-break", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain(`data-token="column-rule-break:normal"`);
  expect(html).toContain("Hover a token for usage and emitted CSS.");
  expect(html.indexOf("demo body")).toBeLessThan(html.indexOf(">Token reference</span>"));
  expect(html.indexOf(">Token reference</span>")).toBeLessThan(html.indexOf(`data-token="column-rule-break:normal"`));
});

test("propRender does not prepend duplicate references for text learning demos", () => {
  const Demo = () => (
    <DemoCanvas title="text-align" intro="Aligns inline text.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("text", "text-align", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).not.toContain("Available text-align classes");
});

test("propRender can suppress references for individual authored properties", () => {
  const Demo = () => (
    <DemoCanvas title="background-repeat" intro="Controls how a background image tiles.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const BackgroundRender = propRender("backgrounds", "background-repeat", Demo);
  const BorderRender = propRender("borders", "border-repeat", Demo);
  const ContentRender = propRender("counters", "content", Demo);
  const RingWidthRender = propRender("shadows", "ring-width", Demo);
  const backgroundHtml = renderToStaticMarkup(<BackgroundRender />);
  const borderHtml = renderToStaticMarkup(<BorderRender />);
  const contentHtml = renderToStaticMarkup(<ContentRender />);
  const ringWidthHtml = renderToStaticMarkup(<RingWidthRender />);

  expect(backgroundHtml).toContain("demo body");
  expect(backgroundHtml).not.toContain("Available background-repeat classes");
  expect(borderHtml).toContain("demo body");
  expect(borderHtml).not.toContain("Available border-repeat classes");
  expect(contentHtml).toContain("demo body");
  expect(contentHtml).not.toContain("Available content classes");
  expect(ringWidthHtml).toContain("demo body");
  expect(ringWidthHtml).not.toContain("Available ring-width classes");
});

test("propRender does not prepend duplicate references for other authored learning demos", () => {
  const samples = [
    ["animations", "animation-direction"],
    ["backgrounds", "background-color"],
    ["borders", "border-color"],
    ["filters", "blur"],
    ["counters", "counter-increment"],
    ["interactivity", "appearance"],
    ["layout", "overflow"],
    ["masking", "mask-repeat"],
    ["positioning", "display"],
    ["scrolling", "scrollbar-width"],
    ["shadows", "shadow-color"],
    ["sizing", "width"],
    ["svg", "fill-color"],
    ["transforms", "rotate"],
    ["typography", "white-space"],
  ] as const;

  for (const [category, property] of samples) {
    const Demo = () => (
      <DemoCanvas title={property} intro="Authored story guidance already explains these tokens.">
        <div>{`${category}:${property}`}</div>
      </DemoCanvas>
    );
    const Render = propRender(category, property, Demo);
    const html = renderToStaticMarkup(<Render />);

    expect(html).toContain(`${category}:${property}`);
    expect(html).not.toContain(`Available ${property} classes`);
  }
});

test("propRender gives reference-only pages a W3C learning link", () => {
  const Render = propRender("backgrounds", "background-size");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("background-size");
  expect(html).toContain("Controls background size");
  expect(html).toContain("W3C CSS: background-size");
  expect(html).toContain("https://www.w3.org/TR/css-backgrounds-4/#propdef-background-size");
  expect(html).toContain("Hover a token for usage and emitted CSS.");
  expect(html).toContain("Scales the background image with cover.");
  expect(html).not.toContain("TeaCSS classes for background-size");
});

test("reference-only property pages render every generated token in the token reference", () => {
  const missing: string[] = [];
  const rows = tables.borders["border-color"];
  const Render = propRender("borders", "border-color");
  const html = renderToStaticMarkup(<Render />);
  const tokenReferenceHtml = html.slice(html.indexOf('data-token-reference-body=""'));

  for (const row of rows) {
    if (!tokenReferenceHtml.includes(dataTokenAttribute(row.class))) missing.push(row.class);
  }

  expect(missing).toEqual([]);
});
