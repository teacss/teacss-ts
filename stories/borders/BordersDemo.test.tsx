import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "./BorderGradientsDemo";
import {
  BorderColorDemo,
  BorderImageDemo,
  BorderImageOutsetDemo,
  BorderImageSliceDemo,
  BorderImageSourceDemo,
  BorderImageWidthDemo,
  BorderRadiusDemo,
  BorderRepeatDemo,
  BorderShapeDemo,
  BorderStyleDemo,
  BorderWidthDemo,
  CornerDemo,
  CornerShapeDemo,
  DivideColorDemo,
  DivideStyleDemo,
  DivideWidthDemo,
  OutlineColorDemo,
  OutlineOffsetDemo,
  OutlineStyleDemo,
  OutlineWidthDemo,
} from "./BordersDemo";

const bordersTable = { ...tables.borders, ...tables.outlines, ...tables.dividers, ...tables.gradients } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => bordersTable[property]?.map((row) => row.class) ?? [];

const guidedDemos: [string, ComponentType][] = [
  ["border-width", BorderWidthDemo],
  ["border-color", BorderColorDemo],
  ["border-style", BorderStyleDemo],
  ["border-radius", BorderRadiusDemo],
  ["corner-shape", CornerShapeDemo],
  ["corner", CornerDemo],
  ["border-shape", BorderShapeDemo],
  ["outline-width", OutlineWidthDemo],
  ["outline-style", OutlineStyleDemo],
  ["outline-color", OutlineColorDemo],
  ["outline-offset", OutlineOffsetDemo],
  ["divide-width", DivideWidthDemo],
  ["divide-style", DivideStyleDemo],
  ["divide-color", DivideColorDemo],
  ["border-image-source", BorderImageSourceDemo],
  ["border-image-slice", BorderImageSliceDemo],
  ["border-image-width", BorderImageWidthDemo],
  ["border-image-outset", BorderImageOutsetDemo],
  ["border-image", BorderImageDemo],
  ["border-repeat", BorderRepeatDemo],
  ["border-linear", BorderLinearDemo],
  ["border-radial", BorderRadialDemo],
  ["border-conic", BorderConicDemo],
  ["border-from", BorderFromDemo],
  ["border-via", BorderViaDemo],
  ["border-to", BorderToDemo],
];

test.each(guidedDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(`data-token="${token}"`);
  expect(html).toContain('aria-label="Description"');
});

test("border style demos explain common line styles in beginner terms", () => {
  const borderStyleHtml = renderToStaticMarkup(<BorderStyleDemo />);
  const outlineStyleHtml = renderToStaticMarkup(<OutlineStyleDemo />);

  expect(borderStyleHtml).toContain("Draws one continuous border line.");
  expect(borderStyleHtml).toContain("Removes the border line; the used border width behaves as 0.");
  expect(outlineStyleHtml).toContain("Lets the browser choose the outline style, commonly used for focus rings.");
  expect(outlineStyleHtml).toContain("Draws two parallel outline lines.");
});

test("border repeat explains every border-image tiling mode", () => {
  const html = renderToStaticMarkup(<BorderRepeatDemo />);

  expect(html).toContain("Stretches each border-image slice until it fills the edge.");
  expect(html).toContain("Tiles the border-image slices along the edge and clips partial tiles.");
  expect(html).toContain("Distributes leftover space between whole border-image tiles.");
});

test("border radius demo distinguishes rounded helpers from W3C side-radius shorthands", () => {
  const html = renderToStaticMarkup(<BorderRadiusDemo />);

  expect(html).toContain("rounded:* writes corner longhands");
  expect(html).toContain("Direct border-*-radius: prefixes emit the W3C side-radius shorthand");
  expect(html).toContain("border-top-radius:[10px_28px]");
  expect(html).toContain("border-block-start-radius:[10px_28px/16px_32px]");
  expect(html).toContain("the two values map to the two corners on that side");
  expect(html).toContain("W3C slash syntax");
});

test("corner demos distinguish radius, shape, shorthand, and border path", () => {
  const cornerShapeHtml = renderToStaticMarkup(<CornerShapeDemo />);
  const cornerHtml = renderToStaticMarkup(<CornerDemo />);
  const borderShapeHtml = renderToStaticMarkup(<BorderShapeDemo />);

  expect(cornerShapeHtml).toContain("corner-shape needs a nonzero radius");
  expect(cornerShapeHtml).toContain("corner-top-left-shape:superellipse(2)");
  expect(cornerHtml).toContain("corner:* combines the radius value and the corner-shape value");
  expect(cornerHtml).toContain("corner-top:[10px_26px_scoop_notch]");
  expect(cornerHtml).toContain('data-support="browser-gated"');
  expect(borderShapeHtml).toContain("border-radius and corner-shape are ignored");
  expect(borderShapeHtml).toContain("border-shape:[circle(50%)_padding-box,_inset(10%)_content-box]");
  expect(borderShapeHtml).toContain('data-support="browser-gated"');
  expect(borderShapeHtml).toContain("CSS.supports");
});

test("divide width and color demos include a visible divider style", () => {
  const widthHtml = renderToStaticMarkup(<DivideWidthDemo />);
  const colorHtml = renderToStaticMarkup(<DivideColorDemo />);

  expect(widthHtml).toContain("divide-y-width:2 divide-style:solid divide-color:teal-500");
  expect(widthHtml).toContain("divide-x-width:2 divide-style:solid divide-color:teal-500 flex");
  expect(colorHtml).toContain("divide-color:teal-500 divide-style:solid divide-y-width:2");
  expect(colorHtml).toContain("divide-color:pink-500 divide-style:solid divide-y-width:2");
});
