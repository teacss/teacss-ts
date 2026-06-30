import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BgConicDemo, BgFromDemo, BgLinearDemo, BgRadialDemo, BgToDemo, BgViaDemo } from "./BackgroundGradientsDemo";

test("gradient type demos explain direction, shape, anchors, and interpolation", () => {
  const linear = renderToStaticMarkup(<BgLinearDemo />);
  expect(linear).toContain("bg-linear-to:right");
  expect(linear).toContain("bg-linear-to:bottom-right");
  expect(linear).toContain("bg-linear:45");
  expect(linear).toContain("bg-linear:135");
  expect(linear).toContain("bg-linear:oklch");
  expect(linear).toContain("bg-via:cyan-500");

  const radial = renderToStaticMarkup(<BgRadialDemo />);
  expect(radial).toContain("bg-radial:circle");
  expect(radial).toContain("bg-radial:closest-side");
  expect(radial).toContain("bg-radial-at:top-left");
  expect(radial).toContain("bg-radial-at:bottom-right");

  const conic = renderToStaticMarkup(<BgConicDemo />);
  expect(conic).toContain("bg-conic:90");
  expect(conic).toContain("bg-conic-at:top-left");
});

test("color-stop demos cover palette, opacity, css variable fallback, and arbitrary colors", () => {
  const from = renderToStaticMarkup(<BgFromDemo />);
  expect(from).toContain("bg-from:violet-500");
  expect(from).toContain("bg-from:transparent");
  expect(from).toContain("bg-from:violet-500/50");
  expect(from).toContain("bg-from:$brand|#7c3aed");
  expect(from).toContain("bg-from-position:[10px]");

  const via = renderToStaticMarkup(<BgViaDemo />);
  expect(via).toContain("bg-via:cyan-500");
  expect(via).toContain("bg-via:$accent|#22d3ee");
  expect(via).toContain("bg-via:[color-mix(in_oklab,#22d3ee_70%,white)]");
  expect(via).toContain("bg-via-position:$stop|50%");

  const to = renderToStaticMarkup(<BgToDemo />);
  expect(to).toContain("bg-to:transparent");
  expect(to).toContain("bg-to:[rebeccapurple]");
  expect(to).toContain("bg-to:$surface|transparent");
  expect(to).toContain("bg-to-position:[calc(100%-1rem)]");
});
