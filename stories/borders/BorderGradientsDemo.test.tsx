import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "./BorderGradientsDemo";

test("gradient border type demos explain direction, shape, anchors, and interpolation", () => {
  const linear = renderToStaticMarkup(<BorderLinearDemo />);
  expect(linear).toContain("border-linear-to:right");
  expect(linear).toContain("border-linear-to:bottom-right");
  expect(linear).toContain("border-linear:45");
  expect(linear).toContain("border-linear:oklch");
  expect(linear).toContain("border-via:cyan-500");

  const radial = renderToStaticMarkup(<BorderRadialDemo />);
  expect(radial).toContain("border-radial:circle");
  expect(radial).toContain("border-radial:closest-side");
  expect(radial).toContain("border-radial-at:top-left");
  expect(radial).toContain("border-radial-at:bottom-right");

  const conic = renderToStaticMarkup(<BorderConicDemo />);
  expect(conic).toContain("border-conic:90");
  expect(conic).toContain("border-conic-at:top-left");
});

test("gradient border color stops cover palette, css variable fallback, and arbitrary values", () => {
  const from = renderToStaticMarkup(<BorderFromDemo />);
  expect(from).toContain("border-from:violet-500");
  expect(from).toContain("border-from:transparent");
  expect(from).toContain("border-from:$brand|#7c3aed");
  expect(from).toContain("border-from-position:[10px]");

  const via = renderToStaticMarkup(<BorderViaDemo />);
  expect(via).toContain("border-via:cyan-500");
  expect(via).toContain("border-via:$accent|#22d3ee");
  expect(via).toContain("border-via:[color-mix(in_oklab,#22d3ee_70%,white)]");
  expect(via).toContain("border-via-position:$stop|50%");

  const to = renderToStaticMarkup(<BorderToDemo />);
  expect(to).toContain("border-to:transparent");
  expect(to).toContain("border-to:[rebeccapurple]");
  expect(to).toContain("border-to:$surface|transparent");
  expect(to).toContain("border-to-position:[calc(100%-1rem)]");
});
