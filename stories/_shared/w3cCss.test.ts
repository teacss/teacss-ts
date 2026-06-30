import { describe, expect, test } from "bun:test";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

const base = "https://www.w3.org/Style/CSS/all-properties.en.html";

describe("w3cCssPropertyReferenceForTitle", () => {
  test("links direct CSS property titles to the W3C CSS property index", () => {
    expect(w3cCssPropertyReferenceForTitle("margin")).toEqual({
      property: "margin",
      url: `${base}#:~:text=margin`,
    });
  });

  test("maps TeaCSS demo aliases to the emitted CSS property reference", () => {
    expect(w3cCssPropertyReferenceForTitle("bg-linear")).toEqual({
      property: "background-image",
      url: `${base}#:~:text=background-image`,
    });
    expect(w3cCssPropertyReferenceForTitle("rotate-x")).toEqual({
      property: "rotate",
      url: `${base}#:~:text=rotate`,
    });
  });

  test("does not invent a reference for titles missing from the W3C CSS property index", () => {
    expect(w3cCssPropertyReferenceForTitle("user-drag")).toEqual(null);
    expect(w3cCssPropertyReferenceForTitle({ type: "span" })).toEqual(null);
  });
});
