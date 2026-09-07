import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Specimen } from "./Specimen";

test("reserves generous specimen padding for larger viewports", () => {
  const html = renderToStaticMarkup(<Specimen framed>Example</Specimen>);
  expect(html.includes("p:4 p:8@sm")).toEqual(true);
});
