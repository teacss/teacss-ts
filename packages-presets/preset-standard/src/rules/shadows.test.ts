import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, tester } from "../../tests/testers";
import { presetStandard } from "../index";

const BOX = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
const SHADOW_NONE = "0 0 var(--T-shadow-color, rgb(0 0 0 / 0))";
const SHADOW_PX = "0 0 0 1px var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const SHADOW_1X = "0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const SHADOW_2X = "0 0 0 0.5px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 1px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 2px 1px -1px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 3px 0 var(--T-shadow-color, rgb(0 0 0 / 0.04))";
const SHADOW_6X = "0 12px 60px var(--T-shadow-color, rgb(0 0 0 / 0.12)),0 16px 64px var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 16px 36px -20px var(--T-shadow-color, rgb(0 0 0 / 0.28))";
const INSET_NONE = "inset 0 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0))";
const INSET_PX = "inset 0 0 0 1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_1X = "inset 0 1.5px 2px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_2X = "inset 0 1px 1px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 2px 1px -1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.04))";
const INSET_3X = "inset 0 2px 3px -2px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 3px 12px -4px var(--T-inset-shadow-color, rgb(0 0 0 / 0.08))";
const TEXT_NONE = "0 0 var(--T-text-shadow-color, rgb(0 0 0 / 0))";
const TEXT_1X = "0 1px 0 var(--T-text-shadow-color, rgb(0 0 0 / 0.15))";
const TEXT_2X = "0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.2))";
const TEXT_5X = "0 1px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 3px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 4px 8px var(--T-text-shadow-color, rgb(0 0 0 / 0.1))";

describe("shadow: abbrev removed (v00.01) — use box-shadow: (value) / shadow-color: (color)", () => {
  assertRule("shadow:1x", "");
});

describe("box-shadow: (value prefix) — themed key resolves locally so shadow-color can recolor it", () => {
  assertRule("box-shadow:none", `.box-shadow\\:none{--T-shadow:${SHADOW_NONE};${BOX}}`);
  assertRule("box-shadow:px", `.box-shadow\\:px{--T-shadow:${SHADOW_PX};${BOX}}`);
  assertRule("box-shadow:1x", `.box-shadow\\:1x{--T-shadow:${SHADOW_1X};${BOX}}`);
  assertRule("box-shadow:2x", `.box-shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}`);
  assertRule("box-shadow:6x", `.box-shadow\\:6x{--T-shadow:${SHADOW_6X};${BOX}}`);
  assertRule("box-shadow:1x/20", `.box-shadow\\:1x\\/20{--T-shadow:${SHADOW_1X};${BOX}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  assertRule("box-shadow:2x/50", `.box-shadow\\:2x\\/50{--T-shadow:${SHADOW_2X};${BOX}--T-shadow-color:color-mix(in oklab, #000 50%, transparent);}`);
  assertRule("box-shadow:[0_1px_2px_red]", `.box-shadow\\:\\[0_1px_2px_red\\]{--T-shadow:0 1px 2px red;${BOX}}`);
  assertRule("box-shadow:[--shadow()]", `.box-shadow\\:\\[--shadow\\(\\)\\]{--T-shadow:--shadow();${BOX}}`);
  assertRule("box-shadow:$x", `.box-shadow\\:\\$x{--T-shadow:var(--x);${BOX}}`);
  assertRule("box-shadow:inherit", ".box-shadow\\:inherit{box-shadow:inherit;}");
  assertRule("box-shadow:red-800", "");

  assertMerge(["box-shadow:1x", "box-shadow:2x"], "box-shadow:2x");
  assertMerge(["box-shadow:1x!", "box-shadow:2x"], "box-shadow:1x!");
  assertMerge(["box-shadow:1x@hover", "box-shadow:2x"], "box-shadow:1x@hover box-shadow:2x");
  assertMerge(["box-shadow:1x@hover", "box-shadow:2x@hover"], "box-shadow:2x@hover");

  it("wraps a nested trailing color and supplies currentColor when a custom theme layer omits color", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: {
        shadow: {
          colorless: ["0 1px 2px"],
          colorHdr: ["0 1px 2px color-hdr(color(rec2100-linear 0.9 1 0.8) 0, color(rec2100-linear 1.8 2 1.5) 2)"],
          colorLayers: ["0 1px 2px color-layers(multiply, red, blue)"],
          hdr: ["0 1px 2px ictcp(50% 0 0)"],
          leading: ["red 0 1px 2px"],
          nested: ["0 1px 2px color-mix(in oklab, rgb(0 0 0 / 50%) 40%, transparent)"],
          trailingInset: ["0 1px 2px red inset"],
          variableLength: ["var(--shadow-x) 0 2px red"],
        },
      },
    });
    const colorless = await generator.generate("box-shadow:colorless", { minify: true, preflights: false });
    const colorHdr = await generator.generate("box-shadow:colorHdr", { minify: true, preflights: false });
    const colorLayers = await generator.generate("box-shadow:colorLayers", { minify: true, preflights: false });
    const hdr = await generator.generate("box-shadow:hdr", { minify: true, preflights: false });
    const leading = await generator.generate("box-shadow:leading", { minify: true, preflights: false });
    const nested = await generator.generate("box-shadow:nested", { minify: true, preflights: false });
    const trailingInset = await generator.generate("box-shadow:trailingInset", { minify: true, preflights: false });
    const variableLength = await generator.generate("box-shadow:variableLength", { minify: true, preflights: false });

    expect(colorless.getLayer("utilities")).toEqual(`.box-shadow\\:colorless{--T-shadow:0 1px 2px var(--T-shadow-color, currentColor);${BOX}}`);
    expect(colorHdr.getLayer("utilities")).toEqual(`.box-shadow\\:colorHdr{--T-shadow:0 1px 2px var(--T-shadow-color, color-hdr(color(rec2100-linear 0.9 1 0.8) 0, color(rec2100-linear 1.8 2 1.5) 2));${BOX}}`);
    expect(colorLayers.getLayer("utilities")).toEqual(`.box-shadow\\:colorLayers{--T-shadow:0 1px 2px var(--T-shadow-color, color-layers(multiply, red, blue));${BOX}}`);
    expect(hdr.getLayer("utilities")).toEqual(`.box-shadow\\:hdr{--T-shadow:0 1px 2px var(--T-shadow-color, ictcp(50% 0 0));${BOX}}`);
    expect(leading.getLayer("utilities")).toEqual(`.box-shadow\\:leading{--T-shadow:var(--T-shadow-color, red) 0 1px 2px;${BOX}}`);
    expect(nested.getLayer("utilities")).toEqual(`.box-shadow\\:nested{--T-shadow:0 1px 2px var(--T-shadow-color, color-mix(in oklab, rgb(0 0 0 / 50%) 40%, transparent));${BOX}}`);
    expect(trailingInset.getLayer("utilities")).toEqual(`.box-shadow\\:trailingInset{--T-shadow:0 1px 2px var(--T-shadow-color, red) inset;${BOX}}`);
    expect(variableLength.getLayer("utilities")).toEqual(`.box-shadow\\:variableLength{--T-shadow:var(--shadow-x) 0 2px var(--T-shadow-color, red);${BOX}}`);
  });
});

describe("shadow-color: (color escape)", () => {
  assertRule("shadow-color:red-800", ".shadow-color\\:red-800{--T-shadow-color:var(--color-red-800);}");
  assertRule("shadow-color:current", ".shadow-color\\:current{--T-shadow-color:currentColor;}");
  assertRule("shadow-color:$x", ".shadow-color\\:\\$x{--T-shadow-color:var(--x);}");
  assertRule("shadow-color:red-800/50", ".shadow-color\\:red-800\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("shadow-color:none", "");
  assertRule("shadow-color:none/50", "");
  assertRule("shadow-color:red/nope", "");
  assertRule("shadow-color:[red,_blue]", "");
  assertRule(["box-shadow:2x", "shadow-color:red-800/50"], `.box-shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.shadow-color\\:red-800\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);

  assertMerge(["shadow-color:red-800", "shadow-color:blue-800"], "shadow-color:blue-800");
  assertMerge(["box-shadow:2x", "shadow-color:red-800/50"], "box-shadow:2x shadow-color:red-800/50");
});

describe("CSS Borders 4 box-shadow longhands", () => {
  assertRule("box-shadow-color:red-800", ".box-shadow-color\\:red-800{box-shadow-color:var(--color-red-800);}");
  assertRule("box-shadow-color:current", ".box-shadow-color\\:current{box-shadow-color:currentColor;}");
  assertRule("box-shadow-color:[red,_blue]", ".box-shadow-color\\:\\[red\\,_blue\\]{box-shadow-color:red, blue;}");
  assertRule("box-shadow-color:$shadow-colors", ".box-shadow-color\\:\\$shadow-colors{box-shadow-color:var(--shadow-colors);}");
  assertRule("box-shadow-color:red-800/50", ".box-shadow-color\\:red-800\\/50{box-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("box-shadow-color:none", "");
  assertRule("box-shadow-color:red/nope", "");
  assertRule("box-shadow-color:[none]", "");
  assertRule("box-shadow-color:[none,_red]", "");
  assertRule("box-shadow-color:[red,_none]", "");
  assertRule("box-shadow-color:[inherit,_red]", "");
  assertRule("box-shadow-color:[red,_blue]/50", "");
  assertRule(["box-shadow-color:red-800", "shadow-color:blue-800"], ".shadow-color\\:blue-800{--T-shadow-color:var(--color-blue-800);}.box-shadow-color\\:red-800{box-shadow-color:var(--color-red-800);}");

  assertRule("box-shadow-offset:none", ".box-shadow-offset\\:none{box-shadow-offset:none;}");
  assertRule("box-shadow-offset:2", ".box-shadow-offset\\:2{box-shadow-offset:2px;}");
  assertRule("box-shadow-offset:-2", ".box-shadow-offset\\:-2{box-shadow-offset:-2px;}");
  assertRule("box-shadow-offset:+2px", ".box-shadow-offset\\:\\+2px{box-shadow-offset:2px;}");
  assertRule("box-shadow-offset:1e2px", ".box-shadow-offset\\:1e2px{box-shadow-offset:100px;}");
  assertRule("box-shadow-offset:1Q", ".box-shadow-offset\\:1Q{box-shadow-offset:1Q;}");
  assertRule("box-shadow-offset:[2px_4px,_0_1px]", ".box-shadow-offset\\:\\[2px_4px\\,_0_1px\\]{box-shadow-offset:2px 4px, 0 1px;}");
  assertRule("box-shadow-offset:$shadow-offset", ".box-shadow-offset\\:\\$shadow-offset{box-shadow-offset:var(--shadow-offset);}");
  assertRule("box-shadow-offset:inherit", ".box-shadow-offset\\:inherit{box-shadow-offset:inherit;}");
  assertRule("box-shadow-offset:10%", "");
  assertRule("box-shadow-offset:[10%]", "");

  assertRule("box-shadow-blur:0", ".box-shadow-blur\\:0{box-shadow-blur:0px;}");
  assertRule("box-shadow-blur:4", ".box-shadow-blur\\:4{box-shadow-blur:4px;}");
  assertRule("box-shadow-blur:+2px", ".box-shadow-blur\\:\\+2px{box-shadow-blur:2px;}");
  assertRule("box-shadow-blur:1e2px", ".box-shadow-blur\\:1e2px{box-shadow-blur:100px;}");
  assertRule("box-shadow-blur:2rpx", "");
  assertRule("box-shadow-blur:[4px,_8px]", ".box-shadow-blur\\:\\[4px\\,_8px\\]{box-shadow-blur:4px, 8px;}");
  assertRule("box-shadow-blur:[calc(1px_*_progress(50%,_0%,_100%))]", ".box-shadow-blur\\:\\[calc\\(1px_\\*_progress\\(50\\%\\,_0\\%\\,_100\\%\\)\\)\\]{box-shadow-blur:calc(1px * progress(50%, 0%, 100%));}");
  assertRule("box-shadow-blur:$shadow-blur", ".box-shadow-blur\\:\\$shadow-blur{box-shadow-blur:var(--shadow-blur);}");
  assertRule("box-shadow-blur:inherit", ".box-shadow-blur\\:inherit{box-shadow-blur:inherit;}");
  assertRule("box-shadow-blur:-1", "");
  assertRule("box-shadow-blur:10%", "");
  assertRule("box-shadow-blur:[-1px]", "");
  assertRule("box-shadow-blur:[10%]", "");

  assertRule("box-shadow-spread:0", ".box-shadow-spread\\:0{box-shadow-spread:0px;}");
  assertRule("box-shadow-spread:4", ".box-shadow-spread\\:4{box-shadow-spread:4px;}");
  assertRule("box-shadow-spread:-2", ".box-shadow-spread\\:-2{box-shadow-spread:-2px;}");
  assertRule("box-shadow-spread:+2px", ".box-shadow-spread\\:\\+2px{box-shadow-spread:2px;}");
  assertRule("box-shadow-spread:1e2px", ".box-shadow-spread\\:1e2px{box-shadow-spread:100px;}");
  assertRule("box-shadow-spread:[4px,_-2px]", ".box-shadow-spread\\:\\[4px\\,_-2px\\]{box-shadow-spread:4px, -2px;}");
  assertRule("box-shadow-spread:$shadow-spread", ".box-shadow-spread\\:\\$shadow-spread{box-shadow-spread:var(--shadow-spread);}");
  assertRule("box-shadow-spread:inherit", ".box-shadow-spread\\:inherit{box-shadow-spread:inherit;}");
  assertRule("box-shadow-spread:10%", "");

  assertRule("box-shadow-position:outset", ".box-shadow-position\\:outset{box-shadow-position:outset;}");
  assertRule("box-shadow-position:inset", ".box-shadow-position\\:inset{box-shadow-position:inset;}");
  assertRule("box-shadow-position:[outset,_inset]", ".box-shadow-position\\:\\[outset\\,_inset\\]{box-shadow-position:outset, inset;}");
  assertRule("box-shadow-position:$shadow-position", ".box-shadow-position\\:\\$shadow-position{box-shadow-position:var(--shadow-position);}");
  assertRule("box-shadow-position:inherit", ".box-shadow-position\\:inherit{box-shadow-position:inherit;}");
  assertRule("box-shadow-position:center", "");

  assertMerge(["box-shadow-color:red-800", "box-shadow-color:blue-800"], "box-shadow-color:blue-800");
  assertMerge(["box-shadow-offset:2", "box-shadow-offset:4"], "box-shadow-offset:4");
  assertMerge(["box-shadow-blur:2", "box-shadow-blur:4"], "box-shadow-blur:4");
  assertMerge(["box-shadow-spread:2", "box-shadow-spread:4"], "box-shadow-spread:4");
  assertMerge(["box-shadow-position:outset", "box-shadow-position:inset"], "box-shadow-position:inset");
  assertMerge(["box-shadow-color:red-800", "shadow-color:blue-800"], "box-shadow-color:red-800 shadow-color:blue-800");
});

describe("inset-shadow: (value prefix) — themed key resolves locally; color via inset-shadow-color:", () => {
  assertRule("inset-shadow:none", `.inset-shadow\\:none{--T-inset-shadow:${INSET_NONE};${BOX}}`);
  assertRule("inset-shadow:px", `.inset-shadow\\:px{--T-inset-shadow:${INSET_PX};${BOX}}`);
  assertRule("inset-shadow:1x", `.inset-shadow\\:1x{--T-inset-shadow:${INSET_1X};${BOX}}`);
  assertRule("inset-shadow:2x", `.inset-shadow\\:2x{--T-inset-shadow:${INSET_2X};${BOX}}`);
  assertRule("inset-shadow:3x", `.inset-shadow\\:3x{--T-inset-shadow:${INSET_3X};${BOX}}`);
  assertRule("inset-shadow:[inset_0_2px_4px_red]", `.inset-shadow\\:\\[inset_0_2px_4px_red\\]{--T-inset-shadow:inset 0 2px 4px red;${BOX}}`);
  assertRule("inset-shadow:$x", `.inset-shadow\\:\\$x{--T-inset-shadow:var(--x);${BOX}}`);
  assertRule("inset-shadow:inherit", ".inset-shadow\\:inherit{box-shadow:inherit;}");
  assertRule("inset-shadow:1x/20", `.inset-shadow\\:1x\\/20{--T-inset-shadow:${INSET_1X};${BOX}--T-inset-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  assertRule("inset-shadow:red-800", "");

  assertMerge(["inset-shadow:1x", "inset-shadow:2x"], "inset-shadow:2x");
  assertMerge(["inset-shadow:1x!", "inset-shadow:2x"], "inset-shadow:1x!");
  assertMerge(["inset-shadow:1x@hover", "inset-shadow:2x@hover"], "inset-shadow:2x@hover");
});

describe("inset-shadow-color: (new color prefix) → --T-inset-shadow-color", () => {
  assertRule("inset-shadow-color:red-800", ".inset-shadow-color\\:red-800{--T-inset-shadow-color:var(--color-red-800);}");
  assertRule("inset-shadow-color:current", ".inset-shadow-color\\:current{--T-inset-shadow-color:currentColor;}");
  assertRule("inset-shadow-color:$x", ".inset-shadow-color\\:\\$x{--T-inset-shadow-color:var(--x);}");
  assertRule("inset-shadow-color:red-800/50", ".inset-shadow-color\\:red-800\\/50{--T-inset-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("inset-shadow-color:none", "");
  assertRule("inset-shadow-color:red/nope", "");
  assertRule("inset-shadow-color:[red,_blue]", "");

  assertMerge(["inset-shadow-color:red-800", "inset-shadow-color:blue-800"], "inset-shadow-color:blue-800");
  assertMerge(["inset-shadow:2x", "inset-shadow-color:red-800/50"], "inset-shadow:2x inset-shadow-color:red-800/50");
});

describe("text-shadow: (own property, not composed) — themed key resolves locally; color via text-shadow-color:", () => {
  assertRule("text-shadow:none", `.text-shadow\\:none{text-shadow:${TEXT_NONE};}`);
  assertRule("text-shadow:1x", `.text-shadow\\:1x{text-shadow:${TEXT_1X};}`);
  assertRule("text-shadow:2x", `.text-shadow\\:2x{text-shadow:${TEXT_2X};}`);
  assertRule("text-shadow:5x", `.text-shadow\\:5x{text-shadow:${TEXT_5X};}`);
  assertRule("text-shadow:[0_1px_2px_red]", ".text-shadow\\:\\[0_1px_2px_red\\]{text-shadow:0 1px 2px red;}");
  assertRule("text-shadow:[0_1px_2px_3px_red_inset]", ".text-shadow\\:\\[0_1px_2px_3px_red_inset\\]{text-shadow:0 1px 2px 3px red inset;}");
  assertRule("text-shadow:[-1px_-2px_2px_3px_red_inset]", ".text-shadow\\:\\[-1px_-2px_2px_3px_red_inset\\]{text-shadow:-1px -2px 2px 3px red inset;}");
  assertRule("text-shadow:[0_1px_-2px_red]", "");
  assertRule("text-shadow:[0_1px_2px_-3px_red_inset]", "");
  assertRule("text-shadow:$x", ".text-shadow\\:\\$x{text-shadow:var(--x);}");
  assertRule("text-shadow:inherit", ".text-shadow\\:inherit{text-shadow:inherit;}");
  assertRule("text-shadow:2x/30", `.text-shadow\\:2x\\/30{text-shadow:${TEXT_2X};--T-text-shadow-color:color-mix(in oklab, #000 30%, transparent);}`);
  assertRule("text-shadow:red-800", "");

  assertMerge(["text-shadow:1x", "text-shadow:2x"], "text-shadow:2x");
  assertMerge(["text-shadow:1x!", "text-shadow:2x"], "text-shadow:1x!");
  assertMerge(["text-shadow:1x@hover", "text-shadow:2x@hover"], "text-shadow:2x@hover");
});

describe("text-shadow-color: (new color prefix) → --T-text-shadow-color", () => {
  assertRule("text-shadow-color:red-800", ".text-shadow-color\\:red-800{--T-text-shadow-color:var(--color-red-800);}");
  assertRule("text-shadow-color:current", ".text-shadow-color\\:current{--T-text-shadow-color:currentColor;}");
  assertRule("text-shadow-color:$x", ".text-shadow-color\\:\\$x{--T-text-shadow-color:var(--x);}");
  assertRule("text-shadow-color:red-800/50", ".text-shadow-color\\:red-800\\/50{--T-text-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("text-shadow-color:none", "");
  assertRule("text-shadow-color:red/nope", "");
  assertRule("text-shadow-color:[red,_blue]", "");

  assertMerge(["text-shadow-color:red-800", "text-shadow-color:blue-800"], "text-shadow-color:blue-800");
  assertMerge(["text-shadow:2x", "text-shadow-color:red-800/50"], "text-shadow:2x text-shadow-color:red-800/50");
});

describe("ring — bare 1px kept; ring: width form removed (v00.01, use ring-width:)", () => {
  assertRule("ring", `.ring{--T-ring-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring:2", "");

  assertMerge(["ring", "ring-width:2"], "ring-width:2");
  assertMerge(["ring-width:2", "ring"], "ring");
  assertMerge(["ring!", "ring-width:2"], "ring!");
  assertMerge(["ring-width:2", "ring!"], "ring!");
  assertMerge(["ring@hover", "ring-width:2"], "ring@hover ring-width:2");
  assertMerge(["ring-width:2@hover", "ring@hover"], "ring@hover");
});

describe("ring-width (explicit ring width — handles [], $var)", () => {
  assertRule("ring-width:1", `.ring-width\\:1{--T-ring-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:px", "");
  assertRule("ring-width:2", `.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:+2px", `.ring-width\\:\\+2px{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:1e2px", `.ring-width\\:1e2px{--T-ring-shadow:${OFFSET}, 0 0 0 calc(100px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:2rpx", "");
  assertRule("ring-width:[3px]", `.ring-width\\:\\[3px\\]{--T-ring-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:[calc(1px_*_progress(50%,_0%,_100%))]", `.ring-width\\:\\[calc\\(1px_\\*_progress\\(50\\%\\,_0\\%\\,_100\\%\\)\\)\\]{--T-ring-shadow:${OFFSET}, 0 0 0 calc(calc(1px * progress(50%, 0%, 100%)) + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:$x", `.ring-width\\:\\$x{--T-ring-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule("ring-width:10%", "");
  assertRule("ring-width:-2", "");
  assertRule("ring-width:[10%]", "");
  assertRule("ring-width:[-2px]", "");
  assertRule("ring-length:2", "");

  assertMerge(["ring-width:1", "ring-width:2"], "ring-width:2");
  assertMerge(["ring-width:1!", "ring-width:2"], "ring-width:1!");
  assertMerge(["ring-width:1@hover", "ring-width:2"], "ring-width:1@hover ring-width:2");
  assertMerge(["ring-width:1@hover", "ring-width:2@hover"], "ring-width:2@hover");
});

describe("inset-ring — bare 1px kept; inset-ring: removed (use inset-ring-width:)", () => {
  assertRule("inset-ring", `.inset-ring{--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring:2", "");
  assertRule("inset-ring-width:1", `.inset-ring-width\\:1{--T-inset-ring-shadow:inset 0 0 0 1px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-width:+2px", `.inset-ring-width\\:\\+2px{--T-inset-ring-shadow:inset 0 0 0 2px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-width:1e2px", `.inset-ring-width\\:1e2px{--T-inset-ring-shadow:inset 0 0 0 100px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-width:px", "");
  assertRule("inset-ring-width:[3px]", `.inset-ring-width\\:\\[3px\\]{--T-inset-ring-shadow:inset 0 0 0 3px var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-width:$x", `.inset-ring-width\\:\\$x{--T-inset-ring-shadow:inset 0 0 0 var(--x) var(--T-inset-ring-color, currentColor);${BOX}}`);
  assertRule("inset-ring-color:red-800", ".inset-ring-color\\:red-800{--T-inset-ring-color:var(--color-red-800);}");
  assertRule("inset-ring-color:current", ".inset-ring-color\\:current{--T-inset-ring-color:currentColor;}");
  assertRule("inset-ring-color:$x", ".inset-ring-color\\:\\$x{--T-inset-ring-color:var(--x);}");
  assertRule("inset-ring-width:10%", "");
  assertRule("inset-ring-color:none", "");
  assertRule("inset-ring-color:red/nope", "");
  assertRule("inset-ring-color:[red,_blue]", "");

  assertMerge(["inset-ring", "inset-ring-width:[3px]"], "inset-ring-width:[3px]");
  assertMerge(["inset-ring-width:[3px]", "inset-ring"], "inset-ring");
  assertMerge(["inset-ring-width:[3px]", "inset-ring-width:$x"], "inset-ring-width:$x");
  assertMerge(["inset-ring-color:red-800", "inset-ring-color:blue-800"], "inset-ring-color:blue-800");
  assertMerge(["inset-ring!", "inset-ring-width:[3px]"], "inset-ring!");
  assertMerge(["inset-ring@hover", "inset-ring-width:[3px]"], "inset-ring@hover inset-ring-width:[3px]");
  assertMerge(["inset-ring-width:[3px]@hover", "inset-ring@hover"], "inset-ring@hover");
});

describe("ring-color — full color grammar (--T-ring-color)", () => {
  assertRule("ring-color:blue-800", ".ring-color\\:blue-800{--T-ring-color:var(--color-blue-800);}");
  assertRule("ring-color:red", ".ring-color\\:red{--T-ring-color:red;}");
  assertRule("ring-color:current", ".ring-color\\:current{--T-ring-color:currentColor;}");
  assertRule("ring-color:[#abc]", ".ring-color\\:\\[\\#abc\\]{--T-ring-color:#abc;}");
  assertRule("ring-color:$x", ".ring-color\\:\\$x{--T-ring-color:var(--x);}");
  assertRule("ring-color:red-800/50", ".ring-color\\:red-800\\/50{--T-ring-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("ring-color:none", "");
  assertRule("ring-color:red/nope", "");
  assertRule("ring-color:[none]", "");
  assertRule("ring-color:[red,_blue]", "");

  assertMerge(["ring-color:red-800", "ring-color:blue-800"], "ring-color:blue-800");
  assertMerge(["ring-width:2", "ring-color:blue-800"], "ring-width:2 ring-color:blue-800");
});

describe("ring-offset (width) / ring-offset-color", () => {
  assertRule("ring-offset:1", ".ring-offset\\:1{--T-ring-offset-width:1px;}");
  assertRule("ring-offset:px", "");
  assertRule("ring-offset:2", ".ring-offset\\:2{--T-ring-offset-width:2px;}");
  assertRule("ring-offset:+2px", ".ring-offset\\:\\+2px{--T-ring-offset-width:2px;}");
  assertRule("ring-offset:1e2px", ".ring-offset\\:1e2px{--T-ring-offset-width:100px;}");
  assertRule("ring-offset:[3px]", ".ring-offset\\:\\[3px\\]{--T-ring-offset-width:3px;}");
  assertRule("ring-offset:$x", ".ring-offset\\:\\$x{--T-ring-offset-width:var(--x);}");
  assertRule("ring-offset-color:red-800", ".ring-offset-color\\:red-800{--T-ring-offset-color:var(--color-red-800);}");
  assertRule("ring-offset-color:current", ".ring-offset-color\\:current{--T-ring-offset-color:currentColor;}");
  assertRule("ring-offset-color:$x", ".ring-offset-color\\:\\$x{--T-ring-offset-color:var(--x);}");
  assertRule("ring-offset:10%", "");
  assertRule("ring-offset:-2", "");
  assertRule("ring-offset:[10%]", "");
  assertRule("ring-offset:[-2px]", "");
  assertRule("ring-offset-color:none", "");
  assertRule("ring-offset-color:red/nope", "");
  assertRule("ring-offset-color:[red,_blue]", "");

  assertMerge(["ring-offset:2", "ring-offset:[3px]"], "ring-offset:[3px]");
  assertMerge(["ring-offset-color:red-800", "ring-offset-color:blue-800"], "ring-offset-color:blue-800");
  assertMerge(["ring-offset:2", "ring-offset-color:red-800"], "ring-offset:2 ring-offset-color:red-800");
});

describe("box-shadow composition — layers stack, no overwrite", () => {
  assertRule(["box-shadow:2x", "ring-width:2", "inset-shadow:1x"], `.box-shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.inset-shadow\\:1x{--T-inset-shadow:${INSET_1X};${BOX}}.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
  assertRule(["inset-shadow:1x", "box-shadow-color:red-800"], `.inset-shadow\\:1x{--T-inset-shadow:${INSET_1X};${BOX}}.box-shadow-color\\:red-800{box-shadow-color:var(--color-red-800);}`);
  assertRule(["ring-width:2", "box-shadow-blur:4"], `.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}.box-shadow-blur\\:4{box-shadow-blur:4px;}`);
});

describe("shadow/ring color vars are @property inherits:false (no bleed to children)", () => {
  it("registers --T-shadow-color / --T-inset-shadow-color / --T-text-shadow-color / --T-ring-color with inherits:false", async () => {
    const shadow = (await tester.properties("box-shadow:2x")) ?? "";
    const inset = (await tester.properties("inset-shadow:2x")) ?? "";
    const text = (await tester.properties("text-shadow:2x")) ?? "";
    const ring = (await tester.properties("ring-width:2")) ?? "";
    const insetRing = (await tester.properties("inset-ring")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-inset-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(ring).toContain('@property --T-ring-color{syntax:"*";inherits:false;}');
    expect(insetRing).toContain('@property --T-inset-ring-color{syntax:"*";inherits:false;}');
  });
});
