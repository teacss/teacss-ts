import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ScrollMarginDemo, ScrollMarkerGroupDemo, ScrollPaddingDemo, ScrollSnapAlignDemo, ScrollSnapStopDemo, ScrollSnapTypeDemo, ScrollTargetGroupDemo } from "./ScrollingDemo";

function hasStandaloneToken(html: string, token: string) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^A-Za-z0-9-])${escaped}($|[^A-Za-z0-9-])`).test(html);
}

describe("ScrollMarginDemo", () => {
  it("organizes examples and token references like spacing with separated direction suffixes", () => {
    const html = renderToStaticMarkup(<ScrollMarginDemo />);

    expect(html.includes(">All sides</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Logical edges</h4>")).toEqual(true);
    expect(html.includes(">Physical edges</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-m-x:4x")).toEqual(true);
    expect(html.includes("scroll-m-a:4x")).toEqual(true);
    expect(html.includes("scroll-m-s:4x")).toEqual(true);
    expect(html.includes("scroll-m-t:4x")).toEqual(true);
    expect(html.includes("scroll-mx:4x")).toEqual(false);
    expect(html.includes("scroll-ms:4x")).toEqual(false);
    expect(html.includes('data-reference-subgroup="scroll-m-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-m-a"')).toEqual(true);
    expect(html.includes(">scroll-margin-left + scroll-margin-right</p>")).toEqual(true);
    expect(html.includes(">scroll-margin-inline</p>")).toEqual(true);
  });
});

describe("ScrollPaddingDemo", () => {
  it("organizes examples and token references like spacing with separated direction suffixes", () => {
    const html = renderToStaticMarkup(<ScrollPaddingDemo />);

    expect(html.includes(">All sides</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Logical edges</h4>")).toEqual(true);
    expect(html.includes(">Physical edges</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-p-x:4x")).toEqual(true);
    expect(html.includes("scroll-p-a:4x")).toEqual(true);
    expect(html.includes("scroll-p-s:4x")).toEqual(true);
    expect(html.includes("scroll-p-t:4x")).toEqual(true);
    expect(html.includes("scroll-px:4x")).toEqual(false);
    expect(html.includes("scroll-ps:4x")).toEqual(false);
    expect(html.includes('data-reference-subgroup="scroll-p-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-p-a"')).toEqual(true);
    expect(html.includes(">scroll-padding-left + scroll-padding-right</p>")).toEqual(true);
    expect(html.includes(">scroll-padding-inline</p>")).toEqual(true);
  });
});

describe("scroll snap demos", () => {
  it("uses full scroll-snap property tokens in core examples and token references", () => {
    const typeHtml = renderToStaticMarkup(<ScrollSnapTypeDemo />);
    const alignHtml = renderToStaticMarkup(<ScrollSnapAlignDemo />);
    const stopHtml = renderToStaticMarkup(<ScrollSnapStopDemo />);

    expect(typeHtml.includes(">Axis keywords</h4>")).toEqual(true);
    expect(typeHtml.includes(">Strict snapping</h4>")).toEqual(true);
    expect(typeHtml.includes("scroll-snap-type:x-mandatory")).toEqual(true);
    expect(hasStandaloneToken(typeHtml, "snap-type:x-mandatory")).toEqual(false);
    expect(typeHtml.includes('data-reference-subgroup="scroll-snap-type"')).toEqual(true);
    expect(typeHtml.includes(">scroll-snap-type</p>")).toEqual(true);

    expect(alignHtml.includes(">Start alignment</h4>")).toEqual(true);
    expect(alignHtml.includes(">Center alignment</h4>")).toEqual(true);
    expect(alignHtml.includes("scroll-snap-align:center")).toEqual(true);
    expect(hasStandaloneToken(alignHtml, "snap-align:center")).toEqual(false);
    expect(alignHtml.includes('data-reference-subgroup="scroll-snap-align"')).toEqual(true);
    expect(alignHtml.includes(">scroll-snap-align</p>")).toEqual(true);

    expect(stopHtml.includes(">Normal stop</h4>")).toEqual(true);
    expect(stopHtml.includes(">Forced stop</h4>")).toEqual(true);
    expect(stopHtml.includes("scroll-snap-stop:always")).toEqual(true);
    expect(hasStandaloneToken(stopHtml, "snap-stop:always")).toEqual(false);
    expect(stopHtml.includes('data-reference-subgroup="scroll-snap-stop"')).toEqual(true);
    expect(stopHtml.includes(">scroll-snap-stop</p>")).toEqual(true);
  });
});

describe("ScrollMarkerGroupDemo", () => {
  it("organizes examples and token references like padding with semantic groups", () => {
    const html = renderToStaticMarkup(<ScrollMarkerGroupDemo />);

    expect(html.includes(">Disabled marker group</h4>")).toEqual(true);
    expect(html.includes(">Generated marker groups</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-marker-group:none")).toEqual(true);
    expect(html.includes("scroll-marker-group:before")).toEqual(true);
    expect(html.includes("scroll-marker-group:after")).toEqual(true);
    expect(html.includes("scroll-marker-group:links")).toEqual(true);
    expect(html.includes("scroll-marker-group:tabs")).toEqual(true);
    expect(html.includes("scroll-marker-group:[before_tabs]")).toEqual(true);
    expect(html.includes("scroll-marker-group:$group")).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-marker-group"')).toEqual(true);
    expect(html.includes(">scroll-marker-group</p>")).toEqual(true);
  });
});

describe("ScrollTargetGroupDemo", () => {
  it("organizes examples and token references like padding with semantic groups", () => {
    const html = renderToStaticMarkup(<ScrollTargetGroupDemo />);

    expect(html.includes(">Browser grouping</h4>")).toEqual(true);
    expect(html.includes(">Opt out</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-target-group:auto")).toEqual(true);
    expect(html.includes("scroll-target-group:none")).toEqual(true);
    expect(html.includes("scroll-target-group:$group")).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-target-group"')).toEqual(true);
    expect(html.includes(">scroll-target-group</p>")).toEqual(true);
  });
});
