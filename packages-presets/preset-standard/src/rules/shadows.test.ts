import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, tester } from "../../tests/testers";
import { presetStandard } from "../index";

const BOX = "box-shadow:var(--T-i-shadow, 0 0 #0000), var(--T-i-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff)";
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

describe("removed inset shadow and shadow-outline spellings", () => {
  assertRule("inset-shadow:1x", "");
  assertRule("inset-shadow-color:red-800", "");
  assertRule("inset-shadow-outline", "");
  assertRule("inset-shadow-outline-width:2", "");
  assertRule("inset-shadow-outline-color:red-800", "");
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

describe("removed boxrim public spellings", () => {
  assertRule("inset-boxrim", "");
  assertRule("inset-boxrim-width:2", "");
  assertRule("inset-boxrim-color:red-800", "");
  assertRule("boxrim", "");
  assertRule("boxrim:2", "");
  assertRule("boxrim-width:2", "");
  assertRule("boxrim-color:red-800", "");
  assertRule("boxrim-offset:2", "");
  assertRule("boxrim-offset-color:red-800", "");
  assertRule("i-boxrim", "");
  assertRule("i-boxrim:2", "");
  assertRule("i-boxrim-width:2", "");
  assertRule("i-boxrim-color:red-800", "");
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

describe("shadow-outline — bare form removed; use shadow-outline-width:", () => {
  assertRule("shadow-outline", "");
  assertRule("shadow-outline:2", "");
});

describe("shadow-outline-width (explicit shadow-outline width — handles [], $var)", () => {
  assertRule("shadow-outline-width:1", `.shadow-outline-width\\:1{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(1px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("shadow-outline-width:px", "");
  assertRule("shadow-outline-width:2", `.shadow-outline-width\\:2{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("shadow-outline-width:+2px", `.shadow-outline-width\\:\\+2px{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("shadow-outline-width:1e2px", `.shadow-outline-width\\:1e2px{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(100px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("shadow-outline-width:2rpx", "");
  assertRule("shadow-outline-width:[3px]", `.shadow-outline-width\\:\\[3px\\]{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(3px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule(
    "shadow-outline-width:[calc(1px_*_progress(50%,_0%,_100%))]",
    `.shadow-outline-width\\:\\[calc\\(1px_\\*_progress\\(50\\%\\,_0\\%\\,_100\\%\\)\\)\\]{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(calc(1px * progress(50%, 0%, 100%)) + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`,
  );
  assertRule("shadow-outline-width:$x", `.shadow-outline-width\\:\\$x{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(var(--x) + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("shadow-outline-width:10%", "");
  assertRule("shadow-outline-width:-2", "");
  assertRule("shadow-outline-width:[10%]", "");
  assertRule("shadow-outline-width:[-2px]", "");
  assertRule("shadow-outline-length:2", "");

  assertMerge(["shadow-outline-width:1", "shadow-outline-width:2"], "shadow-outline-width:2");
  assertMerge(["shadow-outline-width:1!", "shadow-outline-width:2"], "shadow-outline-width:1!");
  assertMerge(["shadow-outline-width:1@hover", "shadow-outline-width:2"], "shadow-outline-width:1@hover shadow-outline-width:2");
  assertMerge(["shadow-outline-width:1@hover", "shadow-outline-width:2@hover"], "shadow-outline-width:2@hover");
});

describe("i-shadow-outline — bare form removed; use i-shadow-outline-width:", () => {
  assertRule("i-shadow-outline", "");
  assertRule("i-shadow-outline:2", "");
  assertRule("i-shadow-outline-width:1", `.i-shadow-outline-width\\:1{--T-i-shadow-outline-shadow:inset 0 0 0 1px var(--T-i-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("i-shadow-outline-width:+2px", `.i-shadow-outline-width\\:\\+2px{--T-i-shadow-outline-shadow:inset 0 0 0 2px var(--T-i-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("i-shadow-outline-width:1e2px", `.i-shadow-outline-width\\:1e2px{--T-i-shadow-outline-shadow:inset 0 0 0 100px var(--T-i-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("i-shadow-outline-width:px", "");
  assertRule("i-shadow-outline-width:[3px]", `.i-shadow-outline-width\\:\\[3px\\]{--T-i-shadow-outline-shadow:inset 0 0 0 3px var(--T-i-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("i-shadow-outline-width:$x", `.i-shadow-outline-width\\:\\$x{--T-i-shadow-outline-shadow:inset 0 0 0 var(--x) var(--T-i-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("i-shadow-outline-color:red-800", ".i-shadow-outline-color\\:red-800{--T-i-shadow-outline-color:var(--color-red-800);}");
  assertRule("i-shadow-outline-color:current", ".i-shadow-outline-color\\:current{--T-i-shadow-outline-color:currentColor;}");
  assertRule("i-shadow-outline-color:$x", ".i-shadow-outline-color\\:\\$x{--T-i-shadow-outline-color:var(--x);}");
  assertRule("i-shadow-outline-width:10%", "");
  assertRule("i-shadow-outline-color:none", "");
  assertRule("i-shadow-outline-color:red/nope", "");
  assertRule("i-shadow-outline-color:[red,_blue]", "");

  assertMerge(["i-shadow-outline-width:[3px]", "i-shadow-outline-width:$x"], "i-shadow-outline-width:$x");
  assertMerge(["i-shadow-outline-color:red-800", "i-shadow-outline-color:blue-800"], "i-shadow-outline-color:blue-800");
  assertMerge(["i-shadow-outline-width:2!", "i-shadow-outline-width:[3px]"], "i-shadow-outline-width:2!");
  assertMerge(["i-shadow-outline-width:2@hover", "i-shadow-outline-width:[3px]"], "i-shadow-outline-width:2@hover i-shadow-outline-width:[3px]");
  assertMerge(["i-shadow-outline-width:[3px]@hover", "i-shadow-outline-width:2@hover"], "i-shadow-outline-width:2@hover");
});

describe("shadow-outline-color — full color grammar (--T-shadow-outline-color)", () => {
  assertRule("shadow-outline-color:blue-800", ".shadow-outline-color\\:blue-800{--T-shadow-outline-color:var(--color-blue-800);}");
  assertRule("shadow-outline-color:red", ".shadow-outline-color\\:red{--T-shadow-outline-color:red;}");
  assertRule("shadow-outline-color:current", ".shadow-outline-color\\:current{--T-shadow-outline-color:currentColor;}");
  assertRule("shadow-outline-color:[#abc]", ".shadow-outline-color\\:\\[\\#abc\\]{--T-shadow-outline-color:#abc;}");
  assertRule("shadow-outline-color:$x", ".shadow-outline-color\\:\\$x{--T-shadow-outline-color:var(--x);}");
  assertRule("shadow-outline-color:red-800/50", ".shadow-outline-color\\:red-800\\/50{--T-shadow-outline-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("shadow-outline-color:none", "");
  assertRule("shadow-outline-color:red/nope", "");
  assertRule("shadow-outline-color:[none]", "");
  assertRule("shadow-outline-color:[red,_blue]", "");

  assertMerge(["shadow-outline-color:red-800", "shadow-outline-color:blue-800"], "shadow-outline-color:blue-800");
  assertMerge(["shadow-outline-width:2", "shadow-outline-color:blue-800"], "shadow-outline-width:2 shadow-outline-color:blue-800");
});

describe("shadow-outline-offset (width) / shadow-outline-offset-color", () => {
  assertRule("shadow-outline-offset:1", ".shadow-outline-offset\\:1{--T-shadow-outline-offset-width:1px;}");
  assertRule("shadow-outline-offset:px", "");
  assertRule("shadow-outline-offset:2", ".shadow-outline-offset\\:2{--T-shadow-outline-offset-width:2px;}");
  assertRule("shadow-outline-offset:+2px", ".shadow-outline-offset\\:\\+2px{--T-shadow-outline-offset-width:2px;}");
  assertRule("shadow-outline-offset:1e2px", ".shadow-outline-offset\\:1e2px{--T-shadow-outline-offset-width:100px;}");
  assertRule("shadow-outline-offset:[3px]", ".shadow-outline-offset\\:\\[3px\\]{--T-shadow-outline-offset-width:3px;}");
  assertRule("shadow-outline-offset:$x", ".shadow-outline-offset\\:\\$x{--T-shadow-outline-offset-width:var(--x);}");
  assertRule("shadow-outline-offset-color:red-800", ".shadow-outline-offset-color\\:red-800{--T-shadow-outline-offset-color:var(--color-red-800);}");
  assertRule("shadow-outline-offset-color:current", ".shadow-outline-offset-color\\:current{--T-shadow-outline-offset-color:currentColor;}");
  assertRule("shadow-outline-offset-color:$x", ".shadow-outline-offset-color\\:\\$x{--T-shadow-outline-offset-color:var(--x);}");
  assertRule("shadow-outline-offset:10%", "");
  assertRule("shadow-outline-offset:-2", "");
  assertRule("shadow-outline-offset:[10%]", "");
  assertRule("shadow-outline-offset:[-2px]", "");
  assertRule("shadow-outline-offset-color:none", "");
  assertRule("shadow-outline-offset-color:red/nope", "");
  assertRule("shadow-outline-offset-color:[red,_blue]", "");

  assertMerge(["shadow-outline-offset:2", "shadow-outline-offset:[3px]"], "shadow-outline-offset:[3px]");
  assertMerge(["shadow-outline-offset-color:red-800", "shadow-outline-offset-color:blue-800"], "shadow-outline-offset-color:blue-800");
  assertMerge(["shadow-outline-offset:2", "shadow-outline-offset-color:red-800"], "shadow-outline-offset:2 shadow-outline-offset-color:red-800");
});

describe("box-shadow composition — layers stack, no overwrite", () => {
  assertRule(
    ["shadow:2x", "shadow-outline-width:2", "i-shadow:1x"],
    `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.i-shadow\\:1x{--T-i-shadow:${INSET_1X};${BOX}}.shadow-outline-width\\:2{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`,
  );
});

describe("shadow/shadow-outline color vars are @property inherits:false (no bleed to children)", () => {
  it("registers --T-shadow-color / --T-i-shadow-color / --T-text-shadow-color / --T-shadow-outline-color with inherits:false", async () => {
    const shadow = (await tester.properties("shadow:2x")) ?? "";
    const inset = (await tester.properties("i-shadow:2x")) ?? "";
    const text = (await tester.properties("text-shadow:2x")) ?? "";
    const shadowOutline = (await tester.properties("shadow-outline-width:2")) ?? "";
    const iShadowOutline = (await tester.properties("i-shadow-outline-width:2")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-i-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(shadowOutline).toContain('@property --T-shadow-outline-color{syntax:"*";inherits:false;}');
    expect(iShadowOutline).toContain('@property --T-i-shadow-outline-color{syntax:"*";inherits:false;}');
  });
});
