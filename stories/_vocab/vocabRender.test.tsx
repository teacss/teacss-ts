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

test("propRender injects compact class references before DemoCanvas examples without authored guidance", () => {
  const Demo = () => (
    <DemoCanvas title="object-fit" intro="Controls how replaced content fits its box.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("layout", "object-fit", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("object-fit:cover");
  expect(html).toContain(`data-token="object-fit:cover"`);
  expect(html).toContain("Hover a token to inspect the emitted CSS.");
  expect(html).toContain("rg-token");
  expect(html).not.toContain("Sets <code>object-fit</code>");
  expect(html).not.toContain("<table");
  expect(html.indexOf("Available object-fit classes")).toBeLessThan(html.indexOf("demo body"));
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
