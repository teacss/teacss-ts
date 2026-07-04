import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import {
  AppearanceDemo,
  CaretAnimationDemo,
  CaretShapeDemo,
  CursorDemo,
  FieldSizingDemo,
  InteractivityControlDemo,
  InterestDelayDemo,
  InterestDelayEndDemo,
  InterestDelayStartDemo,
  PointerEventsDemo,
  PrintColorAdjustDemo,
  ResizeDemo,
  TouchActionDemo,
  UserDragDemo,
  UserSelectDemo,
  WindowDragDemo,
} from "./InteractivityAuthoredDemo";
import { AccentColorDemo, CaretColorDemo, ColorSchemeDemo, DynamicRangeLimitDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./InteractivityDemo";

const adjustmentsTable = { ...tables.adjustments, ...tables.navigations } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => adjustmentsTable[property]?.map((row) => row.class) ?? [];
const guidedDemos: [string, ComponentType][] = [
  ["color-scheme", ColorSchemeDemo],
  ["spatial-navigation-contain", SpatialNavigationContainDemo],
  ["spatial-navigation-action", SpatialNavigationActionDemo],
  ["spatial-navigation-function", SpatialNavigationFunctionDemo],
  ["dynamic-range-limit", DynamicRangeLimitDemo],
  ["accent-color", AccentColorDemo],
  ["caret-color", CaretColorDemo],
];

const authoredDemos = [
  ["print-color-adjust", PrintColorAdjustDemo, ["print-color-adjust:exact", "brand-critical colors"]],
  ["caret-animation", CaretAnimationDemo, ["caret-animation:manual", "manual blink"]],
  ["caret-shape", CaretShapeDemo, ["caret-shape:block", "block caret"]],
  ["field-sizing", FieldSizingDemo, ["field-sizing:content", "content-sized control"]],
  ["appearance", AppearanceDemo, ["appearance:none", "custom select"]],
  ["window-drag", WindowDragDemo, ["window-drag:move", "drag region"]],
  ["interest-delay-end", InterestDelayEndDemo, ["interest-delay-end:[0.4s]", "delayed hide"]],
  ["interest-delay-start", InterestDelayStartDemo, ["interest-delay-start:200", "delayed open"]],
  ["interest-delay", InterestDelayDemo, ["interest-delay:[120ms_400ms]", "asymmetric delay"]],
  ["interactivity", InteractivityControlDemo, ["interactivity:inert", "inactive panel"]],
  ["resize", ResizeDemo, ["resize:both", "resizable note"]],
  ["touch-action", TouchActionDemo, ["touch-action:none", "custom gesture surface"]],
  ["user-drag", UserDragDemo, ["user-drag:none", "drag locked"]],
  ["user-select", UserSelectDemo, ["user-select:all", "copyable command"]],
  ["pointer-events", PointerEventsDemo, ["pointer-events:none", "click passes through"]],
  ["cursor", CursorDemo, ["cursor:pointer", "click action"]],
] as const;

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
}

function expectTokens(html: string, tokens: readonly string[]) {
  for (const token of tokens) expect(html).toContain(token);
}

test.each(guidedDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
  expect(html).toContain(`aria-label="Description"`);
});

test.each(authoredDemos)("%s adjustments demo renders authored cases instead of generated token cards", (property, Demo, markers) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const marker of markers) expect(html).toContain(marker);
  expect(html).not.toContain("Representative tokens");
  expect(html).not.toContain(`${property}:</code>`);
  expect(html).not.toContain('data-example-mode="generated-preview"');
});

test.each(authoredDemos)("%s adjustments story keeps generated tokens in token reference", (property, Demo) => {
  const Render = propRender("adjustments", property, Demo);
  const html = renderToStaticMarkup(<Render />);
  const coreHtml = coreExamplesHtml(html);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token.replace(/"/g, "&quot;")}`));

  expect(missingTokens).toEqual([]);
  expect(coreHtml).not.toContain("Representative tokens");
  expect(coreHtml).not.toContain(`${property}:</code>`);
  expect(coreHtml).not.toContain('data-example-mode="generated-preview"');
  expect(html).toContain('data-token-reference="collapsed"');
});

test("touch-action demo teaches browser gestures, custom gestures, panning, and manipulation", () => {
  const html = renderToStaticMarkup(<TouchActionDemo />);

  expectTokens(html, ["touch-action:auto", "touch-action:none", "touch-action:pan-x", "touch-action:pan-y", "touch-action:manipulation"]);
  expect(html).toContain("browser gestures");
  expect(html).toContain("custom gesture");
  expect(html).toContain("fast manipulation");
});

test("pointer-events demo teaches interactive, pass-through, and SVG paint hit-testing values", () => {
  const html = renderToStaticMarkup(<PointerEventsDemo />);

  expectTokens(html, ["pointer-events:auto", "pointer-events:none", "pointer-events:stroke"]);
  expect(html).toContain("click target");
  expect(html).toContain("SVG");
  expect(html).toContain("click passes through");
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

test("resize demo teaches both, single-axis, and locked controls", () => {
  const html = renderToStaticMarkup(<ResizeDemo />);

  expectTokens(html, ["resize:none", "resize:both", "resize:horizontal", "resize:vertical"]);
  expect(html).toContain("resizable note");
  expect(html).toContain("fixed size");
});

test("user-select demo teaches disabled, all-at-once, and ordinary selection", () => {
  const html = renderToStaticMarkup(<UserSelectDemo />);

  expectTokens(html, ["user-select:text", "user-select:none", "user-select:all"]);
  expect(html).toContain("selection");
  expect(html).toContain("copyable command");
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

test("appearance demo compares native, custom, search, and checkbox controls", () => {
  const html = renderToStaticMarkup(<AppearanceDemo />);

  expectTokens(html, ["appearance:auto", "appearance:none", "appearance:searchfield", "appearance:checkbox"]);
  expect(html).toContain("native");
  expect(html).toContain("custom select");
});
