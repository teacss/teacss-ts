import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AnchorNameDemo, AnchorScopeDemo, InsetDemo, OverlayDemo, PositionAnchorDemo, PositionAreaDemo, PositionTryFallbacksDemo, PositionTryOrderDemo, PositionVisibilityDemo, VisibilityDemo, ZIndexDemo } from "./PositioningContextDemos";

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
  });
});

describe("InsetDemo", () => {
  it("organizes examples across inset edge families", () => {
    const html = renderToStaticMarkup(<InsetDemo />);

    expect(html.includes("All sides")).toEqual(true);
    expect(html.includes("Axis shorthands")).toEqual(true);
    expect(html.includes("Physical edges")).toEqual(true);
    expect(html.includes("Logical inline edges")).toEqual(true);
    expect(html.includes("Logical block edges")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("inset:4x")).toEqual(true);
    expect(html.includes("inset-x:4x")).toEqual(true);
    expect(html.includes("inset-y:4x")).toEqual(true);
    expect(html.includes("top:2x")).toEqual(true);
    expect(html.includes("right:2x")).toEqual(true);
    expect(html.includes("bottom:2x")).toEqual(true);
    expect(html.includes("left:2x")).toEqual(true);
    expect(html.includes("inset-xs:2x")).toEqual(true);
    expect(html.includes("inset-xe:2x")).toEqual(true);
    expect(html.includes("inset-ys:2x")).toEqual(true);
    expect(html.includes("inset-ye:2x")).toEqual(true);
    expect(html.includes(">start:2x<")).toEqual(false);
    expect(html.includes(">end:2x<")).toEqual(false);
    expect(html.includes("inset-inline:4x")).toEqual(false);
    expect(html.includes("inset-block:4x")).toEqual(false);
    expect(html.includes("inset-inline-start:2x")).toEqual(false);
    expect(html.includes("inset-block-end:2x")).toEqual(false);
    expect(html.includes("inset-x-start:2x")).toEqual(false);
    expect(html.includes("inset-y-end:2x")).toEqual(false);
    expect(html.includes("top:auto")).toEqual(true);
    expect(html.includes("top:full")).toEqual(true);
    expect(html.includes("top:1/2")).toEqual(true);
    expect(html.includes("top:-2x")).toEqual(true);
    expect(html.includes("top:[10px]")).toEqual(true);
    expect(html.includes("top:$gap")).toEqual(true);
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
  });
});

describe("PositionAnchorDemo", () => {
  it("organizes examples across position-anchor forms", () => {
    const html = renderToStaticMarkup(<PositionAnchorDemo />);

    expect(html.includes("Named anchors")).toEqual(true);
    expect(html.includes("Auto anchor")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-anchor:--anchor")).toEqual(true);
    expect(html.includes("position-anchor:--tooltip")).toEqual(true);
    expect(html.includes("position-anchor:auto")).toEqual(true);
    expect(html.includes("position-anchor:--menu")).toEqual(true);
    expect(html.includes("position-anchor:[--menu]")).toEqual(true);
    expect(html.includes("position-anchor:$anchor")).toEqual(true);
    expect(html.includes("position-anchor:inherit")).toEqual(true);
    expect(html.includes("position-anchor:initial")).toEqual(true);
    expect(html.includes("position-anchor:revert")).toEqual(true);
    expect(html.includes("position-anchor:revert-layer")).toEqual(true);
    expect(html.includes("position-anchor:unset")).toEqual(true);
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
    expect(html.includes("position-area:[top_left]")).toEqual(true);
    expect(html.includes("position-area:[bottom_right]")).toEqual(true);
    expect(html.includes("position-area:none")).toEqual(true);
    expect(html.includes("position-area:$area")).toEqual(true);
    expect(html.includes("position-area:inherit")).toEqual(true);
    expect(html.includes("position-area:initial")).toEqual(true);
    expect(html.includes("position-area:revert")).toEqual(true);
    expect(html.includes("position-area:revert-layer")).toEqual(true);
    expect(html.includes("position-area:unset")).toEqual(true);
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
    expect(html.includes("position-vis:anchors-valid")).toEqual(true);
    expect(html.includes("position-vis:anchors-visible")).toEqual(true);
    expect(html.includes("position-vis:no-overflow")).toEqual(true);
    expect(html.includes("position-vis:[anchors-valid_no-overflow]")).toEqual(true);
    expect(html.includes("position-vis:$visibility")).toEqual(true);
    expect(html.includes("position-vis:inherit")).toEqual(true);
    expect(html.includes("position-vis:initial")).toEqual(true);
    expect(html.includes("position-vis:revert")).toEqual(true);
    expect(html.includes("position-vis:revert-layer")).toEqual(true);
    expect(html.includes("position-vis:unset")).toEqual(true);
  });
});

describe("PositionTryFallbacksDemo", () => {
  it("organizes examples across position-try-fallbacks forms", () => {
    const html = renderToStaticMarkup(<PositionTryFallbacksDemo />);

    expect(html.includes("Preferred placement")).toEqual(true);
    expect(html.includes("Built-in flips")).toEqual(true);
    expect(html.includes("Area fallback placements")).toEqual(true);
    expect(html.includes("Custom fallback names")).toEqual(true);
    expect(html.includes("Ordered and variable lists")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-try-fallbacks:none")).toEqual(true);
    expect(html.includes("position-try-fallbacks:flip-block")).toEqual(true);
    expect(html.includes("position-try-fallbacks:flip-inline")).toEqual(true);
    expect(html.includes("position-try-fallbacks:flip-start")).toEqual(true);
    expect(html.includes("position-try-fallbacks:flip-x")).toEqual(true);
    expect(html.includes("position-try-fallbacks:flip-y")).toEqual(true);
    expect(html.includes("position-try-fallbacks:top")).toEqual(true);
    expect(html.includes("position-try-fallbacks:inline-end")).toEqual(true);
    expect(html.includes("position-try-fallbacks:span-all")).toEqual(true);
    expect(html.includes("position-try-fallbacks:--fallback")).toEqual(true);
    expect(html.includes("position-try-fallbacks:[flip-inline_flip-block,_--fallback]")).toEqual(true);
    expect(html.includes("position-try-fallbacks:$fallbacks")).toEqual(true);
    expect(html.includes("position-try-fallbacks:inherit")).toEqual(true);
    expect(html.includes("position-try-fallbacks:initial")).toEqual(true);
    expect(html.includes("position-try-fallbacks:revert")).toEqual(true);
    expect(html.includes("position-try-fallbacks:revert-layer")).toEqual(true);
    expect(html.includes("position-try-fallbacks:unset")).toEqual(true);
  });
});

describe("PositionTryOrderDemo", () => {
  it("organizes examples across position-try-order forms", () => {
    const html = renderToStaticMarkup(<PositionTryOrderDemo />);

    expect(html.includes("Declared order")).toEqual(true);
    expect(html.includes("Physical available size")).toEqual(true);
    expect(html.includes("Logical available size")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("position-try-order:normal")).toEqual(true);
    expect(html.includes("position-try-order:most-width")).toEqual(true);
    expect(html.includes("position-try-order:most-height")).toEqual(true);
    expect(html.includes("position-try-order:most-block-size")).toEqual(true);
    expect(html.includes("position-try-order:most-inline-size")).toEqual(true);
    expect(html.includes("position-try-order:[most-width]")).toEqual(true);
    expect(html.includes("position-try-order:$order")).toEqual(true);
    expect(html.includes("position-try-order:inherit")).toEqual(true);
    expect(html.includes("position-try-order:initial")).toEqual(true);
    expect(html.includes("position-try-order:revert")).toEqual(true);
    expect(html.includes("position-try-order:revert-layer")).toEqual(true);
    expect(html.includes("position-try-order:unset")).toEqual(true);
  });
});
