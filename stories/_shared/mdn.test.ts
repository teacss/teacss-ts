import { describe, expect, test } from "bun:test";
import { mdnPropertyReferenceForTitle } from "./mdn";

const base = "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties";

describe("mdnPropertyReferenceForTitle", () => {
  test("links direct CSS property titles", () => {
    expect(mdnPropertyReferenceForTitle("margin")).toEqual({
      property: "margin",
      url: `${base}/margin`,
    });
  });

  test("maps TeaCSS demo aliases to the emitted CSS property reference", () => {
    expect(mdnPropertyReferenceForTitle("bg-linear")).toEqual({
      property: "background-image",
      url: `${base}/background-image`,
    });
    expect(mdnPropertyReferenceForTitle("rotate-x")).toEqual({
      property: "rotate",
      url: `${base}/rotate`,
    });
  });

  test("does not invent a reference for titles missing from MDN properties", () => {
    expect(mdnPropertyReferenceForTitle("user-drag")).toEqual(null);
    expect(mdnPropertyReferenceForTitle({ type: "span" })).toEqual(null);
  });
});
