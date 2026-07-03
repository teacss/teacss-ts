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
    expect(html).toContain(`class="${prefix}:${value}"`);
    expect(html).toContain(`data-token="${prefix}:${value}"`);
  }

  for (const value of ["0.5", "1/2", "10px", "10dvw", "[--my-var]", "[2px_4px]", "$value", "$x|2px"]) {
    expect(html).toContain(`aria-label="${prefix}:${value}"`);
  }

  expectCssDeclaration(html, property, fallbackCssVarValue);
}

test.each(spacingDemos)("%s demo keeps every generated token inside a Description section", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
});

test("padding scale preview applies every p:* spacing value visibly", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="p:${value}"`);
    expect(html).toContain(`data-token="p:${value}"`);
  }
  expect(html).toContain("Uses TeaCSS spacing token 1x for padding inside the border.");
  expect(html).toContain("Reads padding from --x and falls back to 2px when the variable is unset.");
  expect(html).toContain("Uses an exact CSS value for padding; underscores inside brackets become spaces.");
  expect(html).toContain("box-sizing:content-box");
});

test("spacing scale preview targets do not inline the spacing property under test", () => {
  const paddingHtml = renderToStaticMarkup(<PaddingDemo />);
  const paddingTargets = Array.from(paddingHtml.matchAll(/class="(p|px|py):[1-9]x" style="([^"]*)"/g));

  expect(paddingTargets.length).toEqual(27);
  for (const target of paddingTargets) {
    expect(target[2]?.includes("padding:")).toEqual(false);
    expect(target[2]?.includes("padding-inline")).toEqual(false);
    expect(target[2]?.includes("padding-block")).toEqual(false);
  }

  const marginHtml = renderToStaticMarkup(<MarginDemo />);
  const marginTargets = Array.from(marginHtml.matchAll(/class="m:[1-9]x" style="([^"]*)"/g));

  expect(marginTargets.length).toEqual(9);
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

test("padding demo keeps original examples in grouped order", () => {
  const html = renderToStaticMarkup(<PaddingDemo />);
  const labels = ["p:", "px:", "py:", "pt: / pr: / pb: / pl:", "pis: / pie:", "pbs: / pbe:"];
  const positions = labels.map((label) => html.indexOf(`>${label}</code>`));

  expect(positions.every((position) => position !== -1)).toBe(true);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  expect(html.indexOf("pbs: / pbe:")).toBeLessThan(html.indexOf('data-reference-group="padding"'));
  expect(html).toContain('data-reference-group="padding"');
  expect(html).toContain('data-reference-group="padding-inline"');
  expect(html).toContain("border-top:1px dashed");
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
