import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

const opacityTokens = ["opacity:0", "opacity:5", "opacity:10", "opacity:20", "opacity:25", "opacity:30", "opacity:40", "opacity:50", "opacity:60", "opacity:70", "opacity:75", "opacity:80", "opacity:90", "opacity:95", "opacity:100"] as const;
const mixBlendTokens = [
  "mix-blend:normal",
  "mix-blend:multiply",
  "mix-blend:screen",
  "mix-blend:overlay",
  "mix-blend:darken",
  "mix-blend:lighten",
  "mix-blend:color-dodge",
  "mix-blend:color-burn",
  "mix-blend:hard-light",
  "mix-blend:soft-light",
  "mix-blend:difference",
  "mix-blend:exclusion",
  "mix-blend:hue",
  "mix-blend:saturation",
  "mix-blend:color",
  "mix-blend:luminosity",
  "mix-blend:plus-darker",
  "mix-blend:plus-lighter",
] as const;
const backgroundBlendTokens = mixBlendTokens.filter((token) => token !== "mix-blend:plus-darker" && token !== "mix-blend:plus-lighter").map((token) => token.replace("mix-blend:", "bg-blend:"));

test("opacity demo teaches the full generated opacity ramp", () => {
  const html = renderToStaticMarkup(<OpacityDemo />);

  expectTokens(html, opacityTokens);
  expect(html).toContain("whole element");
});

test("mix-blend demo teaches every generated blend mode", () => {
  const html = renderToStaticMarkup(<MixBlendModeDemo />);

  expectTokens(html, mixBlendTokens);
  expect(html).toContain("backdrop");
  expect(html).toContain("separable");
  expect(html).toContain("component");
});

test("background-blend demo teaches every generated background blend mode", () => {
  const html = renderToStaticMarkup(<BackgroundBlendModeDemo />);

  expectTokens(html, backgroundBlendTokens);
  expect(html).toContain("background layers");
});

test("isolation demo teaches normal, isolated, and cascade reset values", () => {
  const html = renderToStaticMarkup(<IsolationDemo />);

  expectTokens(html, ["isolation:auto", "isolation:isolate", "isolation:inherit", "isolation:initial", "isolation:revert", "isolation:revert-layer", "isolation:unset"]);
  expect(html).toContain("stacking context");
});
