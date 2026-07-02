import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas, DemoCanvasWithReference } from "./DemoCanvas";

test("DemoCanvas links property intros to W3C CSS references", () => {
  const html = renderToStaticMarkup(
    <DemoCanvas title="margin" intro="Adds outside spacing.">
      <div>demo body</div>
    </DemoCanvas>,
  );

  expect(html).toContain("W3C CSS: margin");
  expect(html).toContain("https://www.w3.org/TR/css-box-4/#propdef-margin");
  expect(html).toContain("max-width:67ch");
  expect(html).not.toContain("MDN:");
});

test("DemoCanvasWithReference keeps custom examples and token reference notes", () => {
  const html = renderToStaticMarkup(
    <DemoCanvasWithReference title="background-color" examplesNote="Custom examples note." reference={<div data-token="bg-color:blue-500">token body</div>} referenceNote="Custom reference note.">
      <div>demo body</div>
    </DemoCanvasWithReference>,
  );

  expect(html).toContain("Custom examples note.");
  expect(html).toContain("Custom reference note.");
  expect(html.indexOf("demo body")).toBeLessThan(html.indexOf('data-token-reference="collapsed"'));
  expect(html).toContain('data-token="bg-color:blue-500"');
});
