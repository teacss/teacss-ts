import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const spacingTable = tables.spacing as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => spacingTable[property]?.map((row) => row.class) ?? [];
const spacingDemos: [string, ComponentType][] = [
  ["padding", PaddingDemo],
  ["margin", MarginDemo],
  ["space", SpaceDemo],
];

const fallbackCssVarValue = '<span class="syntax-function">var</span><span class="syntax-punctuation">(</span><span class="syntax-variable">--x</span><span class="syntax-punctuation">,</span> <span class="syntax-number">2px</span><span class="syntax-punctuation">)</span>';

function expectCssDeclaration(html: string, property: string, value: string) {
  expect(html).toContain(`<span class="syntax-property">${property}</span><span class="syntax-punctuation">:</span> ${value}<span class="syntax-punctuation">;</span>`);
}

function expectAxisPaddingDemo(html: string, prefix: "px" | "py", property: "padding-inline" | "padding-block") {
  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`aria-label="${prefix}:${value}"`);
    expect(html).toContain(`data-token="${prefix}:${value}"`);
  }

  for (const value of ["0.5", "1/2", "10px", "10dvw", "[--my-var]", "[2px_4px]", "$value", "$x|2px"]) {
    expect(html).toContain(`aria-label="${prefix}:${value}"`);
  }

  expectCssDeclaration(html, property, fallbackCssVarValue);
  expect(html).toContain(`class="${prefix}:4x"`);
}

test.each(spacingDemos)("%s demo keeps every generated token inside a Description section", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
});

test("padding examples use representative padding authoring forms visibly", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  for (const token of ["p:2x", "p:4x", "p:8x", "px:4x", "py:4x", "pt:6x", "pr:6x", "pb:6x", "pl:6x", "pis:8x", "pie:8x", "pbs:8x", "pbe:8x", "p:0", "p:[2px_4px]", "p:$x|2px", "p:4!"]) {
    expect(html).toContain(`class="${token}"`);
    expect(html).toContain(`data-token="${token}"`);
  }
  expect(html).toContain("Uses TeaCSS spacing token 2x for padding inside the border.");
  expect(html).toContain("Reads padding from --x and falls back to 2px when the variable is unset.");
  expect(html).toContain("Uses an exact CSS value for padding; underscores inside brackets become spaces.");
  expect(html).toContain("box-sizing:content-box");
});

test("spacing scale preview targets do not inline the spacing property under test", () => {
  const paddingHtml = renderToStaticMarkup(<PaddingDemo />);
  const paddingTargets = Array.from(paddingHtml.matchAll(/class="(p|px|py):[1-9]x" style="([^"]*)"/g));

  expect(paddingTargets.length).toEqual(5);
  for (const target of paddingTargets) {
    expect(target[2]?.includes("padding:")).toEqual(false);
    expect(target[2]?.includes("padding-inline")).toEqual(false);
    expect(target[2]?.includes("padding-block")).toEqual(false);
  }

  const marginHtml = renderToStaticMarkup(<MarginDemo />);
  const marginTargets = Array.from(marginHtml.matchAll(/class="m:[1-9]x" style="([^"]*)"/g));

  expect(marginTargets.length).toEqual(3);
  for (const target of marginTargets) expect(target[1]?.includes("margin:")).toEqual(false);
});

test("padding-inline demo mirrors the p:* value examples", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  expectAxisPaddingDemo(html, "px", "padding-inline");
});

test("padding-block demo mirrors the p:* value examples", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  expectAxisPaddingDemo(html, "py", "padding-block");
});

test("padding demo uses background-color style two-column example rows", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);
  const exampleTitles = Array.from(html.matchAll(/<h4[^>]*>([^<]+)<\/h4>/g), ([, title]) => title);
  const themeScaleStart = html.indexOf('data-family="all-sides-theme-scale"');
  const numericScaleStart = html.indexOf('data-family="all-sides-numeric-scale"');
  const themeScaleHtml = html.slice(themeScaleStart, numericScaleStart);

  expect(html.match(/data-padding-example-row=""/g)?.length).toBe(6);
  expect(html).toContain('data-padding-example-list=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html.match(/data-padding-example-samples="" data-padding-example-sample-layout="four"/g)?.length).toBe(2);
  expect(html).toContain("grid-template-columns: repeat(4, minmax(0, 1fr))");
  expect(exampleTitles).toEqual(["All sides", "Axis shorthands", "Physical edges", "Logical inline edges", "Logical block edges", "Supported value forms"]);
  expect(html.indexOf("Supported value forms")).toBeLessThan(themeScaleStart);
  expect(html).toContain("Complete list of spacing scale tokens");
  expect(html).toContain('data-family="all-sides-theme-scale"');
  expect(html).toContain('data-family="all-sides-numeric-scale"');
  expect(html).toContain('data-family="all-sides-absolute-lengths"');
  expect(html).toContain('data-family="all-sides-font-percent-units"');
  expect(html).toContain('data-family="all-sides-viewport-units"');
  expect(html).toContain('data-family="all-sides-container-units"');
  expect(html).toContain('data-family="all-sides-supported-forms"');
  expect(html).toContain('data-family="axis-shorthands"');
  expect(html).toContain('data-family="physical-edges"');
  expect(html).toContain('data-family="logical-inline-edges"');
  expect(html).toContain('data-family="logical-block-edges"');
  expect(html).toContain('data-reference-preview=""');
  expect(html).not.toContain("data-token-columns=");
  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) expect(themeScaleHtml).toContain(`data-token="p:${value}"`);
  expect(themeScaleHtml).not.toContain('data-token="p:0"');
  expect(themeScaleHtml).not.toContain('data-token="p:10px"');
  expect(themeScaleStart).toBeLessThan(numericScaleStart);
  expect(numericScaleStart).toBeLessThan(html.indexOf('data-family="axis-shorthands"'));
  expect(html.indexOf('data-family="axis-shorthands"')).toBeLessThan(html.indexOf('data-token="px:1x"'));
  expect(html.indexOf('data-family="physical-edges"')).toBeLessThan(html.indexOf('data-token="pt:1x"'));
  expect(html).not.toContain('data-reference-group="padding"');
  expect(html).not.toContain('data-reference-group="padding-inline"');
  expect(html).toContain("border-top:1px dashed");
  expect(html).not.toContain(">p:</code>");
  expect(html).not.toContain(">px:</code>");
  expect(html).not.toContain(">py:</code>");
});

test("margin demo uses padding-style examples and grouped token reference", () => {
  const html = renderToStaticMarkup(<MarginDemo />);
  const exampleTitles = Array.from(html.matchAll(/<h4[^>]*>([^<]+)<\/h4>/g), ([, title]) => title);
  const themeScaleStart = html.indexOf('data-family="all-sides-theme-scale"');
  const keywordStart = html.indexOf('data-family="all-sides-css-keywords"');
  const themeScaleHtml = html.slice(themeScaleStart, keywordStart);

  expect(html.match(/data-margin-example-row=""/g)?.length).toBe(6);
  expect(html).toContain('data-margin-example-list=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html.match(/data-margin-example-samples="" data-margin-example-sample-layout="four"/g)?.length).toBe(2);
  expect(exampleTitles).toEqual(["All sides", "Axis shorthands", "Physical edges", "Logical inline edges", "Logical block edges", "Supported value forms"]);
  expect(html.indexOf("Supported value forms")).toBeLessThan(themeScaleStart);

  for (const token of ["m:2x", "m:4x", "m:8x", "mx:auto", "my:6x", "mt:6x", "mr:6x", "mb:6x", "ml:6x", "mis:6x", "mie:6x", "mbs:6x", "mbe:6x", "m:0", "m:auto", "m:-1x", "m:$x|2px"]) {
    expect(html).toContain(`class="${token}"`);
    expect(html).toContain(`data-token="${token}"`);
  }

  expect(html).toContain("Complete list of spacing scale tokens, margin CSS keywords");
  expect(html).toContain('data-family="all-sides-theme-scale"');
  expect(html).toContain('data-family="all-sides-css-keywords"');
  expect(html).toContain('data-family="all-sides-supported-forms"');
  expect(html).toContain('data-family="axis-shorthands"');
  expect(html).toContain('data-family="physical-edges"');
  expect(html).toContain('data-family="logical-inline-edges"');
  expect(html).toContain('data-family="logical-block-edges"');
  expect(html).not.toContain("data-token-columns=");
  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) expect(themeScaleHtml).toContain(`data-token="m:${value}"`);
  expect(themeScaleHtml).not.toContain('data-token="m:auto"');
  expect(keywordStart).toBeLessThan(html.indexOf('data-family="all-sides-supported-forms"'));
  expect(html.indexOf('data-family="axis-shorthands"')).toBeLessThan(html.indexOf('data-token="mx:1x"'));
  expect(html.indexOf('data-family="physical-edges"')).toBeLessThan(html.indexOf('data-token="mt:1x"'));
  expect(html).not.toContain('data-reference-group="margin"');
  expect(html).not.toContain(">m:</code>");
});

test("space demo groups tokens with the matching axis examples", () => {
  const html = renderToStaticMarkup(<SpaceDemo />);

  expect(html).not.toContain("space-x: / space-y:");
  expect(html).toContain("<code");
  expect(html).toContain("space-y:</code>");
  expect(html).toContain("space-x:</code>");

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`aria-label="space-y:${value}"`);
    expect(html).toContain(`aria-label="space-x:${value}"`);
  }
  expect(html).toContain(`aria-label="space-y:reverse"`);
  expect(html).toContain(`aria-label="space-x:reverse"`);
  expect(html).toContain("Adds the 1x spacing token between sibling children on the block axis");
  expect(html).toContain("Flips the between-children spacing to the opposite side on the inline axis.");

  expect(html).toContain(`class="space-y:2x"`);
  expect(html).toContain(`class="space-y:6x"`);
  expect(html).toContain(`class="space-x:2x"`);
  expect(html).toContain(`class="space-x:6x"`);
});
