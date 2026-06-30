import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import { resolveW3cCssPropertyForTitle, w3cCssPropertyLinks, w3cCssPropertyReferenceForTitle } from "./w3cCss";

const intentionallyUnlinkedStoryProperties = new Set(["-webkit-text-stroke", "-webkit-text-stroke-color", "-webkit-text-stroke-width", "backdrop-filter", "font-smooth"]);

type StoryLike = {
  args?: Record<string, unknown>;
  name?: string;
  render?: (args: Record<string, unknown>, context: { args: Record<string, unknown>; globals: Record<string, never>; loaded: Record<string, never>; parameters: Record<string, never> }) => ReactNode;
};

function storyFiles(dir: string, out: string[] = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) storyFiles(path, out);
    else if (entry.name.endsWith(".stories.tsx")) out.push(path);
  }
  return out;
}

describe("w3cCssPropertyReferenceForTitle", () => {
  test("links direct CSS property titles to their W3C specification definition", () => {
    expect(w3cCssPropertyReferenceForTitle("margin")).toEqual({
      property: "margin",
      url: "https://www.w3.org/TR/css-box-4/#propdef-margin",
    });
  });

  test("maps TeaCSS demo aliases to the emitted CSS property reference", () => {
    expect(w3cCssPropertyReferenceForTitle("bg-linear")).toEqual({
      property: "background-image",
      url: "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-image",
    });
    expect(w3cCssPropertyReferenceForTitle("rotate-x")).toEqual({
      property: "rotate",
      url: "https://www.w3.org/TR/css-transforms-2/#propdef-rotate",
    });
  });

  test("links custom-property syntax to the W3C custom properties definition", () => {
    expect(w3cCssPropertyReferenceForTitle("variable")).toEqual({
      property: "--*",
      url: "https://www.w3.org/TR/css-variables-1/#propdef-",
    });
  });

  test("links W3C-backed properties missing from the CSS property index", () => {
    expect(w3cCssPropertyReferenceForTitle("paint-order")).toEqual({
      property: "paint-order",
      url: "https://www.w3.org/TR/SVG2/painting.html#PaintOrder",
    });
    expect(w3cCssPropertyReferenceForTitle("text-rendering")).toEqual({
      property: "text-rendering",
      url: "https://www.w3.org/TR/SVG2/painting.html#TextRendering",
    });
    expect(w3cCssPropertyReferenceForTitle("touch-action")).toEqual({
      property: "touch-action",
      url: "https://www.w3.org/TR/pointerevents3/#the-touch-action-css-property",
    });
  });

  test("does not invent a reference for titles missing from the W3C CSS property data", () => {
    expect(w3cCssPropertyReferenceForTitle("user-drag")).toEqual(null);
    expect(w3cCssPropertyReferenceForTitle("font-smoothing")).toEqual(null);
    expect(w3cCssPropertyReferenceForTitle("not-a-css-property")).toEqual(null);
    expect(w3cCssPropertyReferenceForTitle({ type: "span" })).toEqual(null);
  });

  test("covers every Storybook property that has a W3C-backed CSS property", () => {
    const resolvedProperties = new Set(
      Object.values(tables)
        .flatMap((group) => Object.keys(group))
        .map((title) => resolveW3cCssPropertyForTitle(title))
        .filter((property): property is string => Boolean(property)),
    );
    const missing = [...resolvedProperties].filter((property) => !w3cCssPropertyLinks[property] && !intentionallyUnlinkedStoryProperties.has(property));

    expect(missing).toEqual([]);
  });

  test("renders the matching W3C link in every Storybook property page", async () => {
    const missing: string[] = [];

    for (const file of storyFiles(resolve("stories"))) {
      const mod = await import(pathToFileURL(file).href);

      for (const [exportName, rawStory] of Object.entries(mod)) {
        const story = rawStory as StoryLike;
        if (exportName === "default" || typeof story?.render !== "function") continue;

        const title = typeof story.name === "string" ? story.name : exportName;
        const reference = w3cCssPropertyReferenceForTitle(title);
        if (!reference) continue;

        const html = renderToStaticMarkup(story.render(story.args ?? {}, { args: story.args ?? {}, globals: {}, loaded: {}, parameters: {} }));
        if (!html.includes(reference.url)) {
          missing.push(`${relative(process.cwd(), file)}#${exportName} (${title}) -> ${reference.url}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });
});
