import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ClipRuleDemo, FillDemo, FillOpacityDemo, FillRuleDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDashoffsetDemo, StrokeDemo, StrokeLinecapDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "./SvgDemo";

const svgTable = tables.svgs as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => svgTable[property]?.map((row) => row.class) ?? [];

const svgDemos: [string, ComponentType][] = [
  ["fill-color", FillDemo],
  ["fill-opacity", FillOpacityDemo],
  ["stroke-color", StrokeDemo],
  ["stroke-opacity", StrokeOpacityDemo],
  ["stroke-width", StrokeWidthDemo],
  ["stroke-dasharray", StrokeDasharrayDemo],
  ["stroke-dashoffset", StrokeDashoffsetDemo],
  ["stroke-linecap", StrokeLinecapDemo],
  ["stroke-linejoin", StrokeLinejoinDemo],
  ["stroke-miterlimit", StrokeMiterlimitDemo],
  ["fill-rule", FillRuleDemo],
  ["clip-rule", ClipRuleDemo],
  ["paint-order", PaintOrderDemo],
  ["marker-start", MarkerStartDemo],
  ["marker-mid", MarkerMidDemo],
  ["marker-end", MarkerEndDemo],
];

const expectTokens = (html: string, tokens: readonly string[]) => {
  for (const token of tokens) expect(html).toContain(token);
};

test.each(svgDemos)("%s demo teaches every generated SVG token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("SVG fill and stroke color demos distinguish shape paint from outline paint", () => {
  const html = renderToStaticMarkup(
    <>
      <FillDemo />
      <StrokeDemo />
    </>,
  );

  expectTokens(html, ["fill-color:teal-500", "fill-color:transparent", "fill-color:current", "stroke-color:pink-500", "stroke-color:current"]);
  expect(html).toContain("inside of an SVG shape");
  expect(html).toContain("outline paint");
});

test("SVG opacity and stroke numeric demos teach visible value ramps", () => {
  const html = renderToStaticMarkup(
    <>
      <FillOpacityDemo />
      <StrokeOpacityDemo />
      <StrokeWidthDemo />
      <StrokeDasharrayDemo />
      <StrokeDashoffsetDemo />
      <StrokeMiterlimitDemo />
    </>,
  );

  expectTokens(html, [
    "fill-opacity:25",
    "fill-opacity:50",
    "fill-opacity:100",
    "stroke-opacity:25",
    "stroke-opacity:75",
    "stroke-opacity:100",
    "stroke-width:1",
    "stroke-width:4",
    "stroke-width:9",
    "stroke-dasharray:2",
    "stroke-dasharray:6",
    "stroke-dashoffset:2",
    "stroke-dashoffset:6",
    "stroke-miterlimit:1",
    "stroke-miterlimit:4",
    "stroke-miterlimit:10",
  ]);
  expect(html).toContain("dash/gap pattern");
  expect(html).toContain("miter spike");
});

test("SVG linecap and linejoin demos teach every standard endpoint and corner value", () => {
  const html = renderToStaticMarkup(
    <>
      <StrokeLinecapDemo />
      <StrokeLinejoinDemo />
    </>,
  );

  expectTokens(html, ["stroke-linecap:butt", "stroke-linecap:round", "stroke-linecap:square", "stroke-linejoin:miter", "stroke-linejoin:round", "stroke-linejoin:bevel", "stroke-linejoin:arcs", "stroke-linejoin:miter-clip"]);
  expect(html).toContain("open stroke endpoints");
  expect(html).toContain("corner shape");
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
});

test("SVG fill-rule and clip-rule demos compare nonzero with evenodd", () => {
  const html = renderToStaticMarkup(
    <>
      <FillRuleDemo />
      <ClipRuleDemo />
    </>,
  );

  expectTokens(html, ["fill-rule:nonzero", "fill-rule:evenodd", "clip-rule:nonzero", "clip-rule:evenodd"]);
  expect(html).toContain("winding");
  expect(html).toContain("holes");
});

test("SVG paint-order demo covers normal order, single paint phases, and bracketed combinations", () => {
  const html = renderToStaticMarkup(<PaintOrderDemo />);

  expectTokens(html, ["paint-order:normal", "paint-order:fill", "paint-order:stroke", "paint-order:markers", "paint-order:[stroke_fill]"]);
  expect(html).toContain("fill, stroke, markers");
  expect(html).toContain("stroke first");
});

test("SVG marker demos explain start, middle, and end vertices", () => {
  const html = renderToStaticMarkup(
    <>
      <MarkerStartDemo />
      <MarkerMidDemo />
      <MarkerEndDemo />
    </>,
  );

  expectTokens(html, ["svg-marker-start:url(#arrow-start)", "svg-marker-mid:url(#marker-dot)", "svg-marker-end:url(#arrow-end)"]);
  expect(html).toContain("first vertex");
  expect(html).toContain("middle vertex");
  expect(html).toContain("final vertex");
});
