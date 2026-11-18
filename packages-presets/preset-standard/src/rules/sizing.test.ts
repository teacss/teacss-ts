import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("paired physical and logical sizing", () => {
  assertRule("dimensions:4x", ".dimensions\\:4x{width:var(--spacing-4x);height:var(--spacing-4x);}");
  assertRule("min-dimensions:auto", ".min-dimensions\\:auto{min-width:auto;min-height:auto;}");
  assertRule("max-dimensions:none", ".max-dimensions\\:none{max-width:none;max-height:none;}");
  assertRule("size:screen", ".size\\:screen{inline-size:100dvi;block-size:100dvb;}");
  assertRule("min-size:1c", ".min-size\\:1c{min-inline-size:var(--container-1c);min-block-size:var(--container-1c);}");
  assertRule("max-size:$a", ".max-size\\:\\$a{max-inline-size:var(--a);max-block-size:var(--a);}");
  assertRule("dimensions:screen", ".dimensions\\:screen{width:100dvw;height:100dvh;}");
  assertRule("dimensions:auto", ".dimensions\\:auto{width:auto;height:auto;}");
  assertRule("dimensions:none", "");
  assertRule("max-size:auto", "");
  assertRule("size:[10px_20px]", "");
  assertRule("min-dimensions:-4", "");
});

describe("zero sizes", () => {
  // A zero size is `0`, as a zero padding is.
  assertRule("w:0", ".w\\:0{width:0;}");
  assertRule("h:0", ".h\\:0{height:0;}");
  assertRule("min-w:0", ".min-w\\:0{min-width:0;}");
  assertRule("min-h:0", ".min-h\\:0{min-height:0;}");
  assertRule("max-w:0", ".max-w\\:0{max-width:0;}");
  assertRule("max-h:0", ".max-h\\:0{max-height:0;}");
  assertRule("size:0", ".size\\:0{inline-size:0;block-size:0;}");
  assertRule("min-size:0", ".min-size\\:0{min-inline-size:0;min-block-size:0;}");
  assertRule("max-size:0", ".max-size\\:0{max-inline-size:0;max-block-size:0;}");
  assertRule("dimensions:0", ".dimensions\\:0{width:0;height:0;}");
  assertRule("min-dimensions:0", ".min-dimensions\\:0{min-width:0;min-height:0;}");
  assertRule("max-dimensions:0", ".max-dimensions\\:0{max-width:0;max-height:0;}");
  assertRule("inline-size:0", ".inline-size\\:0{inline-size:0;}");
  assertRule("block-size:0", ".block-size\\:0{block-size:0;}");
  assertRule("min-inline-size:0", ".min-inline-size\\:0{min-inline-size:0;}");
  assertRule("min-block-size:0", ".min-block-size\\:0{min-block-size:0;}");
  assertRule("max-inline-size:0", ".max-inline-size\\:0{max-inline-size:0;}");
  assertRule("max-block-size:0", ".max-block-size\\:0{max-block-size:0;}");
  assertRule("w:0.0", ".w\\:0\\.0{width:0;}");
});

describe("width sizing rules", () => {
  assertRule("w:auto", ".w\\:auto{width:auto;}");
  assertRule("w:a", "");
  assertRule("w:full", "");
  assertRule("w:100%", ".w\\:100\\%{width:100%;}");
  assertRule("w:1c", ".w\\:1c{width:var(--container-1c);}");
  assertRule("w:1x", ".w\\:1x{width:var(--spacing-1x);}");
  assertRule("w:4", ".w\\:4{width:calc(var(--spacing) * 4);}");
  assertRule("w:0.5", ".w\\:0\\.5{width:calc(var(--spacing) * 0.5);}");
  assertRule("w:1/2", ".w\\:1\\/2{width:50%;}");
  assertRule("w:1e308/1", "");
  assertRule("w:[calc(--calc-size(2)+1px)]", ".w\\:\\[calc\\(--calc-size\\(2\\)\\+1px\\)\\]{width:calc(--calc-size(2) + 1px);}");
  assertRule("w:[calc(--calc(1)+var(--a)*var(--calc))]", ".w\\:\\[calc\\(--calc\\(1\\)\\+var\\(--a\\)\\*var\\(--calc\\)\\)\\]{width:calc(--calc(1) + var(--a) * var(--calc));}");
  assertRule("w:px", ".w\\:px{width:1px;}");
  assertRule("w:1q", ".w\\:1q{width:1q;}");
  assertRule("w:screen", ".w\\:screen{width:100dvw;}");
  assertRule("w:dvw", ".w\\:dvw{width:100dvw;}");
  assertRule("w:min", ".w\\:min{width:min-content;}");
  assertRule("w:fit", ".w\\:fit{width:fit-content;}");
  assertRule("w:stretch", ".w\\:stretch{width:stretch;}");
  assertRule("w:contain", ".w\\:contain{width:contain;}");
  assertRule("w:[calc(100%_-_2rem)]", ".w\\:\\[calc\\(100\\%_-_2rem\\)\\]{width:calc(100% - 2rem);}");
  assertRule("w:$x|2px", ".w\\:\\$x\\|2px{width:var(--x, 2px);}");
  assertRule("w:inherit", ".w\\:inherit{width:inherit;}");
  assertRule("w:4!", ".w\\:4\\!{width:calc(var(--spacing) * 4) !important;}");
  assertRule("w:none", "");
  assertRule("w:$x,2px", "");
  assertRule("w:foo", "");
  assertRule("w:-4", "");
  assertRule("w:-10px", "");
  assertRule("w:-1rem", "");
  assertRule("w:-1%", "");
  assertRule("w:-1/2", "");
  assertRule("w:1/-2", "");
  assertRule("w:1/0", "");
  assertRule("w:[-2px]", "");
  assertRule("w:[calc(-2px)]", ".w\\:\\[calc\\(-2px\\)\\]{width:calc(-2px);}");
  // An exponent's sign is part of the number, not an operator.
  assertRule("w:[calc(1e-3px*2)]", ".w\\:\\[calc\\(1e-3px\\*2\\)\\]{width:calc(1e-3px * 2);}");
  assertRule("w:[calc(1e-3px_*_2)]", ".w\\:\\[calc\\(1e-3px_\\*_2\\)\\]{width:calc(1e-3px * 2);}");
  assertRule("w:[min(1e-2px,1px)]", ".w\\:\\[min\\(1e-2px\\,1px\\)\\]{width:min(1e-2px,1px);}");
  assertRule("w:[calc(2.5e-1*1rem)]", ".w\\:\\[calc\\(2\\.5e-1\\*1rem\\)\\]{width:calc(2.5e-1 * 1rem);}");
  // Every CSS Values 4 math function spaces its operators; keywords keep their hyphens.
  assertRule("w:[round(100%-2px,1px)]", ".w\\:\\[round\\(100\\%-2px\\,1px\\)\\]{width:round(100% - 2px,1px);}");
  assertRule("w:[round(to-zero,100%-2px,1px)]", ".w\\:\\[round\\(to-zero\\,100\\%-2px\\,1px\\)\\]{width:round(to-zero,100% - 2px,1px);}");
  assertRule("w:[abs(1px-2px)]", ".w\\:\\[abs\\(1px-2px\\)\\]{width:abs(1px - 2px);}");
  assertRule("w:[NONE]", "");

  // Sizing properties are single-value; multi-component lists never match.
  assertRule("w:[10px_20px]", "");
  assertRule("h:[10px_20px]", "");
  assertRule("min-w:[10px_20px]", "");
  assertRule("max-w:[10px_20px]", "");
  assertRule("min-h:[10px_20px]", "");
  assertRule("max-h:[10px_20px]", "");
  assertRule("inline-size:[10px_20px]", "");
  assertRule("block-size:[10px_20px]", "");
  assertRule("min-inline-size:[10px_20px]", "");
  assertRule("max-inline-size:[10px_20px]", "");
  assertRule("min-block-size:[10px_20px]", "");
  assertRule("max-block-size:[10px_20px]", "");
});

describe("width clamp sizing rules", () => {
  assertRule("min-w:4", ".min-w\\:4{min-width:calc(var(--spacing) * 4);}");
  assertRule("min-w:auto", ".min-w\\:auto{min-width:auto;}");
  assertRule("min-w:contain", ".min-w\\:contain{min-width:contain;}");
  assertRule("min-w:none", "");

  assertRule("max-w:9c", ".max-w\\:9c{max-width:var(--container-9c);}");
  assertRule("max-w:none", ".max-w\\:none{max-width:none;}");
  assertRule("max-w:contain", ".max-w\\:contain{max-width:contain;}");
  assertRule("max-w:auto", "");
  assertRule("max-w:[auto]", "");
  assertRule("max-w:[AUTO]", "");
  assertRule("max-w:-2", "");
});

describe("height sizing rules", () => {
  assertRule("h:4", ".h\\:4{height:calc(var(--spacing) * 4);}");
  assertRule("h:screen", ".h\\:screen{height:100dvh;}");
  assertRule("h:dvh", ".h\\:dvh{height:100dvh;}");
  assertRule("h:none", "");

  assertRule("min-h:1/2", ".min-h\\:1\\/2{min-height:50%;}");
  assertRule("min-h:none", "");
  assertRule("max-h:none", ".max-h\\:none{max-height:none;}");
  assertRule("max-h:auto", "");
});

describe("logical inline-size rules", () => {
  assertRule("inline-size:4", ".inline-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("inline-size:screen", ".inline-size\\:screen{inline-size:100dvi;}");
  assertRule("inline-size:$x|2px", ".inline-size\\:\\$x\\|2px{inline-size:var(--x, 2px);}");
  assertRule("inline-size:4!", ".inline-size\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("inline-size:contain", ".inline-size\\:contain{inline-size:contain;}");
  assertRule("inline-size:none", "");

  assertRule("min-inline-size:4", ".min-inline-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-inline-size:screen", ".min-inline-size\\:screen{min-inline-size:100dvi;}");
  assertRule("min-inline-size:none", "");
  assertRule("min-inline-size:a", "");
  assertRule("max-inline-size:9c", ".max-inline-size\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-inline-size:screen", ".max-inline-size\\:screen{max-inline-size:100dvi;}");
  assertRule("max-inline-size:none", ".max-inline-size\\:none{max-inline-size:none;}");
  assertRule("max-inline-size:auto", "");

  assertRule("x-size:4", "");
  assertRule("a-size:4", "");
  assertRule("min-a-size:4", "");
  assertRule("max-a-size:9c", "");
});

describe("logical block-size rules", () => {
  assertRule("block-size:4", ".block-size\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("block-size:screen", ".block-size\\:screen{block-size:100dvb;}");
  assertRule("block-size:dvh", ".block-size\\:dvh{block-size:100dvh;}");
  assertRule("block-size:none", "");

  assertRule("min-block-size:4", ".min-block-size\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-block-size:screen", ".min-block-size\\:screen{min-block-size:100dvb;}");
  assertRule("min-block-size:none", "");
  assertRule("max-block-size:full", "");
  assertRule("max-block-size:100%", ".max-block-size\\:100\\%{max-block-size:100%;}");
  assertRule("max-block-size:screen", ".max-block-size\\:screen{max-block-size:100dvb;}");
  assertRule("max-block-size:none", ".max-block-size\\:none{max-block-size:none;}");
  assertRule("max-block-size:auto", "");
  assertRule("max-block-size:contain", ".max-block-size\\:contain{max-block-size:contain;}");

  assertRule("y-size:4", "");
  assertRule("c-size:4", "");
  assertRule("min-c-size:4", "");
  assertRule("max-c-size:100%", "");
});

describe("sizing merge behavior", () => {});

describe("sizing reserved value precedence", () => {
  it("does not let custom theme keys rewrite or re-enable grammar keywords", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { container: { auto: "777px", none: "888px", contain: "999px", full: "1000px" } },
    });

    const maximumAuto = await generator.generate("max-w:auto", { minify: true, preflights: false });
    const preferredNone = await generator.generate("w:none", { minify: true, preflights: false });
    const contained = await generator.generate("w:contain", { minify: true, preflights: false });
    const maximumContained = await generator.generate("max-w:contain", { minify: true, preflights: false });
    const themedFull = await generator.generate("w:full", { minify: true, preflights: false });

    expect(maximumAuto.getLayer("utilities")).toEqual("");
    expect(preferredNone.getLayer("utilities")).toEqual("");
    expect(contained.getLayer("utilities")).toEqual(".w\\:contain{width:contain;}");
    expect(maximumContained.getLayer("utilities")).toEqual(".max-w\\:contain{max-width:contain;}");
    // `full` is no longer a grammar keyword, so a custom container key owns the name.
    expect(themedFull.getLayer("utilities")).toEqual(".w\\:full{width:var(--container-full);}");
  });
});

describe("rpx is a length wherever a length is accepted", () => {
  assertRule("w:[-10rpx]", "");
  assertRule("max-h:[-10rpx]", "");
  assertRule("size:[-10rpx]", "");
});
