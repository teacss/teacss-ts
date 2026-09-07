import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Specimen } from "./Specimen";

test("allows multiline caption values comfortable scalable leading", () => {
  const html = renderToStaticMarkup(<Specimen caption="An extended component label with several words" framed />);
  expect(html.includes("font-size:1x line-height:1.5 overflow-wrap:anywhere")).toEqual(true);
});

test("bounds inline specimen gutters while retaining generous block padding", () => {
  const html = renderToStaticMarkup(<Specimen framed>Example</Specimen>);
  expect(html.includes("p-y:4 p-y:8@sm")).toEqual(true);
  expect(html.includes("p-x:[min(1rem,4%)]")).toEqual(true);
  expect(html.includes("p-x:[min(2rem,4%)]@sm")).toEqual(true);
});
