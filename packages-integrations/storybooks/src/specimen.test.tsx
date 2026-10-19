import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Specimen } from "./Specimen";

test("allows multiline caption values comfortable scalable leading", () => {
  const html = renderToStaticMarkup(<Specimen caption="grid-columns:[repeat(auto-fit,minmax(0,1fr))]" captionKind="code" framed />);
  expect(html.includes("font-size:1x line-height:2x overflow-wrap:anywhere")).toEqual(true);
});

test("keeps ordinary captions as prose and explicit machine values as code", () => {
  const prose = renderToStaticMarkup(<Specimen caption="A hidden tail leaves no separator on the last visible item." />);
  expect(prose).not.toContain("font-family:mono");
  expect(prose).toContain("font-size:3x font-size:2x@sm");
  const code = renderToStaticMarkup(<Specimen caption="sheet · sheet--inline-end" captionKind="code" />);
  expect(code).toContain("font-family:mono");
  expect(code).toContain("sheet · sheet--inline-end");
});

test("distinguishes a prose dash from the documented code-description separator", () => {
  const prose = renderToStaticMarkup(<Specimen caption="Loading — wait before showing the spinner" captionKind="text" />);
  expect(prose).not.toContain("font-family:mono");
  expect(prose).toContain("Loading — wait before showing the spinner");
  const code = renderToStaticMarkup(<Specimen caption="p:4 — inset — preserved description" />);
  expect(code).toContain("font-family:mono");
  expect(code).toContain(">p:4</span>");
  expect(code).toContain("inset — preserved description");
});

test("uses a uniform specimen inset and leaves focus indicators unclipped", () => {
  const html = renderToStaticMarkup(<Specimen framed>Example</Specimen>);
  expect(html).toContain("gap:4 juc:center p:4");
  expect(html).not.toContain("overflow:hidden");
});
