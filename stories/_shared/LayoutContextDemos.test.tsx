import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AspectRatioDemo,
  BorderBoundaryDemo,
  BreakAfterDemo,
  BreakBeforeDemo,
  BreakInsideDemo,
  ColumnSpanDemo,
  ColumnsDemo,
  ObjectFitDemo,
  ObjectPositionDemo,
  OverflowAnchorDemo,
  OverflowClipMarginDemo,
  OverflowDemo,
  PageDemo,
  ShapeImageThresholdDemo,
  ShapeInsideDemo,
  ShapeMarginDemo,
  ShapeOutsideDemo,
  WrapFlowDemo,
  WrapThroughDemo,
} from "./LayoutContextDemos";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("ColumnsDemo", () => {
  it("organizes examples across automatic counts, fixed counts, width hints, and dynamic forms", () => {
    const html = renderToStaticMarkup(<ColumnsDemo />);

    expect(html.includes(">Automatic and fixed counts</h4>")).toEqual(true);
    expect(html.includes(">Preferred column widths</h4>")).toEqual(true);
    expect(html.includes(">Complete and variable forms</h4>")).toEqual(true);
    expect(html.includes(">columns</h4>")).toEqual(false);
    expect(html.includes("columns:auto")).toEqual(true);
    expect(html.includes("columns:2")).toEqual(true);
    expect(html.includes("columns:4")).toEqual(true);
    expect(html.includes("columns:1c")).toEqual(true);
    expect(html.includes("columns:3c")).toEqual(true);
    expect(html.includes("columns:[14rem_2]")).toEqual(true);
    expect(html.includes("columns:$measure")).toEqual(true);
    expect(html.includes('data-columns-sample="columns:2"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="columns"')).toEqual(true);
    expect(html.includes('data-columns-scroll="" class="min-w:0 max-w:full overflow-x:auto overscroll-x:contain scrollbar-width:thin"')).toEqual(true);
    expect(html.includes('aria-label="Local columns preview for columns:3c; scroll horizontally if columns overflow"')).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnSpanDemo", () => {
  it("uses a real multi-column context without inline layout styles", () => {
    const html = renderToStaticMarkup(<ColumnSpanDemo />);

    expect(html.includes('data-column-span-context="columns:3"')).toEqual(true);
    expect(html.includes("columns:3")).toEqual(true);
    expect(html.includes("column-span:all")).toEqual(true);
    expect(html.includes("column-span:none")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("BreakBeforeDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakBeforeDemo />);

    expect(html.includes(">Automatic before behavior</h4>")).toEqual(true);
    expect(html.includes(">Forced before breaks</h4>")).toEqual(true);
    expect(html.includes(">Paged before breaks</h4>")).toEqual(true);
    expect(html.includes(">Column before breaks</h4>")).toEqual(true);
    expect(html.includes(">Region before breaks</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-before</h4>")).toEqual(false);
    expect(html.includes("break-before:auto")).toEqual(true);
    expect(html.includes("break-before:avoid")).toEqual(true);
    expect(html.includes("break-before:always")).toEqual(true);
    expect(html.includes("break-before:all")).toEqual(true);
    expect(html.includes("break-before:avoid-page")).toEqual(true);
    expect(html.includes("break-before:page")).toEqual(true);
    expect(html.includes("break-before:left")).toEqual(true);
    expect(html.includes("break-before:right")).toEqual(true);
    expect(html.includes("break-before:recto")).toEqual(true);
    expect(html.includes("break-before:verso")).toEqual(true);
    expect(html.includes("break-before:avoid-column")).toEqual(true);
    expect(html.includes("break-before:column")).toEqual(true);
    expect(html.includes("break-before:avoid-region")).toEqual(true);
    expect(html.includes("break-before:region")).toEqual(true);
    expect(html.includes("break-before:inherit")).toEqual(true);
    expect(html.includes("break-before:initial")).toEqual(true);
    expect(html.includes("break-before:revert")).toEqual(true);
    expect(html.includes("break-before:revert-layer")).toEqual(true);
    expect(html.includes("break-before:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-before:column"')).toEqual(true);
    expect(html.includes('data-break-mode="before"')).toEqual(true);
    expect(html.includes('data-fragmentation-context="columns"')).toEqual(true);
    expect(html.includes("columns:2")).toEqual(true);
    expect(html.includes('data-fragmentation-fallback="break-before:page"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-before&quot;, &quot;page&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-before&quot;, &quot;region&quot;)")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-before"')).toEqual(true);
  });
});

describe("BreakAfterDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakAfterDemo />);

    expect(html.includes(">Automatic after behavior</h4>")).toEqual(true);
    expect(html.includes(">Forced after breaks</h4>")).toEqual(true);
    expect(html.includes(">Paged after breaks</h4>")).toEqual(true);
    expect(html.includes(">Column after breaks</h4>")).toEqual(true);
    expect(html.includes(">Region after breaks</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-after</h4>")).toEqual(false);
    expect(html.includes("break-after:auto")).toEqual(true);
    expect(html.includes("break-after:avoid")).toEqual(true);
    expect(html.includes("break-after:always")).toEqual(true);
    expect(html.includes("break-after:all")).toEqual(true);
    expect(html.includes("break-after:avoid-page")).toEqual(true);
    expect(html.includes("break-after:page")).toEqual(true);
    expect(html.includes("break-after:left")).toEqual(true);
    expect(html.includes("break-after:right")).toEqual(true);
    expect(html.includes("break-after:recto")).toEqual(true);
    expect(html.includes("break-after:verso")).toEqual(true);
    expect(html.includes("break-after:avoid-column")).toEqual(true);
    expect(html.includes("break-after:column")).toEqual(true);
    expect(html.includes("break-after:avoid-region")).toEqual(true);
    expect(html.includes("break-after:region")).toEqual(true);
    expect(html.includes("break-after:inherit")).toEqual(true);
    expect(html.includes("break-after:initial")).toEqual(true);
    expect(html.includes("break-after:revert")).toEqual(true);
    expect(html.includes("break-after:revert-layer")).toEqual(true);
    expect(html.includes("break-after:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-after:column"')).toEqual(true);
    expect(html.includes('data-break-mode="after"')).toEqual(true);
    expect(html.includes('data-fragmentation-context="columns"')).toEqual(true);
    expect(html.includes('data-fragmentation-fallback="break-after:page"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-after&quot;, &quot;page&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-after&quot;, &quot;region&quot;)")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-after"')).toEqual(true);
  });
});

describe("BreakInsideDemo", () => {
  it("organizes examples across neutral, avoid, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakInsideDemo />);

    expect(html.includes(">Automatic split behavior</h4>")).toEqual(true);
    expect(html.includes(">Avoid splitting</h4>")).toEqual(true);
    expect(html.includes(">Avoid page splits</h4>")).toEqual(true);
    expect(html.includes(">Avoid column splits</h4>")).toEqual(true);
    expect(html.includes(">Avoid region splits</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-inside</h4>")).toEqual(false);
    expect(html.includes("break-inside:auto")).toEqual(true);
    expect(html.includes("break-inside:avoid")).toEqual(true);
    expect(html.includes("break-inside:avoid-page")).toEqual(true);
    expect(html.includes("break-inside:avoid-column")).toEqual(true);
    expect(html.includes("break-inside:avoid-region")).toEqual(true);
    expect(html.includes("break-inside:inherit")).toEqual(true);
    expect(html.includes("break-inside:initial")).toEqual(true);
    expect(html.includes("break-inside:revert")).toEqual(true);
    expect(html.includes("break-inside:revert-layer")).toEqual(true);
    expect(html.includes("break-inside:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-inside:avoid-column"')).toEqual(true);
    expect(html.includes('data-break-mode="inside"')).toEqual(true);
    expect(html.includes('data-fragmentation-context="columns"')).toEqual(true);
    expect(html.includes('data-fragmentation-fallback="break-inside:avoid-page"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-inside&quot;, &quot;avoid-page&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;break-inside&quot;, &quot;avoid-region&quot;)")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-inside"')).toEqual(true);
  });
});

describe("OverflowDemo", () => {
  it("organizes examples across shorthand, overflow-x, and overflow-y forms", () => {
    const html = renderToStaticMarkup(<OverflowDemo />);

    expect(html.includes(">Both-axis overflow</h4>")).toEqual(true);
    expect(html.includes(">Horizontal overflow with overflow-x</h4>")).toEqual(true);
    expect(html.includes(">Vertical overflow with overflow-y</h4>")).toEqual(true);
    expect(html.includes("overflow:visible")).toEqual(true);
    expect(html.includes("overflow:hidden")).toEqual(true);
    expect(html.includes("overflow:clip")).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes("overflow-x:auto")).toEqual(true);
    expect(html.includes("overflow-x:hidden")).toEqual(true);
    expect(html.includes("overflow-x:scroll")).toEqual(true);
    expect(html.includes("overflow-y:auto")).toEqual(true);
    expect(html.includes("overflow-y:hidden")).toEqual(true);
    expect(html.includes("overflow-y:scroll")).toEqual(true);
    expect(html.includes('data-overflow-sample="overflow-x:auto"')).toEqual(true);
    expect(html.includes('data-overflow-axis="inline"')).toEqual(true);
    expect(html.includes('data-overflow-axis="block"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-y"')).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PageDemo", () => {
  it("keeps page classes on ordinary-flow articles without drawing fake sheets", () => {
    const html = renderToStaticMarkup(<PageDemo />);

    expect(html.includes('data-page-fallback="page:invoice"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("Named @page selection appears only in paged or print output")).toEqual(true);
    expect(html.includes("data-page-sheet")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ShapeOutsideDemo", () => {
  it("shows float contours with inspectable TeaCSS shape-outside classes", () => {
    const html = renderToStaticMarkup(<ShapeOutsideDemo />);

    expect(html.includes("shape-outside:none")).toEqual(true);
    expect(html.includes("shape-outside:border-box")).toEqual(true);
    expect(html.includes("shape-outside:[circle(50%)]")).toEqual(true);
    expect(html.includes('data-shape-wrap-sample="shape-outside:[circle(50%)]"')).toEqual(true);
    expect(html.includes('data-shape-target="shape-outside:[circle(50%)]"')).toEqual(true);
    expect(html.includes('data-shape-kind="circle"')).toEqual(true);
    expect(html.includes("float contour")).toEqual(true);
    expect(html.includes("wrap text")).toEqual(true);
    expect(html.includes("float:left")).toEqual(true);
    expect(html.includes("clear:both")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ShapeInsideDemo", () => {
  it("shows inside-shape intent with inspectable TeaCSS shape-inside classes", () => {
    const html = renderToStaticMarkup(<ShapeInsideDemo />);

    expect(html.includes("shape-inside:auto")).toEqual(true);
    expect(html.includes("shape-inside:display")).toEqual(true);
    expect(html.includes("shape-inside:[circle(50%)]")).toEqual(true);
    expect(html.includes('data-layout-fallback="shape-inside:display"')).toEqual(true);
    expect(html.includes('data-inside-shape-target="shape-inside:[circle(50%)]"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("Screen fallback stays rectangular")).toEqual(true);
    expect(html.includes("data-round-display-sample")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ShapeMarginDemo", () => {
  it("shows how margin grows the space around a shape contour", () => {
    const html = renderToStaticMarkup(<ShapeMarginDemo />);

    expect(html.includes("shape-margin:8")).toEqual(true);
    expect(html.includes("shape-margin:1rem")).toEqual(true);
    expect(html.includes("shape-margin:10%")).toEqual(true);
    expect(html.includes("shape-margin:[2px]")).toEqual(true);
    expect(html.includes('data-shape-wrap-sample="shape-outside:[circle(50%)] shape-margin:8"')).toEqual(true);
    expect(html.includes('data-shape-target="shape-outside:[circle(50%)] shape-margin:8"')).toEqual(true);
    expect(html.includes('data-shape-margin="true"')).toEqual(true);
    expect(html.includes("margin ring")).toEqual(true);
    expect(html.includes("float:left")).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("BorderBoundaryDemo", () => {
  it("shows boundary modes as parent and display constraints", () => {
    const html = renderToStaticMarkup(<BorderBoundaryDemo />);

    expect(html.includes("border-boundary:none")).toEqual(true);
    expect(html.includes("border-boundary:parent")).toEqual(true);
    expect(html.includes("border-boundary:display")).toEqual(true);
    expect(html.includes('data-layout-fallback="border-boundary:display"')).toEqual(true);
    expect(html.includes('data-boundary-target="border-boundary:display"')).toEqual(true);
    expect(html.includes("Screen fallback keeps the border inside ordinary flow")).toEqual(true);
    expect(html.includes("data-boundary-sample")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("WrapFlowDemo", () => {
  it("shows exclusions with inspectable wrap-flow classes", () => {
    const html = renderToStaticMarkup(<WrapFlowDemo />);

    expect(html.includes("wrap-flow:auto")).toEqual(true);
    expect(html.includes("wrap-flow:both")).toEqual(true);
    expect(html.includes("wrap-flow:clear")).toEqual(true);
    expect(html.includes('data-exclusion-sample="wrap-flow:both"')).toEqual(true);
    expect(html.includes('data-wrap-flow-target="wrap-flow:both"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("Screen fallback keeps this block in ordinary flow")).toEqual(true);
    expect(html.includes("available inline space")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("WrapThroughDemo", () => {
  it("shows whether descendants keep or reset the wrapping context", () => {
    const html = renderToStaticMarkup(<WrapThroughDemo />);

    expect(html.includes("wrap-through:wrap")).toEqual(true);
    expect(html.includes("wrap-through:none")).toEqual(true);
    expect(html.includes('data-wrap-through-sample="wrap-through:none"')).toEqual(true);
    expect(html.includes('data-wrap-through-target="wrap-through:none"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes("Screen fallback cannot expose an exclusion context")).toEqual(true);
    expect(html.includes("parent exclusion")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("ShapeImageThresholdDemo", () => {
  it("shows alpha cutoff samples for image-based shape extraction", () => {
    const html = renderToStaticMarkup(<ShapeImageThresholdDemo />);

    expect(html.includes("shape-image-threshold:0")).toEqual(true);
    expect(html.includes("shape-image-threshold:0.5")).toEqual(true);
    expect(html.includes("shape-image-threshold:1")).toEqual(true);
    expect(html.includes("shape-image-threshold:50%")).toEqual(true);
    expect(html.includes('data-alpha-threshold-sample="shape-image-threshold:0.5"')).toEqual(true);
    expect(html.includes('data-alpha-shape-float="shape-image-threshold:0.5"')).toEqual(true);
    expect(html.includes("float:left")).toEqual(true);
    expect(html.includes("shape-outside image context")).toEqual(true);
    expect(html.includes("image alpha mask")).toEqual(true);
    expect(html.includes("solid pixels")).toEqual(true);
    expect(html.includes("transparent pixels")).toEqual(true);
    expect(html.includes("outlined pixels join the image shape")).toEqual(false);
    expect(countOccurrences(html, " style=")).toEqual(4);
  });
});

describe("remaining live layout demos", () => {
  it("uses TeaCSS classes for overflow anchoring and clip-margin geometry", () => {
    const anchorHtml = renderToStaticMarkup(<OverflowAnchorDemo />);
    const clipHtml = renderToStaticMarkup(<OverflowClipMarginDemo />);

    expect(anchorHtml.includes("Static preview: overflow-anchor has no standalone visual effect")).toEqual(true);
    expect(anchorHtml.includes(" style=")).toEqual(false);
    expect(clipHtml.includes("overflow:clip")).toEqual(true);
    expect(clipHtml.includes("data-overflow-clip-margin-guide")).toEqual(true);
    expect(clipHtml.includes(" style=")).toEqual(false);
  });

  it("uses real fixed media boxes and TeaCSS layout classes", () => {
    const fitHtml = renderToStaticMarkup(<ObjectFitDemo />);
    const positionHtml = renderToStaticMarkup(<ObjectPositionDemo />);
    const ratioHtml = renderToStaticMarkup(<AspectRatioDemo />);

    expect(fitHtml.includes('width="108" height="72"')).toEqual(true);
    expect(fitHtml.includes("object-fit:[cover_scale-down]")).toEqual(true);
    expect(fitHtml.includes('data-intrinsic-fixture="48x24"')).toEqual(true);
    expect(fitHtml.includes('data-support-property="object-fit"')).toEqual(true);
    expect(fitHtml.includes('data-support-value="cover scale-down"')).toEqual(true);
    expect(fitHtml.includes(" style=")).toEqual(false);
    expect(positionHtml.includes(" style=")).toEqual(false);
    expect(positionHtml.includes("object-position:[25%_75%]")).toEqual(true);
    expect(ratioHtml.includes("aspect-ratio:square")).toEqual(true);
    expect(ratioHtml.includes("aspect-ratio:16/9")).toEqual(true);
    expect(ratioHtml.includes("160 × 90")).toEqual(true);
    expect(ratioHtml.includes("aspect-ratio:[auto_16/9]")).toEqual(true);
    expect(ratioHtml.includes('data-aspect-ratio-natural-source="240x120"')).toEqual(true);
    expect(ratioHtml.includes(" style=")).toEqual(false);
  });
});
