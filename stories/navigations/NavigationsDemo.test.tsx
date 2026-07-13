import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { NavDownDemo, NavLeftDemo, NavRightDemo, NavUpDemo, ReadingFlowDemo, ReadingOrderDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./NavigationsDemo";

describe("directional navigation teaching", () => {
  it("puts the nav property on a real current button and points at a real focusable target", () => {
    const html = renderToStaticMarkup(<NavUpDemo />);
    const explicitCurrentButton = html.match(/<button class="nav-up:\[#next_current\][^"]+"[^>]*>current<\/button>/)?.[0] ?? "";

    expect(html.includes('<button class="nav-up:auto')).toEqual(true);
    expect(html.includes('<button class="nav-up:[#next_current]')).toEqual(true);
    expect(html.includes('aria-describedby="nav-up-instructions"')).toEqual(true);
    expect(html.includes('<button id="next"')).toEqual(true);
    expect(html.includes("Click the current button, then press Arrow Up")).toEqual(true);
    expect(html.includes("Use Tab to inspect the same real focusable controls")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(explicitCurrentButton.includes("bg-color:[#0f766e]")).toEqual(true);
    expect(explicitCurrentButton.includes("bg-color:Canvas")).toEqual(false);
  });

  it("keeps every directional target and instruction concrete", () => {
    const upHtml = renderToStaticMarkup(<NavUpDemo />);
    const rightHtml = renderToStaticMarkup(<NavRightDemo />);
    const downHtml = renderToStaticMarkup(<NavDownDemo />);
    const leftHtml = renderToStaticMarkup(<NavLeftDemo />);

    expect(upHtml.includes("Arrow Up")).toEqual(true);
    expect(rightHtml.includes("Arrow Right")).toEqual(true);
    expect(downHtml.includes("Arrow Down")).toEqual(true);
    expect(leftHtml.includes("Arrow Left")).toEqual(true);
    expect(rightHtml.includes('<button id="next"')).toEqual(true);
    expect(downHtml.includes('<button id="next"')).toEqual(true);
    expect(leftHtml.includes('<button id="next"')).toEqual(true);
  });
});

describe("reading order teaching", () => {
  it("uses focusable DOM content and distinguishes real behavior from static structure", () => {
    const html = renderToStaticMarkup(<ReadingFlowDemo />);

    expect(html.includes('data-navigation-structure="reading-flow"')).toEqual(true);
    expect(html.includes('<button type="button"')).toEqual(true);
    expect(html.includes("The cards are real focusable buttons")).toEqual(true);
    expect(html.includes("The labels describe DOM and visual structure; they do not simulate a changed reading path")).toEqual(true);
    expect(html.includes("DOM order: 1 → 2 → 3 → 4 → 5 → 6")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
  });

  it("applies reading-order to a real button inside an explicit reading-flow context", () => {
    const html = renderToStaticMarkup(<ReadingOrderDemo />);

    expect(html.includes('class="reading-flow:source-order')).toEqual(true);
    expect(html.includes('<button type="button" class="reading-order:-1')).toEqual(true);
    expect(html.includes('<button type="button" class="reading-order:1')).toEqual(true);
    expect(html.includes('<button type="button" class="reading-order:$order $order:2')).toEqual(true);
    expect(html.includes("Visual positions stay unchanged")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
  });
});

describe("navigation layouts", () => {
  it("uses TeaCSS for ordinary layout and keeps narrow pages shrinkable", () => {
    const html = [renderToStaticMarkup(<ReadingFlowDemo />), renderToStaticMarkup(<ReadingOrderDemo />), renderToStaticMarkup(<NavUpDemo />), renderToStaticMarkup(<SpatialNavigationContainDemo />), renderToStaticMarkup(<SpatialNavigationActionDemo />), renderToStaticMarkup(<SpatialNavigationFunctionDemo />)].join("");

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("min-w:0")).toEqual(true);
    expect(html.includes("max-w:full")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[420px]")).toEqual(true);
  });

  it("labels spatial-navigation previews as structure instead of simulated effects", () => {
    const containHtml = renderToStaticMarkup(<SpatialNavigationContainDemo />);
    const actionHtml = renderToStaticMarkup(<SpatialNavigationActionDemo />);
    const functionHtml = renderToStaticMarkup(<SpatialNavigationFunctionDemo />);

    expect(containHtml.includes("Static structure only")).toEqual(true);
    expect(actionHtml.includes("Static structure only")).toEqual(true);
    expect(functionHtml.includes("Static structure only")).toEqual(true);
    expect(containHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(actionHtml.includes('data-support="browser-gated"')).toEqual(true);
    expect(functionHtml.includes('data-support="browser-gated"')).toEqual(true);
  });

  it("uses the spatial-nav utility prefixes while keeping standard CSS property pages", () => {
    const html = renderToStaticMarkup(<SpatialNavigationContainDemo />) + renderToStaticMarkup(<SpatialNavigationActionDemo />) + renderToStaticMarkup(<SpatialNavigationFunctionDemo />);

    expect(html.includes("spatial-nav-contain:contain")).toEqual(true);
    expect(html.includes("spatial-nav-action:focus")).toEqual(true);
    expect(html.includes("spatial-nav-function:grid")).toEqual(true);
    expect(html.includes("spatial-navigation-contain:auto")).toEqual(false);
    expect(html.includes("spatial-navigation-action:auto")).toEqual(false);
    expect(html.includes("spatial-navigation-function:normal")).toEqual(false);
    expect(html.includes("spatial-navigation-contain")).toEqual(true);
    expect(html.includes("spatial-navigation-action")).toEqual(true);
    expect(html.includes("spatial-navigation-function")).toEqual(true);
  });
});
