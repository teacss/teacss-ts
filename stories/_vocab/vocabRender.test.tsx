import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { propRender } from "./vocabRender";

test("propRender keeps large vocab pages as token coverage", () => {
  const Demo = () => <div>demo body</div>;
  const Render = propRender("layout", "overflow", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("demo body");
  expect(html).toContain("Available overflow classes");
  expect(html).toContain("overflow:hidden");
  expect(html).toContain(`data-token="overflow:hidden"`);
  expect(html).toContain("rg-token");
  expect(html).not.toContain("vt-root");
  expect(html).not.toContain("Reference");
});

test("propRender injects compact class references before DemoCanvas examples", () => {
  const Demo = () => (
    <DemoCanvas title="flex-grow" intro="Controls how much free space an item absorbs.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("flexbox", "flex-grow", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("flex-grow:0");
  expect(html).toContain(`data-token="flex-grow:0"`);
  expect(html).toContain("Hover a token to inspect the emitted CSS.");
  expect(html).toContain("rg-token");
  expect(html).not.toContain("Sets <code>flex-grow</code>");
  expect(html).not.toContain("<table");
  expect(html.indexOf("Available flex-grow classes")).toBeLessThan(html.indexOf("demo body"));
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

test("propRender gives reference-only pages a W3C learning link", () => {
  const Render = propRender("sizing", "min-width");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("min-width");
  expect(html).toContain("Sets the smallest width an element may shrink to");
  expect(html).toContain("W3C CSS: min-width");
  expect(html).toContain("https://www.w3.org/TR/css-sizing-3/#propdef-min-width");
  expect(html).toContain("Available min-width classes");
  expect(html).not.toContain("TeaCSS classes for min-width");
});
