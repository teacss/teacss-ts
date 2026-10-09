import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Specimen } from "./Specimen";

test("allows multiline caption values comfortable scalable leading", () => {
  const html = renderToStaticMarkup(<Specimen caption="An extended component label with several words" framed />);
  expect(html.includes("font-size:1x line-height:2x overflow-wrap:anywhere")).toEqual(true);
});

test("uses a uniform specimen inset and leaves focus indicators unclipped", () => {
  const html = renderToStaticMarkup(<Specimen framed>Example</Specimen>);
  expect(html).toContain("gap:4 juc:center p:4");
  expect(html).not.toContain("overflow:hidden");
});
