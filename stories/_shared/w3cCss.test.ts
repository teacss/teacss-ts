import { describe, expect, it } from "bun:test";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

describe("W3C Storybook property links", () => {
  it("uses published W3C URLs for properties whose index entry points to an editor draft", () => {
    expect(w3cCssPropertyReferenceForTitle("z-index")?.url).toEqual("https://www.w3.org/TR/CSS2/visuren.html#z-index");
    expect(w3cCssPropertyReferenceForTitle("scroll-initial-target")?.url).toEqual("https://www.w3.org/TR/css-scroll-snap-2/#propdef-scroll-initial-target");
    expect(w3cCssPropertyReferenceForTitle("scroll-target-group")?.url).toEqual("https://www.w3.org/TR/css-overflow-5/#propdef-scroll-target-group");
    expect(w3cCssPropertyReferenceForTitle("field-sizing")?.url).toEqual("https://www.w3.org/TR/css-forms-1/#propdef-field-sizing");
  });

  it("uses current editor drafts for evolving CSS UI, View Transitions, and Viewport properties", () => {
    expect(w3cCssPropertyReferenceForTitle("caret-color")?.url).toEqual("https://drafts.csswg.org/css-ui-4/#propdef-caret-color");
    expect(w3cCssPropertyReferenceForTitle("window-drag")?.url).toEqual("https://drafts.csswg.org/css-ui-4/#propdef-window-drag");
    expect(w3cCssPropertyReferenceForTitle("view-transition-scope")?.url).toEqual("https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-scope");
    expect(w3cCssPropertyReferenceForTitle("zoom")?.url).toEqual("https://drafts.csswg.org/css-viewport/#propdef-zoom");
  });

  it("links backdrop composition utilities to the published filter value grammar", () => {
    expect(w3cCssPropertyReferenceForTitle("backdrop-filter")).toEqual({
      property: "filter",
      url: "https://www.w3.org/TR/filter-effects-1/#propdef-filter",
    });
    expect(w3cCssPropertyReferenceForTitle("backdrop-blur")).toEqual({
      property: "filter",
      url: "https://www.w3.org/TR/filter-effects-1/#propdef-filter",
    });
  });

  it("uses the current CSS Text Decoration Level 4 editor draft", () => {
    expect(w3cCssPropertyReferenceForTitle("text-decoration-line")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-line");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-box")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-box");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-self")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-self");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-spaces")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-spaces");
  });
});
