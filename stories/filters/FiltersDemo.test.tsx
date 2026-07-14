import { describe, expect, it } from "bun:test";
import { renderDemo } from "../_shared/renderDemo.testUtils";
import { BackdropBrightnessDemo, BackdropFilterDemo, BackdropOpacityDemo, BrightnessDemo, ContrastDemo, FilterDemo, FilterOpacityDemo, GrayscaleDemo, SaturateDemo } from "./FiltersDemo";

describe("filter story presentation", () => {
  it("shows the foreground opacity filter component independently from the opacity property", () => {
    const html = renderDemo(FilterOpacityDemo);

    expect(html.includes("filter-opacity:50")).toEqual(true);
    expect(html.includes("Runs the foreground filter pipeline at 50% strength")).toEqual(false);
  });

  it("documents filter resets and omits the removed bare pipeline tokens", () => {
    const filterHtml = renderDemo(FilterDemo);
    const backdropFilterHtml = renderDemo(BackdropFilterDemo);
    const html = filterHtml + backdropFilterHtml;

    expect(html.includes("In cn(), filter:none removes foreground filter components that come before it; a component that comes later starts the composed pipeline again.")).toEqual(true);
    expect(html.includes("In cn(), backdrop-filter:none removes backdrop filter components that come before it; a component that comes later starts the composed pipeline again.")).toEqual(true);
    expect(filterHtml.includes('data-token="filter"')).toEqual(false);
    expect(backdropFilterHtml.includes('data-token="backdrop-filter"')).toEqual(false);
    expect(filterHtml.includes("Emits TeaCSS&#x27;s composed foreground filter pipeline by itself")).toEqual(false);
    expect(backdropFilterHtml.includes("Emits TeaCSS&#x27;s composed backdrop-filter pipeline by itself")).toEqual(false);
    expect(filterHtml.includes("The bare filter token is not provided.")).toEqual(true);
    expect(backdropFilterHtml.includes("The bare backdrop-filter token is not provided.")).toEqual(true);
  });

  it("shows percentages above 100 on the relevant filter samples", () => {
    const brightnessHtml = renderDemo(BrightnessDemo);
    const contrastHtml = renderDemo(ContrastDemo);
    const saturateHtml = renderDemo(SaturateDemo);
    const grayscaleHtml = renderDemo(GrayscaleDemo);
    const backdropBrightnessHtml = renderDemo(BackdropBrightnessDemo);
    const backdropOpacityHtml = renderDemo(BackdropOpacityDemo);

    expect(brightnessHtml.includes('class="brightness:150 w:[132px]')).toEqual(true);
    expect(contrastHtml.includes('class="contrast:150 w:[132px]')).toEqual(true);
    expect(saturateHtml.includes('class="saturate:150 w:[132px]')).toEqual(true);
    expect(backdropBrightnessHtml.includes('class="backdrop-brightness:150 position:absolute')).toEqual(true);
    expect(grayscaleHtml.includes("grayscale:150")).toEqual(true);
    expect(backdropOpacityHtml.includes("backdrop-opacity:150")).toEqual(true);
  });
});
