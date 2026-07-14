import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AnchorNameDemo, AnchorScopeDemo, PositionAnchorDemo, PositionAreaDemo, PositionTryDemo, PositionVisibilityDemo } from "./AnchorPositioningDemos";
import { BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, OverlayDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "./PositioningContextDemos";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("DisplayDemo", () => {
  it("uses live display contexts with TeaCSS classes only", () => {
    const html = renderToStaticMarkup(<DisplayDemo />);

    expect(html.includes('data-display-surface="d:flex"')).toEqual(true);
    expect(html.includes('data-display-surface="d:grid"')).toEqual(true);
    expect(html.includes("grid-columns:[repeat(3,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes('data-display-target="d:inline-block"')).toEqual(true);
    expect(html.includes('data-display-target="d:none"')).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("BoxSizingDemo", () => {
  it("compares actual outer widths without inline geometry", () => {
    const html = renderToStaticMarkup(<BoxSizingDemo />);

    expect(html.includes('data-box-sizing-target="box-sizing:border"')).toEqual(true);
    expect(html.includes('data-box-sizing-target="box-sizing:content"')).toEqual(true);
    expect(html.includes('data-box-sizing-target="box-sizing:border-box"')).toEqual(false);
    expect(html.includes('data-box-sizing-target="border-box"')).toEqual(false);
    expect(html.includes("Compatibility aliases")).toEqual(true);
    expect(html.includes("Prefer box-sizing:border.")).toEqual(true);
    expect(html.includes("w:[160px]")).toEqual(true);
    expect(html.includes("border-width:4")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("FloatDemo", () => {
  it("uses real float contexts and logical margins", () => {
    const html = renderToStaticMarkup(<FloatDemo />);

    expect(html.includes('data-float-target="float:left"')).toEqual(true);
    expect(html.includes('data-float-target="float:inline-start"')).toEqual(true);
    expect(html.includes('data-float-surface="rtl"')).toEqual(true);
    expect(html.includes("m-e:[10px]")).toEqual(true);
    expect(html.includes("m-s:[10px]")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ClearDemo", () => {
  it("clears actual preceding floats without hand-drawn offsets", () => {
    const html = renderToStaticMarkup(<ClearDemo />);

    expect(html.includes('data-clear-target="clear:left"')).toEqual(true);
    expect(html.includes('data-clear-target="clear:both"')).toEqual(true);
    expect(html.includes('data-clear-target="clear:inline-end"')).toEqual(true);
    expect(html.includes("float:left")).toEqual(true);
    expect(html.includes("float:right")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PositionDemo", () => {
  it("uses real relative, absolute, fixed, and sticky contexts", () => {
    const html = renderToStaticMarkup(<PositionDemo />);

    expect(html.includes('data-position-flow="position:static"')).toEqual(true);
    expect(html.includes('data-position-flow="position:relative"')).toEqual(true);
    expect(html.includes('data-position-corner-context="position:relative"')).toEqual(true);
    expect(html.includes('data-position-fixed-context="transformed-containing-block"')).toEqual(true);
    expect(html.includes("transform:[translateZ(0)]")).toEqual(true);
    expect(html.includes("normally positions it against the viewport; a transformed ancestor can establish its fixed-position containing block instead.")).toEqual(true);
    expect(html.includes("the transformed ancestor establishes the fixed-position containing block instead")).toEqual(true);
    expect(html.includes('data-position-sticky-scroll="position:sticky"')).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ZIndexDemo", () => {
  it("organizes examples across z-index authoring forms", () => {
    const html = renderToStaticMarkup(<ZIndexDemo />);

    expect(html.includes("Stacking levels")).toEqual(true);
    expect(html.includes("Auto and negative")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("z-index:1")).toEqual(true);
    expect(html.includes("z-index:10")).toEqual(true);
    expect(html.includes("z-index:100")).toEqual(true);
    expect(html.includes("z-index:auto")).toEqual(true);
    expect(html.includes("z-index:-1")).toEqual(true);
    expect(html.includes("z-index:5")).toEqual(true);
    expect(html.includes("z-index:[5]")).toEqual(true);
    expect(html.includes("z-index:$layer")).toEqual(true);
    expect(html.includes("z-index:inherit")).toEqual(true);
    expect(html.includes("z-index:initial")).toEqual(true);
    expect(html.includes("z-index:revert")).toEqual(true);
    expect(html.includes("z-index:revert-layer")).toEqual(true);
    expect(html.includes("z-index:unset")).toEqual(true);
    expect(html.includes('data-z-index-stack="z-index:100"')).toEqual(true);
    expect(html.includes('data-z-index-cascade="z-index:inherit"')).toEqual(true);
    expect(html.includes('data-example-mode="cascade-reference"')).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
    expect(html.includes("integer stacking level")).toEqual(true);
    expect(html.includes("any numeric stacking level")).toEqual(false);
    expect(html.includes("Uses any integer stacking level through the z-index: dynamic form.")).toEqual(false);
    expect(html.includes("Paints this positioned element at stacking level 5; larger numbers appear on top within the same stacking context.")).toEqual(true);
    expect(html.includes("Reads the stacking level from a CSS variable.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s z-index value.")).toEqual(true);
    expect(html.includes('data-source="z-index:inherit z-index:initial z-index:revert z-index:revert-layer z-index:unset"')).toEqual(true);
  });
});

describe("OverlayDemo", () => {
  it("organizes examples across overlay authoring forms", () => {
    const html = renderToStaticMarkup(<OverlayDemo />);

    expect(html.includes("Top-layer transition states")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("overlay:auto")).toEqual(true);
    expect(html.includes("overlay:none")).toEqual(true);
    expect(html.includes("overlay:[auto]")).toEqual(true);
    expect(html.includes("overlay:$overlay")).toEqual(true);
    expect(html.includes("overlay:inherit")).toEqual(true);
    expect(html.includes("overlay:initial")).toEqual(true);
    expect(html.includes("overlay:revert")).toEqual(true);
    expect(html.includes("overlay:revert-layer")).toEqual(true);
    expect(html.includes("overlay:unset")).toEqual(true);
    expect(html.includes('data-overlay-fallback="overlay:auto"')).toEqual(true);
    expect(html.includes('data-overlay-fallback="overlay:none"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("Static preview: overlay needs a real top-layer lifecycle")).toEqual(true);
    expect(html.includes("page stays dimmed")).toEqual(false);
    expect(html.includes("top-layer panel")).toEqual(false);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("VisibilityDemo", () => {
  it("organizes examples across prefixed visibility forms only", () => {
    const html = renderToStaticMarkup(<VisibilityDemo />);

    expect(html.includes("Visibility keywords")).toEqual(true);
    expect(html.includes("Table collapse")).toEqual(true);
    expect(html.includes("Bare aliases")).toEqual(false);
    expect(html.includes("vis:visible")).toEqual(true);
    expect(html.includes("vis:hidden")).toEqual(true);
    expect(html.includes("vis:collapse")).toEqual(true);
    expect(html.includes('class="visible"')).toEqual(false);
    expect(html.includes('class="invisible"')).toEqual(false);
    expect(html.includes('class="collapse"')).toEqual(false);
    expect(html.includes('data-visibility-target="vis:hidden"')).toEqual(true);
    expect(html.includes('data-visibility-table="vis:collapse"')).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("AnchorNameDemo", () => {
  it("organizes examples across anchor-name forms", () => {
    const html = renderToStaticMarkup(<AnchorNameDemo />);

    expect(html.includes("Named anchors")).toEqual(true);
    expect(html.includes("Multiple anchor names")).toEqual(true);
    expect(html.includes("Disabled anchor")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("anchor-name:--anchor")).toEqual(true);
    expect(html.includes("anchor-name:--tooltip")).toEqual(true);
    expect(html.includes("anchor-name:[--anchor,_--tooltip]")).toEqual(true);
    expect(html.includes("anchor-name:none")).toEqual(true);
    expect(html.includes("anchor-name:--menu")).toEqual(true);
    expect(html.includes("anchor-name:$anchor")).toEqual(true);
    expect(html.includes("anchor-name:inherit")).toEqual(true);
    expect(html.includes("anchor-name:initial")).toEqual(true);
    expect(html.includes("anchor-name:revert")).toEqual(true);
    expect(html.includes("anchor-name:revert-layer")).toEqual(true);
    expect(html.includes("anchor-name:unset")).toEqual(true);
    expect(html.includes("none or one or more dashed-ident names")).toEqual(true);
    expect(html.includes("Registers the comma-separated dashed-ident anchor names authored inside the brackets.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s anchor-name value.")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("AnchorScopeDemo", () => {
  it("organizes examples across anchor-scope forms", () => {
    const html = renderToStaticMarkup(<AnchorScopeDemo />);

    expect(html.includes("Default scope")).toEqual(true);
    expect(html.includes("Scope all anchors")).toEqual(true);
    expect(html.includes("Named scope")).toEqual(true);
    expect(html.includes("Multiple scoped names")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("anchor-scope:none")).toEqual(true);
    expect(html.includes("anchor-scope:all")).toEqual(true);
    expect(html.includes("anchor-scope:--anchor")).toEqual(true);
    expect(html.includes("anchor-scope:[--anchor,_--tooltip]")).toEqual(true);
    expect(html.includes("anchor-scope:--menu")).toEqual(true);
    expect(html.includes("anchor-scope:$scope")).toEqual(true);
    expect(html.includes("anchor-scope:inherit")).toEqual(true);
    expect(html.includes("anchor-scope:initial")).toEqual(true);
    expect(html.includes("anchor-scope:revert")).toEqual(true);
    expect(html.includes("anchor-scope:revert-layer")).toEqual(true);
    expect(html.includes("anchor-scope:unset")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PositionAnchorDemo", () => {
  it("organizes examples across position-anchor forms", () => {
    const html = renderToStaticMarkup(<PositionAnchorDemo />);

    expect(html.includes("Named anchors")).toEqual(true);
    expect(html.includes("Selection keywords")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-anchor:--anchor")).toEqual(true);
    expect(html.includes("position-anchor:--tooltip")).toEqual(true);
    expect(html.includes("position-anchor:normal")).toEqual(true);
    expect(html.includes("position-anchor:none")).toEqual(true);
    expect(html.includes("position-anchor:auto")).toEqual(true);
    expect(html.includes("position-anchor:match-parent")).toEqual(true);
    expect(html.includes("position-anchor:--menu")).toEqual(true);
    expect(html.includes("position-anchor:[--menu]")).toEqual(false);
    expect(html.includes("position-anchor:$anchor")).toEqual(true);
    expect(html.includes("position-anchor:inherit")).toEqual(true);
    expect(html.includes("position-anchor:initial")).toEqual(true);
    expect(html.includes("position-anchor:revert")).toEqual(true);
    expect(html.includes("position-anchor:revert-layer")).toEqual(true);
    expect(html.includes("position-anchor:unset")).toEqual(true);
    expect(html.includes('data-anchor-demo="live"')).toEqual(true);
    expect(html.includes("position:absolute position-anchor:--anchor position-area:top")).toEqual(true);
    expect(html.includes('data-structural-fallback=""')).toEqual(true);
    expect(html.includes("Browser-gated reference")).toEqual(true);
    expect(html.includes('data-source="position-anchor:normal position-anchor:none position-anchor:auto position-anchor:match-parent"')).toEqual(true);
    expect(html.includes("Reuses the parent&#x27;s default anchor element when it is acceptable for this box.")).toEqual(true);
    expect(html.includes("match-parent reuses the parent&#x27;s default anchor element when acceptable")).toEqual(true);
    expect(html.includes("copies the parent&#x27;s computed anchor")).toEqual(false);
    expect(html.includes("Copies the parent element&#x27;s computed position-anchor value.")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PositionAreaDemo", () => {
  it("organizes examples across position-area forms", () => {
    const html = renderToStaticMarkup(<PositionAreaDemo />);

    expect(html.includes("Physical regions")).toEqual(true);
    expect(html.includes("Logical regions")).toEqual(true);
    expect(html.includes("Axis regions")).toEqual(true);
    expect(html.includes("Span regions")).toEqual(true);
    expect(html.includes("Arbitrary pairs")).toEqual(true);
    expect(html.includes("Disabled and authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-area:center")).toEqual(true);
    expect(html.includes("position-area:top")).toEqual(true);
    expect(html.includes("position-area:bottom")).toEqual(true);
    expect(html.includes("position-area:left")).toEqual(true);
    expect(html.includes("position-area:right")).toEqual(true);
    expect(html.includes("position-area:start")).toEqual(true);
    expect(html.includes("position-area:end")).toEqual(true);
    expect(html.includes("position-area:self-start")).toEqual(true);
    expect(html.includes("position-area:self-end")).toEqual(true);
    expect(html.includes("position-area:block-start")).toEqual(true);
    expect(html.includes("position-area:block-end")).toEqual(true);
    expect(html.includes("position-area:inline-start")).toEqual(true);
    expect(html.includes("position-area:inline-end")).toEqual(true);
    expect(html.includes("position-area:x-start")).toEqual(true);
    expect(html.includes("position-area:x-end")).toEqual(true);
    expect(html.includes("position-area:y-start")).toEqual(true);
    expect(html.includes("position-area:y-end")).toEqual(true);
    expect(html.includes("position-area:span-start")).toEqual(true);
    expect(html.includes("position-area:span-end")).toEqual(true);
    expect(html.includes("position-area:span-self-start")).toEqual(true);
    expect(html.includes("position-area:span-self-end")).toEqual(true);
    expect(html.includes("position-area:span-all")).toEqual(true);
    expect(html.includes("position-area:span-x-start")).toEqual(true);
    expect(html.includes("position-area:span-x-end")).toEqual(true);
    expect(html.includes("position-area:span-y-start")).toEqual(true);
    expect(html.includes("position-area:span-y-end")).toEqual(true);
    expect(html.includes("position-area:span-block-start")).toEqual(true);
    expect(html.includes("position-area:span-block-end")).toEqual(true);
    expect(html.includes("position-area:span-inline-start")).toEqual(true);
    expect(html.includes("position-area:span-inline-end")).toEqual(true);
    expect(html.includes("position-area:span-top")).toEqual(true);
    expect(html.includes("position-area:self-x-start")).toEqual(true);
    expect(html.includes("position-area:span-self-y-end")).toEqual(true);
    expect(html.includes("position-area:self-block-start")).toEqual(true);
    expect(html.includes("position-area:span-self-inline-end")).toEqual(true);
    expect(html.includes("position-area:[top_left]")).toEqual(true);
    expect(html.includes("position-area:[bottom_right]")).toEqual(true);
    expect(html.includes("position-area:none")).toEqual(true);
    expect(html.includes("position-area:$area")).toEqual(true);
    expect(html.includes("position-area:inherit")).toEqual(true);
    expect(html.includes("position-area:initial")).toEqual(true);
    expect(html.includes("position-area:revert")).toEqual(true);
    expect(html.includes("position-area:revert-layer")).toEqual(true);
    expect(html.includes("position-area:unset")).toEqual(true);
    expect(html.includes('data-anchor-demo="live"')).toEqual(true);
    expect(html.includes("position:absolute position-anchor:--anchor position-area:top")).toEqual(true);
    expect(html.includes('data-structural-fallback=""')).toEqual(true);
    expect(html.includes("Browser-gated reference")).toEqual(true);
    expect(html.includes('data-source="position-area:[top_left] position-area:none position-area:inherit')).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PositionVisibilityDemo", () => {
  it("organizes examples across position-visibility forms", () => {
    const html = renderToStaticMarkup(<PositionVisibilityDemo />);

    expect(html.includes("Anchor state guards")).toEqual(true);
    expect(html.includes("Overflow guard")).toEqual(true);
    expect(html.includes("Combined guards")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-vis:always")).toEqual(true);
    expect(html.includes("position-vis:anchor-valid")).toEqual(true);
    expect(html.includes("position-vis:anchor-visible")).toEqual(true);
    expect(html.includes("position-vis:no-overflow")).toEqual(true);
    expect(html.includes("position-vis:[anchor-valid_no-overflow]")).toEqual(true);
    expect(html.includes("references a default anchor box that cannot be resolved")).toEqual(true);
    expect(html.includes("default anchor box is invisible or clipped by intervening boxes")).toEqual(true);
    expect(html.includes("default anchor is unresolved or invisible, or because the positioned box still overflows after fallback")).toEqual(true);
    expect(html.includes("its anchor is invalid, invisible, or overflowing")).toEqual(false);
    expect(html.includes("still overflows its inset-modified containing block after position-try fallbacks")).toEqual(true);
    expect(html.includes("relevant viewport or scrollport")).toEqual(false);
    expect(html.includes("position-vis:anchors-valid")).toEqual(false);
    expect(html.includes("position-vis:anchors-visible")).toEqual(false);
    expect(html.includes("position-vis:$visibility")).toEqual(true);
    expect(html.includes("position-vis:inherit")).toEqual(true);
    expect(html.includes("position-vis:initial")).toEqual(true);
    expect(html.includes("position-vis:revert")).toEqual(true);
    expect(html.includes("position-vis:revert-layer")).toEqual(true);
    expect(html.includes("position-vis:unset")).toEqual(true);
    expect(html.includes('data-source="position-vis:anchor-valid position-vis:anchor-visible position-vis:[anchor-valid_no-overflow]')).toEqual(true);
    expect(html.includes('data-anchor-demo="live"')).toEqual(true);
    expect(html.includes("position:absolute position-anchor:--missing position-area:right position-vis:anchor-valid")).toEqual(false);
    expect(html.includes("current Chromium reports CSS.supports")).toEqual(false);
    expect(html.includes('data-structural-fallback=""')).toEqual(true);
    expect(html.includes("Browser-gated reference")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PositionTryDemo", () => {
  it("organizes examples across position-try shorthand forms", () => {
    const html = renderToStaticMarkup(<PositionTryDemo />);

    expect(html.includes("Fallback shorthand")).toEqual(true);
    expect(html.includes("Order and fallback together")).toEqual(true);
    expect(html.includes("Named and variable values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-try:none")).toEqual(true);
    expect(html.includes("position-try:flip-block")).toEqual(true);
    expect(html.includes("position-try:top")).toEqual(true);
    expect(html.includes("position-try:[most-height_flip-block]")).toEqual(true);
    expect(html.includes("position-try:[most-width_flip-inline,_--fallback]")).toEqual(true);
    expect(html.includes("position-try:--fallback")).toEqual(true);
    expect(html.includes("position-try:$try")).toEqual(true);
    expect(html.includes("position-try:inherit")).toEqual(true);
    expect(html.includes("position-try:initial")).toEqual(true);
    expect(html.includes("position-try:revert")).toEqual(true);
    expect(html.includes("position-try:revert-layer")).toEqual(true);
    expect(html.includes("position-try:unset")).toEqual(true);
    expect(html.includes('data-token="position-try:most-height"')).toEqual(false);
    expect(html.includes("requires at least one fallback candidate")).toEqual(true);
    expect(html.includes('data-anchor-demo="live"')).toEqual(true);
    expect(html.includes("anchor-name:--try-anchor position:absolute")).toEqual(true);
    expect(html.includes("position:absolute position-anchor:--try-anchor position-area:top position-try:flip-block")).toEqual(true);
    expect(html.includes('data-structural-fallback=""')).toEqual(true);
    expect(html.includes("Browser-gated reference")).toEqual(true);
    expect(html.includes('data-source="position-try:--fallback position-try:inherit position-try:initial')).toEqual(true);
    expect(html.includes("Uses the named @position-try rule --fallback as a fallback option.")).toEqual(true);
    expect(html.includes("Uses the parent element&#x27;s position-try value.")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});
