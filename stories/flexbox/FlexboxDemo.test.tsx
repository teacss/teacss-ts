import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FlexBasisDemo, FlexDemo, FlexDirectionDemo, FlexGrowDemo, FlexShrinkDemo, FlexWrapDemo, GapDemo, OrderDemo } from "./FlexboxDemo";

describe("FlexDirectionDemo", () => {
  it("organizes examples across implemented flex-direction forms", () => {
    const html = renderToStaticMarkup(<FlexDirectionDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes('data-flex-direction-sample="flex-direction:row"')).toEqual(true);
    expect(html.includes('data-flex-direction-sample="flex-direction:column-reverse"')).toEqual(true);
    expect(html.includes("box-sizing:border-box min-w:0 max-w:full")).toEqual(true);
    expect(html.includes("gap:[8px] overflow:auto")).toEqual(true);
    expect(html.includes("Inline axis")).toEqual(true);
    expect(html.includes("Block axis")).toEqual(true);
    expect(html.includes("flex-direction:row")).toEqual(true);
    expect(html.includes("flex-direction:row-reverse")).toEqual(true);
    expect(html.includes("flex-direction:column")).toEqual(true);
    expect(html.includes("flex-direction:column-reverse")).toEqual(true);
    expect(html.includes("Bare shorthands")).toEqual(false);
    expect(html.includes("flex-row")).toEqual(false);
    expect(html.includes("flex-row-reverse")).toEqual(false);
    expect(html.includes("flex-column")).toEqual(false);
    expect(html.includes("flex-column-reverse")).toEqual(false);
    expect(html.includes("CSS keywords")).toEqual(true);
    expect(html.includes("Supported forms")).toEqual(false);
    expect(html.includes('dir="rtl"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("DOM order, focus order, and screen-reader reading order do not change")).toEqual(true);
    expect(html.includes('data-source="d:flex ')).toEqual(true);
    expect(html.includes('data-source="flex ')).toEqual(false);
    expect(html.includes(" d:grid grid-columns:3")).toEqual(true);
    expect(html.includes(" grid grid-columns:3")).toEqual(false);
  });
});

describe("OrderDemo", () => {
  it("organizes examples across order shortcuts, values, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<OrderDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="flex')).toEqual(false);
    expect(html.includes('data-order-sample="order:-2 order:0 order:1 order:2"')).toEqual(true);
    expect(html.includes("Semantic shortcuts")).toEqual(true);
    expect(html.includes("Numeric values")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("order:first")).toEqual(true);
    expect(html.includes("order:last")).toEqual(true);
    expect(html.includes("order:none")).toEqual(true);
    expect(html.includes("order:-2")).toEqual(true);
    expect(html.includes("order:0")).toEqual(true);
    expect(html.includes("order:1")).toEqual(true);
    expect(html.includes("order:2")).toEqual(true);
    expect(html.includes("order:[3]")).toEqual(true);
    expect(html.includes("order:$x")).toEqual(true);
    expect(html.includes("order:inherit")).toEqual(true);
    expect(html.includes("order:initial")).toEqual(true);
    expect(html.includes("order:revert")).toEqual(true);
    expect(html.includes("order:revert-layer")).toEqual(true);
    expect(html.includes("order:unset")).toEqual(true);
    expect(html.includes('style="--x:-1"')).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(html.includes("DOM order, focus order, and screen-reader reading order do not change")).toEqual(true);
  });
});

describe("FlexShrinkDemo", () => {
  it("organizes examples across flex-shrink values, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<FlexShrinkDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="flex')).toEqual(false);
    expect(html.includes("Default shrinking")).toEqual(true);
    expect(html.includes("No shrinking")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("flex-shrink:1")).toEqual(true);
    expect(html.includes("flex-shrink:0")).toEqual(true);
    expect(html.includes("flex-shrink:none")).toEqual(false);
    expect(html.includes("flex-shrink:[--var]")).toEqual(true);
    expect(html.includes("flex-shrink:$x")).toEqual(true);
    expect(html.includes("flex-shrink:inherit")).toEqual(true);
    expect(html.includes("flex-shrink:initial")).toEqual(true);
    expect(html.includes("flex-shrink:revert")).toEqual(true);
    expect(html.includes("flex-shrink:revert-layer")).toEqual(true);
    expect(html.includes("flex-shrink:unset")).toEqual(true);
    expect(html.includes("w:[190px] min-w:0")).toEqual(true);
    expect(html.includes("w:[min(100%,220px)]")).toEqual(true);
    expect(html.includes('style="--var:2"')).toEqual(true);
    expect(html.includes('style="--x:0"')).toEqual(true);
    expect(html.includes('data-flex-shrink-sample="flex-shrink:1"')).toEqual(true);
    expect(html.includes('data-flex-shrink-sample="flex-shrink:0"')).toEqual(true);
    expect(html.includes("negative main-axis free space")).toEqual(true);
    expect(html.includes("preferred main size")).toEqual(true);
    expect(html.includes("preferred width")).toEqual(false);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
  });
});

describe("FlexGrowDemo", () => {
  it("organizes examples across flex-grow values, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<FlexGrowDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="flex')).toEqual(false);
    expect(html.includes("No growth")).toEqual(true);
    expect(html.includes("Free-space growth")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("flex-grow:0")).toEqual(true);
    expect(html.includes("flex-grow:1")).toEqual(true);
    expect(html.includes("flex-grow:2")).toEqual(true);
    expect(html.includes("flex-grow:[--var]")).toEqual(true);
    expect(html.includes("flex-grow:$x")).toEqual(true);
    expect(html.includes('data-token="flex-grow:$factor"')).toEqual(true);
    expect(html.includes("flex-grow:inherit")).toEqual(true);
    expect(html.includes("flex-grow:initial")).toEqual(true);
    expect(html.includes("flex-grow:revert")).toEqual(true);
    expect(html.includes("flex-grow:revert-layer")).toEqual(true);
    expect(html.includes("flex-grow:unset")).toEqual(true);
    expect(html.includes('style="--var:2"')).toEqual(true);
    expect(html.includes('style="--x:1"')).toEqual(true);
    expect(html.includes('data-flex-grow-sample="flex-grow:1 / flex-grow:2"')).toEqual(true);
    expect(html.includes("w:[min(100%,520px)] flex-wrap:wrap")).toEqual(true);
    expect(html.includes("positive main-axis free space")).toEqual(true);
    expect(html.includes("preferred main sizes")).toEqual(true);
    expect(html.includes("leftover inline space")).toEqual(false);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
  });
});

describe("FlexBasisDemo", () => {
  it("organizes examples across flex-basis keywords, tokens, values, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<FlexBasisDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="flex')).toEqual(false);
    expect(html.includes("CSS keywords")).toEqual(true);
    expect(html.includes("Container tokens")).toEqual(true);
    expect(html.includes("Spacing and fractions")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("flex-basis:auto")).toEqual(true);
    expect(html.includes("flex-basis:content")).toEqual(true);
    expect(html.includes("flex-basis:min")).toEqual(true);
    expect(html.includes("flex-basis:max")).toEqual(true);
    expect(html.includes("flex-basis:fit")).toEqual(true);
    expect(html.includes("flex-basis:stretch")).toEqual(true);
    expect(html.includes('data-token="flex-basis:contain"')).toEqual(true);
    expect(html.includes("flex-basis:1c")).toEqual(true);
    expect(html.includes("flex-basis:9c")).toEqual(true);
    expect(html.includes("flex-basis:full")).toEqual(true);
    expect(html.includes("flex-basis:px")).toEqual(true);
    expect(html.includes("flex-basis:1x")).toEqual(true);
    expect(html.includes("flex-basis:2")).toEqual(true);
    expect(html.includes("flex-basis:1/2")).toEqual(true);
    expect(html.includes('<span class="syntax-number">50</span>%')).toEqual(true);
    expect(html.includes("calc(var(--spacing) * 0.5)")).toEqual(false);
    expect(html.includes("50% of the flex container&#x27;s inner main size")).toEqual(true);
    expect(html.includes("flex-basis:[10rem]")).toEqual(true);
    expect(html.includes("flex-basis:$x")).toEqual(true);
    expect(html.includes('data-token="flex-basis:$basis"')).toEqual(true);
    expect(html.includes("flex-basis:inherit")).toEqual(true);
    expect(html.includes("flex-basis:initial")).toEqual(true);
    expect(html.includes("flex-basis:revert")).toEqual(true);
    expect(html.includes("flex-basis:revert-layer")).toEqual(true);
    expect(html.includes("flex-basis:unset")).toEqual(true);
    expect(html.includes("w:[min(100%,760px)]")).toEqual(true);
    expect(html.includes('style="--x:7rem"')).toEqual(true);
    expect(html.includes('data-flex-basis-sample="flex-basis:[10rem]"')).toEqual(true);
    expect(html.includes('data-flex-basis-sample="flex-basis:$x"')).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
  });
});

describe("FlexWrapDemo", () => {
  it("organizes examples around flex-wrap:* only", () => {
    const html = renderToStaticMarkup(<FlexWrapDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes('data-flex-wrap-sample="flex-wrap:nowrap"')).toEqual(true);
    expect(html.includes('data-flex-wrap-sample="flex-wrap:wrap-reverse"')).toEqual(true);
    expect(html.includes("box-sizing:border-box min-w:0 max-w:full")).toEqual(true);
    expect(html.includes("align-content:start overflow:hidden")).toEqual(true);
    expect(html.includes("flex-shrink:0 min-w:[48px]")).toEqual(true);
    expect(html.includes("No wrapping")).toEqual(true);
    expect(html.includes("Wrapping")).toEqual(true);
    expect(html.includes("Reverse wrapping")).toEqual(true);
    expect(html.includes("flex-wrap:nowrap")).toEqual(true);
    expect(html.includes("flex-wrap:wrap")).toEqual(true);
    expect(html.includes("flex-wrap:wrap-reverse")).toEqual(true);
    expect(html.includes("d:flex flex-nowrap")).toEqual(false);
    expect(html.includes("d:flex flex-wrap gap:2x")).toEqual(false);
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
    expect(html.includes("Uses 2 1 0%: grow factor 2, shrink factor 1, and a zero basis.")).toEqual(true);
    expect(html.match(/data-token="flex:initial"/g)?.length).toEqual(1);
    expect(html.includes("flex:[2_2_0%]")).toEqual(true);
    expect(html.includes("flex:$x")).toEqual(true);
  });
});

describe("GapDemo", () => {
  it("organizes examples around the broad gap property", () => {
    const html = renderToStaticMarkup(<GapDemo />);

    expect(html.includes('style="width')).toEqual(false);
    expect(html.includes('style="display')).toEqual(false);
    expect(html.includes("Uniform gap")).toEqual(true);
    expect(html.includes("Column gap")).toEqual(false);
    expect(html.includes("Row gap")).toEqual(false);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("gap:0")).toEqual(true);
    expect(html.includes("gap:normal")).toEqual(true);
    expect(html.includes("gap:1x")).toEqual(true);
    expect(html.includes("gap:9x")).toEqual(true);
    expect(html.includes("gap:2")).toEqual(true);
    expect(html.includes("gap:[10px]")).toEqual(true);
    expect(html.includes("gap:$x")).toEqual(true);
    expect(html.includes("gap:inherit")).toEqual(true);
    expect(html.includes("gap:initial")).toEqual(true);
    expect(html.includes("gap:revert")).toEqual(true);
    expect(html.includes("gap:revert-layer")).toEqual(true);
    expect(html.includes("gap:unset")).toEqual(true);
    expect(html.includes('data-token="gap-column:0"')).toEqual(true);
    expect(html.includes('data-token="gap-row:0"')).toEqual(true);
    expect(html.includes("data-reference-subgroup")).toEqual(true);
    expect(html.includes('data-reference-subgroup="gap"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="column-gap"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="row-gap"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="gap-column"')).toEqual(false);
    expect(html.includes('data-reference-subgroup="gap-row"')).toEqual(false);
    expect(html.includes('style="--x:18px"')).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
  });
});
