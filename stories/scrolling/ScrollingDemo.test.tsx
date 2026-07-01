import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OverscrollBehaviorDemo, ScrollbarGutterDemo, ScrollMarginDemo, ScrollPaddingDemo, ScrollSnapTypeDemo } from "./ScrollingDemo";

function expectTokens(html: string, tokens: readonly string[]) {
  for (const token of tokens) expect(html).toContain(token);
}

test("scroll-snap-type demo teaches snap axes and strictness values", () => {
  const html = renderToStaticMarkup(<ScrollSnapTypeDemo />);

  expectTokens(html, ["snap-type:none", "snap-type:x", "snap-type:y", "snap-type:both", "snap-type:block", "snap-type:inline", "snap-type:x-mandatory", "snap-type:y-mandatory", "snap-type:x-proximity", "snap-type:both-proximity"]);
  expect(html).toContain("axis");
  expect(html).toContain("strictness");
});

test("overscroll-behavior demo teaches shorthand values and x/y axis locks", () => {
  const html = renderToStaticMarkup(<OverscrollBehaviorDemo />);

  expectTokens(html, ["overscroll-behavior:auto", "overscroll-behavior:contain", "overscroll-behavior:none", "overscroll-behavior-x:contain", "overscroll-behavior-y:none"]);
  expect(html).toContain("scroll chaining");
  expect(html).toContain("axis-specific");
});

test("scrollbar-gutter demo teaches auto, stable, and both-edges", () => {
  const html = renderToStaticMarkup(<ScrollbarGutterDemo />);

  expectTokens(html, ["scrollbar-gutter:auto", "scrollbar-gutter:stable", "scrollbar-gutter:both-edges"]);
  expect(html).toContain("stable both-edges");
});

test("scroll-padding and scroll-margin demos teach scale and direction variants", () => {
  const paddingHtml = renderToStaticMarkup(<ScrollPaddingDemo />);
  const marginHtml = renderToStaticMarkup(<ScrollMarginDemo />);

  expectTokens(paddingHtml, ["scroll-p:1x", "scroll-p:4x", "scroll-p:8x", "scroll-px:4x", "scroll-py:4x", "scroll-pt:4x", "scroll-pl:4x"]);
  expect(paddingHtml).toContain("snap viewport");
  expect(paddingHtml).toContain("directional");

  expectTokens(marginHtml, ["scroll-m:1x", "scroll-m:4x", "scroll-m:8x", "scroll-mx:4x", "scroll-my:4x", "scroll-mt:4x", "scroll-ml:4x"]);
  expect(marginHtml).toContain("snap area");
  expect(marginHtml).toContain("directional");
});
