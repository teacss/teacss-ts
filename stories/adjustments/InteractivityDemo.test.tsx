import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ForcedColorAdjustDemo } from "../navigations/A11yDemo";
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
import { AccentColorDemo, CaretColorDemo, ColorSchemeDemo } from "./InteractivityDemo";

describe("AccentColorDemo", () => {
  it("compares distinct accent tokens on real native controls", () => {
    const html = renderToStaticMarkup(<AccentColorDemo />);

    expect(html.includes('data-accent-group="teal-500"')).toEqual(true);
    expect(html.includes('data-accent-group="pink-500"')).toEqual(true);
    expect(html.match(/class="accent-color:teal-500"/g)?.length).toEqual(3);
    expect(html.match(/class="accent-color:pink-500"/g)?.length).toEqual(3);
    expect(html.includes(" style=")).toEqual(false);
  });

  it("uses TeaCSS classes and semantic controls across all adjustment pages", () => {
    const html =
      renderToStaticMarkup(<CursorDemo />) +
      renderToStaticMarkup(<PointerEventsDemo />) +
      renderToStaticMarkup(<UserSelectDemo />) +
      renderToStaticMarkup(<UserDragDemo />) +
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
    expect(html.includes('aria-label="SVG stroke click target"')).toEqual(true);
  });
});
