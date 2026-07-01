import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { propRender } from "./vocabRender";

test("propRender keeps large vocab pages as token coverage", () => {
  const Demo = () => <div>demo body</div>;
  const Render = propRender("backgrounds", "background-color", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).toContain("Available background-color classes");
  expect(html).toContain("bg-color:gray-100");
  expect(html).toContain(`data-token="bg-color:gray-100"`);
  expect(html).toContain("rg-token");
  expect(html).not.toContain("vt-root");
  expect(html).not.toContain("Reference");
});

test("propRender injects compact class references before DemoCanvas examples without authored guidance", () => {
  const Demo = () => (
    <DemoCanvas title="background-repeat" intro="Controls how a background image tiles.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("backgrounds", "background-repeat", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("bg-repeat:repeat");
  expect(html).toContain(`data-token="bg-repeat:repeat"`);
  expect(html).toContain("Hover a token to inspect the emitted CSS.");
  expect(html).toContain("rg-token");
  expect(html).not.toContain("Sets <code>background-repeat</code>");
  expect(html).not.toContain("<table");
  expect(html.indexOf("Available background-repeat classes")).toBeLessThan(html.indexOf("demo body"));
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

test("propRender does not prepend duplicate references for other authored learning demos", () => {
  const samples = [
    ["animations", "animation-direction"],
    ["filters", "blur"],
    ["interactivity", "appearance"],
    ["layout", "overflow"],
    ["masking", "mask-repeat"],
    ["positioning", "display"],
    ["scrolling", "scrollbar-width"],
    ["sizing", "width"],
    ["svg", "fill-color"],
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
  expect(html).toContain("Available background-size classes");
  expect(html).not.toContain("TeaCSS classes for background-size");
});
