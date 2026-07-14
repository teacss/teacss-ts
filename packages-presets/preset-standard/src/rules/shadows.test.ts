import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, tester } from "../../tests/testers";
import { presetStandard } from "../index";

const BOX = "box-shadow:var(--T-i-shadow, 0 0 #0000), var(--T-i-boxrim-shadow, 0 0 #0000), var(--T-boxrim-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-boxrim-offset-width, 0px) var(--T-boxrim-offset-color, #fff)";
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

describe("removed inset shadow and boxrim spellings", () => {
  assertRule("inset-shadow:1x", "");
  assertRule("inset-shadow-color:red-800", "");
  assertRule("inset-boxrim", "");
  assertRule("inset-boxrim-width:2", "");
  assertRule("inset-boxrim-color:red-800", "");
  assertRule("inset-ring", "");
  assertRule("inset-ring-width:2", "");
  assertRule("inset-ring-color:red-800", "");
});

describe("removed ring public spellings", () => {
  assertRule("ring", "");
  assertRule("ring:2", "");
  assertRule("ring-width:2", "");
  assertRule("ring-color:red-800", "");
  assertRule("ring-offset:2", "");
  assertRule("ring-offset-color:red-800", "");
  assertRule("i-ring", "");
  assertRule("i-ring:2", "");
  assertRule("i-ring-width:2", "");
  assertRule("i-ring-color:red-800", "");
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

describe("boxrim — bare form removed; use boxrim-width:", () => {
  assertRule("boxrim", "");
  assertRule("boxrim:2", "");
});

describe("boxrim-width (explicit boxrim width — handles [], $var)", () => {
  assertRule("boxrim-width:1", `.boxrim-width\\:1{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:px", "");
  assertRule("boxrim-width:2", `.boxrim-width\\:2{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:+2px", `.boxrim-width\\:\\+2px{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:1e2px", `.boxrim-width\\:1e2px{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(100px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:2rpx", "");
  assertRule("boxrim-width:[3px]", `.boxrim-width\\:\\[3px\\]{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:[calc(1px_*_progress(50%,_0%,_100%))]", `.boxrim-width\\:\\[calc\\(1px_\\*_progress\\(50\\%\\,_0\\%\\,_100\\%\\)\\)\\]{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(calc(1px * progress(50%, 0%, 100%)) + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:$x", `.boxrim-width\\:\\$x{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
  assertRule("boxrim-width:10%", "");
  assertRule("boxrim-width:-2", "");
  assertRule("boxrim-width:[10%]", "");
  assertRule("boxrim-width:[-2px]", "");
  assertRule("boxrim-length:2", "");

  assertMerge(["boxrim-width:1", "boxrim-width:2"], "boxrim-width:2");
  assertMerge(["boxrim-width:1!", "boxrim-width:2"], "boxrim-width:1!");
  assertMerge(["boxrim-width:1@hover", "boxrim-width:2"], "boxrim-width:1@hover boxrim-width:2");
  assertMerge(["boxrim-width:1@hover", "boxrim-width:2@hover"], "boxrim-width:2@hover");
});

describe("i-boxrim — bare form removed; use i-boxrim-width:", () => {
  assertRule("i-boxrim", "");
  assertRule("i-boxrim:2", "");
  assertRule("i-boxrim-width:1", `.i-boxrim-width\\:1{--T-i-boxrim-shadow:inset 0 0 0 1px var(--T-i-boxrim-color, currentColor);${BOX}}`);
  assertRule("i-boxrim-width:+2px", `.i-boxrim-width\\:\\+2px{--T-i-boxrim-shadow:inset 0 0 0 2px var(--T-i-boxrim-color, currentColor);${BOX}}`);
  assertRule("i-boxrim-width:1e2px", `.i-boxrim-width\\:1e2px{--T-i-boxrim-shadow:inset 0 0 0 100px var(--T-i-boxrim-color, currentColor);${BOX}}`);
  assertRule("i-boxrim-width:px", "");
  assertRule("i-boxrim-width:[3px]", `.i-boxrim-width\\:\\[3px\\]{--T-i-boxrim-shadow:inset 0 0 0 3px var(--T-i-boxrim-color, currentColor);${BOX}}`);
  assertRule("i-boxrim-width:$x", `.i-boxrim-width\\:\\$x{--T-i-boxrim-shadow:inset 0 0 0 var(--x) var(--T-i-boxrim-color, currentColor);${BOX}}`);
  assertRule("i-boxrim-color:red-800", ".i-boxrim-color\\:red-800{--T-i-boxrim-color:var(--color-red-800);}");
  assertRule("i-boxrim-color:current", ".i-boxrim-color\\:current{--T-i-boxrim-color:currentColor;}");
  assertRule("i-boxrim-color:$x", ".i-boxrim-color\\:\\$x{--T-i-boxrim-color:var(--x);}");
  assertRule("i-boxrim-width:10%", "");
  assertRule("i-boxrim-color:none", "");
  assertRule("i-boxrim-color:red/nope", "");
  assertRule("i-boxrim-color:[red,_blue]", "");

  assertMerge(["i-boxrim-width:[3px]", "i-boxrim-width:$x"], "i-boxrim-width:$x");
  assertMerge(["i-boxrim-color:red-800", "i-boxrim-color:blue-800"], "i-boxrim-color:blue-800");
  assertMerge(["i-boxrim-width:2!", "i-boxrim-width:[3px]"], "i-boxrim-width:2!");
  assertMerge(["i-boxrim-width:2@hover", "i-boxrim-width:[3px]"], "i-boxrim-width:2@hover i-boxrim-width:[3px]");
  assertMerge(["i-boxrim-width:[3px]@hover", "i-boxrim-width:2@hover"], "i-boxrim-width:2@hover");
});

describe("boxrim-color — full color grammar (--T-boxrim-color)", () => {
  assertRule("boxrim-color:blue-800", ".boxrim-color\\:blue-800{--T-boxrim-color:var(--color-blue-800);}");
  assertRule("boxrim-color:red", ".boxrim-color\\:red{--T-boxrim-color:red;}");
  assertRule("boxrim-color:current", ".boxrim-color\\:current{--T-boxrim-color:currentColor;}");
  assertRule("boxrim-color:[#abc]", ".boxrim-color\\:\\[\\#abc\\]{--T-boxrim-color:#abc;}");
  assertRule("boxrim-color:$x", ".boxrim-color\\:\\$x{--T-boxrim-color:var(--x);}");
  assertRule("boxrim-color:red-800/50", ".boxrim-color\\:red-800\\/50{--T-boxrim-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("boxrim-color:none", "");
  assertRule("boxrim-color:red/nope", "");
  assertRule("boxrim-color:[none]", "");
  assertRule("boxrim-color:[red,_blue]", "");

  assertMerge(["boxrim-color:red-800", "boxrim-color:blue-800"], "boxrim-color:blue-800");
  assertMerge(["boxrim-width:2", "boxrim-color:blue-800"], "boxrim-width:2 boxrim-color:blue-800");
});

describe("boxrim-offset (width) / boxrim-offset-color", () => {
  assertRule("boxrim-offset:1", ".boxrim-offset\\:1{--T-boxrim-offset-width:1px;}");
  assertRule("boxrim-offset:px", "");
  assertRule("boxrim-offset:2", ".boxrim-offset\\:2{--T-boxrim-offset-width:2px;}");
  assertRule("boxrim-offset:+2px", ".boxrim-offset\\:\\+2px{--T-boxrim-offset-width:2px;}");
  assertRule("boxrim-offset:1e2px", ".boxrim-offset\\:1e2px{--T-boxrim-offset-width:100px;}");
  assertRule("boxrim-offset:[3px]", ".boxrim-offset\\:\\[3px\\]{--T-boxrim-offset-width:3px;}");
  assertRule("boxrim-offset:$x", ".boxrim-offset\\:\\$x{--T-boxrim-offset-width:var(--x);}");
  assertRule("boxrim-offset-color:red-800", ".boxrim-offset-color\\:red-800{--T-boxrim-offset-color:var(--color-red-800);}");
  assertRule("boxrim-offset-color:current", ".boxrim-offset-color\\:current{--T-boxrim-offset-color:currentColor;}");
  assertRule("boxrim-offset-color:$x", ".boxrim-offset-color\\:\\$x{--T-boxrim-offset-color:var(--x);}");
  assertRule("boxrim-offset:10%", "");
  assertRule("boxrim-offset:-2", "");
  assertRule("boxrim-offset:[10%]", "");
  assertRule("boxrim-offset:[-2px]", "");
  assertRule("boxrim-offset-color:none", "");
  assertRule("boxrim-offset-color:red/nope", "");
  assertRule("boxrim-offset-color:[red,_blue]", "");

  assertMerge(["boxrim-offset:2", "boxrim-offset:[3px]"], "boxrim-offset:[3px]");
  assertMerge(["boxrim-offset-color:red-800", "boxrim-offset-color:blue-800"], "boxrim-offset-color:blue-800");
  assertMerge(["boxrim-offset:2", "boxrim-offset-color:red-800"], "boxrim-offset:2 boxrim-offset-color:red-800");
});

describe("box-shadow composition — layers stack, no overwrite", () => {
  assertRule(["shadow:2x", "boxrim-width:2", "i-shadow:1x"], `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.i-shadow\\:1x{--T-i-shadow:${INSET_1X};${BOX}}.boxrim-width\\:2{--T-boxrim-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-boxrim-offset-width, 0px)) var(--T-boxrim-color, currentColor);${BOX}}`);
});

describe("shadow/boxrim color vars are @property inherits:false (no bleed to children)", () => {
  it("registers --T-shadow-color / --T-i-shadow-color / --T-text-shadow-color / --T-boxrim-color with inherits:false", async () => {
    const shadow = (await tester.properties("shadow:2x")) ?? "";
    const inset = (await tester.properties("i-shadow:2x")) ?? "";
    const text = (await tester.properties("text-shadow:2x")) ?? "";
    const boxrim = (await tester.properties("boxrim-width:2")) ?? "";
    const iBoxrim = (await tester.properties("i-boxrim-width:2")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-i-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(boxrim).toContain('@property --T-boxrim-color{syntax:"*";inherits:false;}');
    expect(iBoxrim).toContain('@property --T-i-boxrim-color{syntax:"*";inherits:false;}');
  });
});
