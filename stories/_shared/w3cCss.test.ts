import { describe, expect, it } from "bun:test";
import { w3cCssPropertyReferenceForTitle } from "./w3cCss";

describe("W3C Storybook property links", () => {
  it("does not link reset profiles to the CSS all property", () => {
    expect(w3cCssPropertyReferenceForTitle("reset")).toEqual(null);
  });

  it("uses published W3C URLs for properties whose index entry points to an editor draft", () => {
    expect(w3cCssPropertyReferenceForTitle("z-index")?.url).toEqual("https://www.w3.org/TR/CSS2/visuren.html#z-index");
    expect(w3cCssPropertyReferenceForTitle("scroll-initial-target")?.url).toEqual("https://www.w3.org/TR/css-scroll-snap-2/#propdef-scroll-initial-target");
    expect(w3cCssPropertyReferenceForTitle("scroll-target-group")?.url).toEqual("https://www.w3.org/TR/css-overflow-5/#propdef-scroll-target-group");
    expect(w3cCssPropertyReferenceForTitle("field-sizing")?.url).toEqual("https://www.w3.org/TR/css-forms-1/#propdef-field-sizing");
  });

  it("uses current editor drafts for evolving CSS UI, View Transitions, and Viewport properties", () => {
    expect(w3cCssPropertyReferenceForTitle("caret-color")?.url).toEqual("https://drafts.csswg.org/css-ui-4/#propdef-caret-color");
    expect(w3cCssPropertyReferenceForTitle("window-drag")?.url).toEqual("https://drafts.csswg.org/css-ui-4/#propdef-window-drag");
    expect(w3cCssPropertyReferenceForTitle("view-transition-name")?.url).toEqual("https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-name");
    expect(w3cCssPropertyReferenceForTitle("view-transition-scope")?.url).toEqual("https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-scope");
    expect(w3cCssPropertyReferenceForTitle("zoom")?.url).toEqual("https://drafts.csswg.org/css-viewport/#propdef-zoom");
  });

  it("links backdrop components to filter and the actual backdrop-filter property to Level 2", () => {
    expect(w3cCssPropertyReferenceForTitle("backdrop-filter")).toEqual({
      property: "backdrop-filter",
      url: "https://drafts.csswg.org/filter-effects-2/#propdef-backdrop-filter",
    });
    expect(w3cCssPropertyReferenceForTitle("backdrop-blur")).toEqual({
      property: "filter",
      url: "https://www.w3.org/TR/filter-effects-1/#propdef-filter",
    });
    expect(w3cCssPropertyReferenceForTitle("filter-opacity")).toEqual({
      property: "filter",
      url: "https://www.w3.org/TR/filter-effects-1/#propdef-filter",
    });
  });

  it("links TeaCSS SVG utilities to the current Fill and Stroke draft", () => {
    expect(w3cCssPropertyReferenceForTitle("fill-color")).toEqual({
      property: "fill-color",
      url: "https://drafts.csswg.org/fill-stroke/#propdef-fill-color",
    });
    expect(w3cCssPropertyReferenceForTitle("stroke-color")).toEqual({
      property: "stroke-color",
      url: "https://drafts.csswg.org/fill-stroke/#propdef-stroke-color",
    });
    expect(w3cCssPropertyReferenceForTitle("stroke-linejoin")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-linejoin");
    expect(w3cCssPropertyReferenceForTitle("stroke-miterlimit")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-miterlimit");
    expect(w3cCssPropertyReferenceForTitle("stroke-width")?.url).toEqual("https://drafts.csswg.org/fill-stroke/#propdef-stroke-width");
  });

  it("links blend modes to the current Compositing Level 2 draft", () => {
    expect(w3cCssPropertyReferenceForTitle("background-blend-mode")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-background-blend-mode");
    expect(w3cCssPropertyReferenceForTitle("isolation")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-isolation");
    expect(w3cCssPropertyReferenceForTitle("mix-blend-mode")?.url).toEqual("https://drafts.csswg.org/compositing-2/#propdef-mix-blend-mode");
  });

  it("uses the current Motion Path and CSS Images editor drafts", () => {
    expect(w3cCssPropertyReferenceForTitle("offset-anchor")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-anchor");
    expect(w3cCssPropertyReferenceForTitle("offset-distance")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-distance");
    expect(w3cCssPropertyReferenceForTitle("offset-path")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-path");
    expect(w3cCssPropertyReferenceForTitle("offset-position")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-position");
    expect(w3cCssPropertyReferenceForTitle("offset-rotate")?.url).toEqual("https://drafts.csswg.org/motion-1/#propdef-offset-rotate");
    expect(w3cCssPropertyReferenceForTitle("image-orientation")?.url).toEqual("https://drafts.csswg.org/css-images-3/#propdef-image-orientation");
  });

  it("uses the current CSS Text Decoration Level 4 editor draft", () => {
    expect(w3cCssPropertyReferenceForTitle("text-decoration-line")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-line");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-box")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-box");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-self")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-self");
    expect(w3cCssPropertyReferenceForTitle("text-decoration-skip-spaces")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-skip-spaces");
    expect(w3cCssPropertyReferenceForTitle("text-shadow")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-shadow");
    expect(w3cCssPropertyReferenceForTitle("text-shadow-color")?.url).toEqual("https://drafts.csswg.org/css-text-decor-4/#propdef-text-shadow");
  });
});
