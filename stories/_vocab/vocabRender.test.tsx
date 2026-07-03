import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { propRender } from "./vocabRender";

test("generic generated previews use two-column representative rows", () => {
  const Render = propRender("layouts", "overlay");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-generated-example-row=""');
  expect(html).toContain('data-generated-example-samples=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html).toContain("Representative tokens");
  expect(html).toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-family="css-keywords"');
  expect(html).not.toContain("injects the emitted CSS");
  expect(html).not.toContain("applies its real TeaCSS token");
});
