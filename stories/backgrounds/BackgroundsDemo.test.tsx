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

test("background-size samples do not inline a background shorthand that resets size", () => {
  const html = renderToStaticMarkup(<BackgroundSizeDemo />);
  const samples = Array.from(html.matchAll(/class="bg-size:[^"]*" style="([^"]*)"/g));

  expect(samples.length).toEqual(4);
  for (const sample of samples) {
    expect(sample[1]?.includes("background:")).toEqual(false);
    expect(sample[1]?.includes("background-size")).toEqual(false);
    expect(sample[1]?.includes("background-color:#1e1b4b")).toEqual(true);
  }
});

test("background color uses a title, examples, and collapsed token reference structure", () => {
  const html = renderToStaticMarkup(<BackgroundColorDemo />);

  expect(html).toContain(">background-color</h2>");
  expect(html).toContain("W3C CSS: background-color");
  expect(html).toContain('data-examples-reference="open"');
  expect(html).toContain('data-examples-reference-body=""');
  expect(html).toContain('data-collapsible-reference=""');
  expect(html).toContain('data-collapsible-body=""');
  expect(html).toContain("<details open");
  expect(html).toContain(">Core examples</span>");
  expect(html).toContain("Theme palette");
  expect(html).toContain("Opacity suffix");
  expect(html).toContain("CSS variable fallback");
  expect(html).toContain("CSS color keywords and functions");
  expect(html).toContain("Arbitrary color");
  expect(html).toContain("Special color behavior");
  expect(html).toContain("<details");
  expect(html).toContain('data-token-reference="collapsed"');
  expect(html).toContain('data-token-reference-body=""');
  expect(html).toContain("[data-collapsible-reference]:not([open]) [data-collapsible-body]");
  expect(html.indexOf('data-examples-reference="open"')).toBeLessThan(html.indexOf("[data-collapsible-reference]:not([open]) [data-collapsible-body]"));
  expect(html).toContain(">Token reference</span>");
  expect(html).toContain("Complete list of theme palette tokens");
  expect(html).toContain("max-width:72ch");
  expect(html.split("color:color-mix(in oklab, currentColor 55%, transparent);").length - 1).toBeGreaterThanOrEqual(2);
  expect(html).not.toContain("Palette matrix");
  expect(html).not.toContain("matrix below");
  expect(html).not.toContain("Palette colors");
  expect(html).not.toContain("31 colors / 12 steps");
  expect(html).not.toContain("generated values");
  expect(html).not.toContain("steps each");
  expect(html).not.toContain("Input form examples");
  expect(html).toContain("CSS color keywords");
  expect(html).toContain("Supported forms");
  expect(html).toContain("Global keywords");
  expect(html).not.toContain("Supported input forms");
  expect(html).not.toContain("CSS keyword values");
  expect(html).toContain("Theme tokens");
  expect(html).not.toContain(">All tokens</h3>");
  expect(html).not.toContain("Palette families, CSS color keywords, TeaCSS-supported forms, and global keywords grouped for quick scanning");
  expect(html).toContain("data-reference-preview");
  expect(html).toContain('data-token-columns="6"');
  expect(html).toContain('data-step="500"');
  expect(html).toContain("--demo-checker-color");
  expect(html).toContain("--demo-on-palette-fill");
  expect(html).toContain("--demo-on-soft-fill");
  expect(html).toContain("--demo-transparent-text");
  expect(html).toContain("border-top:1px dashed");
  expect(html).toContain('aria-label="blue"');
  expect(html).toContain('data-family="blue"');
  expect(html).toContain('data-family="css-color-keywords"');
  expect(html).toContain('data-family="supported-forms"');
  expect(html).toContain('data-family="global-keywords"');
  expect(html).not.toContain('data-family="supported-input-forms"');
  expect(html).not.toContain(">blue</p>");
  expect(html).toContain(">CSS color keywords</p>");
  expect(html).toContain(">Supported forms</p>");
  expect(html).toContain(">Global keywords</p>");
  expect(html.indexOf("W3C CSS: background-color")).toBeLessThan(html.indexOf(">Core examples</span>"));
  expect(html.indexOf(">Core examples</span>")).toBeLessThan(html.indexOf(">Token reference</span>"));
  expect(html.indexOf("Token reference")).toBeLessThan(html.indexOf(">Theme tokens</h3>"));
  expect(html.indexOf('data-family="blue"')).toBeLessThan(html.indexOf('data-token="bg-color:blue-100"'));
  expect(html.indexOf('data-family="css-color-keywords"')).toBeLessThan(html.indexOf('data-token="bg-color:red"'));
  expect(html.indexOf('data-family="supported-forms"')).toBeLessThan(html.indexOf('data-token="bg-color:$value"'));
  expect(html.indexOf('data-family="global-keywords"')).toBeLessThan(html.indexOf('data-token="bg-color:inherit"'));
  expect(html.indexOf("bg-color:blue-500/50")).toBeLessThan(html.indexOf("Theme tokens"));
  expect(html).toContain('data-token="bg-color:red"');
  expect(html).toContain('data-token="bg-color:#fff"');
  expect(html).toContain('data-token="bg-color:rgb(0,0,0)"');
  expect(html).toContain('data-token="bg-color:[lab(50%_40_59.5)]"');
  expect(html).toContain('data-token="bg-color:$value"');
  expect(html).toContain('data-token="bg-color:$value|white"');
  expect(html).toContain('data-token="bg-color:$value|rgb(0,0,0)"');
  expect(html).toContain('data-token="bg-color:red-500/50"');
  expect(html).toContain('data-token="bg-color:current/50"');
  expect(html).toContain('data-token="bg-color:$value/50"');
  expect(html).toContain('data-token="bg-color:[#abc]/30"');
  expect(html).toContain('data-token="bg-color:inherit"');
  expect(html).toContain('data-token="bg-color:revert-layer"');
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
