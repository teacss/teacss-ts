import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { propRender } from "./vocabRender";

test("generic generated previews are labeled as emitted CSS proofs", () => {
  const Render = propRender("layouts", "overlay");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("injects the emitted CSS");
  expect(html).toContain('data-example-mode="emitted-css-proof"');
  expect(html).not.toContain("applies its real TeaCSS token");
});
