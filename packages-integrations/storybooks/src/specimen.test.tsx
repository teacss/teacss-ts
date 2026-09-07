import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Specimen } from "./Specimen";

test("allows multiline caption values comfortable scalable leading", () => {
  const html = renderToStaticMarkup(<Specimen caption="An extended component label with several words" framed />);
  expect(html.includes("font-size:1x line-height:1.5 overflow-wrap:anywhere")).toEqual(true);
});

test("reserves generous specimen padding for larger viewports", () => {
  const html = renderToStaticMarkup(<Specimen framed>Example</Specimen>);
  expect(html.includes("p:4 p:8@sm")).toEqual(true);
});
