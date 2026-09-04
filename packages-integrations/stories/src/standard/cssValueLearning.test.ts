import { describe, expect, it } from "bun:test";
import { cssLearningDeclarations, explainCssDeclarations } from "./cssValueLearning";

describe("cssLearningDeclarations", () => {
  it("keeps declaration separators inside CSS function values intact", () => {
    expect(cssLearningDeclarations('background-image:url("data:image/svg+xml;base64,abc");color:red;')).toEqual([
      { property: "background-image", value: 'url("data:image/svg+xml;base64,abc")' },
      { property: "color", value: "red" },
    ]);
  });

  it("skips a leading comment before the first declaration property", () => {
    expect(cssLearningDeclarations("/* lead */color:red;")).toEqual([{ property: "color", value: "red" }]);
  });

  it("skips a comment between declaration properties", () => {
    expect(cssLearningDeclarations("color:red;/* gap: x */background:blue;")).toEqual([
      { property: "color", value: "red" },
      { property: "background", value: "blue" },
    ]);
  });

  it("keeps comments inside declaration values intact", () => {
    expect(cssLearningDeclarations("content:foo/*;*/bar;")).toEqual([{ property: "content", value: "foo/*;*/bar" }]);
  });

  it("ignores comments while locating the property delimiter", () => {
    expect(cssLearningDeclarations("color/* annotation:x */:red;")).toEqual([{ property: "color", value: "red" }]);
  });

  it("keeps escaped colons in declaration properties", () => {
    expect(cssLearningDeclarations(String.raw`--foo\:bar:red;`)).toEqual([{ property: String.raw`--foo\:bar`, value: "red" }]);
  });
});

describe("explainCssDeclarations", () => {
  it("prefers exact keyword guidance over generic property guidance", () => {
    expect(explainCssDeclarations("display:block;")).toEqual("Creates a block box that starts on a new line and can fill the row. Emits display: block.");
  });

  it("prefers composite gradient guidance over generic background-image guidance", () => {
    expect(explainCssDeclarations("background-image:linear-gradient(var(--T-bg-gradient-stops));")).toEqual("Builds a linear gradient from the current gradient stop variables. Emits background-image: linear-gradient(var(--T-bg-gradient-stops)).");
  });

  it("prefers CSS-wide guidance over property-specific keyword guidance", () => {
    expect(explainCssDeclarations("font-size:inherit;")).toEqual("Copies this property value from the parent element. Emits font-size: inherit.");
  });

  it("prefers design-token guidance over generic typography guidance", () => {
    expect(explainCssDeclarations("font-size:var(--font-size-lg);")).toEqual("Applies the lg font size token. Emits font-size: var(--font-size-lg).");
  });

  it("describes font size and weight values without classifying them as keywords", () => {
    expect(explainCssDeclarations("font-size:16px;")).toEqual("Sets the font size to 16px. Emits font-size: 16px.");
    expect(explainCssDeclarations("font-weight:450;")).toEqual("Sets the font weight to 450. Emits font-weight: 450.");
  });

  it("describes flex direction through logical axes", () => {
    expect(explainCssDeclarations("flex-direction:row;")).toEqual("Lays flex items along the inline axis. Emits flex-direction: row.");
    expect(explainCssDeclarations("flex-direction:row-reverse;")).toEqual("Lays flex items along the inline axis in reverse order. Emits flex-direction: row-reverse.");
    expect(explainCssDeclarations("flex-direction:column;")).toEqual("Lays flex items along the block axis. Emits flex-direction: column.");
    expect(explainCssDeclarations("flex-direction:column-reverse;")).toEqual("Lays flex items along the block axis in reverse order. Emits flex-direction: column-reverse.");
  });

  it("describes zoom as layout-affecting magnification", () => {
    expect(explainCssDeclarations("zoom:125%;")).toEqual("Controls element magnification and layout sizing with 125%. Emits zoom: 125%.");
  });

  it("keeps color and opacity guidance distinct", () => {
    expect(explainCssDeclarations("border-color:var(--color-teal-500);")).toEqual("Applies a design-system color token as the border color. Emits border-color: var(--color-teal-500).");
    expect(explainCssDeclarations("opacity:50%;")).toEqual("Makes the element 50% opaque. Emits opacity: 50%.");
    expect(explainCssDeclarations("fill-opacity:50%;")).toEqual("Uses 50% opacity for fill opacity. Emits fill-opacity: 50%.");
  });

  it("keeps typography, publishing, and interaction guidance stable", () => {
    expect(explainCssDeclarations("white-space:pre-wrap;")).toEqual("Controls how spaces and line breaks collapse or wrap with pre-wrap. Emits white-space: pre-wrap.");
    expect(explainCssDeclarations("break-before:page;")).toEqual("Controls fragmentation behavior before the box with page. Emits break-before: page.");
    expect(explainCssDeclarations("pointer-events:none;")).toEqual("Controls hit testing with the none pointer-events mode. Emits pointer-events: none.");
  });

  it("keeps layout, motion, and SVG guidance stable", () => {
    expect(explainCssDeclarations("grid-template-columns:repeat(3,minmax(0,1fr));")).toEqual("Creates 3 equal grid tracks that can shrink to 0 and grow to 1fr. Emits grid-template-columns: repeat(3,minmax(0,1fr)).");
    expect(explainCssDeclarations("animation-duration:250ms;")).toEqual("Runs the animation for 250ms. Emits animation-duration: 250ms.");
    expect(explainCssDeclarations("stroke-linecap:round;")).toEqual("Caps SVG stroke endpoints with round. Emits stroke-linecap: round.");
  });

  it("keeps first-match precedence for properties shared by multiple domains", () => {
    expect(explainCssDeclarations("flex-basis:auto;")).toEqual("Sets the flex item's starting main size to auto. Emits flex-basis: auto.");
    expect(explainCssDeclarations("mask-clip:border-box;")).toEqual("Clips mask painting with border-box. Emits mask-clip: border-box.");
  });

  it("normalizes generated trailing braces only for semantic lookup", () => {
    expect(explainCssDeclarations("opacity:.5};")).toEqual("Sets keyframe opacity to .5. Emits opacity: .5}.");
  });

  it("uses the custom-property fallback after all domain explainers", () => {
    expect(explainCssDeclarations("custom-prop:var(--brand,fallback);")).toEqual("Uses the --brand custom property as the custom prop value. Emits custom-prop: var(--brand,fallback).");
  });

  it("summarizes public and helper declarations without exposing helper values", () => {
    expect(explainCssDeclarations("--T-x:1;transform:translateX(var(--T-x));opacity:50%;")).toEqual("Sets transform and opacity together. Helper --T-x custom property supports the generated value.");
  });
});
