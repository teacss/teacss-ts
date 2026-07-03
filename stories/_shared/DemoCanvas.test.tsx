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

test("DemoCanvas keeps collapsible note copy neutral instead of accent colored", () => {
  const html = renderToStaticMarkup(
    <DemoCanvasWithReference title="background-color" examplesNote="Core note." reference={<div>token body</div>} referenceNote="Reference note.">
      <div>demo body</div>
    </DemoCanvasWithReference>,
  );
  const neutralNoteColor = "color:color-mix(in oklab, var(--color-foreground, #18181b) 55%, transparent)";

  expect(html).toContain("color:var(--teacss-accent, #0f766e)");
  expect(html).toContain(`<p style="margin-top:4px;${neutralNoteColor};font-size:12.5px;font-weight:400;line-height:1.45;max-width:72ch">Core note.</p>`);
  expect(html).toContain(`<p style="margin-top:4px;${neutralNoteColor};font-size:12.5px;font-weight:400;line-height:1.45;max-width:72ch">Reference note.</p>`);
});
