import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ForcedColorAdjustDemo } from "../navigations/A11yDemo";
import * as adjustmentStories from "./adjustments.stories";
import { AppearanceDemo, CaretAnimationDemo, CaretShapeDemo, CursorDemo, FieldSizingDemo, InteractivityControlDemo, InterestDelayDemo, InterestDelayEndDemo, InterestDelayStartDemo, PointerEventsDemo, PrintColorAdjustDemo, ResizeDemo, TouchActionDemo, UserSelectDemo, WindowDragDemo } from "./InteractivityAuthoredDemo";
import * as interactivityModule from "./InteractivityDemo";
import { AccentColorDemo, adjustmentsTable, CaretColorDemo, ColorSchemeDemo, interactivityGuidance } from "./InteractivityDemo";

describe("AccentColorDemo", () => {
  it("compares distinct accent tokens on real native controls", () => {
    const html = renderToStaticMarkup(<AccentColorDemo />);

    expect(html.includes('data-accent-group="teal-500"')).toEqual(true);
    expect(html.includes('data-accent-group="pink-500"')).toEqual(true);
    expect(html.match(/class="accent-color:teal-500"/g)?.length).toEqual(3);
    expect(html.match(/class="accent-color:pink-500"/g)?.length).toEqual(3);
    expect(html.includes('aria-label="Teal accent range"')).toEqual(true);
    expect(html.includes('aria-label="Pink accent range"')).toEqual(true);
    expect(html.includes(" style=")).toEqual(false);
  });

  it("describes arbitrary and variable colors without calling them palette colors", () => {
    expect(interactivityGuidance("accent-color", "[#abc]", "accent-color:[#abc]")).toEqual("Uses an explicit CSS color for accent-color.");
    expect(interactivityGuidance("accent-color", "$color", "accent-color:$color")).toEqual("Reads accent-color from the --color CSS variable.");
    expect(interactivityGuidance("accent-color", "$color|white", "accent-color:$color|white")).toEqual("Reads accent-color from --color, falling back to white.");
  });

  it("keeps the adjustments table and module limited to live adjustment pages", () => {
    expect(Object.hasOwn(adjustmentsTable, "spatial-navigation-action")).toEqual(false);
    expect("CursorDemo" in interactivityModule).toEqual(false);
    expect("DynamicRangeLimitDemo" in interactivityModule).toEqual(false);
    expect("SpatialNavigationContainDemo" in interactivityModule).toEqual(false);
    expect("UserDragDemo" in interactivityModule).toEqual(false);
    expect("UserDrag" in adjustmentStories).toEqual(false);
  });

  it("omits removed appearance keywords from the live reference", () => {
    const html = renderToStaticMarkup(<AppearanceDemo />);

    expect(html.includes("appearance:push-button")).toEqual(false);
    expect(html.includes("appearance:slider-horizontal")).toEqual(false);
    expect(html.includes("appearance:square-button")).toEqual(false);
    expect(html.includes('aria-label="Native appearance select"')).toEqual(true);
    expect(html.includes('aria-label="Custom appearance select"')).toEqual(true);
    expect(html.includes('data-appearance-base-control=""')).toEqual(true);
    expect(html.includes('data-appearance-base-select=""')).toEqual(true);
    expect(html.includes('type="search"')).toEqual(true);
    expect(html.includes("Widgets without a base appearance fall back to auto")).toEqual(true);
    expect(html.includes("base-select applies base only to select")).toEqual(true);
  });

  it("keeps editable fields compact and lets content-sized fields shrink to fit", () => {
    const appearanceHtml = renderToStaticMarkup(<AppearanceDemo />);
    const fieldSizingHtml = renderToStaticMarkup(<FieldSizingDemo />);

    expect(appearanceHtml.includes("w:[260px] max-w:full")).toEqual(true);
    expect(fieldSizingHtml.includes("w:max max-w:full justify-self:start")).toEqual(true);
    expect(/<input class="(?=[^"]*field-sizing:content)(?=[^"]*justify-self:start max-w:full)[^"]*"/.test(fieldSizingHtml)).toEqual(true);
    expect(fieldSizingHtml.includes("field-sizing:fixed box-sizing:border min-w:0")).toEqual(true);
  });

  it("uses real named editable fields for caret behavior", () => {
    const shapeHtml = renderToStaticMarkup(<CaretShapeDemo />);
    const animationHtml = renderToStaticMarkup(<CaretAnimationDemo />);
    const colorHtml = renderToStaticMarkup(<CaretColorDemo />);

    expect(shapeHtml.match(/<input/g)?.length).toEqual(3);
    expect(shapeHtml.includes('aria-label="Bar caret field"')).toEqual(true);
    expect(shapeHtml.includes('aria-label="Block caret field"')).toEqual(true);
    expect(shapeHtml.includes('aria-label="Underscore caret field"')).toEqual(true);
    expect(animationHtml.match(/<input/g)?.length).toEqual(2);
    expect(animationHtml.includes('aria-label="Automatic caret animation field"')).toEqual(true);
    expect(animationHtml.includes('aria-label="Manual caret animation field"')).toEqual(true);
    expect(colorHtml.includes('aria-label="Pink insertion caret"')).toEqual(true);
    expect(colorHtml.includes('aria-label="Block caret with explicit overlap color"')).toEqual(true);
    expect(colorHtml.includes("caret-color:[black_white]")).toEqual(true);
    expect(colorHtml.includes('data-support="browser-gated"')).toEqual(true);
  });

  it("renders interest delays on actual interest invokers and popovers", () => {
    const html = renderToStaticMarkup(<InterestDelayDemo />) + renderToStaticMarkup(<InterestDelayStartDemo />) + renderToStaticMarkup(<InterestDelayEndDemo />);

    expect(html.includes('interestfor="interest-delay-normal-preview"')).toEqual(true);
    expect(html.includes('interestfor="interest-delay-start-quick-preview"')).toEqual(true);
    expect(html.includes('interestfor="interest-delay-end-delayed-preview"')).toEqual(true);
    expect(html.includes('id="interest-delay-normal-preview"')).toEqual(true);
    expect(html.includes('id="interest-delay-start-quick-preview"')).toEqual(true);
    expect(html.includes('id="interest-delay-end-delayed-preview"')).toEqual(true);
    expect(html.match(/popover="hint"/g)?.length).toEqual(7);
    expect(html.includes("interestTargetElement")).toEqual(true);
    expect(html.includes('CSS.supports("interest-delay"')).toEqual(false);
  });

  it("keeps interaction examples observable without masking the CSS behavior", () => {
    const pointerHtml = renderToStaticMarkup(<PointerEventsDemo />);
    const inertHtml = renderToStaticMarkup(<InteractivityControlDemo />);

    expect(pointerHtml.includes('aria-live="polite"')).toEqual(true);
    expect(pointerHtml.includes("0 activations")).toEqual(true);
    expect(pointerHtml.includes('data-pointer-stroke-target=""')).toEqual(true);
    expect(pointerHtml.includes("0 stroke hits")).toEqual(true);
    expect(pointerHtml.includes("Click the painted ring")).toEqual(true);
    expect(inertHtml.includes('aria-live="polite"')).toEqual(true);
    expect(inertHtml.includes('disabled=""')).toEqual(false);
  });

  it("uses real gesture and resize surfaces with accurate axis guidance", () => {
    const touchHtml = renderToStaticMarkup(<TouchActionDemo />);
    const resizeHtml = renderToStaticMarkup(<ResizeDemo />);

    expect(touchHtml.match(/data-touch-surface=""/g)?.length).toEqual(5);
    expect(touchHtml.includes("overflow:auto")).toEqual(true);
    expect(touchHtml.includes("touchscreen or simulated touch input")).toEqual(true);
    expect(touchHtml.includes("trackpad")).toEqual(false);
    expect(resizeHtml.includes('aria-label="Both-axis resizable note"')).toEqual(true);
    expect(resizeHtml.includes('aria-label="Logical inline-axis resizable note"')).toEqual(true);
    expect(resizeHtml.includes("horizontal physical axis")).toEqual(true);
    expect(resizeHtml.includes("logical inline axis")).toEqual(true);
  });

  it("labels color-scheme controls and marks window dragging as browser-dependent", () => {
    const colorSchemeHtml = renderToStaticMarkup(<ColorSchemeDemo />);
    const windowDragHtml = renderToStaticMarkup(<WindowDragDemo />);

    expect(colorSchemeHtml.includes('aria-label="Light color-scheme field"')).toEqual(true);
    expect(colorSchemeHtml.includes('aria-label="Dark color-scheme field"')).toEqual(true);
    expect(colorSchemeHtml.includes('aria-label="Light and dark color-scheme field"')).toEqual(true);
    expect(windowDragHtml.includes('data-support="browser-gated"')).toEqual(true);
  });

  it("presents print-color-adjust as a print-preview-only comparison", () => {
    const html = renderToStaticMarkup(<PrintColorAdjustDemo />);

    expect(html.match(/data-print-preview-sample=""/g)?.length).toEqual(2);
    expect(html.includes("On-screen illustration only")).toEqual(true);
    expect(html.includes("Both samples intentionally match on screen")).toEqual(true);
    expect(html.includes("Open print preview")).toEqual(true);
  });

  it("uses TeaCSS classes and semantic controls across all adjustment pages", () => {
    const html =
      renderToStaticMarkup(<CursorDemo />) +
      renderToStaticMarkup(<PointerEventsDemo />) +
      renderToStaticMarkup(<UserSelectDemo />) +
      renderToStaticMarkup(<TouchActionDemo />) +
      renderToStaticMarkup(<ResizeDemo />) +
      renderToStaticMarkup(<InteractivityControlDemo />) +
      renderToStaticMarkup(<InterestDelayDemo />) +
      renderToStaticMarkup(<InterestDelayStartDemo />) +
      renderToStaticMarkup(<InterestDelayEndDemo />) +
      renderToStaticMarkup(<WindowDragDemo />) +
      renderToStaticMarkup(<AppearanceDemo />) +
      renderToStaticMarkup(<FieldSizingDemo />) +
      renderToStaticMarkup(<AccentColorDemo />) +
      renderToStaticMarkup(<CaretColorDemo />) +
      renderToStaticMarkup(<CaretShapeDemo />) +
      renderToStaticMarkup(<CaretAnimationDemo />) +
      renderToStaticMarkup(<ColorSchemeDemo />) +
      renderToStaticMarkup(<ForcedColorAdjustDemo />) +
      renderToStaticMarkup(<PrintColorAdjustDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes("data-adjustment-example-samples")).toEqual(true);
    expect(html.includes("min-w:0@&gt;*")).toEqual(true);
    expect(html.includes('type="checkbox"')).toEqual(true);
    expect(html.includes("<select")).toEqual(true);
    expect(html.includes("<textarea")).toEqual(true);
    expect(html.includes('aria-label="Painted SVG stroke hit target"')).toEqual(true);
  });
});
