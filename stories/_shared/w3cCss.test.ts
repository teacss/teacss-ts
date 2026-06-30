import { describe, expect, test } from "bun:test";
import tables from "../_vocab/tables.generated.json";
import { resolveW3cCssPropertyForTitle, w3cCssPropertyLinks, w3cCssPropertyReferenceForTitle } from "./w3cCss";

const intentionallyUnlinkedStoryProperties = new Set(["-webkit-text-stroke", "-webkit-text-stroke-color", "-webkit-text-stroke-width", "backdrop-filter", "font-smooth", "paint-order", "text-rendering", "touch-action"]);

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
});
