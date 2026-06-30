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
  expect(html).toContain("rg-token");
  expect(html).not.toContain("vt-root");
  expect(html).not.toContain("Reference");
});

test("propRender injects compact class tables before DemoCanvas examples", () => {
  const Demo = () => (
    <DemoCanvas title="flex-grow" intro="Controls how much free space an item absorbs.">
      <div>demo body</div>
    </DemoCanvas>
  );
  const Render = propRender("flexbox", "flex-grow", Demo);
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("Class");
  expect(html).toContain("Description");
  expect(html).toContain("flex-grow:0");
  expect(html).toContain("Sets <code>flex-grow</code> to <code>0</code>.");
  expect(html.indexOf("Available flex-grow classes")).toBeLessThan(html.indexOf("demo body"));
});

test("propRender does not duplicate categories with authored guidance tables", () => {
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
