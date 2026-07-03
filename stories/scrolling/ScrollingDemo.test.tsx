import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  OverscrollBehaviorDemo,
  ScrollBehaviorDemo,
  ScrollbarColorDemo,
  ScrollbarGutterDemo,
  ScrollbarThumbDemo,
  ScrollbarTrackDemo,
  ScrollbarWidthDemo,
  ScrollInitialTargetDemo,
  ScrollMarginDemo,
  ScrollPaddingDemo,
  ScrollSnapAlignDemo,
  ScrollSnapStopDemo,
  ScrollSnapTypeDemo,
  ScrollStartTargetDemo,
  ScrollTimelineAxisDemo,
  ScrollTimelineDemo,
  ScrollTimelineNameDemo,
  TimelineScopeDemo,
  ViewTimelineAxisDemo,
  ViewTimelineDemo,
  ViewTimelineInsetDemo,
  ViewTimelineNameDemo,
} from "./ScrollingDemo";

const scrollingTable = { ...tables.scrolling, ...tables.scrollbars, ...tables.timelines } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => scrollingTable[property]?.map((row) => row.class) ?? [];
const guidedDemos: [string, ComponentType][] = [
  ["scrollbar-width", ScrollbarWidthDemo],
  ["scrollbar-color", ScrollbarColorDemo],
  ["scrollbar-thumb", ScrollbarThumbDemo],
  ["scrollbar-track", ScrollbarTrackDemo],
  ["scrollbar-gutter", ScrollbarGutterDemo],
  ["overscroll-behavior", OverscrollBehaviorDemo],
  ["scroll-behavior", ScrollBehaviorDemo],
  ["scroll-margin", ScrollMarginDemo],
  ["scroll-padding", ScrollPaddingDemo],
  ["scroll-snap-type", ScrollSnapTypeDemo],
  ["scroll-snap-align", ScrollSnapAlignDemo],
  ["scroll-snap-stop", ScrollSnapStopDemo],
  ["scroll-start-target", ScrollStartTargetDemo],
  ["scroll-initial-target", ScrollInitialTargetDemo],
  ["scroll-timeline-axis", ScrollTimelineAxisDemo],
  ["scroll-timeline-name", ScrollTimelineNameDemo],
  ["timeline-scope", TimelineScopeDemo],
  ["scroll-timeline", ScrollTimelineDemo],
  ["view-timeline-axis", ViewTimelineAxisDemo],
  ["view-timeline-inset", ViewTimelineInsetDemo],
  ["view-timeline-name", ViewTimelineNameDemo],
  ["view-timeline", ViewTimelineDemo],
];

function expectTokens(html: string, tokens: readonly string[]) {
  for (const token of tokens) expect(html).toContain(token);
}

test.each(guidedDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
});

test("scroll-snap-type demo teaches snap axes and strictness values", () => {
  const html = renderToStaticMarkup(<ScrollSnapTypeDemo />);

  expectTokens(html, ["snap-type:none", "snap-type:x", "snap-type:y", "snap-type:both", "snap-type:block", "snap-type:inline", "snap-type:x-mandatory", "snap-type:y-mandatory", "snap-type:x-proximity", "snap-type:both-proximity"]);
  expect(html).toContain("axis");
  expect(html).toContain("strictness");
  expect(html).toContain("max-width:360px");
  expect(html).toContain("overflow-x:auto");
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

test("scrollbar-width demo pairs every generated token with beginner descriptions", () => {
  const html = renderToStaticMarkup(<ScrollbarWidthDemo />);

  const missingTokens = generatedTokens("scrollbar-width").filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
});

test("platform-dependent scrollbar geometry demos are labeled as computed references", () => {
  const html = renderToStaticMarkup(
    <>
      <ScrollbarWidthDemo />
      <ScrollbarGutterDemo />
    </>,
  );

  expect(html).toContain('data-example-mode="platform-dependent"');
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("Platform-dependent reference");
  expect(html).toContain("overlay-scrollbar platforms");
  expect(html).toContain("matching box metrics");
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

test("scroll start and initial target demos teach first layout target selection", () => {
  const html = renderToStaticMarkup(
    <>
      <ScrollStartTargetDemo />
      <ScrollInitialTargetDemo />
    </>,
  );

  expectTokens(html, ["scroll-start-target:none", "scroll-start-target:auto", "scroll-initial-target:none", "scroll-initial-target:nearest"]);
  expect(html).toContain("first layout");
  expect(html).toContain("nearest scroll container");
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
});

test("timeline-scope demo teaches scoped named timeline lookup", () => {
  const html = renderToStaticMarkup(<TimelineScopeDemo />);

  expectTokens(html, ["timeline-scope:none", "timeline-scope:--reveal", "timeline-scope:--page", "timeline-scope:[--reveal,--page]"]);
  expect(html).toContain("shared ancestor");
  expect(html).toContain("sibling");
  expect(html).toContain("--reveal");
});
