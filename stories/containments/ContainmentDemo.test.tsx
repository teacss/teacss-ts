import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo } from "./ContainmentDemo";

const containmentTable = tables.containments as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => containmentTable[property]?.map((row) => row.class) ?? [];

const containmentDemos: [string, ComponentType][] = [
  ["contain", ContainDemo],
  ["content-visibility", ContentVisibilityDemo],
  ["container-type", ContainerTypeDemo],
  ["container-name", ContainerNameDemo],
  ["contain-intrinsic-size", ContainIntrinsicSizeDemo],
  ["contain-intrinsic-width", ContainIntrinsicWidthDemo],
  ["contain-intrinsic-height", ContainIntrinsicHeightDemo],
  ["contain-intrinsic-block-size", ContainIntrinsicBlockSizeDemo],
  ["contain-intrinsic-inline-size", ContainIntrinsicInlineSizeDemo],
];

test.each(containmentDemos)("%s demo teaches every generated containment token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
  expect(html).toContain('aria-label="Description"');
});

test("contain demo teaches every standard contain keyword", () => {
  const html = renderToStaticMarkup(<ContainDemo />);

  for (const value of ["none", "strict", "content", "size", "inline-size", "layout", "style", "paint"]) {
    expect(html).toContain(`contain:${value}`);
  }

  expect(html).toContain("paint containment clips descendant painting");
  expect(html).toContain("combines size, layout, style, and paint");
  expect(html).toContain("intrinsic size");
});

test("content-visibility demo teaches visible, hidden, and auto rendering", () => {
  const html = renderToStaticMarkup(<ContentVisibilityDemo />);

  for (const value of ["visible", "hidden", "auto"]) {
    expect(html).toContain(`content-vis:${value}`);
  }

  expect(html).toContain("skip rendering");
  expect(html).toContain("reserve layout space");
});

test("container demos teach query type and named container targeting", () => {
  const typeHtml = renderToStaticMarkup(<ContainerTypeDemo />);
  const nameHtml = renderToStaticMarkup(<ContainerNameDemo />);

  for (const value of ["inline-size", "size", "normal"]) {
    expect(typeHtml).toContain(`container-type:${value}`);
  }

  expect(nameHtml).toContain("container-name:sidebar");
  expect(nameHtml).toContain("container-name:main");
  expect(nameHtml).toContain("container-name:none");
  expect(nameHtml).toContain("@container-sm/sidebar");
});
