import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cssLearningDeclarations } from "../_shared/cssValueLearning";
import tables from "./tables.generated.json";
import { propRender } from "./vocabRender";

type GeneratedRow = {
  class: string;
  css: string;
};

type StoryExport = {
  name?: string;
  render?: (args?: unknown, context?: { globals: { theme: string } }) => ReactNode;
};

const data = tables as Record<string, Record<string, GeneratedRow[]>>;
const colorStopProperties = /^(?:bg|border|mask)-(?:from|via|to)$/;
const globalKeywordValues = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const cssKeywordValues = new Set(["auto", "normal", "none", "full", "min", "max", "fit", "stretch", "thin", "medium", "thick", "contain", "cover"]);
const lengthPropertyPattern =
  /(?:^|-)width$|(?:^|-)height$|(?:^|-)size$|(?:^|-)gap$|(?:^|-)margin$|(?:^|-)padding$|(?:^|-)inset$|(?:^|-)offset$|(?:^|-)radius$|(?:^|-)spacing$|(?:^|-)basis$|(?:^|-)indent$|(?:^|-)blur$|(?:^|-)spread$|(?:^|-)outset$|(?:^|-)dashoffset$|line-height|line-padding|tab-size|border-spacing|translate|perspective|distance|stroke-width|outline-width|rule-width|block-step-size|view-timeline-inset|shape-margin|overflow-clip-margin|columns|column-width|hyphenate-limit-zone|baseline-shift|initial-letter-wrap/;
const lengthValuePattern =
  /-?\d+(?:\.\d+)?%|var\(--(?:spacing|container|font-size|line-height|letter-spacing|word-spacing|radius|blur)-|\b\d+(?:\.\d+)?(?:px|pt|pc|in|cm|mm|rpx|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)\b|calc\(var\(--spacing\)|\b(?:min-content|max-content|fit-content)\b|100vw|100vh/;
const numericValuePattern = /^-?\d+(?:\.\d+)?(?:\/\d+)?$/;

async function storyModuleFor(category: string): Promise<Record<string, StoryExport>> {
  return await import(`../${category}/${category}.stories.tsx`);
}

function storyFor(module: Record<string, StoryExport>, property: string) {
  return Object.values(module).find((value) => value?.name === property && typeof value.render === "function");
}

function renderStory(story: StoryExport) {
  return renderToStaticMarkup(story.render?.({}, { globals: { theme: "light" } }) ?? null);
}

function hasPaletteRows(rows: readonly GeneratedRow[]) {
  return rows.some((row) => row.css.includes("var(--color-"));
}

function isColorReferencePage(property: string, rows: readonly GeneratedRow[]) {
  return hasPaletteRows(rows) && (property.includes("color") || colorStopProperties.test(property));
}

function isLengthReferencePage(property: string, rows: readonly GeneratedRow[]) {
  return lengthPropertyPattern.test(property) && rows.some((row) => lengthValuePattern.test(row.css));
}

function tokenValue(className: string) {
  const colonIndex = className.indexOf(":");
  return colonIndex === -1 ? className : className.slice(colonIndex + 1);
}

function normalizedValue(value: string) {
  return value.replace(/!$/, "").split("@")[0];
}

function hasNumericOrThemeLengthRows(rows: readonly GeneratedRow[]) {
  return rows.some((row) => {
    const value = normalizedValue(tokenValue(row.class));
    if (globalKeywordValues.has(value) || cssKeywordValues.has(value)) return false;
    if (value.startsWith("$") || value.startsWith("[") || value.includes("|")) return false;
    return numericValuePattern.test(value) || lengthValuePattern.test(row.css);
  });
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function styleDeclares(style: string, property: string) {
  return new RegExp(`(?:^|;)${escapeRegExp(property)}:`).test(style);
}

function isAllowedInlineOverride(category: string, property: string, className: string, cssProperty: string) {
  return category === "navigations" && property === "screen-reader" && className.startsWith("sr:") && (cssProperty === "padding" || cssProperty === "margin");
}

test("generic generated previews use two-column representative rows", () => {
  const Render = propRender("layouts", "overlay");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-generated-example-row=""');
  expect(html).toContain('data-generated-example-samples=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html).toContain("Representative tokens");
  expect(html).toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-family="css-keywords"');
  expect(html).not.toContain("injects the emitted CSS");
  expect(html).not.toContain("applies its real TeaCSS token");
});

test("generic generated previews also apply the real TeaCSS class", () => {
  const Render = propRender("publishing", "column-width");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-example-profile="length"');
  expect(html).toContain('class="vr-example-subject vr-example-length column-width:auto"');
  expect(html).toContain('data-example-token="column-width:auto"');
});

test("generic anchor positioning previews use an anchor placement scene", () => {
  const Render = propRender("anchors", "position-try-order");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-example-scene="anchor-placement"');
  expect(html).toContain("anchor target");
  expect(html).toContain("floating panel");
  expect(html).toContain('data-example-token="position-try-order:most-width"');
});

test("generic text overflow previews use constrained copy instead of standalone boxes", () => {
  const Render = propRender("overflows", "max-lines");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-example-scene="text-flow"');
  expect(html).toContain("Release notes");
  expect(html).toContain("long paragraph");
  expect(html).toContain('data-example-token="max-lines:2"');
});

test("generic boundary previews use an edge-focused box scene", () => {
  const Render = propRender("borders", "border");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-example-scene="edge-boundary"');
  expect(html).toContain("edge box");
  expect(html).toContain('data-example-token="border"');
});

test("generic color references use background-color style palette groups", () => {
  const Render = propRender("outlines", "outline-color");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("Complete list of theme palette tokens");
  expect(html).toContain('data-family="gray"');
  expect(html).toContain('data-family="css-color-keywords"');
  expect(html).toContain('data-reference-preview=""');
  expect(html).toContain('data-step="100"');
  expect(html).not.toContain('data-family="theme-tokens"');
});

test("generic length references use padding style value groups", () => {
  const Render = propRender("publishing", "column-width");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain("Complete list of theme scale tokens");
  expect(html).toContain('data-family="theme-scale"');
  expect(html).toContain('data-family="numeric-and-length-forms"');
  expect(html).toContain('data-family="supported-forms"');
  expect(html).toContain('data-reference-preview=""');
  expect(html).not.toContain('data-family="theme-tokens"');
});

test("generic length references group percentage lengths with numeric forms", () => {
  const Render = propRender("typography", "initial-letter-wrap");
  const html = renderToStaticMarkup(<Render />);

  expect(html).toContain('data-family="numeric-and-length-forms"');
  expect(html).toContain("initial-letter-wrap:-40%");
});

test("every generated preview sample applies the token as a real class", async () => {
  const misses: string[] = [];

  for (const [category, pages] of Object.entries(data)) {
    const module = await storyModuleFor(category);
    for (const property of Object.keys(pages)) {
      const story = storyFor(module, property);
      if (!story) continue;

      const html = renderStory(story);
      const previewSamples = html.matchAll(/class="([^"]*vr-example-[^"]*)"[^>]*data-example-token="([^"]+)"/g);
      for (const [, className, token] of previewSamples) {
        if (!className.split(/\s+/).includes(token)) misses.push(`${category}/${property}: ${token}`);
      }
    }
  }

  expect(misses).toEqual([]);
}, 60_000);

test("standard story demos do not render generic Sample placeholders", async () => {
  const misses: string[] = [];

  for (const [category, pages] of Object.entries(data)) {
    const module = await storyModuleFor(category);
    for (const property of Object.keys(pages)) {
      const story = storyFor(module, property);
      if (!story) continue;

      const html = renderStory(story);
      if (html.includes(">Sample<")) misses.push(`${category}/${property}`);
    }
  }

  expect(misses).toEqual([]);
}, 60_000);

test("color and length property references use the matching grouped template", async () => {
  const misses: string[] = [];

  for (const [category, pages] of Object.entries(data)) {
    const module = await storyModuleFor(category);
    for (const [property, rows] of Object.entries(pages)) {
      const story = storyFor(module, property);
      if (!story) continue;

      const html = renderStory(story);
      if (isColorReferencePage(property, rows)) {
        if (!html.includes('data-family="gray"')) misses.push(`${category}/${property}: missing palette family grouping`);
        if (html.includes('data-family="theme-tokens"')) misses.push(`${category}/${property}: still uses generic theme-token grouping`);
      }

      if (isLengthReferencePage(property, rows)) {
        const hasLengthGrouping = html.includes('data-family="theme-scale"') || html.includes('data-family="numeric-and-length-forms"') || html.includes('data-family="css-keywords"') || html.includes('data-family="theme-size-scale"') || html.includes('data-family="all-sides-theme-scale"');
        if (!hasLengthGrouping) misses.push(`${category}/${property}: missing padding-style length grouping`);
        if (!html.includes('data-reference-preview=""') && !html.includes('data-family="theme-size-scale"') && !html.includes('data-family="all-sides-theme-scale"')) misses.push(`${category}/${property}: missing compact length reference preview`);
        if (
          hasNumericOrThemeLengthRows(rows) &&
          !html.includes('data-family="numeric-and-length-forms"') &&
          !html.includes('data-family="theme-scale"') &&
          !html.includes('data-family="numeric-length-forms"') &&
          !html.includes('data-family="theme-size-scale"') &&
          !html.includes('data-family="all-sides-theme-scale"') &&
          !html.includes('data-family="all-sides-absolute-lengths"')
        )
          misses.push(`${category}/${property}: missing numeric or theme length family`);
        if (html.includes('data-family="theme-tokens"')) misses.push(`${category}/${property}: still uses generic theme-token grouping`);
      }
    }
  }

  expect(misses).toEqual([]);
}, 60_000);

test("story examples do not override their own generated token properties inline", async () => {
  const misses: string[] = [];

  for (const [category, pages] of Object.entries(data)) {
    const module = await storyModuleFor(category);
    for (const [property, rows] of Object.entries(pages)) {
      const story = storyFor(module, property);
      if (!story) continue;

      const rowCss = new Map(rows.map((row) => [row.class, row.css]));
      const html = renderStory(story);
      const classStyleMatches = html.matchAll(/class="([^"]*)"[^>]*style="([^"]*)"/g);

      for (const [, classAttribute, style] of classStyleMatches) {
        for (const className of classAttribute.split(/\s+/)) {
          const css = rowCss.get(className);
          if (!css) continue;

          for (const declaration of cssLearningDeclarations(css)) {
            if (declaration.property.startsWith("--")) continue;
            if (!styleDeclares(style, declaration.property)) continue;
            if (isAllowedInlineOverride(category, property, className, declaration.property)) continue;
            misses.push(`${category}/${property}: ${className} is overridden by inline ${declaration.property}`);
          }
        }
      }
    }
  }

  expect(misses).toEqual([]);
}, 60_000);
