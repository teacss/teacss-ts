import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, tester } from "../../tests/testers";
import { presetStandard } from "../index";

const BOX = "box-shadow:var(--T-i-shadow, 0 0 #0000), var(--T-i-ring-shadow, 0 0 #0000), var(--T-ring-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-ring-offset-width, 0px) var(--T-ring-offset-color, #fff)";
const SHADOW_NONE = "0 0 var(--T-shadow-color, rgb(0 0 0 / 0))";
const SHADOW_PX = "0 0 0 1px var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const SHADOW_1X = "0 1.5px 2px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06))";
const SHADOW_2X = "0 0 0 0.5px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 1px 0 var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 2px 1px -1px var(--T-shadow-color, rgb(0 0 0 / 0.04)),0 1px 3px 0 var(--T-shadow-color, rgb(0 0 0 / 0.04))";
const SHADOW_6X = "0 12px 60px var(--T-shadow-color, rgb(0 0 0 / 0.12)),0 16px 64px var(--T-shadow-color, rgb(0 0 0 / 0.06)),0 16px 36px -20px var(--T-shadow-color, rgb(0 0 0 / 0.28))";
const INSET_NONE = "inset 0 0 var(--T-i-shadow-color, rgb(0 0 0 / 0))";
const INSET_PX = "inset 0 0 0 1px var(--T-i-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_1X = "inset 0 1.5px 2px 0 var(--T-i-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_2X = "inset 0 1px 1px 0 var(--T-i-shadow-color, rgb(0 0 0 / 0.06)),inset 0 2px 1px -1px var(--T-i-shadow-color, rgb(0 0 0 / 0.04))";
const INSET_3X = "inset 0 2px 3px -2px var(--T-i-shadow-color, rgb(0 0 0 / 0.06)),inset 0 3px 12px -4px var(--T-i-shadow-color, rgb(0 0 0 / 0.08))";
const TEXT_NONE = "0 0 var(--T-text-shadow-color, rgb(0 0 0 / 0))";
const TEXT_1X = "0 1px 0 var(--T-text-shadow-color, rgb(0 0 0 / 0.15))";
const TEXT_2X = "0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.2))";
const TEXT_5X = "0 1px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 3px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 4px 8px var(--T-text-shadow-color, rgb(0 0 0 / 0.1))";

describe("shadow: (outer-shadow value prefix) — themed key resolves locally so shadow-color can recolor it", () => {
  assertRule("shadow:none", `.shadow\\:none{--T-shadow:${SHADOW_NONE};${BOX}}`);
  assertRule("shadow:px", `.shadow\\:px{--T-shadow:${SHADOW_PX};${BOX}}`);
  assertRule("shadow:1x", `.shadow\\:1x{--T-shadow:${SHADOW_1X};${BOX}}`);
  assertRule("shadow:2x", `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}`);
  assertRule("shadow:6x", `.shadow\\:6x{--T-shadow:${SHADOW_6X};${BOX}}`);
  assertRule("shadow:1x/20", `.shadow\\:1x\\/20{--T-shadow:${SHADOW_1X};${BOX}--T-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  assertRule("shadow:2x/50", `.shadow\\:2x\\/50{--T-shadow:${SHADOW_2X};${BOX}--T-shadow-color:color-mix(in oklab, #000 50%, transparent);}`);
  assertRule("shadow:[0_1px_2px_red]", `.shadow\\:\\[0_1px_2px_red\\]{--T-shadow:0 1px 2px red;${BOX}}`);
  assertRule("shadow:[--shadow()]", `.shadow\\:\\[--shadow\\(\\)\\]{--T-shadow:--shadow();${BOX}}`);
  assertRule("shadow:$x", `.shadow\\:\\$x{--T-shadow:var(--x);${BOX}}`);
  assertRule("shadow:inherit", ".shadow\\:inherit{box-shadow:inherit;}");
  assertRule("shadow:red-800", "");

  assertMerge(["shadow:1x", "shadow:2x"], "shadow:2x");
  assertMerge(["shadow:1x!", "shadow:2x"], "shadow:1x!");
  assertMerge(["shadow:1x@hover", "shadow:2x"], "shadow:1x@hover shadow:2x");
  assertMerge(["shadow:1x@hover", "shadow:2x@hover"], "shadow:2x@hover");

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
    const colorless = await generator.generate("shadow:colorless", { minify: true, preflights: false });
    const colorHdr = await generator.generate("shadow:colorHdr", { minify: true, preflights: false });
    const colorLayers = await generator.generate("shadow:colorLayers", { minify: true, preflights: false });
    const hdr = await generator.generate("shadow:hdr", { minify: true, preflights: false });
    const leading = await generator.generate("shadow:leading", { minify: true, preflights: false });
    const nested = await generator.generate("shadow:nested", { minify: true, preflights: false });
    const trailingInset = await generator.generate("shadow:trailingInset", { minify: true, preflights: false });
    const variableLength = await generator.generate("shadow:variableLength", { minify: true, preflights: false });

    expect(colorless.getLayer("utilities")).toEqual(`.shadow\\:colorless{--T-shadow:0 1px 2px var(--T-shadow-color, currentColor);${BOX}}`);
    expect(colorHdr.getLayer("utilities")).toEqual(`.shadow\\:colorHdr{--T-shadow:0 1px 2px var(--T-shadow-color, color-hdr(color(rec2100-linear 0.9 1 0.8) 0, color(rec2100-linear 1.8 2 1.5) 2));${BOX}}`);
    expect(colorLayers.getLayer("utilities")).toEqual(`.shadow\\:colorLayers{--T-shadow:0 1px 2px var(--T-shadow-color, color-layers(multiply, red, blue));${BOX}}`);
    expect(hdr.getLayer("utilities")).toEqual(`.shadow\\:hdr{--T-shadow:0 1px 2px var(--T-shadow-color, ictcp(50% 0 0));${BOX}}`);
    expect(leading.getLayer("utilities")).toEqual(`.shadow\\:leading{--T-shadow:var(--T-shadow-color, red) 0 1px 2px;${BOX}}`);
    expect(nested.getLayer("utilities")).toEqual(`.shadow\\:nested{--T-shadow:0 1px 2px var(--T-shadow-color, color-mix(in oklab, rgb(0 0 0 / 50%) 40%, transparent));${BOX}}`);
    expect(trailingInset.getLayer("utilities")).toEqual(`.shadow\\:trailingInset{--T-shadow:0 1px 2px var(--T-shadow-color, red) inset;${BOX}}`);
    expect(variableLength.getLayer("utilities")).toEqual(`.shadow\\:variableLength{--T-shadow:var(--shadow-x) 0 2px var(--T-shadow-color, red);${BOX}}`);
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
  assertRule(["shadow:2x", "shadow-color:red-800/50"], `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.shadow-color\\:red-800\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);

  assertMerge(["shadow-color:red-800", "shadow-color:blue-800"], "shadow-color:blue-800");
  assertMerge(["shadow:2x", "shadow-color:red-800/50"], "shadow:2x shadow-color:red-800/50");
});

describe("planned CSS Borders 4 box-shadow shorthand and longhands", () => {
  assertRule("box-shadow:1x", "");
  assertRule("box-shadow-color:red-800", "");
  assertRule("box-shadow-offset:2", "");
  assertRule("box-shadow-blur:4", "");
  assertRule("box-shadow-spread:2", "");
  assertRule("box-shadow-position:inset", "");
});

describe("removed inset shadow and ring spellings", () => {
  assertRule("inset-shadow:1x", "");
  assertRule("inset-shadow-color:red-800", "");
  assertRule("inset-ring", "");
  assertRule("inset-ring-width:2", "");
  assertRule("inset-ring-color:red-800", "");
});

describe("i-shadow: (value prefix) — themed key resolves locally; color via i-shadow-color:", () => {
  assertRule("i-shadow:none", `.i-shadow\\:none{--T-i-shadow:${INSET_NONE};${BOX}}`);
  assertRule("i-shadow:px", `.i-shadow\\:px{--T-i-shadow:${INSET_PX};${BOX}}`);
  assertRule("i-shadow:1x", `.i-shadow\\:1x{--T-i-shadow:${INSET_1X};${BOX}}`);
  assertRule("i-shadow:2x", `.i-shadow\\:2x{--T-i-shadow:${INSET_2X};${BOX}}`);
  assertRule("i-shadow:3x", `.i-shadow\\:3x{--T-i-shadow:${INSET_3X};${BOX}}`);
  assertRule("i-shadow:[inset_0_2px_4px_red]", `.i-shadow\\:\\[inset_0_2px_4px_red\\]{--T-i-shadow:inset 0 2px 4px red;${BOX}}`);
  assertRule("i-shadow:$x", `.i-shadow\\:\\$x{--T-i-shadow:var(--x);${BOX}}`);
  assertRule("i-shadow:inherit", ".i-shadow\\:inherit{box-shadow:inherit;}");
  assertRule("i-shadow:1x/20", `.i-shadow\\:1x\\/20{--T-i-shadow:${INSET_1X};${BOX}--T-i-shadow-color:color-mix(in oklab, #000 20%, transparent);}`);
  assertRule("i-shadow:red-800", "");

  assertMerge(["i-shadow:1x", "i-shadow:2x"], "i-shadow:2x");
  assertMerge(["i-shadow:1x!", "i-shadow:2x"], "i-shadow:1x!");
  assertMerge(["i-shadow:1x@hover", "i-shadow:2x@hover"], "i-shadow:2x@hover");

  it("resolves custom values from the iShadow theme namespace", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], theme: { iShadow: { soft: ["inset 0 2px 4px #0003"] } } });
    const result = await generator.generate("i-shadow:soft", { minify: true, preflights: false });

    expect(result.getLayer("utilities")).toEqual(`.i-shadow\\:soft{--T-i-shadow:inset 0 2px 4px var(--T-i-shadow-color, #0003);${BOX}}`);
  });
});

describe("i-shadow-color: (new color prefix) → --T-i-shadow-color", () => {
  assertRule("i-shadow-color:red-800", ".i-shadow-color\\:red-800{--T-i-shadow-color:var(--color-red-800);}");
  assertRule("i-shadow-color:current", ".i-shadow-color\\:current{--T-i-shadow-color:currentColor;}");
  assertRule("i-shadow-color:$x", ".i-shadow-color\\:\\$x{--T-i-shadow-color:var(--x);}");
  assertRule("i-shadow-color:red-800/50", ".i-shadow-color\\:red-800\\/50{--T-i-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("i-shadow-color:none", "");
  assertRule("i-shadow-color:red/nope", "");
  assertRule("i-shadow-color:[red,_blue]", "");

  assertMerge(["i-shadow-color:red-800", "i-shadow-color:blue-800"], "i-shadow-color:blue-800");
  assertMerge(["i-shadow:2x", "i-shadow-color:red-800/50"], "i-shadow:2x i-shadow-color:red-800/50");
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

describe("i-ring — bare 1px kept; i-ring: removed (use i-ring-width:)", () => {
  assertRule("i-ring", `.i-ring{--T-i-ring-shadow:inset 0 0 0 1px var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring:2", "");
  assertRule("i-ring-width:1", `.i-ring-width\\:1{--T-i-ring-shadow:inset 0 0 0 1px var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring-width:+2px", `.i-ring-width\\:\\+2px{--T-i-ring-shadow:inset 0 0 0 2px var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring-width:1e2px", `.i-ring-width\\:1e2px{--T-i-ring-shadow:inset 0 0 0 100px var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring-width:px", "");
  assertRule("i-ring-width:[3px]", `.i-ring-width\\:\\[3px\\]{--T-i-ring-shadow:inset 0 0 0 3px var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring-width:$x", `.i-ring-width\\:\\$x{--T-i-ring-shadow:inset 0 0 0 var(--x) var(--T-i-ring-color, currentColor);${BOX}}`);
  assertRule("i-ring-color:red-800", ".i-ring-color\\:red-800{--T-i-ring-color:var(--color-red-800);}");
  assertRule("i-ring-color:current", ".i-ring-color\\:current{--T-i-ring-color:currentColor;}");
  assertRule("i-ring-color:$x", ".i-ring-color\\:\\$x{--T-i-ring-color:var(--x);}");
  assertRule("i-ring-width:10%", "");
  assertRule("i-ring-color:none", "");
  assertRule("i-ring-color:red/nope", "");
  assertRule("i-ring-color:[red,_blue]", "");

  assertMerge(["i-ring", "i-ring-width:[3px]"], "i-ring-width:[3px]");
  assertMerge(["i-ring-width:[3px]", "i-ring"], "i-ring");
  assertMerge(["i-ring-width:[3px]", "i-ring-width:$x"], "i-ring-width:$x");
  assertMerge(["i-ring-color:red-800", "i-ring-color:blue-800"], "i-ring-color:blue-800");
  assertMerge(["i-ring!", "i-ring-width:[3px]"], "i-ring!");
  assertMerge(["i-ring@hover", "i-ring-width:[3px]"], "i-ring@hover i-ring-width:[3px]");
  assertMerge(["i-ring-width:[3px]@hover", "i-ring@hover"], "i-ring@hover");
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
  assertRule(["shadow:2x", "ring-width:2", "i-shadow:1x"], `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.i-shadow\\:1x{--T-i-shadow:${INSET_1X};${BOX}}.ring-width\\:2{--T-ring-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-ring-offset-width, 0px)) var(--T-ring-color, currentColor);${BOX}}`);
});

describe("shadow/ring color vars are @property inherits:false (no bleed to children)", () => {
  it("registers --T-shadow-color / --T-i-shadow-color / --T-text-shadow-color / --T-ring-color with inherits:false", async () => {
    const shadow = (await tester.properties("shadow:2x")) ?? "";
    const inset = (await tester.properties("i-shadow:2x")) ?? "";
    const text = (await tester.properties("text-shadow:2x")) ?? "";
    const ring = (await tester.properties("ring-width:2")) ?? "";
    const iRing = (await tester.properties("i-ring")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-i-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(ring).toContain('@property --T-ring-color{syntax:"*";inherits:false;}');
    expect(iRing).toContain('@property --T-i-ring-color{syntax:"*";inherits:false;}');
  });
});
