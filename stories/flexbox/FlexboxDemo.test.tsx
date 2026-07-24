import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, GapDemo, OrderDemo } from "./FlexboxDemo";

describe("FlexDirectionDemo", () => {
  it("shows both axes without reviving the removed shorthand syntax", () => {
    const html = renderToStaticMarkup(<FlexDirectionDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes('data-flex-direction-sample="flex-direction:row"')).toEqual(true);
    expect(html.includes('data-flex-direction-sample="flex-direction:column-reverse"')).toEqual(true);
    expect(html.includes("box-sizing:border-box min-w:0 max-w:full")).toEqual(true);
    expect(html.includes("Inline axis")).toEqual(true);
    expect(html.includes("Block axis")).toEqual(true);
    expect(html.includes("flex-row")).toEqual(false);
    expect(html.includes('dir="rtl"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("DOM order, focus order, and screen-reader reading order do not change")).toEqual(true);
    expect(html.includes('data-source="d:flex ')).toEqual(true);
    expect(html.includes('data-source="flex ')).toEqual(false);
  });
});

describe("OrderDemo", () => {
  it("covers semantic, numeric, dynamic, and cascade order forms", () => {
    const html = renderToStaticMarkup(<OrderDemo />);

    expect(html.includes('data-order-sample="order:-2 order:0 order:1 order:2"')).toEqual(true);
    expect(html.includes("Semantic shortcuts")).toEqual(true);
    expect(html.includes("order:first")).toEqual(true);
    expect(html.includes("order:last")).toEqual(true);
    expect(html.includes("order:[3]")).toEqual(true);
    expect(html.includes("order:$x")).toEqual(true);
    expect(html.includes("order:revert-layer")).toEqual(true);
    expect(html.includes('style="--x:-1"')).toEqual(true);
    expect(html.includes("DOM order, focus order, and screen-reader reading order do not change")).toEqual(true);
  });
});

describe("FlexShrinkDemo", () => {
  it("compares shrinking with dynamic and cascade forms", () => {
    const html = renderToStaticMarkup(<FlexShrinkDemo />);

    expect(html.includes('data-flex-shrink-sample="flex-shrink:1"')).toEqual(true);
    expect(html.includes('data-flex-shrink-sample="flex-shrink:0"')).toEqual(true);
    expect(html.includes("flex-shrink:none")).toEqual(false);
    expect(html.includes("flex-shrink:[--var]")).toEqual(true);
    expect(html.includes("flex-shrink:$x")).toEqual(true);
    expect(html.includes("flex-shrink:revert-layer")).toEqual(true);
    expect(html.includes("w:[min(100%,220px)]")).toEqual(true);
    expect(html.includes('style="--var:2"')).toEqual(true);
    expect(html.includes('style="--x:0"')).toEqual(true);
    expect(html.includes("negative main-axis free space")).toEqual(true);
    expect(html.includes("preferred main size")).toEqual(true);
  });
});

describe("FlexGrowDemo", () => {
  it("compares growth with dynamic and cascade forms", () => {
    const html = renderToStaticMarkup(<FlexGrowDemo />);

    expect(html.includes('data-flex-grow-sample="flex-grow:1 / flex-grow:2"')).toEqual(true);
    expect(html.includes("flex-grow:[--var]")).toEqual(true);
    expect(html.includes("flex-grow:$x")).toEqual(true);
    expect(html.includes("flex-grow:revert-layer")).toEqual(true);
    expect(html.includes('style="--var:2"')).toEqual(true);
    expect(html.includes('style="--x:1"')).toEqual(true);
    expect(html.includes("w:[min(100%,520px)] flex-wrap:wrap")).toEqual(true);
    expect(html.includes("positive main-axis free space")).toEqual(true);
    expect(html.includes("preferred main sizes")).toEqual(true);
  });
});

describe("FlexBasisDemo", () => {
  it("covers intrinsic, token, dynamic, and cascade basis forms", () => {
    const html = renderToStaticMarkup(<FlexBasisDemo />);

    expect(html.includes("CSS keywords")).toEqual(true);
    expect(html.includes("Container tokens")).toEqual(true);
    expect(html.includes("Spacing and fractions")).toEqual(true);
    expect(html.includes("flex-basis:auto")).toEqual(true);
    expect(html.includes("flex-basis:stretch")).toEqual(true);
    expect(html.includes("flex-basis:1c")).toEqual(true);
    expect(html.includes("flex-basis:9c")).toEqual(true);
    expect(html.includes("flex-basis:1/2")).toEqual(true);
    expect(html.includes("flex-basis:[10rem]")).toEqual(true);
    expect(html.includes("flex-basis:$x")).toEqual(true);
    expect(html.includes("flex-basis:revert-layer")).toEqual(true);
    expect(html.includes("w:[min(100%,760px)]")).toEqual(true);
    expect(html.includes('style="--x:7rem"')).toEqual(true);
    expect(html.includes('data-flex-basis-sample="flex-basis:[10rem]"')).toEqual(true);
    expect(html.includes('data-flex-basis-sample="flex-basis:$x"')).toEqual(true);
  });
});

describe("FlexWrapDemo", () => {
  it("shows the wrap range without legacy display shorthands", () => {
    const html = renderToStaticMarkup(<FlexWrapDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.match(/data-flex-wrap-sample=/g)?.length).toEqual(3);
    expect(html.includes('data-flex-wrap-sample="flex-wrap:nowrap"')).toEqual(true);
    expect(html.includes('data-flex-wrap-sample="flex-wrap:wrap"')).toEqual(true);
    expect(html.includes('data-flex-wrap-sample="flex-wrap:wrap-reverse"')).toEqual(true);
    expect(html.includes("box-sizing:border-box min-w:0 max-w:full")).toEqual(true);
    expect(html.includes("align-content:start overflow:hidden")).toEqual(true);
    expect(html.includes("flex-shrink:0 min-w:[48px]")).toEqual(true);
    expect(html.includes("d:flex flex-nowrap")).toEqual(false);
    expect(html.includes("d:flex flex-wrap-reverse")).toEqual(false);
  });
});

describe("FlexDemo", () => {
  it("teaches normalized numeric and complete flex shorthand forms", () => {
    const html = renderToStaticMarkup(<FlexDemo />);

    expect(html.includes('style="outline')).toEqual(false);
    expect(html.includes('style="background')).toEqual(false);
    expect(html.includes('style="padding')).toEqual(false);
    expect(html.includes('style="--x:0 0 9rem"')).toEqual(true);
    expect(html.includes("box-sizing:border-box min-w:0 max-w:full overflow:hidden")).toEqual(true);
    expect(html.includes("flex:1")).toEqual(true);
    expect(html.includes("flex:2")).toEqual(true);
    expect(html.includes("Numeric values normalize to &lt;grow&gt; 1 0%. Brackets and variables carry a complete shorthand")).toEqual(true);
    expect(html.includes("flex:[2_2_0%]")).toEqual(true);
    expect(html.includes("flex:$x")).toEqual(true);
  });
});

describe("GapDemo", () => {
  it("covers representative broad-gap value forms", () => {
    const html = renderToStaticMarkup(<GapDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="display')).toEqual(false);
    expect(html.includes("Uniform gap")).toEqual(true);
    expect(html.includes("Column gap")).toEqual(false);
    expect(html.includes("Row gap")).toEqual(false);
    expect(html.includes("gap:0")).toEqual(true);
    expect(html.includes("gap:9x")).toEqual(true);
    expect(html.includes("gap:[10px]")).toEqual(true);
    expect(html.includes("gap:$x")).toEqual(true);
    expect(html.includes("gap:revert-layer")).toEqual(true);
    expect(html.includes('style="--x:18px"')).toEqual(true);
  });
});
