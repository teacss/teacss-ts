import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo, MinIntrinsicSizingDemo } from "./ContainmentDemo";

describe("ContainerTypeDemo", () => {
  it("organizes examples across query container modes, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainerTypeDemo />);

    expect(html.includes("No query container")).toEqual(true);
    expect(html.includes("Inline-size query container")).toEqual(true);
    expect(html.includes("Size query container")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("container-type:normal")).toEqual(true);
    expect(html.includes("container-type:inline-size")).toEqual(true);
    expect(html.includes("container-type:size")).toEqual(true);
    expect(html.includes("container-type:[size]")).toEqual(true);
    expect(html.includes("container-type:$x")).toEqual(true);
    expect(html.includes("container-type:inherit")).toEqual(true);
    expect(html.includes("container-type:initial")).toEqual(true);
    expect(html.includes("container-type:revert")).toEqual(true);
    expect(html.includes("container-type:revert-layer")).toEqual(true);
    expect(html.includes("container-type:unset")).toEqual(true);
  });
});

describe("ContainerNameDemo", () => {
  it("organizes examples across named containers, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainerNameDemo />);

    expect(html.includes("No named container")).toEqual(true);
    expect(html.includes("Named query containers")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("container-name:none")).toEqual(true);
    expect(html.includes("container-name:sidebar")).toEqual(true);
    expect(html.includes("container-name:main")).toEqual(true);
    expect(html.includes("container-name:card")).toEqual(true);
    expect(html.includes("container-name:[sidebar_card]")).toEqual(true);
    expect(html.includes("container-name:$x")).toEqual(true);
    expect(html.includes("container-name:inherit")).toEqual(true);
    expect(html.includes("container-name:initial")).toEqual(true);
    expect(html.includes("container-name:revert")).toEqual(true);
    expect(html.includes("container-name:revert-layer")).toEqual(true);
    expect(html.includes("container-name:unset")).toEqual(true);
  });
});

describe("ContainIntrinsicSizeDemo", () => {
  it("organizes examples across placeholders, value forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainIntrinsicSizeDemo />);

    expect(html.includes("No placeholder")).toEqual(true);
    expect(html.includes("Exact CSS length")).toEqual(true);
    expect(html.includes("TeaCSS px shorthand")).toEqual(true);
    expect(html.includes("Auto fallback")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:none")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:300px")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:300")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:[auto_300px]")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:$x")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:inherit")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:initial")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:revert")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:revert-layer")).toEqual(true);
    expect(html.includes("contain-intrinsic-size:unset")).toEqual(true);
  });
});

describe("ContainIntrinsicWidthDemo", () => {
  it("organizes examples across width placeholders, value forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainIntrinsicWidthDemo />);

    expect(html.includes("No placeholder")).toEqual(true);
    expect(html.includes("Exact CSS length")).toEqual(true);
    expect(html.includes("TeaCSS px shorthand")).toEqual(true);
    expect(html.includes("Auto fallback")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:none")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:300px")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:300")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:[auto_300px]")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:$x")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:inherit")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:initial")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:revert")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:revert-layer")).toEqual(true);
    expect(html.includes("contain-intrinsic-width:unset")).toEqual(true);
  });
});

describe("ContainIntrinsicHeightDemo", () => {
  it("organizes examples across height placeholders, value forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainIntrinsicHeightDemo />);

    expect(html.includes("No placeholder")).toEqual(true);
    expect(html.includes("Exact CSS length")).toEqual(true);
    expect(html.includes("TeaCSS px shorthand")).toEqual(true);
    expect(html.includes("Auto fallback")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:none")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:200px")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:200")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:[auto_200px]")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:$x")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:inherit")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:initial")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:revert")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:revert-layer")).toEqual(true);
    expect(html.includes("contain-intrinsic-height:unset")).toEqual(true);
  });
});

describe("ContainIntrinsicBlockSizeDemo", () => {
  it("organizes examples across block-size placeholders, value forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainIntrinsicBlockSizeDemo />);

    expect(html.includes("No placeholder")).toEqual(true);
    expect(html.includes("Exact CSS length")).toEqual(true);
    expect(html.includes("TeaCSS px shorthand")).toEqual(true);
    expect(html.includes("Auto fallback")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:none")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:100px")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:100")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:[auto_100px]")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:$x")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:inherit")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:initial")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:revert")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:revert-layer")).toEqual(true);
    expect(html.includes("contain-intrinsic-block-size:unset")).toEqual(true);
  });
});

describe("ContainIntrinsicInlineSizeDemo", () => {
  it("organizes examples across inline-size placeholders, value forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainIntrinsicInlineSizeDemo />);

    expect(html.includes("No placeholder")).toEqual(true);
    expect(html.includes("Exact CSS length")).toEqual(true);
    expect(html.includes("TeaCSS px shorthand")).toEqual(true);
    expect(html.includes("Auto fallback")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:none")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:50px")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:50")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:[auto_50px]")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:$x")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:inherit")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:initial")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:revert")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:revert-layer")).toEqual(true);
    expect(html.includes("contain-intrinsic-inline-size:unset")).toEqual(true);
  });
});

describe("MinIntrinsicSizingDemo", () => {
  it("organizes min-intrinsic-sizing examples inside containments", () => {
    const html = renderToStaticMarkup(<MinIntrinsicSizingDemo />);

    expect(html.includes('data-min-intrinsic-sizing-example=""')).toEqual(true);
    expect(html.includes('data-min-intrinsic-sizing-scroll-case=""')).toEqual(true);
    expect(html.includes('data-min-intrinsic-sizing-support="unsupported"')).toEqual(true);
    expect(html.includes('class="min-intrinsic-sizing:zero-if-scroll"')).toEqual(true);
    expect(html.includes("min-intrinsic-sizing:legacy")).toEqual(true);
    expect(html.includes("min-intrinsic-sizing:zero-if-extrinsic")).toEqual(true);
    expect(html.includes("@supports (min-intrinsic-sizing: zero-if-scroll)")).toEqual(true);
  });
});

describe("ContentVisibilityDemo", () => {
  it("organizes examples across rendering states, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ContentVisibilityDemo />);

    expect(html.includes("Always rendered")).toEqual(true);
    expect(html.includes("Skipped subtree")).toEqual(true);
    expect(html.includes("Automatic rendering")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("content-vis:visible")).toEqual(true);
    expect(html.includes("content-vis:hidden")).toEqual(true);
    expect(html.includes("content-vis:auto")).toEqual(true);
    expect(html.includes("content-vis:[auto]")).toEqual(true);
    expect(html.includes("content-vis:$x")).toEqual(true);
    expect(html.includes("content-vis:inherit")).toEqual(true);
    expect(html.includes("content-vis:initial")).toEqual(true);
    expect(html.includes("content-vis:revert")).toEqual(true);
    expect(html.includes("content-vis:revert-layer")).toEqual(true);
    expect(html.includes("content-vis:unset")).toEqual(true);
  });
});

describe("ContainDemo", () => {
  it("organizes examples across containment keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainDemo />);

    expect(html.includes("No containment")).toEqual(true);
    expect(html.includes("Full isolation")).toEqual(true);
    expect(html.includes("Size containment")).toEqual(true);
    expect(html.includes("Layout, style, and paint")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain:none")).toEqual(true);
    expect(html.includes("contain:strict")).toEqual(true);
    expect(html.includes("contain:content")).toEqual(true);
    expect(html.includes("contain:size")).toEqual(true);
    expect(html.includes("contain:inline-size")).toEqual(true);
    expect(html.includes("contain:layout")).toEqual(true);
    expect(html.includes("contain:style")).toEqual(true);
    expect(html.includes("contain:paint")).toEqual(true);
    expect(html.includes("contain:[layout_paint]")).toEqual(true);
    expect(html.includes("contain:$x")).toEqual(true);
    expect(html.includes("contain:inherit")).toEqual(true);
    expect(html.includes("contain:initial")).toEqual(true);
    expect(html.includes("contain:revert")).toEqual(true);
    expect(html.includes("contain:revert-layer")).toEqual(true);
    expect(html.includes("contain:unset")).toEqual(true);
  });
});
