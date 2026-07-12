import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BookmarkLabelPublishingDemo,
  BookmarkLevelPublishingDemo,
  BookmarkStatePublishingDemo,
  BoxDecorationBreakPublishingDemo,
  ColumnCountDemo,
  ColumnFillDemo,
  ColumnHeightDemo,
  ColumnSpanPublishingDemo,
  ColumnWidthDemo,
  ColumnWrapDemo,
  FootnoteDisplayPublishingDemo,
  FootnotePolicyPublishingDemo,
  OrphansDemo,
  PagePublishingDemo,
  RunningPublishingDemo,
  WidowsDemo,
} from "./PublishingDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("ColumnCountDemo", () => {
  it("organizes examples across automatic counts, generated counts, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnCountDemo />);

    expect(html.includes(">Automatic column count</h4>")).toEqual(true);
    expect(html.includes(">Column count scale</h4>")).toEqual(true);
    expect(html.includes(">Dynamic column count</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">column-count</h4>")).toEqual(false);
    expect(html.includes("column-count:auto")).toEqual(true);
    expect(html.includes("column-count:1")).toEqual(true);
    expect(html.includes("column-count:2")).toEqual(true);
    expect(html.includes("column-count:3")).toEqual(true);
    expect(html.includes("column-count:4")).toEqual(true);
    expect(html.includes("column-count:5")).toEqual(true);
    expect(html.includes("column-count:[4]")).toEqual(true);
    expect(html.includes("column-count:$cols")).toEqual(true);
    expect(html.includes("column-count:inherit")).toEqual(true);
    expect(html.includes("column-count:initial")).toEqual(true);
    expect(html.includes("column-count:revert")).toEqual(true);
    expect(html.includes("column-count:revert-layer")).toEqual(true);
    expect(html.includes("column-count:unset")).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-count"')).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnWidthDemo", () => {
  it("organizes examples across automatic width, generated widths, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnWidthDemo />);

    expect(html.includes(">Automatic column width</h4>")).toEqual(true);
    expect(html.includes(">Generated column widths</h4>")).toEqual(true);
    expect(html.includes(">Dynamic column width</h4>")).toEqual(true);
    expect(html.includes(">column-width</h4>")).toEqual(false);
    expect(html.includes("column-width:auto")).toEqual(true);
    expect(html.includes("column-width:12")).toEqual(true);
    expect(html.includes("column-width:1c")).toEqual(true);
    expect(html.includes("column-width:[20ch]")).toEqual(true);
    expect(html.includes("column-width:$measure")).toEqual(true);
    expect(html.includes("column-width:inherit")).toEqual(true);
    expect(html.includes("column-width:initial")).toEqual(true);
    expect(html.includes("column-width:revert")).toEqual(true);
    expect(html.includes("column-width:revert-layer")).toEqual(true);
    expect(html.includes("column-width:unset")).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-width"')).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnHeightDemo", () => {
  it("organizes automatic, generated, dynamic, and cascade height forms", () => {
    const html = renderToStaticMarkup(<ColumnHeightDemo />);

    expect(html.includes(">Automatic column height</h4>")).toEqual(true);
    expect(html.includes(">Generated column heights</h4>")).toEqual(true);
    expect(html.includes(">Dynamic column height</h4>")).toEqual(true);
    expect(html.includes("column-height:12")).toEqual(true);
    expect(html.includes("column-height:1c")).toEqual(true);
    expect(html.includes("column-height:[20ch]")).toEqual(true);
    expect(html.includes("column-height:$height")).toEqual(true);
    expect(html.includes("column-height:inherit")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-height"')).toEqual(true);
    expect(html.includes('data-multicol-scroll="" class="min-w:0 max-w:full overflow-x:auto overscroll-x:contain scrollbar-width:thin"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;column-height&quot;, &quot;12px&quot;)")).toEqual(true);
    expect(html.includes("fixed-height fallback only contains the preview")).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnWrapDemo", () => {
  it("organizes automatic, direction, dynamic, and cascade wrap forms", () => {
    const html = renderToStaticMarkup(<ColumnWrapDemo />);

    expect(html.includes(">Automatic overflow direction</h4>")).toEqual(true);
    expect(html.includes(">Column overflow direction</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">column-wrap</h4>")).toEqual(false);
    expect(html.includes("column-wrap:auto")).toEqual(true);
    expect(html.includes("column-wrap:nowrap")).toEqual(true);
    expect(html.includes("column-wrap:wrap")).toEqual(true);
    expect(html.includes("column-wrap:$wrap")).toEqual(true);
    expect(html.includes("column-wrap:inherit")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-wrap"')).toEqual(true);
    expect(html.includes('data-multicol-scroll="" class="min-w:0 max-w:full overflow-x:auto overscroll-x:contain scrollbar-width:thin"')).toEqual(true);
    expect(html.includes("overscroll-x:contain")).toEqual(true);
    expect(html.includes('aria-label="Local preview for column-wrap:nowrap column-height:12 column-count:3; scroll horizontally if columns overflow"')).toEqual(true);
    expect(html.includes('data-source="column-wrap:auto"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;column-wrap&quot;, &quot;wrap&quot;)")).toEqual(true);
    expect(html.includes("local scroller contains inline overflow without pretending that columns wrapped")).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnFillDemo", () => {
  it("organizes examples across fill keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnFillDemo />);

    expect(html.includes(">Column fill keywords</h4>")).toEqual(true);
    expect(html.includes(">Dynamic column fill</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">column-fill</h4>")).toEqual(false);
    expect(html.includes("column-fill:auto")).toEqual(true);
    expect(html.includes("column-fill:balance")).toEqual(true);
    expect(html.includes("column-fill:balance-all")).toEqual(true);
    expect(html.includes("column-fill:[balance]")).toEqual(true);
    expect(html.includes("column-fill:$fill")).toEqual(true);
    expect(html.includes("column-fill:inherit")).toEqual(true);
    expect(html.includes("column-fill:initial")).toEqual(true);
    expect(html.includes("column-fill:revert")).toEqual(true);
    expect(html.includes("column-fill:revert-layer")).toEqual(true);
    expect(html.includes("column-fill:unset")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-fill"')).toEqual(true);
    expect(html.includes("CSS.supports(&quot;column-fill&quot;, &quot;balance-all&quot;)")).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("ColumnSpanPublishingDemo", () => {
  it("organizes examples across span keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnSpanPublishingDemo />);

    expect(html.includes(">Column span keywords</h4>")).toEqual(true);
    expect(html.includes(">Dynamic column span</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">column-span</h4>")).toEqual(false);
    expect(html.includes("column-span:none")).toEqual(true);
    expect(html.includes("column-span:all")).toEqual(true);
    expect(html.includes("column-span:[all]")).toEqual(true);
    expect(html.includes("column-span:$span")).toEqual(true);
    expect(html.includes("column-span:inherit")).toEqual(true);
    expect(html.includes("column-span:initial")).toEqual(true);
    expect(html.includes("column-span:revert")).toEqual(true);
    expect(html.includes("column-span:revert-layer")).toEqual(true);
    expect(html.includes("column-span:unset")).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-span"')).toEqual(true);
    expect(countOccurrences(html, " style=")).toEqual(1);
  });
});

describe("BoxDecorationBreakPublishingDemo", () => {
  it("organizes examples across fragment keywords and globals", () => {
    const html = renderToStaticMarkup(<BoxDecorationBreakPublishingDemo />);

    expect(html.includes(">Fragment painting</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">box-decoration-break</h4>")).toEqual(false);
    expect(html.includes("box-decoration-break:slice")).toEqual(true);
    expect(html.includes("box-decoration-break:clone")).toEqual(true);
    expect(html.includes("box-decoration-break:inherit")).toEqual(true);
    expect(html.includes("box-decoration-break:initial")).toEqual(true);
    expect(html.includes("box-decoration-break:revert")).toEqual(true);
    expect(html.includes("box-decoration-break:revert-layer")).toEqual(true);
    expect(html.includes("box-decoration-break:unset")).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="box-decoration-break"')).toEqual(true);
    expect(html.includes(">box-decoration-break</p>")).toEqual(true);
    expect(html.includes(">box-decoration</p>")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("PagePublishingDemo", () => {
  it("keeps real page classes on ordinary-flow fallbacks without simulating printed sheets", () => {
    const html = renderToStaticMarkup(<PagePublishingDemo />);

    expect(html.includes("page:auto")).toEqual(true);
    expect(html.includes("page:invoice")).toEqual(true);
    expect(html.includes("page:appendix")).toEqual(true);
    expect(html.includes('data-page-fallback="page:invoice"')).toEqual(true);
    expect(countOccurrences(html, 'data-example-mode="ordinary-flow-fallback"')).toEqual(3);
    expect(html.includes("Screen fallback: this article remains in ordinary flow")).toEqual(true);
    expect(html.includes("Named @page selection appears only in paged or print output")).toEqual(true);
    expect(html.includes('data-page-content="" class="m:0 p:2x')).toEqual(true);
    expect(html.includes("d:grid gap:1x")).toEqual(true);
    expect(html.includes("data-page-sheet")).toEqual(false);
    expect(html.includes("page furniture")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-reference-subgroup="page"')).toEqual(true);
  });
});

describe("OrphansDemo", () => {
  it("applies orphans to real prose without drawing a fake fragment break", () => {
    const html = renderToStaticMarkup(<OrphansDemo />);

    expect(html.includes("orphans:2")).toEqual(true);
    expect(html.includes("orphans:3")).toEqual(true);
    expect(html.includes('data-fragmentation-fallback="orphans:2"')).toEqual(true);
    expect(html.includes('data-fragmentation-property="orphans"')).toEqual(true);
    expect(html.includes('class="orphans:2')).toEqual(true);
    expect(html.includes("continuous screen preview does not force a page or column break")).toEqual(true);
    expect(html.includes("data-line-keep-card")).toEqual(false);
    expect(html.includes("data-fragment-break")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("WidowsDemo", () => {
  it("applies widows to real prose without drawing a fake fragment break", () => {
    const html = renderToStaticMarkup(<WidowsDemo />);

    expect(html.includes("widows:2")).toEqual(true);
    expect(html.includes("widows:3")).toEqual(true);
    expect(html.includes('data-fragmentation-fallback="widows:2"')).toEqual(true);
    expect(html.includes('data-fragmentation-property="widows"')).toEqual(true);
    expect(html.includes('class="widows:2')).toEqual(true);
    expect(html.includes("continuous screen preview does not force a page or column break")).toEqual(true);
    expect(html.includes("data-line-keep-card")).toEqual(false);
    expect(html.includes("data-fragment-break")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
  });
});

describe("RunningPublishingDemo", () => {
  it("keeps running sources as semantic headings instead of fake page furniture", () => {
    const html = renderToStaticMarkup(<RunningPublishingDemo />);

    expect(html.includes("running:none")).toEqual(true);
    expect(html.includes("running:chapter")).toEqual(true);
    expect(html.includes("running:--folio")).toEqual(true);
    expect(html.includes('data-running-fallback="running:chapter"')).toEqual(true);
    expect(html.includes('data-example-mode="ordinary-flow-fallback"')).toEqual(true);
    expect(html.includes('<h3 class="running:chapter')).toEqual(true);
    expect(html.includes("Screen fallback: this remains a normal heading")).toEqual(true);
    expect(html.includes("data-publishing-card")).toEqual(false);
    expect(html.includes('data-example-mode="paged-output-diagram"')).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-reference-subgroup="running"')).toEqual(true);
  });
});

describe("BookmarkLevelPublishingDemo", () => {
  it("keeps bookmark classes on semantic headings without simulating a PDF outline", () => {
    const html = renderToStaticMarkup(<BookmarkLevelPublishingDemo />);

    expect(html.includes("bookmark-level:none")).toEqual(true);
    expect(html.includes("bookmark-level:1")).toEqual(true);
    expect(html.includes("bookmark-level:2")).toEqual(true);
    expect(html.includes('data-bookmark-fallback="bookmark-level:2"')).toEqual(true);
    expect(html.includes('<h3 class="bookmark-level:2')).toEqual(true);
    expect(html.includes("Screen fallback: this remains a semantic heading")).toEqual(true);
    expect(html.includes("<span>PDF outline</span>")).toEqual(false);
    expect(html.includes("data-outline-level")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-reference-subgroup="bookmark-level"')).toEqual(true);
  });
});

describe("BookmarkLabelPublishingDemo", () => {
  it("keeps bookmark label recipes on semantic headings without inventing generated labels", () => {
    const html = renderToStaticMarkup(<BookmarkLabelPublishingDemo />);

    expect(html.includes("bookmark-label:[content(text)]")).toEqual(true);
    expect(html.includes("bookmark-label:[attr(title)]")).toEqual(true);
    expect(html.includes("bookmark-label:$label")).toEqual(true);
    expect(html.includes('data-bookmark-fallback="bookmark-label:[content(text)]"')).toEqual(true);
    expect(html.includes('<h3 class="bookmark-label:[content(text)]')).toEqual(true);
    expect(html.includes("Generated bookmark labels are not exposed in this screen preview")).toEqual(true);
    expect(html.includes("<span>PDF outline</span>")).toEqual(false);
    expect(countOccurrences(html, " style=")).toEqual(1);
    expect(html.includes('data-reference-subgroup="bookmark-label"')).toEqual(true);
  });
});

describe("BookmarkStatePublishingDemo", () => {
  it("uses semantic section titles and spacing-style token families", () => {
    const html = renderToStaticMarkup(<BookmarkStatePublishingDemo />);

    expect(html.includes(">Open bookmark state</h4>")).toEqual(true);
    expect(html.includes(">Closed bookmark state</h4>")).toEqual(true);
    expect(html.includes(">Variable bookmark state</h4>")).toEqual(true);
    expect(html.includes(">bookmark-state</h4>")).toEqual(false);
    expect(html.includes("bookmark-state:open")).toEqual(true);
    expect(html.includes("bookmark-state:closed")).toEqual(true);
    expect(html.includes("bookmark-state:$state")).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-bookmark-fallback="bookmark-state:open"')).toEqual(true);
    expect(html.includes("<span>PDF outline</span>")).toEqual(false);
    expect(countOccurrences(html, " style=")).toEqual(1);
    expect(html.includes('data-reference-subgroup="bookmark-state"')).toEqual(true);
  });
});

describe("FootnoteDisplayPublishingDemo", () => {
  it("keeps footnote display classes on ordinary-flow asides without simulating a footnote area", () => {
    const html = renderToStaticMarkup(<FootnoteDisplayPublishingDemo />);

    expect(html.includes("footnote-display:block")).toEqual(true);
    expect(html.includes("footnote-display:inline")).toEqual(true);
    expect(html.includes("footnote-display:compact")).toEqual(true);
    expect(html.includes('data-footnote-fallback="footnote-display:block"')).toEqual(true);
    expect(html.includes('<aside class="footnote-display:block')).toEqual(true);
    expect(html.includes("Ordinary screen fallback")).toEqual(true);
    expect(html.includes("data-footnote-area")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-reference-subgroup="footnote-display"')).toEqual(true);
  });
});

describe("FootnotePolicyPublishingDemo", () => {
  it("keeps footnote policy classes on ordinary-flow asides without simulating pagination", () => {
    const html = renderToStaticMarkup(<FootnotePolicyPublishingDemo />);

    expect(html.includes("footnote-policy:auto")).toEqual(true);
    expect(html.includes("footnote-policy:line")).toEqual(true);
    expect(html.includes("footnote-policy:block")).toEqual(true);
    expect(html.includes('data-footnote-fallback="footnote-policy:line"')).toEqual(true);
    expect(html.includes('<aside class="footnote-policy:line')).toEqual(true);
    expect(html.includes("Ordinary screen fallback")).toEqual(true);
    expect(html.includes("data-footnote-area")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes('data-reference-subgroup="footnote-policy"')).toEqual(true);
  });
});
