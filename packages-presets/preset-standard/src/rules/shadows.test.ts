import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, testerPromise } from "../../tests/testers";
import { presetStandard } from "../index";

const BOX = "box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000);";
const OFFSET = "0 0 0 var(--T-shadow-outline-offset-width, 0px) var(--T-shadow-outline-offset-color, #fff)";
const SHADOW_NONE = "0 0 var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0)))";
const SHADOW_PX = "0 0 0 1px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.06)))";
const SHADOW_1X = "0 1.5px 2px 0 var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.06)))";
const SHADOW_2X =
  "0 0 0 0.5px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.04))),0 1px 1px 0 var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.06))),0 2px 1px -1px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.04))),0 1px 3px 0 var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.04)))";
const SHADOW_6X = "0 12px 60px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.12))),0 16px 64px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.06))),0 16px 36px -20px var(--T-shadow-color, var(--shadow-ambient, rgb(0 0 0 / 0.28)))";
const INSET_NONE = "inset 0 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0))";
const INSET_PX = "inset 0 0 0 1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_1X = "inset 0 1.5px 2px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06))";
const INSET_2X = "inset 0 1px 1px 0 var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 2px 1px -1px var(--T-inset-shadow-color, rgb(0 0 0 / 0.04))";
const INSET_3X = "inset 0 2px 3px -2px var(--T-inset-shadow-color, rgb(0 0 0 / 0.06)),inset 0 3px 12px -4px var(--T-inset-shadow-color, rgb(0 0 0 / 0.08))";
const TEXT_NONE = "0 0 var(--T-text-shadow-color, rgb(0 0 0 / 0))";
const TEXT_1X = "0 1px 0 var(--T-text-shadow-color, rgb(0 0 0 / 0.15))";
const TEXT_2X = "0 1px 1px var(--T-text-shadow-color, rgb(0 0 0 / 0.2))";
const TEXT_5X = "0 1px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 3px 2px var(--T-text-shadow-color, rgb(0 0 0 / 0.1)),0 4px 8px var(--T-text-shadow-color, rgb(0 0 0 / 0.1))";

describe("shadow: (outer-shadow value prefix) — themed key resolves locally so shadow-color can recolor it, behind the mode's ambient color", () => {
  assertRule("shadow:none", `.shadow\\:none{--T-shadow:${SHADOW_NONE};${BOX}}`);
  assertRule("shadow:px", `.shadow\\:px{--T-shadow:${SHADOW_PX};${BOX}}`);
  assertRule("shadow:1x", `.shadow\\:1x{--T-shadow:${SHADOW_1X};${BOX}}`);
  assertRule("shadow:2x", `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}`);
  assertRule("shadow:6x", `.shadow\\:6x{--T-shadow:${SHADOW_6X};${BOX}}`);
  assertRule("shadow:1x/20", "");
  assertRule("shadow:2x/50", "");
  assertRule("shadow:[0_1px_2px_red]", `.shadow\\:\\[0_1px_2px_red\\]{--T-shadow:0 1px 2px red;${BOX}}`);
  assertRule("shadow:[0_8px_18px_rgb(15_23_42_/_0.16)]", `.shadow\\:\\[0_8px_18px_rgb\\(15_23_42_\\/_0\\.16\\)\\]{--T-shadow:0 8px 18px rgb(15 23 42 / 0.16);${BOX}}`);
  assertRule("shadow:[--shadow()]", `.shadow\\:\\[--shadow\\(\\)\\]{--T-shadow:--shadow();${BOX}}`);
  assertRule("shadow:$x", `.shadow\\:\\$x{--T-shadow:var(--x);${BOX}}`);
  assertRule("shadow:inherit", "");
  assertRule("shadow:[inherit]", "");
  assertRule("shadow:red-800", "");

  assertMerge(["shadow:1x", "shadow:2x"], "shadow:2x");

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

    expect(colorless.getLayer("utilities")).toEqual(`.shadow\\:colorless{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, currentColor));${BOX}}`);
    expect(colorHdr.getLayer("utilities")).toEqual(`.shadow\\:colorHdr{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, color-hdr(color(rec2100-linear 0.9 1 0.8) 0, color(rec2100-linear 1.8 2 1.5) 2)));${BOX}}`);
    expect(colorLayers.getLayer("utilities")).toEqual(`.shadow\\:colorLayers{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, color-layers(multiply, red, blue)));${BOX}}`);
    expect(hdr.getLayer("utilities")).toEqual(`.shadow\\:hdr{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, ictcp(50% 0 0)));${BOX}}`);
    expect(leading.getLayer("utilities")).toEqual(`.shadow\\:leading{--T-shadow:var(--T-shadow-color, var(--shadow-ambient, red)) 0 1px 2px;${BOX}}`);
    expect(nested.getLayer("utilities")).toEqual(`.shadow\\:nested{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, color-mix(in oklab, rgb(0 0 0 / 50%) 40%, transparent)));${BOX}}`);
    expect(trailingInset.getLayer("utilities")).toEqual(`.shadow\\:trailingInset{--T-shadow:0 1px 2px var(--T-shadow-color, var(--shadow-ambient, red)) inset;${BOX}}`);
    expect(variableLength.getLayer("utilities")).toEqual(`.shadow\\:variableLength{--T-shadow:var(--shadow-x) 0 2px var(--T-shadow-color, var(--shadow-ambient, red));${BOX}}`);
  });

  it("rejects CSS-wide slot values even when custom theme keys collide", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: {
        shadow: { inherit: ["0 1px 2px red"] },
        insetShadow: { initial: ["inset 0 1px 2px red"] },
        textShadow: { unset: ["0 1px 2px red"] },
      },
    });
    const shadow = await generator.generate("shadow:inherit", { minify: true, preflights: false });
    const inset = await generator.generate("inset-shadow:initial", { minify: true, preflights: false });
    const text = await generator.generate("text-shadow:unset", { minify: true, preflights: false });

    expect(shadow.getLayer("utilities")).toEqual("");
    expect(inset.getLayer("utilities")).toEqual("");
    expect(text.getLayer("utilities")).toEqual(".text-shadow\\:unset{text-shadow:unset;}");
  });

  it("rejects opacity modifiers on shadow values", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: {
        shadow: { warm: ["0 1px 2px red"], warmAlpha: ["0 1px 2px #f008"] },
        insetShadow: { warm: ["inset 0 1px 2px red"] },
        textShadow: { warm: ["0 1px 2px red"] },
      },
    });
    const shadow = await generator.generate("shadow:warm/20", { minify: true, preflights: false });
    const invalidShadow = await generator.generate("shadow:warm/101", { minify: true, preflights: false });
    const shadowWithAlpha = await generator.generate("shadow:warmAlpha/20", { minify: true, preflights: false });
    const inset = await generator.generate("inset-shadow:warm/20", { minify: true, preflights: false });
    const text = await generator.generate("text-shadow:warm/20", { minify: true, preflights: false });

    expect(shadow.getLayer("utilities")).toEqual("");
    expect(invalidShadow.getLayer("utilities")).toEqual("");
    expect(shadowWithAlpha.getLayer("utilities")).toEqual("");
    expect(inset.getLayer("utilities")).toEqual("");
    expect(text.getLayer("utilities")).toEqual("");
  });
});

describe("shadow-color: (color escape)", () => {
  assertRule("shadow-color:red-800", ".shadow-color\\:red-800{--T-shadow-color:var(--color-red-800);}");
  assertRule("shadow-color:current", ".shadow-color\\:current{--T-shadow-color:currentColor;}");
  assertRule("shadow-color:$x", ".shadow-color\\:\\$x{--T-shadow-color:var(--x);}");
  assertRule("shadow-color:red-800/50", ".shadow-color\\:red-800\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");
  assertRule("shadow-color:none", "");
  assertRule("shadow-color:none/50", "");
  assertRule("shadow-color:inherit/50", "");
  // Slot prefixes reject CSS-wide values; box-shadow:/text-shadow: carry them.
  assertRule("shadow-color:inherit", "");
  assertRule("inset-shadow-color:unset", "");
  assertRule("text-shadow-color:inherit", "");
  assertRule("shadow-outline-color:revert", "");
  assertRule("shadow-color:red/nope", "");
  assertRule("shadow-color:red/101", "");
  assertRule("shadow-color:[red,_blue]", "");
  assertRule(["shadow:2x", "shadow-color:red-800/50"], `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.shadow-color\\:red-800\\/50{--T-shadow-color:color-mix(in oklab, var(--color-red-800) 50%, transparent);}`);

  assertMerge(["shadow-color:red-800", "shadow-color:blue-800"], "shadow-color:blue-800");
  assertMerge(["shadow-color:red-800", "shadow-color:[#abc]/30"], "shadow-color:[#abc]/30");
  assertMerge(["shadow:2x", "shadow-color:red-800/50"], "shadow:2x shadow-color:red-800/50");
});

describe("box-shadow: (complete surface escape)", () => {
  assertRule("box-shadow:1x", "");
  assertRule("box-shadow:none", ".box-shadow\\:none{box-shadow:none;}");
  assertRule("box-shadow:none!@hover", ".box-shadow\\:none\\!\\@hover:hover{box-shadow:none !important;}");
  assertRule("box-shadow:[none]", ".box-shadow\\:\\[none\\]{box-shadow:none;}");
  assertRule("box-shadow:[0_1px_2px_red]", ".box-shadow\\:\\[0_1px_2px_red\\]{box-shadow:0 1px 2px red;}");
  assertRule("box-shadow:$value", ".box-shadow\\:\\$value{box-shadow:var(--value);}");
  assertRule("box-shadow:inherit", ".box-shadow\\:inherit{box-shadow:inherit;}");
  assertRule("box-shadow-color:red-800", "");
  assertRule("box-shadow-offset:2", "");
  assertRule("box-shadow-blur:4", "");
  assertRule("box-shadow-spread:2", "");
  assertRule("box-shadow-position:inset", "");

  assertMerge(["shadow:2x", "box-shadow:[none]"], "box-shadow:[none]");
  assertMerge(["box-shadow:[none]", "shadow:2x"], "shadow:2x");
  assertMerge(["inset-shadow:2x", "box-shadow:$value"], "box-shadow:$value");
  assertMerge(["box-shadow:$value", "inset-shadow:2x"], "inset-shadow:2x");
  assertMerge(["shadow-outline-width:2", "box-shadow:inherit"], "box-shadow:inherit");
  assertMerge(["box-shadow:inherit", "shadow-outline-width:2"], "shadow-outline-width:2");
  assertMerge(["inset-shadow-outline-width:2", "box-shadow:[none]"], "box-shadow:[none]");
  assertMerge(["box-shadow:[none]", "inset-shadow-outline-width:2"], "inset-shadow-outline-width:2");

  assertMerge(["shadow:2x", "inset-shadow:2x", "shadow-outline-width:2", "inset-shadow-outline-width:2", "box-shadow:none"], "box-shadow:none");
  assertMerge(["box-shadow:none", "shadow:2x"], "shadow:2x");
  assertMerge(["box-shadow:none", "inset-shadow:2x"], "inset-shadow:2x");
  assertMerge(["box-shadow:none", "shadow-outline-width:2"], "shadow-outline-width:2");
  assertMerge(["box-shadow:none", "inset-shadow-outline-width:2"], "inset-shadow-outline-width:2");
  assertMerge(["shadow:2x!", "box-shadow:none"], "shadow:2x!");
  assertMerge(["box-shadow:none!", "shadow:2x"], "box-shadow:none!");
  assertMerge(["shadow:2x!", "box-shadow:none!"], "box-shadow:none!");
  assertMerge(["box-shadow:none!", "shadow:2x!"], "shadow:2x!");
  assertMerge(["shadow:2x", "box-shadow:none@hover"], "shadow:2x box-shadow:none@hover");
  assertMerge(["shadow:2x@hover", "box-shadow:none@hover"], "box-shadow:none@hover");
});

describe("removed abbreviated inset shadow and shadow-outline spellings", () => {
  assertRule("i-shadow:1x", "");
  assertRule("i-shadow-color:red-800", "");
  assertRule("i-shadow-outline", "");
  assertRule("i-shadow-outline-width:2", "");
  assertRule("i-shadow-outline-color:red-800", "");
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

describe("inset-shadow: (value prefix) — themed key resolves locally; color via inset-shadow-color:", () => {
  assertRule("inset-shadow:none", `.inset-shadow\\:none{--T-inset-shadow:${INSET_NONE};${BOX}}`);
  assertRule("inset-shadow:px", `.inset-shadow\\:px{--T-inset-shadow:${INSET_PX};${BOX}}`);
  assertRule("inset-shadow:1x", `.inset-shadow\\:1x{--T-inset-shadow:${INSET_1X};${BOX}}`);
  assertRule("inset-shadow:2x", `.inset-shadow\\:2x{--T-inset-shadow:${INSET_2X};${BOX}}`);
  assertRule("inset-shadow:3x", `.inset-shadow\\:3x{--T-inset-shadow:${INSET_3X};${BOX}}`);
  assertRule("inset-shadow:[inset_0_2px_4px_red]", `.inset-shadow\\:\\[inset_0_2px_4px_red\\]{--T-inset-shadow:inset 0 2px 4px red;${BOX}}`);
  assertRule("inset-shadow:$x", `.inset-shadow\\:\\$x{--T-inset-shadow:var(--x);${BOX}}`);
  assertRule("inset-shadow:inherit", "");
  assertRule("inset-shadow:[inherit]", "");
  assertRule("inset-shadow:1x/20", "");
  assertRule("inset-shadow:red-800", "");

  assertMerge(["inset-shadow:1x", "inset-shadow:2x"], "inset-shadow:2x");
  assertMerge(["inset-shadow:1x!", "inset-shadow:2x"], "inset-shadow:1x!");
  assertMerge(["inset-shadow:1x@hover", "inset-shadow:2x@hover"], "inset-shadow:2x@hover");

  it("resolves custom values from the insetShadow theme namespace", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], theme: { insetShadow: { soft: ["inset 0 2px 4px #0003"] } } });
    const result = await generator.generate("inset-shadow:soft", { minify: true, preflights: false });

    expect(result.getLayer("utilities")).toEqual(`.inset-shadow\\:soft{--T-inset-shadow:inset 0 2px 4px var(--T-inset-shadow-color, #0003);${BOX}}`);
  });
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
  // Raw escape hatch: the radius sign guard binds theme spellings only.
  assertRule("text-shadow:[0_1px_-2px_red]", ".text-shadow\\:\\[0_1px_-2px_red\\]{text-shadow:0 1px -2px red;}");
  assertRule("text-shadow:[0_1px_2px_-3px_red_inset]", ".text-shadow\\:\\[0_1px_2px_-3px_red_inset\\]{text-shadow:0 1px 2px -3px red inset;}");
  assertRule("text-shadow:$x", ".text-shadow\\:\\$x{text-shadow:var(--x);}");
  assertRule("text-shadow:inherit", ".text-shadow\\:inherit{text-shadow:inherit;}");
  assertRule("text-shadow:2x/30", "");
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
});

describe("inset-shadow-outline — bare form removed; use inset-shadow-outline-width:", () => {
  assertRule("inset-shadow-outline", "");
  assertRule("inset-shadow-outline:2", "");
  assertRule("inset-shadow-outline-width:1", `.inset-shadow-outline-width\\:1{--T-inset-shadow-outline-shadow:inset 0 0 0 1px var(--T-inset-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("inset-shadow-outline-width:+2px", `.inset-shadow-outline-width\\:\\+2px{--T-inset-shadow-outline-shadow:inset 0 0 0 2px var(--T-inset-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("inset-shadow-outline-width:1e2px", `.inset-shadow-outline-width\\:1e2px{--T-inset-shadow-outline-shadow:inset 0 0 0 100px var(--T-inset-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("inset-shadow-outline-width:px", "");
  assertRule("inset-shadow-outline-width:[3px]", `.inset-shadow-outline-width\\:\\[3px\\]{--T-inset-shadow-outline-shadow:inset 0 0 0 3px var(--T-inset-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("inset-shadow-outline-width:$x", `.inset-shadow-outline-width\\:\\$x{--T-inset-shadow-outline-shadow:inset 0 0 0 var(--x) var(--T-inset-shadow-outline-color, currentColor);${BOX}}`);
  assertRule("inset-shadow-outline-color:red-800", ".inset-shadow-outline-color\\:red-800{--T-inset-shadow-outline-color:var(--color-red-800);}");
  assertRule("inset-shadow-outline-color:current", ".inset-shadow-outline-color\\:current{--T-inset-shadow-outline-color:currentColor;}");
  assertRule("inset-shadow-outline-color:$x", ".inset-shadow-outline-color\\:\\$x{--T-inset-shadow-outline-color:var(--x);}");
  assertRule("inset-shadow-outline-width:10%", "");
  assertRule("inset-shadow-outline-color:none", "");
  assertRule("inset-shadow-outline-color:red/nope", "");
  assertRule("inset-shadow-outline-color:[red,_blue]", "");

  assertMerge(["inset-shadow-outline-width:[3px]", "inset-shadow-outline-width:$x"], "inset-shadow-outline-width:$x");
  assertMerge(["inset-shadow-outline-color:red-800", "inset-shadow-outline-color:blue-800"], "inset-shadow-outline-color:blue-800");
  assertMerge(["inset-shadow-outline-width:2!", "inset-shadow-outline-width:[3px]"], "inset-shadow-outline-width:2!");
  assertMerge(["inset-shadow-outline-width:2@hover", "inset-shadow-outline-width:[3px]"], "inset-shadow-outline-width:2@hover inset-shadow-outline-width:[3px]");
  assertMerge(["inset-shadow-outline-width:[3px]@hover", "inset-shadow-outline-width:2@hover"], "inset-shadow-outline-width:2@hover");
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
    ["shadow:2x", "shadow-outline-width:2", "inset-shadow:1x"],
    `.shadow\\:2x{--T-shadow:${SHADOW_2X};${BOX}}.inset-shadow\\:1x{--T-inset-shadow:${INSET_1X};${BOX}}.shadow-outline-width\\:2{--T-shadow-outline-shadow:${OFFSET}, 0 0 0 calc(2px + var(--T-shadow-outline-offset-width, 0px)) var(--T-shadow-outline-color, currentColor);${BOX}}`,
  );
});

describe("shadow composition vars are @property inherits:false (no bleed to children)", () => {
  it("registers --T-shadow-color / --T-inset-shadow-color / --T-text-shadow-color / --T-shadow-outline-color with inherits:false", async () => {
    const shadow = (await (await testerPromise).properties("shadow:2x")) ?? "";
    const inset = (await (await testerPromise).properties("inset-shadow:2x")) ?? "";
    const text = (await (await testerPromise).properties("text-shadow:2x")) ?? "";
    const shadowOutline = (await (await testerPromise).properties("shadow-outline-width:2")) ?? "";
    const insetShadowOutline = (await (await testerPromise).properties("inset-shadow-outline-width:2")) ?? "";
    expect(shadow).toContain('@property --T-shadow-color{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-inset-shadow-color{syntax:"*";inherits:false;}');
    expect(text).toContain('@property --T-text-shadow-color{syntax:"*";inherits:false;}');
    expect(shadowOutline).toContain('@property --T-shadow-outline-color{syntax:"*";inherits:false;}');
    expect(insetShadowOutline).toContain('@property --T-inset-shadow-outline-color{syntax:"*";inherits:false;}');
  });

  it("registers composed box-shadow layer vars with inherits:false", async () => {
    const shadow = (await (await testerPromise).properties("shadow:2x")) ?? "";
    const inset = (await (await testerPromise).properties("inset-shadow:2x")) ?? "";
    const shadowOutline = (await (await testerPromise).properties("shadow-outline-width:2")) ?? "";
    const insetShadowOutline = (await (await testerPromise).properties("inset-shadow-outline-width:2")) ?? "";

    expect(shadow).toContain('@property --T-shadow{syntax:"*";inherits:false;}');
    expect(inset).toContain('@property --T-inset-shadow{syntax:"*";inherits:false;}');
    expect(shadowOutline).toContain('@property --T-shadow-outline-shadow{syntax:"*";inherits:false;}');
    expect(insetShadowOutline).toContain('@property --T-inset-shadow-outline-shadow{syntax:"*";inherits:false;}');
  });
});
