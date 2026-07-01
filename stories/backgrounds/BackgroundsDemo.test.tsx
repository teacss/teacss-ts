import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

const backgroundTable = tables.backgrounds as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => backgroundTable[property]?.map((row) => row.class) ?? [];

const finiteDemos: [string, ComponentType][] = [
  ["background-color", BackgroundColorDemo],
  ["background-repeat", BackgroundRepeatDemo],
  ["background-position", BackgroundPositionDemo],
  ["background-size", BackgroundSizeDemo],
  ["background-clip", BackgroundClipDemo],
  ["background-origin", BackgroundOriginDemo],
  ["background-image", BackgroundImageDemo],
  ["background-attachment", BackgroundAttachmentDemo],
];

test.each(finiteDemos)("%s demo renders every generated token as a visible example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(token);
});

test.each(finiteDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(`data-token="${token}"`);
  expect(html).toContain('aria-label="Description"');
});

test("background repeat explains tiling values in beginner terms", () => {
  const html = renderToStaticMarkup(<BackgroundRepeatDemo />);

  expect(html).toContain("Tiles the image on both axes");
  expect(html).toContain("Repeats the image only across the inline axis");
  expect(html).toContain("Disables image tiling");
});

test("background color and image demos teach palette, alpha, variables, arbitrary images, and reset", () => {
  const color = renderToStaticMarkup(<BackgroundColorDemo />);
  expect(color).toContain("bg-color:blue-500");
  expect(color).toContain("bg-color:blue-500/50");
  expect(color).toContain("bg-color:$surface|white");
  expect(color).toContain("transparent");
  expect(color).toContain("currentColor");

  const image = renderToStaticMarkup(<BackgroundImageDemo />);
  expect(image).toContain("bg-image:[linear-gradient");
  expect(image).toContain("bg-image:[radial-gradient");
  expect(image).toContain("bg-image:none");
});
