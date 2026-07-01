import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { VocabTable } from "./VocabTable";

test("VocabTable highlights emitted CSS in hover popovers", () => {
  const html = renderToStaticMarkup(<VocabTable rows={[{ class: "p:1x", css: "padding:var(--spacing-1x);" }]} />);

  expect(html).toContain(`data-token="p:1x"`);
  expect(html).toContain("syntax-selector");
  expect(html).toContain("syntax-property");
  expect(html).toContain("syntax-function");
});
