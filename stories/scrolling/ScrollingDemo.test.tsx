import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  OverscrollBehaviorDemo,
  ScrollbarColorDemo,
  ScrollMarginDemo,
  ScrollMarkerGroupDemo,
  ScrollPaddingDemo,
  ScrollSnapAlignDemo,
  ScrollSnapStopDemo,
  ScrollSnapTypeDemo,
  ScrollTargetGroupDemo,
  ScrollTimelineAxisDemo,
  ScrollTimelineNameDemo,
  TimelineScopeDemo,
  ViewTimelineAxisDemo,
  ViewTimelineInsetDemo,
  ViewTimelineNameDemo,
} from "./ScrollingDemo";

function hasStandaloneToken(html: string, token: string) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^A-Za-z0-9-])${escaped}($|[^A-Za-z0-9-])`).test(html);
}

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

function openingTag(html: string, tag: string, dataAttribute: string) {
  return html.match(new RegExp(`<${tag}[^>]*${dataAttribute}=""[^>]*>`))?.[0] ?? "";
}

describe("ScrollingDemo styling", () => {
  it("keeps ordinary layout in TeaCSS classes and reserves inline style for the CSS variable sample", async () => {
    const source = await Bun.file(new URL("./ScrollingDemo.tsx", import.meta.url)).text();
    const html = renderToStaticMarkup(<ScrollbarColorDemo />);

    expect(countOccurrences(source, " style=")).toEqual(1);
    expect(source.includes("style={sample.customProperties}")).toEqual(true);
    expect(source.includes("style={{")).toEqual(false);
    expect(countOccurrences(html, 'style="')).toEqual(1);
    expect(html.includes('data-inline-style-boundary="css-variable"')).toEqual(true);
    expect(html.includes("--scrollbar:#0f766e #ccfbf1")).toEqual(true);
  });
});

describe("ScrollbarColorDemo", () => {
  it("documents only complete scrollbar-color values", () => {
    const html = renderToStaticMarkup(<ScrollbarColorDemo />);

    expect(countOccurrences(html, 'data-scrollbarcolor-example-row=""')).toEqual(3);
    expect(html.includes(">CSS variable fallback</h4>")).toEqual(true);
    expect(html.includes(">Arbitrary two-color value</h4>")).toEqual(true);
    expect(html.includes(">Complete scrollbar-color value</h4>")).toEqual(true);
    expect(html.includes("scrollbar-color:$scrollbar|auto")).toEqual(true);
    expect(html.includes("scrollbar-color:[lab(50%_40_59.5)_transparent]")).toEqual(true);
    expect(html.includes("scrollbar-color:[#0f766e_#ccfbf1]")).toEqual(true);
    expect(html.includes("scrollbar-color:teal-500/50")).toEqual(false);
    expect(html.includes("scrollbar-color:rgb(0,0,0)")).toEqual(false);
    expect(html.includes("scrollbar-color:current")).toEqual(false);

    expect(html.includes('data-scrollbarcolor-token-reference=""')).toEqual(true);
    expect(html.includes('data-family="gray"')).toEqual(false);
    expect(html.includes('data-family="red"')).toEqual(false);
    expect(html.includes(">Token reference</h3>")).toEqual(true);
    expect(html.includes(">CSS keywords</p>")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
    expect(html.includes("scrollbar-color:$value|auto")).toEqual(true);
    expect(html.includes("scrollbar-color:[red_blue]")).toEqual(true);
    expect(html.includes("scrollbar-color:auto")).toEqual(true);
    expect(html.includes('data-reference-subgroup="scrollbar-color"')).toEqual(false);
  });
});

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

describe("OverscrollBehaviorDemo", () => {
  it("organizes token references by overscroll CSS property and axis prefix", () => {
    const html = renderToStaticMarkup(<OverscrollBehaviorDemo />);

    expect(html.includes("overscroll:contain")).toEqual(true);
    expect(html.includes("overscroll-x:contain")).toEqual(true);
    expect(html.includes("overscroll-y:none")).toEqual(true);
    expect(html.includes("overscroll-a:contain")).toEqual(true);
    expect(html.includes("overscroll-c:none")).toEqual(true);
    expect(html.includes("overscroll-behavior:contain")).toEqual(false);
    expect(html.includes('data-reference-subgroup="overscroll"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overscroll-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overscroll-y"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overscroll-a"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overscroll-c"')).toEqual(true);
    expect(html.includes(">overscroll-behavior</p>")).toEqual(true);
    expect(html.includes(">overscroll-behavior-x</p>")).toEqual(true);
    expect(html.includes(">overscroll-behavior-y</p>")).toEqual(true);
    expect(html.includes(">overscroll-behavior-inline</p>")).toEqual(true);
    expect(html.includes(">overscroll-behavior-block</p>")).toEqual(true);
  });

  it("demonstrates chaining with independently scrollable nested containers", () => {
    const html = renderToStaticMarkup(<OverscrollBehaviorDemo />);
    const outer = openingTag(html, "section", "data-overscroll-outer");
    const inner = openingTag(html, "section", "data-overscroll-inner");

    expect(outer.includes("overflow-y:auto")).toEqual(true);
    expect(outer.includes("h:[220px]")).toEqual(true);
    expect(outer.includes('aria-label="Outer scroll container"')).toEqual(true);
    expect(outer.includes("style=")).toEqual(false);
    expect(inner.includes("overscroll:contain")).toEqual(true);
    expect(inner.includes("overflow-y:auto")).toEqual(true);
    expect(inner.includes("h:[120px]")).toEqual(true);
    expect(inner.includes('aria-label="Contained inner scroll container"')).toEqual(true);
    expect(inner.includes("style=")).toEqual(false);
    expect(html.includes("Scroll the inner panel to its edge, then keep scrolling")).toEqual(true);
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

describe("ScrollTimelineAxisDemo", () => {
  it("connects its constrained inline scroller to a visible named-timeline animation", () => {
    const html = renderToStaticMarkup(<ScrollTimelineAxisDemo />);
    const scroller = openingTag(html, "section", "data-scroll-timeline-axis-scroller");
    const content = openingTag(html, "div", "data-scroll-timeline-axis-content");
    const target = openingTag(html, "span", "data-scroll-timeline-axis-target");

    expect(scroller.includes("scroll-timeline-axis:inline")).toEqual(true);
    expect(scroller.includes("scroll-timeline-name:--reveal")).toEqual(true);
    expect(scroller.includes("box-sizing:border")).toEqual(true);
    expect(scroller.includes("w:full")).toEqual(true);
    expect(scroller.includes("max-w:[360px]")).toEqual(true);
    expect(scroller.includes("min-w:0")).toEqual(true);
    expect(scroller.includes("overflow-x:auto")).toEqual(true);
    expect(scroller.includes("style=")).toEqual(false);
    expect(content.includes("w:[600px]")).toEqual(true);
    expect(content.includes("style=")).toEqual(false);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(target.includes("animation-name:spin")).toEqual(true);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("style=")).toEqual(false);
    expect(html.includes("CSS.supports(&quot;scroll-timeline-axis&quot;, &quot;inline&quot;)")).toEqual(true);
  });
});

describe("ScrollTimelineNameDemo", () => {
  it("connects a named local block scroller to a visible animation target", () => {
    const html = renderToStaticMarkup(<ScrollTimelineNameDemo />);
    const scroller = openingTag(html, "section", "data-scroll-timeline-scroller");
    const target = openingTag(html, "span", "data-scroll-timeline-target");

    expect(scroller.includes("scroll-timeline-name:--reveal")).toEqual(true);
    expect(scroller.includes("scroll-timeline-axis:block")).toEqual(true);
    expect(scroller.includes("overflow-y:auto")).toEqual(true);
    expect(scroller.includes('aria-label="Named block-axis scroll timeline"')).toEqual(true);
    expect(scroller.includes("style=")).toEqual(false);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(target.includes("animation-name:spin")).toEqual(true);
    expect(target.includes("animation-duration:1000")).toEqual(true);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("style=")).toEqual(false);
    expect(html.includes("CSS.supports(&quot;scroll-timeline-name&quot;, &quot;--reveal&quot;)")).toEqual(true);
  });
});

describe("TimelineScopeDemo", () => {
  it("uses timeline-scope to connect sibling source and animation target", () => {
    const html = renderToStaticMarkup(<TimelineScopeDemo />);
    const scope = openingTag(html, "section", "data-timeline-scope");
    const target = openingTag(html, "span", "data-timeline-scope-target");
    const scroller = openingTag(html, "section", "data-timeline-scope-scroller");

    expect(scope.includes("timeline-scope:--reveal")).toEqual(true);
    expect(scope.includes("style=")).toEqual(false);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(target.includes("animation-name:spin")).toEqual(true);
    expect(target.includes("style=")).toEqual(false);
    expect(scroller.includes("scroll-timeline-name:--reveal")).toEqual(true);
    expect(scroller.includes("overflow-y:auto")).toEqual(true);
    expect(scroller.includes("style=")).toEqual(false);
    expect(html.includes("The animated target and the scroller are siblings")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;timeline-scope&quot;, &quot;--reveal&quot;)")).toEqual(true);
  });
});

describe("view timeline demos", () => {
  it("connects view-timeline-name to an animated subject in a local scroller", () => {
    const html = renderToStaticMarkup(<ViewTimelineNameDemo />);
    const scroller = openingTag(html, "section", "data-view-timeline-scroller");
    const subject = openingTag(html, "div", "data-view-timeline-subject");
    const target = openingTag(html, "span", "data-view-timeline-target");

    expect(scroller.includes("overflow-y:auto")).toEqual(true);
    expect(scroller.includes("h:[190px]")).toEqual(true);
    expect(scroller.includes('aria-label="Local view-timeline scroller"')).toEqual(true);
    expect(subject.includes("view-timeline-name:--reveal")).toEqual(true);
    expect(subject.includes("view-timeline-axis:block")).toEqual(true);
    expect(subject.includes("style=")).toEqual(false);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(target.includes("animation-name:spin")).toEqual(true);
    expect(target.includes("style=")).toEqual(false);
    expect(html.includes("CSS.supports(&quot;view-timeline-name&quot;, &quot;--reveal&quot;)")).toEqual(true);
  });

  it("connects view-timeline-axis to the same real block-axis animation", () => {
    const html = renderToStaticMarkup(<ViewTimelineAxisDemo />);
    const subject = openingTag(html, "div", "data-view-timeline-subject");
    const target = openingTag(html, "span", "data-view-timeline-target");

    expect(subject.includes("view-timeline-name:--reveal")).toEqual(true);
    expect(subject.includes("view-timeline-axis:block")).toEqual(true);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;view-timeline-axis&quot;, &quot;block&quot;)")).toEqual(true);
  });

  it("connects view-timeline-inset to the same real view-progress animation", () => {
    const html = renderToStaticMarkup(<ViewTimelineInsetDemo />);
    const subject = openingTag(html, "div", "data-view-timeline-subject");
    const target = openingTag(html, "span", "data-view-timeline-target");

    expect(subject.includes("view-timeline-name:--reveal")).toEqual(true);
    expect(subject.includes("view-timeline-inset:[10%]")).toEqual(true);
    expect(target.includes("animation-timeline:--reveal")).toEqual(true);
    expect(target.includes("animation:spin")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;view-timeline-inset&quot;, &quot;10%&quot;)")).toEqual(true);
  });
});
