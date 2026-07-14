import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { InsetDemo, MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

describe("PaddingDemo", () => {
  it("keeps concrete padding reference groups", () => {
    const html = renderToStaticMarkup(<PaddingDemo />);

    expect(html.includes('data-reference-subgroup="padding"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-t"')).toEqual(true);
    expect(html.includes(">padding-inline</p>")).toEqual(true);
    expect(html.includes(">padding-inline-start</p>")).toEqual(true);
    expect(html.includes(">padding-top</p>")).toEqual(true);
    expect(html.includes(">p-x</p>")).toEqual(false);
    expect(html.includes(">p-s</p>")).toEqual(false);
    expect(html.includes(">p-t</p>")).toEqual(false);
    expect(html.includes("p-s:8x")).toEqual(true);
    expect(html.includes("p-t:6x")).toEqual(true);
    expect(html.includes("padding-inline-start:8x")).toEqual(false);
    expect(html.includes("px-start:8x")).toEqual(false);
    expect(html.includes("pt:6x")).toEqual(false);
    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes('data-padding-sample="p:2x"')).toEqual(true);
    expect(html.includes("p:2x outline-style:solid outline-width:1")).toEqual(true);
    expect(html.includes("min-h:[76px] d:grid align-items:center justify-items:start")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(4,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))]@max-[760px]")).toEqual(true);
    expect(html.includes('data-token="p:$padding"')).toEqual(true);
    expect(html.includes('data-token="p:$padding|2px"')).toEqual(true);
    expect(html.includes("Reads padding from the CSS variable --padding.")).toEqual(true);
    expect(html.includes("Reads padding from --padding and falls back to 2px when the variable is unset.")).toEqual(true);
    expect(html.includes('data-token="p:10in"')).toEqual(false);
    expect(html.includes('data-token="p:auto"')).toEqual(false);
    expect(html.includes('data-token="p:-1x"')).toEqual(false);
    expect(html.includes('data-token="p:[-2px]"')).toEqual(false);
  });
});

describe("MarginDemo", () => {
  it("keeps concrete margin reference groups", () => {
    const html = renderToStaticMarkup(<MarginDemo />);

    expect(html.includes('data-family="theme-tokens"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="margin"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-t"')).toEqual(true);
    expect(html.includes(">margin-inline</p>")).toEqual(true);
    expect(html.includes(">margin-inline-start</p>")).toEqual(true);
    expect(html.includes(">margin-top</p>")).toEqual(true);
    expect(html.includes(">m-x</p>")).toEqual(false);
    expect(html.includes(">m-s</p>")).toEqual(false);
    expect(html.includes(">m-t</p>")).toEqual(false);
    expect(html.includes("m:1x")).toEqual(true);
    expect(html.includes("m-s:6x")).toEqual(true);
    expect(html.includes("m-t:6x")).toEqual(true);
    expect(html.includes("margin-inline-start:6x")).toEqual(false);
    expect(html.includes("mx-start:6x")).toEqual(false);
    expect(html.includes("mt:6x")).toEqual(false);
    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes('data-margin-sample="m-x:auto"')).toEqual(true);
    expect(html.includes("m-x:auto w:[120px]")).toEqual(true);
    expect(html.includes('data-margin-sample="m:-1x"')).toEqual(true);
  });
});

describe("InsetDemo", () => {
  it("keeps inset under spacing with physical pairs and logical axis subgroups", () => {
    const html = renderToStaticMarkup(<InsetDemo />);

    expect(html.includes("All sides")).toEqual(true);
    expect(html.includes("Physical edges")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("i-x:* writes physical left and right offsets")).toEqual(true);
    expect(html.includes("i-a:4x")).toEqual(true);
    expect(html.includes("i-c:4x")).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-n"')).toEqual(true);
    expect(html.includes(">inset-inline-start</p>")).toEqual(true);
    expect(html.includes(">inset-block-end</p>")).toEqual(true);
    expect(html.includes("i:4x")).toEqual(true);
    expect(html.includes("i-r:2x")).toEqual(true);
    expect(html.includes("i-s:2x")).toEqual(true);
    expect(html.includes("i-n:2x")).toEqual(true);
    expect(html.includes("i-t:auto")).toEqual(true);
    expect(html.includes("i-t:1/2")).toEqual(true);
    expect(html.includes("i-t:full")).toEqual(false);
    expect(html.includes("top:auto")).toEqual(false);
    expect(html.includes("right:2x")).toEqual(false);
    expect(html.includes("inset-inline-start:2x")).toEqual(false);
    expect(html.includes("inset-block-end:2x")).toEqual(false);
    expect(html.includes("inset-x-start:2x")).toEqual(false);
    expect(html.includes("inset-y-end:2x")).toEqual(false);
    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes('data-inset-sample="i-t:1/2"')).toEqual(true);
    expect(html.includes("translate-y:[-50%]")).toEqual(true);
    expect(html.includes("$gap:22px")).toEqual(true);
    expect(html.includes('dir="rtl"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
  });
});

describe("SpaceDemo", () => {
  it("labels real physical, logical, and reverse child-spacing comparisons", () => {
    const html = renderToStaticMarkup(<SpaceDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes('data-space-sample="space-y:2x"')).toEqual(true);
    expect(html.includes('data-space-sample="space-y:4x space-y:reverse"')).toEqual(true);
    expect(html.includes('data-space-sample="space-a:4x space-a:reverse"')).toEqual(true);
    expect(html.includes('data-space-sample="space-c:4x space-c:reverse"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl d:flex flex-direction:row-reverse")).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl d:flex flex-direction:column-reverse")).toEqual(true);
  });
});
