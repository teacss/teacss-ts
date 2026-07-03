import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  AccentColorDemo,
  AppearanceDemo,
  CaretColorDemo,
  CaretShapeDemo,
  ColorSchemeDemo,
  CursorDemo,
  DynamicRangeLimitDemo,
  FieldSizingDemo,
  PointerEventsDemo,
  PrintColorAdjustDemo,
  ResizeDemo,
  SpatialNavigationActionDemo,
  SpatialNavigationContainDemo,
  SpatialNavigationFunctionDemo,
  TouchActionDemo,
  UserDragDemo,
  UserSelectDemo,
} from "./InteractivityDemo";

const interactivityTable = { ...tables.interactivity, ...tables.adjustments, ...tables.navigations } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => interactivityTable[property]?.map((row) => row.class) ?? [];
const guidedDemos: [string, ComponentType][] = [
  ["appearance", AppearanceDemo],
  ["color-scheme", ColorSchemeDemo],
  ["cursor", CursorDemo],
  ["field-sizing", FieldSizingDemo],
  ["pointer-events", PointerEventsDemo],
  ["resize", ResizeDemo],
  ["touch-action", TouchActionDemo],
  ["user-select", UserSelectDemo],
  ["user-drag", UserDragDemo],
  ["caret-shape", CaretShapeDemo],
  ["spatial-navigation-contain", SpatialNavigationContainDemo],
  ["spatial-navigation-action", SpatialNavigationActionDemo],
  ["spatial-navigation-function", SpatialNavigationFunctionDemo],
  ["dynamic-range-limit", DynamicRangeLimitDemo],
  ["print-color-adjust", PrintColorAdjustDemo],
  ["accent-color", AccentColorDemo],
  ["caret-color", CaretColorDemo],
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

test("touch-action demo teaches pan, pinch, manipulation, auto, and none values", () => {
  const html = renderToStaticMarkup(<TouchActionDemo />);

  expectTokens(html, ["touch-action:auto", "touch-action:none", "touch-action:pan-x", "touch-action:pan-y", "touch-action:pan-left", "touch-action:pan-right", "touch-action:pan-up", "touch-action:pan-down", "touch-action:pinch-zoom", "touch-action:manipulation"]);
  expect(html).toContain("browser gestures");
  expect(html).toContain("custom gesture");
});

test("pointer-events demo teaches interactive, pass-through, and SVG paint hit-testing values", () => {
  const html = renderToStaticMarkup(<PointerEventsDemo />);

  expectTokens(html, ["pointer-events:auto", "pointer-events:none", "pointer-events:all", "pointer-events:visiblePainted", "pointer-events:visibleFill", "pointer-events:visibleStroke", "pointer-events:visible", "pointer-events:painted", "pointer-events:fill", "pointer-events:stroke", "pointer-events:bounding-box"]);
  expect(html).toContain("click target");
  expect(html).toContain("SVG");
});

test("color-scheme demo compares normal, explicit schemes, and only-* locks", () => {
  const html = renderToStaticMarkup(<ColorSchemeDemo />);

  expectTokens(html, ["color-scheme:normal", "color-scheme:light", "color-scheme:dark", "color-scheme:light-dark", "color-scheme:dark-light", "color-scheme:only-light", "color-scheme:only-dark"]);
  expect(html).toContain("native widgets");
});

test("field-sizing demo compares fixed and content-sized controls", () => {
  const html = renderToStaticMarkup(<FieldSizingDemo />);

  expectTokens(html, ["field-sizing:fixed", "field-sizing:content"]);
  expect(html).toContain("content-sized");
});

test("resize demo teaches physical, logical, and alias values", () => {
  const html = renderToStaticMarkup(<ResizeDemo />);

  expectTokens(html, ["resize:none", "resize:both", "resize:horizontal", "resize:vertical", "resize:block", "resize:inline", "resize:x", "resize:y"]);
  expect(html).toContain("logical");
  expect(html).toContain("aliases");
});

test("user-select demo teaches auto, text, none, contain, and all", () => {
  const html = renderToStaticMarkup(<UserSelectDemo />);

  expectTokens(html, ["user-select:auto", "user-select:text", "user-select:none", "user-select:contain", "user-select:all"]);
  expect(html).toContain("selection");
});

test("spatial navigation demos explain containers, scrolling, and grid algorithm", () => {
  const html = renderToStaticMarkup(
    <>
      <SpatialNavigationContainDemo />
      <SpatialNavigationActionDemo />
      <SpatialNavigationFunctionDemo />
    </>,
  );

  expectTokens(html, ["spatial-navigation-contain:auto", "spatial-navigation-contain:contain", "spatial-navigation-action:auto", "spatial-navigation-action:focus", "spatial-navigation-action:scroll", "spatial-navigation-function:normal", "spatial-navigation-function:grid"]);
  expect(html).toContain("directional focus");
  expect(html).toContain("scroll container");
  expect(html).toContain("grid-oriented");
  expect(html.split('data-support="browser-gated"').length - 1).toBe(3);
  expect(html).toContain("CSS.supports");
});

test("user-drag demo is marked as browser-gated WebKit behavior", () => {
  const html = renderToStaticMarkup(<UserDragDemo />);

  expectTokens(html, ["user-drag:none"]);
  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
  expect(html).toContain("WebKit");
});

test("dynamic-range-limit demo explains SDR, HDR headroom, and mix values", () => {
  const html = renderToStaticMarkup(<DynamicRangeLimitDemo />);

  expectTokens(html, ["dynamic-range-limit:standard", "dynamic-range-limit:constrained", "dynamic-range-limit:no-limit", "dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]"]);
  expect(html).toContain("HDR");
  expect(html).toContain("headroom");
  expect(html).toContain("dynamic-range-limit-mix");
});

test("appearance demo pairs every generated token with beginner descriptions", () => {
  const html = renderToStaticMarkup(<AppearanceDemo />);

  const missingTokens = generatedTokens("appearance").filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
  expect(html).toContain("native");
  expect(html).toContain("custom");
});
