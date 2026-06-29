import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { propRender } from "./vocabRender";

test("propRender renders token coverage instead of the legacy reference table", () => {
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
