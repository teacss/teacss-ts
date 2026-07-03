import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";

test("mask gradient demos cover angle units, fallback stops, radial sizing, and conic placement", () => {
  const linear = renderToStaticMarkup(<MaskLinearDemo />);
  expect(linear).toContain("mask-linear:[0.5turn]");
  expect(linear).toContain("mask-linear-from:$fade|black");
  expect(linear).toContain("mask-linear-from:[rgba(0,0,0,.85)]");
  expect(linear).toContain("mask-linear-via:50%");
  expect(linear).toContain("mask-linear-to:70%");

  const radial = renderToStaticMarkup(<MaskRadialDemo />);
  expect(radial).toContain("mask-radial:closest-side");
  expect(radial).toContain("mask-radial:farthest-corner");
  expect(radial).toContain("mask-radial:circle mask-radial:[120px]");
  expect(radial).toContain("mask-radial:[120px]");
  expect(radial).toContain("mask-radial-at:bottom-right");
  expect(radial).toContain("mask-radial-via:$mid|black");
  expect(radial).toContain("mask-radial-via:45%");

  const conic = renderToStaticMarkup(<MaskConicDemo />);
  expect(conic).toContain("mask-conic:[0.25turn]");
  expect(conic).toContain("mask-conic-at:bottom-right");
  expect(conic).toContain("mask-conic-via:$sweep|black");
  expect(conic).toContain("mask-conic-via:60%");
  expect(conic).toContain("mask-conic-to:75%");
});

test("edge mask demos cover one-sided and two-axis position stops", () => {
  const edges = renderToStaticMarkup(<MaskEdgesDemo />);
  expect(edges).toContain("mask-b-from:20%");
  expect(edges).toContain("mask-b-to:80%");
  expect(edges).toContain("mask-l-from:4");
  expect(edges).toContain("mask-l-to:80%");
  expect(edges).toContain("mask-x-from:20%");
  expect(edges).toContain("mask-x-to:80%");
  expect(edges).toContain("mask-y-from:15%");
  expect(edges).toContain("mask-y-to:85%");
});
