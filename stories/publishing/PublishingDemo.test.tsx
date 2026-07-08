import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BookmarkLabelPublishingDemo,
  BookmarkLevelPublishingDemo,
  BookmarkStatePublishingDemo,
  BoxDecorationBreakPublishingDemo,
  ColumnCountDemo,
  ColumnFillDemo,
  ColumnSpanPublishingDemo,
  ColumnWidthDemo,
  FootnoteDisplayPublishingDemo,
  FootnotePolicyPublishingDemo,
  MarginTrimDemo,
  OrphansDemo,
  PagePublishingDemo,
  RunningPublishingDemo,
  WidowsDemo,
} from "./PublishingDemo";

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
  });
});

describe("MarginTrimDemo", () => {
  it("organizes examples across disabled trimming, axes, edges, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<MarginTrimDemo />);

    expect(html.includes(">No margin trimming</h4>")).toEqual(true);
    expect(html.includes(">Axis trims</h4>")).toEqual(true);
    expect(html.includes(">Edge trims</h4>")).toEqual(true);
    expect(html.includes(">Dynamic trim set</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">margin-trim</h4>")).toEqual(false);
    expect(html.includes("m-trim:none")).toEqual(true);
    expect(html.includes("m-trim:block")).toEqual(true);
    expect(html.includes("m-trim:inline")).toEqual(true);
    expect(html.includes("m-trim:block-start")).toEqual(true);
    expect(html.includes("m-trim:inline-start")).toEqual(true);
    expect(html.includes("m-trim:block-end")).toEqual(true);
    expect(html.includes("m-trim:inline-end")).toEqual(true);
    expect(html.includes("m-trim:[block_inline]")).toEqual(true);
    expect(html.includes("m-trim:$trim")).toEqual(true);
    expect(html.includes("m-trim:inherit")).toEqual(true);
    expect(html.includes("m-trim:initial")).toEqual(true);
    expect(html.includes("m-trim:revert")).toEqual(true);
    expect(html.includes("m-trim:revert-layer")).toEqual(true);
    expect(html.includes("m-trim:unset")).toEqual(true);
    expect(html.includes('data-margin-trim-card=""')).toEqual(true);
    expect(html.includes('data-trim-edge="block-start"')).toEqual(true);
    expect(html.includes('data-trim-edge="inline-end"')).toEqual(true);
    expect(html.includes('data-trim-state="trimmed"')).toEqual(true);
    expect(html.includes('data-trim-state="kept"')).toEqual(true);
    expect(html.includes("block-start margin trimmed")).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-trim"')).toEqual(true);
  });
});

describe("PagePublishingDemo", () => {
  it("uses sheet previews for page assignment examples", () => {
    const html = renderToStaticMarkup(<PagePublishingDemo />);

    expect(html.includes("page:auto")).toEqual(true);
    expect(html.includes("page:invoice")).toEqual(true);
    expect(html.includes("page:appendix")).toEqual(true);
    expect(html.includes('data-page-sheet="page:invoice"')).toEqual(true);
    expect(html.includes("page furniture")).toEqual(true);
    expect(html.includes('data-reference-subgroup="page"')).toEqual(true);
  });
});

describe("OrphansDemo", () => {
  it("uses line-keep diagrams for before-break requirements", () => {
    const html = renderToStaticMarkup(<OrphansDemo />);

    expect(html.includes("orphans:2")).toEqual(true);
    expect(html.includes("orphans:3")).toEqual(true);
    expect(html.includes('data-line-keep-card="orphans:2"')).toEqual(true);
    expect(html.includes('data-line-keep-side="before"')).toEqual(true);
    expect(html.includes("fragment break")).toEqual(true);
  });
});

describe("WidowsDemo", () => {
  it("uses line-keep diagrams for after-break requirements", () => {
    const html = renderToStaticMarkup(<WidowsDemo />);

    expect(html.includes("widows:2")).toEqual(true);
    expect(html.includes("widows:3")).toEqual(true);
    expect(html.includes('data-line-keep-card="widows:2"')).toEqual(true);
    expect(html.includes('data-line-keep-side="after"')).toEqual(true);
    expect(html.includes("fragment break")).toEqual(true);
  });
});

describe("RunningPublishingDemo", () => {
  it("uses paged-output diagrams for running header sources", () => {
    const html = renderToStaticMarkup(<RunningPublishingDemo />);

    expect(html.includes("running:none")).toEqual(true);
    expect(html.includes("running:chapter")).toEqual(true);
    expect(html.includes("running:--folio")).toEqual(true);
    expect(html.includes('data-publishing-card="running:chapter"')).toEqual(true);
    expect(html.includes("page furniture")).toEqual(true);
    expect(html.includes('data-reference-subgroup="running"')).toEqual(true);
  });
});

describe("BookmarkLevelPublishingDemo", () => {
  it("uses outline diagrams for bookmark levels", () => {
    const html = renderToStaticMarkup(<BookmarkLevelPublishingDemo />);

    expect(html.includes("bookmark-level:none")).toEqual(true);
    expect(html.includes("bookmark-level:1")).toEqual(true);
    expect(html.includes("bookmark-level:2")).toEqual(true);
    expect(html.includes('data-bookmark-card="bookmark-level:2"')).toEqual(true);
    expect(html.includes('data-outline-level="2"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bookmark-level"')).toEqual(true);
  });
});

describe("BookmarkLabelPublishingDemo", () => {
  it("uses outline diagrams for bookmark labels", () => {
    const html = renderToStaticMarkup(<BookmarkLabelPublishingDemo />);

    expect(html.includes("bookmark-label:[content(text)]")).toEqual(true);
    expect(html.includes("bookmark-label:[attr(title)]")).toEqual(true);
    expect(html.includes("bookmark-label:$label")).toEqual(true);
    expect(html.includes('data-bookmark-card="bookmark-label:[content(text)]"')).toEqual(true);
    expect(html.includes("generated label")).toEqual(true);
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
    expect(html.includes('data-reference-subgroup="bookmark-state"')).toEqual(true);
  });
});

describe("FootnoteDisplayPublishingDemo", () => {
  it("uses footnote-area diagrams for display modes", () => {
    const html = renderToStaticMarkup(<FootnoteDisplayPublishingDemo />);

    expect(html.includes("footnote-display:block")).toEqual(true);
    expect(html.includes("footnote-display:inline")).toEqual(true);
    expect(html.includes("footnote-display:compact")).toEqual(true);
    expect(html.includes('data-footnote-card="footnote-display:block"')).toEqual(true);
    expect(html.includes('data-footnote-area="display"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="footnote-display"')).toEqual(true);
  });
});

describe("FootnotePolicyPublishingDemo", () => {
  it("uses footnote-area diagrams for keep policies", () => {
    const html = renderToStaticMarkup(<FootnotePolicyPublishingDemo />);

    expect(html.includes("footnote-policy:auto")).toEqual(true);
    expect(html.includes("footnote-policy:line")).toEqual(true);
    expect(html.includes("footnote-policy:block")).toEqual(true);
    expect(html.includes('data-footnote-card="footnote-policy:line"')).toEqual(true);
    expect(html.includes('data-footnote-area="policy"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="footnote-policy"')).toEqual(true);
  });
});
