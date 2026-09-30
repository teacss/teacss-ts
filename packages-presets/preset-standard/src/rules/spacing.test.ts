import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { createTester } from "../../tests/tester";
import { assertMatched, assertMerge, assertProperties, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("padding spacing rules", () => {
  assertRule("p:1x", ".p\\:1x{padding:var(--spacing-1x);}");
  assertRule("p:2x", ".p\\:2x{padding:var(--spacing-2x);}");
  assertRule("p:3x", ".p\\:3x{padding:var(--spacing-3x);}");
  assertRule("p:4x", ".p\\:4x{padding:var(--spacing-4x);}");
  assertRule("p:5x", ".p\\:5x{padding:var(--spacing-5x);}");
  assertRule("p:6x", ".p\\:6x{padding:var(--spacing-6x);}");
  assertRule("p:7x", ".p\\:7x{padding:var(--spacing-7x);}");
  assertRule("p:8x", ".p\\:8x{padding:var(--spacing-8x);}");
  assertRule("p:9x", ".p\\:9x{padding:var(--spacing-9x);}");
  assertRule("p:0", ".p\\:0{padding:0;}");
  assertRule("p:0.5", ".p\\:0\\.5{padding:calc(var(--spacing) * 0.5);}");
  assertRule("p:1/2", ".p\\:1\\/2{padding:50%;}");
  assertRule("p:full", "");
  assertRule("p:10", ".p\\:10{padding:calc(var(--spacing) * 10);}");
  assertRule("p:10px", ".p\\:10px{padding:10px;}");
  assertRule("p:10pt", ".p\\:10pt{padding:10pt;}");
  assertRule("p:10pc", ".p\\:10pc{padding:10pc;}");
  assertRule("p:10in", ".p\\:10in{padding:10in;}");
  assertRule("p:10cm", ".p\\:10cm{padding:10cm;}");
  assertRule("p:10mm", ".p\\:10mm{padding:10mm;}");
  assertRule("p:10q", ".p\\:10q{padding:10q;}");
  assertRule("p:10rpx", ".p\\:10rpx{padding:10rpx;}");
  assertRule("p:10%", ".p\\:10\\%{padding:10%;}");
  assertRule("p:10em", ".p\\:10em{padding:10em;}");
  assertRule("p:10rem", ".p\\:10rem{padding:10rem;}");
  assertRule("p:10ex", ".p\\:10ex{padding:10ex;}");
  assertRule("p:10rex", ".p\\:10rex{padding:10rex;}");
  assertRule("p:10ch", ".p\\:10ch{padding:10ch;}");
  assertRule("p:10rch", ".p\\:10rch{padding:10rch;}");
  assertRule("p:10cap", ".p\\:10cap{padding:10cap;}");
  assertRule("p:10rcap", ".p\\:10rcap{padding:10rcap;}");
  assertRule("p:10ic", ".p\\:10ic{padding:10ic;}");
  assertRule("p:10ric", ".p\\:10ric{padding:10ric;}");
  assertRule("p:10lh", ".p\\:10lh{padding:10lh;}");
  assertRule("p:10rlh", ".p\\:10rlh{padding:10rlh;}");
  assertRule("p:10vw", ".p\\:10vw{padding:10vw;}");
  assertRule("p:10vh", ".p\\:10vh{padding:10vh;}");
  assertRule("p:10vi", ".p\\:10vi{padding:10vi;}");
  assertRule("p:10vb", ".p\\:10vb{padding:10vb;}");
  assertRule("p:10vmin", ".p\\:10vmin{padding:10vmin;}");
  assertRule("p:10vmax", ".p\\:10vmax{padding:10vmax;}");
  assertRule("p:10svw", ".p\\:10svw{padding:10svw;}");
  assertRule("p:10svh", ".p\\:10svh{padding:10svh;}");
  assertRule("p:10svi", ".p\\:10svi{padding:10svi;}");
  assertRule("p:10svb", ".p\\:10svb{padding:10svb;}");
  assertRule("p:10svmin", ".p\\:10svmin{padding:10svmin;}");
  assertRule("p:10svmax", ".p\\:10svmax{padding:10svmax;}");
  assertRule("p:10lvw", ".p\\:10lvw{padding:10lvw;}");
  assertRule("p:10lvh", ".p\\:10lvh{padding:10lvh;}");
  assertRule("p:10lvi", ".p\\:10lvi{padding:10lvi;}");
  assertRule("p:10lvb", ".p\\:10lvb{padding:10lvb;}");
  assertRule("p:10lvmin", ".p\\:10lvmin{padding:10lvmin;}");
  assertRule("p:10lvmax", ".p\\:10lvmax{padding:10lvmax;}");
  assertRule("p:10dvw", ".p\\:10dvw{padding:10dvw;}");
  assertRule("p:10dvh", ".p\\:10dvh{padding:10dvh;}");
  assertRule("p:10dvi", ".p\\:10dvi{padding:10dvi;}");
  assertRule("p:10dvb", ".p\\:10dvb{padding:10dvb;}");
  assertRule("p:10dvmin", ".p\\:10dvmin{padding:10dvmin;}");
  assertRule("p:10dvmax", ".p\\:10dvmax{padding:10dvmax;}");
  assertRule("p:10cqw", ".p\\:10cqw{padding:10cqw;}");
  assertRule("p:10cqh", ".p\\:10cqh{padding:10cqh;}");
  assertRule("p:10cqi", ".p\\:10cqi{padding:10cqi;}");
  assertRule("p:10cqb", ".p\\:10cqb{padding:10cqb;}");
  assertRule("p:10cqmin", ".p\\:10cqmin{padding:10cqmin;}");
  assertRule("p:10cqmax", ".p\\:10cqmax{padding:10cqmax;}");
  assertRule("p:[--my-var]", ".p\\:\\[--my-var\\]{padding:var(--my-var);}");
  assertRule("p:[2px_4px]", ".p\\:\\[2px_4px\\]{padding:2px 4px;}");
  assertRule("p:[1px_2px_3px]", ".p\\:\\[1px_2px_3px\\]{padding:1px 2px 3px;}");
  assertRule("p:[1px_2px_3px_4px]", ".p\\:\\[1px_2px_3px_4px\\]{padding:1px 2px 3px 4px;}");
  assertRule("p:[1px_2px_3px_4px_5px]", "");
  assertRule("p:[calc(1rem_+_2px)]", ".p\\:\\[calc\\(1rem_\\+_2px\\)\\]{padding:calc(1rem + 2px);}");
  assertRule("p:$value", ".p\\:\\$value{padding:var(--value);}");
  assertRule("p:$x|2px", ".p\\:\\$x\\|2px{padding:var(--x, 2px);}");
  assertRule("p:a", "");
  assertRule("p:auto", "");
  assertRule("p:-4", "");
  assertRule("p:-1x", "");
  assertRule("p:-10px", "");
  assertRule("p:-1/2", "");
  assertRule("p:1/-2", "");
  assertRule("p:1/0", "");
  assertRule("p:[-2px]", "");
  assertRule("p:[calc(-2px)]", ".p\\:\\[calc\\(-2px\\)\\]{padding:calc(-2px);}");
  assertRule("p:[2px_-4px]", "");
  assertRule("p:[auto]", "");
  assertRule("p:[INHERIT]", ".p\\:\\[INHERIT\\]{padding:INHERIT;}");
  assertRule("p:4!", ".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  assertRule("p:$x,2px", "");
  assertRule("p:foo", "");

  assertRule("p-x:4", ".p-x\\:4{padding-left:calc(var(--spacing) * 4);padding-right:calc(var(--spacing) * 4);}");
  assertRule("p-y:4", ".p-y\\:4{padding-top:calc(var(--spacing) * 4);padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("p-inline:4", ".p-inline\\:4{padding-inline:calc(var(--spacing) * 4);}");
  assertRule("p-block:4", ".p-block\\:4{padding-block:calc(var(--spacing) * 4);}");
  assertRule("p-s:1x", ".p-s\\:1x{padding-inline-start:var(--spacing-1x);}");
  assertRule("p-e:$gap", ".p-e\\:\\$gap{padding-inline-end:var(--gap);}");
  assertRule("p-u:[2px]", ".p-u\\:\\[2px\\]{padding-block-start:2px;}");
  assertRule("p-n:4!", ".p-n\\:4\\!{padding-block-end:calc(var(--spacing) * 4) !important;}");
  assertRule("p-d:4!", "");
  assertRule("p-t:4", ".p-t\\:4{padding-top:calc(var(--spacing) * 4);}");
  assertRule("p-r:4", ".p-r\\:4{padding-right:calc(var(--spacing) * 4);}");
  assertRule("p-b:4", ".p-b\\:4{padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("p-l:4", ".p-l\\:4{padding-left:calc(var(--spacing) * 4);}");
  assertRule("p-t:auto", "");
  assertRule("p-inline:-2", "");

  // Direction budgets: single-side longhands take one component, the logical
  // pair shorthands take two, and the paired physical suffixes set one-value longhands.
  assertRule("p-t:[2px_4px]", "");
  assertRule("p-r:[2px_4px]", "");
  assertRule("p-b:[2px_4px]", "");
  assertRule("p-l:[2px_4px]", "");
  assertRule("p-s:[2px_4px]", "");
  assertRule("p-e:[2px_4px]", "");
  assertRule("p-u:[2px_4px]", "");
  assertRule("p-n:[2px_4px]", "");
  assertRule("p-x:[2px_4px]", "");
  assertRule("p-y:[2px_4px]", "");
  assertRule("p-inline:[2px_4px]", ".p-inline\\:\\[2px_4px\\]{padding-inline:2px 4px;}");
  assertRule("p-block:[2px_4px]", ".p-block\\:\\[2px_4px\\]{padding-block:2px 4px;}");
  assertRule("p-inline:[1px_2px_3px]", "");
  assertRule("p-block:[1px_2px_3px]", "");
});

describe("padding merge conflicts", () => {
  assertMerge(["p:4", "p-x:8"], "p:4 p-x:8");
  assertMerge(["p-x:8", "p:4"], "p:4");
  assertMerge(["p:4", "p-x:8!"], "p:4 p-x:8!");
  assertMerge(["p-x:8!", "p:4"], "p-x:8! p:4");
  assertMerge(["p:4", "p-t:8"], "p:4 p-t:8");
  assertMerge(["p-t:8", "p:4"], "p:4");
  assertMerge(["p-x:2", "p-l:4"], "p-x:2 p-l:4");
  assertMerge(["p-l:2", "p-x:4"], "p-x:4");
  assertMerge(["p-y:2", "p-b:4"], "p-y:2 p-b:4");
  assertMerge(["p-b:2", "p-y:4"], "p-y:4");
  assertMerge(["p-x:2", "p-s:4"], "p-x:2 p-s:4");
  assertMerge(["p-s:2", "p-x:4"], "p-s:2 p-x:4");
  assertMerge(["p-inline:2", "p-s:4"], "p-inline:2 p-s:4");
  assertMerge(["p-s:2", "p-inline:4"], "p-inline:4");
  assertMerge(["p-y:2", "p-n:4"], "p-y:2 p-n:4");
  assertMerge(["p-n:2", "p-y:4"], "p-n:2 p-y:4");
  assertMerge(["p-block:2", "p-n:4"], "p-block:2 p-n:4");
  assertMerge(["p-n:2", "p-block:4"], "p-block:4");
  assertMerge(["p:4", "p:8"], "p:8");
  assertMerge(["p:4!", "p:8"], "p:4!");
  assertMerge(["p:4", "p:8!"], "p:8!");
  assertMerge(["p:4@hover", "p:8"], "p:4@hover p:8");
  assertMerge(["p:4@hover", "p:8@hover"], "p:8@hover");
});

describe("directional spacing CSS order", () => {
  assertRule(["p:4", "p-x:8", "p-l:12"], ".p\\:4{padding:calc(var(--spacing) * 4);}.p-x\\:8{padding-left:calc(var(--spacing) * 8);padding-right:calc(var(--spacing) * 8);}.p-l\\:12{padding-left:calc(var(--spacing) * 12);}");
  assertRule(["p-l:12", "p-x:8", "p:4"], ".p\\:4{padding:calc(var(--spacing) * 4);}.p-x\\:8{padding-left:calc(var(--spacing) * 8);padding-right:calc(var(--spacing) * 8);}.p-l\\:12{padding-left:calc(var(--spacing) * 12);}");
  assertRule(["m:4", "m-y:8", "m-t:12"], ".m\\:4{margin:calc(var(--spacing) * 4);}.m-y\\:8{margin-top:calc(var(--spacing) * 8);margin-bottom:calc(var(--spacing) * 8);}.m-t\\:12{margin-top:calc(var(--spacing) * 12);}");
  assertRule(["m-t:12", "m-y:8", "m:4"], ".m\\:4{margin:calc(var(--spacing) * 4);}.m-y\\:8{margin-top:calc(var(--spacing) * 8);margin-bottom:calc(var(--spacing) * 8);}.m-t\\:12{margin-top:calc(var(--spacing) * 12);}");
  assertRule(["i:4", "i-x:8", "i-l:12"], ".i\\:4{inset:calc(var(--spacing) * 4);}.i-x\\:8{left:calc(var(--spacing) * 8);right:calc(var(--spacing) * 8);}.i-l\\:12{left:calc(var(--spacing) * 12);}");
  assertRule(["i-l:12", "i-x:8", "i:4"], ".i\\:4{inset:calc(var(--spacing) * 4);}.i-x\\:8{left:calc(var(--spacing) * 8);right:calc(var(--spacing) * 8);}.i-l\\:12{left:calc(var(--spacing) * 12);}");
});

describe("custom spacing theme keys", () => {
  it("uses spacing.a consistently for padding, margin, and inset", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { spacing: { a: "7px" } },
    });

    const padding = await generator.generate("p:a", { minify: true, preflights: false });
    const margin = await generator.generate("m:a", { minify: true, preflights: false });
    const inset = await generator.generate("i:a", { minify: true, preflights: false });

    expect(padding.getLayer("utilities")).toEqual(".p\\:a{padding:var(--spacing-a);}");
    expect(margin.getLayer("utilities")).toEqual(".m\\:a{margin:var(--spacing-a);}");
    expect(inset.getLayer("utilities")).toEqual(".i\\:a{inset:var(--spacing-a);}");
  });

  it("uses spacing.reverse only as an explicit custom spacing value", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { spacing: { reverse: "7px" } },
    });

    const result = await generator.generate("space-x:reverse", { minify: true, preflights: false });

    expect(result.getLayer("utilities")).toEqual(":where(.space-x\\:reverse>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(var(--spacing-reverse) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-reverse) * calc(1 - var(--T-space-x-reverse)));}");
  });
});

describe("margin spacing rules", () => {
  assertRule("m:1x", ".m\\:1x{margin:var(--spacing-1x);}");
  assertRule("m:2x", ".m\\:2x{margin:var(--spacing-2x);}");
  assertRule("m:3x", ".m\\:3x{margin:var(--spacing-3x);}");
  assertRule("m:4x", ".m\\:4x{margin:var(--spacing-4x);}");
  assertRule("m:5x", ".m\\:5x{margin:var(--spacing-5x);}");
  assertRule("m:6x", ".m\\:6x{margin:var(--spacing-6x);}");
  assertRule("m:7x", ".m\\:7x{margin:var(--spacing-7x);}");
  assertRule("m:8x", ".m\\:8x{margin:var(--spacing-8x);}");
  assertRule("m:9x", ".m\\:9x{margin:var(--spacing-9x);}");
  assertRule("m:-1x", ".m\\:-1x{margin:calc(var(--spacing-1x) * -1);}");
  assertRule("m:-2x", ".m\\:-2x{margin:calc(var(--spacing-2x) * -1);}");
  assertRule("m:-3x", ".m\\:-3x{margin:calc(var(--spacing-3x) * -1);}");
  assertRule("m:-4x", ".m\\:-4x{margin:calc(var(--spacing-4x) * -1);}");
  assertRule("m:-5x", ".m\\:-5x{margin:calc(var(--spacing-5x) * -1);}");
  assertRule("m:-6x", ".m\\:-6x{margin:calc(var(--spacing-6x) * -1);}");
  assertRule("m:-7x", ".m\\:-7x{margin:calc(var(--spacing-7x) * -1);}");
  assertRule("m:-8x", ".m\\:-8x{margin:calc(var(--spacing-8x) * -1);}");
  assertRule("m:-9x", ".m\\:-9x{margin:calc(var(--spacing-9x) * -1);}");
  assertRule("m:0", ".m\\:0{margin:0;}");
  assertRule("m:0.5", ".m\\:0\\.5{margin:calc(var(--spacing) * 0.5);}");
  assertRule("m:1/2", ".m\\:1\\/2{margin:50%;}");
  assertRule("m:full", "");
  assertRule("m:1/0", "");
  assertRule("m:10", ".m\\:10{margin:calc(var(--spacing) * 10);}");
  assertRule("m:10px", ".m\\:10px{margin:10px;}");
  assertRule("m:10pt", ".m\\:10pt{margin:10pt;}");
  assertRule("m:10pc", ".m\\:10pc{margin:10pc;}");
  assertRule("m:10in", ".m\\:10in{margin:10in;}");
  assertRule("m:10cm", ".m\\:10cm{margin:10cm;}");
  assertRule("m:10mm", ".m\\:10mm{margin:10mm;}");
  assertRule("m:10rpx", ".m\\:10rpx{margin:10rpx;}");
  assertRule("m:10%", ".m\\:10\\%{margin:10%;}");
  assertRule("m:10em", ".m\\:10em{margin:10em;}");
  assertRule("m:10rem", ".m\\:10rem{margin:10rem;}");
  assertRule("m:10ex", ".m\\:10ex{margin:10ex;}");
  assertRule("m:10rex", ".m\\:10rex{margin:10rex;}");
  assertRule("m:10ch", ".m\\:10ch{margin:10ch;}");
  assertRule("m:10rch", ".m\\:10rch{margin:10rch;}");
  assertRule("m:10cap", ".m\\:10cap{margin:10cap;}");
  assertRule("m:10rcap", ".m\\:10rcap{margin:10rcap;}");
  assertRule("m:10ic", ".m\\:10ic{margin:10ic;}");
  assertRule("m:10ric", ".m\\:10ric{margin:10ric;}");
  assertRule("m:10lh", ".m\\:10lh{margin:10lh;}");
  assertRule("m:10rlh", ".m\\:10rlh{margin:10rlh;}");
  assertRule("m:10vw", ".m\\:10vw{margin:10vw;}");
  assertRule("m:10vh", ".m\\:10vh{margin:10vh;}");
  assertRule("m:10vi", ".m\\:10vi{margin:10vi;}");
  assertRule("m:10vb", ".m\\:10vb{margin:10vb;}");
  assertRule("m:10vmin", ".m\\:10vmin{margin:10vmin;}");
  assertRule("m:10vmax", ".m\\:10vmax{margin:10vmax;}");
  assertRule("m:10svw", ".m\\:10svw{margin:10svw;}");
  assertRule("m:10svh", ".m\\:10svh{margin:10svh;}");
  assertRule("m:10svi", ".m\\:10svi{margin:10svi;}");
  assertRule("m:10svb", ".m\\:10svb{margin:10svb;}");
  assertRule("m:10svmin", ".m\\:10svmin{margin:10svmin;}");
  assertRule("m:10svmax", ".m\\:10svmax{margin:10svmax;}");
  assertRule("m:10lvw", ".m\\:10lvw{margin:10lvw;}");
  assertRule("m:10lvh", ".m\\:10lvh{margin:10lvh;}");
  assertRule("m:10lvi", ".m\\:10lvi{margin:10lvi;}");
  assertRule("m:10lvb", ".m\\:10lvb{margin:10lvb;}");
  assertRule("m:10lvmin", ".m\\:10lvmin{margin:10lvmin;}");
  assertRule("m:10lvmax", ".m\\:10lvmax{margin:10lvmax;}");
  assertRule("m:10dvw", ".m\\:10dvw{margin:10dvw;}");
  assertRule("m:10dvh", ".m\\:10dvh{margin:10dvh;}");
  assertRule("m:10dvi", ".m\\:10dvi{margin:10dvi;}");
  assertRule("m:10dvb", ".m\\:10dvb{margin:10dvb;}");
  assertRule("m:10dvmin", ".m\\:10dvmin{margin:10dvmin;}");
  assertRule("m:10dvmax", ".m\\:10dvmax{margin:10dvmax;}");
  assertRule("m:10cqw", ".m\\:10cqw{margin:10cqw;}");
  assertRule("m:10cqh", ".m\\:10cqh{margin:10cqh;}");
  assertRule("m:10cqi", ".m\\:10cqi{margin:10cqi;}");
  assertRule("m:10cqb", ".m\\:10cqb{margin:10cqb;}");
  assertRule("m:10cqmin", ".m\\:10cqmin{margin:10cqmin;}");
  assertRule("m:10cqmax", ".m\\:10cqmax{margin:10cqmax;}");
  assertRule("m:[--my-var]", ".m\\:\\[--my-var\\]{margin:var(--my-var);}");
  assertRule("m:[2px_4px]", ".m\\:\\[2px_4px\\]{margin:2px 4px;}");
  assertRule("m:[1px_2px_3px]", ".m\\:\\[1px_2px_3px\\]{margin:1px 2px 3px;}");
  assertRule("m:[1px_2px_3px_4px]", ".m\\:\\[1px_2px_3px_4px\\]{margin:1px 2px 3px 4px;}");
  assertRule("m:[1px_2px_3px_4px_5px]", "");
  assertRule("m:[calc(1rem_+_2px)]", ".m\\:\\[calc\\(1rem_\\+_2px\\)\\]{margin:calc(1rem + 2px);}");
  assertRule("m:$value", ".m\\:\\$value{margin:var(--value);}");
  assertRule("m:$x|2px", ".m\\:\\$x\\|2px{margin:var(--x, 2px);}");
  assertRule("m:auto", ".m\\:auto{margin:auto;}");
  assertRule("m:a", "");
  assertRule("m:-4", ".m\\:-4{margin:calc(var(--spacing) * -4);}");
  assertRule("m:-0.5", ".m\\:-0\\.5{margin:calc(var(--spacing) * -0.5);}");
  assertRule("m:4!", ".m\\:4\\!{margin:calc(var(--spacing) * 4) !important;}");
  assertRule("m:$x,2px", "");
  assertRule("m:foo", "");

  assertRule("m-x:4", ".m-x\\:4{margin-left:calc(var(--spacing) * 4);margin-right:calc(var(--spacing) * 4);}");
  assertRule("m-y:4", ".m-y\\:4{margin-top:calc(var(--spacing) * 4);margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("m-inline:4", ".m-inline\\:4{margin-inline:calc(var(--spacing) * 4);}");
  assertRule("m-block:4", ".m-block\\:4{margin-block:calc(var(--spacing) * 4);}");
  assertRule("m-s:-2", ".m-s\\:-2{margin-inline-start:calc(var(--spacing) * -2);}");
  assertRule("m-e:$gap", ".m-e\\:\\$gap{margin-inline-end:var(--gap);}");
  assertRule("m-u:[2px]", ".m-u\\:\\[2px\\]{margin-block-start:2px;}");
  assertRule("m-n:auto", ".m-n\\:auto{margin-block-end:auto;}");
  assertRule("m-d:auto", "");
  assertRule("m-t:4", ".m-t\\:4{margin-top:calc(var(--spacing) * 4);}");
  assertRule("m-r:4", ".m-r\\:4{margin-right:calc(var(--spacing) * 4);}");
  assertRule("m-b:4", ".m-b\\:4{margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("m-l:4", ".m-l\\:4{margin-left:calc(var(--spacing) * 4);}");

  // Direction budgets: single-side longhands take one component, the logical
  // pair shorthands take two, and the paired physical suffixes set one-value longhands.
  assertRule("m-t:[2px_4px]", "");
  assertRule("m-r:[2px_4px]", "");
  assertRule("m-b:[2px_4px]", "");
  assertRule("m-l:[2px_4px]", "");
  assertRule("m-s:[2px_4px]", "");
  assertRule("m-e:[2px_4px]", "");
  assertRule("m-u:[2px_4px]", "");
  assertRule("m-n:[2px_4px]", "");
  assertRule("m-x:[2px_4px]", "");
  assertRule("m-y:[2px_4px]", "");
  assertRule("m-inline:[2px_4px]", ".m-inline\\:\\[2px_4px\\]{margin-inline:2px 4px;}");
  assertRule("m-block:[2px_4px]", ".m-block\\:\\[2px_4px\\]{margin-block:2px 4px;}");
  assertRule("m-inline:[1px_2px_3px]", "");
  assertRule("m-block:[1px_2px_3px]", "");
});

describe("margin merge conflicts", () => {
  assertMerge(["m:4", "m-x:8"], "m:4 m-x:8");
  assertMerge(["m-x:8", "m:4"], "m:4");
  assertMerge(["m:4", "m-t:8"], "m:4 m-t:8");
  assertMerge(["m-t:8", "m:4"], "m:4");
  assertMerge(["m-x:2", "m-r:4"], "m-x:2 m-r:4");
  assertMerge(["m-r:2", "m-x:4"], "m-x:4");
  assertMerge(["m-y:2", "m-t:4"], "m-y:2 m-t:4");
  assertMerge(["m-t:2", "m-y:4"], "m-y:4");
  assertMerge(["m-x:2", "m-e:4"], "m-x:2 m-e:4");
  assertMerge(["m-e:2", "m-x:4"], "m-e:2 m-x:4");
  assertMerge(["m-inline:2", "m-e:4"], "m-inline:2 m-e:4");
  assertMerge(["m-e:2", "m-inline:4"], "m-inline:4");
  assertMerge(["m-y:2", "m-u:4"], "m-y:2 m-u:4");
  assertMerge(["m-u:2", "m-y:4"], "m-u:2 m-y:4");
  assertMerge(["m-block:2", "m-u:4"], "m-block:2 m-u:4");
  assertMerge(["m-u:2", "m-block:4"], "m-block:4");
  assertMerge(["m:4", "m:8"], "m:8");
  assertMerge(["m:4!", "m:8"], "m:4!");
  assertMerge(["m:4", "m:8!"], "m:8!");
  assertMerge(["m:4@hover", "m:8"], "m:4@hover m:8");
  assertMerge(["m:4@hover", "m:8@hover"], "m:8@hover");
});

describe("inset spacing rules", () => {
  assertRule("i:4", ".i\\:4{inset:calc(var(--spacing) * 4);}");
  assertRule("i:a", "");
  assertRule("i-x:4", ".i-x\\:4{left:calc(var(--spacing) * 4);right:calc(var(--spacing) * 4);}");
  assertRule("i-y:auto", ".i-y\\:auto{top:auto;bottom:auto;}");
  assertRule("i-inline:4", ".i-inline\\:4{inset-inline:calc(var(--spacing) * 4);}");
  assertRule("i-block:auto", ".i-block\\:auto{inset-block:auto;}");
  assertRule("i-s:1/2", ".i-s\\:1\\/2{inset-inline-start:50%;}");
  assertRule("i:1/0", "");
  assertRule("i-e:$gap", ".i-e\\:\\$gap{inset-inline-end:var(--gap);}");
  assertRule("i-e:$gap|2px", ".i-e\\:\\$gap\\|2px{inset-inline-end:var(--gap, 2px);}");
  assertRule("i-u:[2ch]", ".i-u\\:\\[2ch\\]{inset-block-start:2ch;}");
  assertRule("i-n:auto", ".i-n\\:auto{inset-block-end:auto;}");
  assertRule("i-d:auto", "");
  assertRule("i-x:4!", ".i-x\\:4\\!{left:calc(var(--spacing) * 4) !important;right:calc(var(--spacing) * 4) !important;}");
  assertRule("i-t:4", ".i-t\\:4{top:calc(var(--spacing) * 4);}");
  assertRule("i-r:-2x", ".i-r\\:-2x{right:calc(var(--spacing-2x) * -1);}");
  assertRule("i-b:inherit", ".i-b\\:inherit{bottom:inherit;}");
  assertRule("i-l:[10px]", ".i-l\\:\\[10px\\]{left:10px;}");

  // Direction budgets: only the `inset` / `inset-inline` / `inset-block`
  // shorthands accept multi-component lists; every single edge takes one value.
  assertRule("i:[2px_4px]", ".i\\:\\[2px_4px\\]{inset:2px 4px;}");
  assertRule("i:[1px_2px_3px]", ".i\\:\\[1px_2px_3px\\]{inset:1px 2px 3px;}");
  assertRule("i:[1px_2px_3px_4px]", ".i\\:\\[1px_2px_3px_4px\\]{inset:1px 2px 3px 4px;}");
  assertRule("i:[1px_2px_3px_4px_5px]", "");
  assertRule("i-t:[2px_4px]", "");
  assertRule("i-r:[2px_4px]", "");
  assertRule("i-b:[2px_4px]", "");
  assertRule("i-l:[2px_4px]", "");
  assertRule("i-s:[2px_4px]", "");
  assertRule("i-e:[2px_4px]", "");
  assertRule("i-u:[2px_4px]", "");
  assertRule("i-n:[2px_4px]", "");
  assertRule("i-x:[2px_4px]", "");
  assertRule("i-y:[2px_4px]", "");
  assertRule("i-inline:[2px_4px]", ".i-inline\\:\\[2px_4px\\]{inset-inline:2px 4px;}");
  assertRule("i-block:[2px_4px]", ".i-block\\:\\[2px_4px\\]{inset-block:2px 4px;}");
  assertRule("i-inline:[1px_2px_3px]", "");
  assertRule("i-block:[1px_2px_3px]", "");
});

describe("inset merge conflicts", () => {
  assertMerge(["i:4", "i-x:8"], "i:4 i-x:8");
  assertMerge(["i-x:8", "i:4"], "i:4");
  assertMerge(["i-x:4", "i-l:8"], "i-x:4 i-l:8");
  assertMerge(["i-l:8", "i-x:4"], "i-x:4");
  assertMerge(["i-inline:4", "i-s:8"], "i-inline:4 i-s:8");
  assertMerge(["i-s:8", "i-inline:4"], "i-inline:4");
  assertMerge(["i-y:4", "i-b:8"], "i-y:4 i-b:8");
  assertMerge(["i-b:8", "i-y:4"], "i-y:4");
  assertMerge(["i-block:4", "i-n:8"], "i-block:4 i-n:8");
  assertMerge(["i-n:8", "i-block:4"], "i-block:4");
  assertMerge(["i:4", "i-t:8"], "i:4 i-t:8");
  assertMerge(["i-t:8", "i:4"], "i:4");
  assertMerge(["i:4", "i:8"], "i:8");
});

describe("space rules", () => {
  assertRule("space-x:1x", ":where(.space-x\\:1x>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(var(--spacing-1x) * var(--T-space-x-reverse));margin-right: calc(var(--spacing-1x) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:1x", ":where(.space-y\\:1x>:not(:last-child)){--T-space-y-reverse:0;margin-top: calc(var(--spacing-1x) * var(--T-space-y-reverse));margin-bottom: calc(var(--spacing-1x) * calc(1 - var(--T-space-y-reverse)));}");
  assertRule("space-inline:1x", ":where(.space-inline\\:1x>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(var(--spacing-1x) * var(--T-space-inline-reverse));margin-inline-end: calc(var(--spacing-1x) * calc(1 - var(--T-space-inline-reverse)));}");
  assertRule("space-block:1x", ":where(.space-block\\:1x>:not(:last-child)){--T-space-block-reverse:0;margin-block-start: calc(var(--spacing-1x) * var(--T-space-block-reverse));margin-block-end: calc(var(--spacing-1x) * calc(1 - var(--T-space-block-reverse)));}");
  assertProperties("space-y:1x", '@property --T-space-y-reverse{syntax:"*";inherits:false;initial-value:0;}');

  // A condition attaches to the subject, then the rule reaches its children —
  // hovering the container spaces its children. Wrapped the other way the
  // suffix landed on the child (`:where(…>:not(:last-child)):hover`), a rule
  // only a hovered non-last child could match.
  assertRule("space-x:2@hover", ":where(.space-x\\:2\\@hover:hover>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(calc(var(--spacing) * 2) * var(--T-space-x-reverse));margin-right: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-x-reverse)));}");
  assertProperties("space-inline:1x", '@property --T-space-inline-reverse{syntax:"*";inherits:false;initial-value:0;}');
  assertRule("space-x:0.5", ":where(.space-x\\:0\\.5>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(calc(var(--spacing) * 0.5) * var(--T-space-x-reverse));margin-right: calc(calc(var(--spacing) * 0.5) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:[12px]", ":where(.space-y\\:\\[12px\\]>:not(:last-child)){--T-space-y-reverse:0;margin-top: calc(12px * var(--T-space-y-reverse));margin-bottom: calc(12px * calc(1 - var(--T-space-y-reverse)));}");
  assertRule("space-x:1/2", ":where(.space-x\\:1\\/2>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(50% * var(--T-space-x-reverse));margin-right: calc(50% * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:full", "");
  assertRule("space-x:[red]", "");
  assertRule("space-x:[auto]", "");
  assertRule("space-x:[inherit]", "");
  assertRule("space-x:[2px_4px]", "");
  assertRule("space-x-reverse:on", ":where(.space-x-reverse\\:on>:not(:last-child)){--T-space-x-reverse:1;}");
  assertProperties("space-x-reverse:on", '@property --T-space-x-reverse{syntax:"*";inherits:false;initial-value:0;}');
  assertRule("space-y-reverse:on", ":where(.space-y-reverse\\:on>:not(:last-child)){--T-space-y-reverse:1;}");
  assertRule("space-inline-reverse:on", ":where(.space-inline-reverse\\:on>:not(:last-child)){--T-space-inline-reverse:1;}");
  assertRule("space-block-reverse:on", ":where(.space-block-reverse\\:on>:not(:last-child)){--T-space-block-reverse:1;}");
  assertRule(
    ["space-x-reverse:on", "space-x:4"],
    ":where(.space-x\\:4>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(calc(var(--spacing) * 4) * var(--T-space-x-reverse));margin-right: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-x-reverse)));}:where(.space-x-reverse\\:on>:not(:last-child)){--T-space-x-reverse:1;}",
  );
  assertRule("space-x:reverse", "");
  assertRule("space-y:reverse", "");
  assertRule("space-inline:reverse", "");
  assertRule("space-block:reverse", "");
  assertRule("space-x:4!", ":where(.space-x\\:4\\!>:not(:last-child)){--T-space-x-reverse:0 !important;margin-left: calc(calc(var(--spacing) * 4) * var(--T-space-x-reverse)) !important;margin-right: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-x-reverse))) !important;}");
  assertRule("space-x:-4", ":where(.space-x\\:-4>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(calc(var(--spacing) * -4) * var(--T-space-x-reverse));margin-right: calc(calc(var(--spacing) * -4) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:-1x", ":where(.space-y\\:-1x>:not(:last-child)){--T-space-y-reverse:0;margin-top: calc(calc(var(--spacing-1x) * -1) * var(--T-space-y-reverse));margin-bottom: calc(calc(var(--spacing-1x) * -1) * calc(1 - var(--T-space-y-reverse)));}");
  assertRule("space-x:auto", "");
  assertRule("space-x:1/0", "");
  assertRule("space-s:1x", "");

  assertMerge(["space-x:4", "space-x-reverse:on"], "space-x:4 space-x-reverse:on");
  assertMerge(["space-x-reverse:on", "space-x:4"], "space-x-reverse:on space-x:4");
  assertMerge(["space-inline:4@hover", "space-inline-reverse:on@hover"], "space-inline:4@hover space-inline-reverse:on@hover");
  assertMerge(["space-x:4", "space-x:[2px]"], "space-x:[2px]");
});

describe("reverse spacing activation", () => {
  assertRule("space-x-reverse:on!@hover", ":where(.space-x-reverse\\:on\\!\\@hover:hover>:not(:last-child)){--T-space-x-reverse:1 !important;}");
  assertMatched("space-x-reverse space-y-reverse space-inline-reverse space-block-reverse space-x-reverse!@hover", []);
  assertMatched("space-x-reverse:off space-x-reverse:0 space-x-reverse:1 space-x-reverse:true space-x-reverse:false space-x-reverse:inherit space-x-reverse:$reverse space-x-reverse:[on] space-x-reverse:ON", []);
  assertMatched("space-y-reverse:off space-y-reverse:0 space-y-reverse:1 space-y-reverse:true space-y-reverse:false space-y-reverse:initial space-y-reverse:$reverse space-y-reverse:[on]", []);
  assertMatched("space-inline-reverse:off space-inline-reverse:0 space-inline-reverse:1 space-inline-reverse:true space-inline-reverse:false space-inline-reverse:unset space-inline-reverse:$reverse space-inline-reverse:[on]", []);
  assertMatched("space-block-reverse:off space-block-reverse:0 space-block-reverse:1 space-block-reverse:true space-block-reverse:false space-block-reverse:revert space-block-reverse:$reverse space-block-reverse:[on]", []);
  assertMerge(["space-x-reverse", "space-x:4"], "space-x-reverse space-x:4");
  assertMerge(["space-x-reverse:on", "space-x-reverse:off"], "space-x-reverse:off");
  assertMerge(["space-x-reverse:on!@hover", "space-x:4!@hover"], "space-x-reverse:on!@hover space-x:4!@hover");
  assertMerge(["space-x-reverse:on@hover@focus", "space-x-reverse:on@focus@hover"], "space-x-reverse:on@hover@focus space-x-reverse:on@focus@hover");
});

describe("conditional child spacing", () => {
  assertRule(
    ["space-inline:8", "space-inline:2@data-active"],
    ":where(.space-inline\\:8>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 8) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-inline-reverse)));}:where(.space-inline\\:2\\@data-active[data-active]>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 2) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-inline-reverse)));}",
  );
  assertRule(
    ["space-x:8!", "space-x:2!@hover"],
    ":where(.space-x\\:8\\!>:not(:last-child)){--T-space-x-reverse:0 !important;margin-left: calc(calc(var(--spacing) * 8) * var(--T-space-x-reverse)) !important;margin-right: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-x-reverse))) !important;}:where(.space-x\\:2\\!\\@hover:hover>:not(:last-child)){--T-space-x-reverse:0 !important;margin-left: calc(calc(var(--spacing) * 2) * var(--T-space-x-reverse)) !important;margin-right: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-x-reverse))) !important;}",
  );
  assertRule(
    ["space-y:8@data-active", "space-y:2@data-active@hover"],
    ":where(.space-y\\:8\\@data-active[data-active]>:not(:last-child)){--T-space-y-reverse:0;margin-top: calc(calc(var(--spacing) * 8) * var(--T-space-y-reverse));margin-bottom: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-y-reverse)));}:where(.space-y\\:2\\@data-active\\@hover[data-active]:hover>:not(:last-child)){--T-space-y-reverse:0;margin-top: calc(calc(var(--spacing) * 2) * var(--T-space-y-reverse));margin-bottom: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-y-reverse)));}",
  );
  assertRule(
    ["space-block:8", "space-block:2@focus", "space-block-reverse:on"],
    ":where(.space-block\\:8>:not(:last-child)){--T-space-block-reverse:0;margin-block-start: calc(calc(var(--spacing) * 8) * var(--T-space-block-reverse));margin-block-end: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-block-reverse)));}:where(.space-block\\:2\\@focus:focus>:not(:last-child)){--T-space-block-reverse:0;margin-block-start: calc(calc(var(--spacing) * 2) * var(--T-space-block-reverse));margin-block-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-block-reverse)));}:where(.space-block-reverse\\:on>:not(:last-child)){--T-space-block-reverse:1;}",
  );

  it("keeps shortcut outer and leaf conditions on the spacing owner", async () => {
    const tester = await createTester({
      config: {
        presets: [presetStandard()],
        shortcuts: {
          spaced: "space-inline:4",
          reversed: "space-inline-reverse:on",
          inner: "space-inline:2@data-active space-inline:8",
          outer: "inner",
          authored: "space-inline:8@data-active space-inline:2@data-active",
          reverseLeaf: "space-inline-reverse:on@data-active",
        },
      },
      generate: { minify: true },
    });
    await tester.assertShortcut(
      "spaced@data-active",
      ":where(.spaced\\@data-active[data-active]>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 4) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-inline-reverse)));}",
    );
    await tester.assertShortcut("reversed!@hover", ":where(.reversed\\!\\@hover:hover>:not(:last-child)){--T-space-inline-reverse:1 !important;}");
    await tester.assertShortcut(
      "outer@focus",
      ":where(.outer\\@focus:focus>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 8) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-inline-reverse)));}:where(.outer\\@focus:focus[data-active]>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 2) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-inline-reverse)));}",
    );
    await tester.assertShortcut(
      "authored",
      ":where(.authored[data-active]>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 8) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-inline-reverse)));--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 2) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-inline-reverse)));}",
    );
    await tester.assertShortcut("reverseLeaf@focus", ":where(.reverseLeaf\\@focus:focus[data-active]>:not(:last-child)){--T-space-inline-reverse:1;}");
  });

  it("counts direct conditions once alongside combined shortcut conditions", async () => {
    const tester = await createTester({ config: { presets: [presetStandard()], shortcutsLayer: "utilities", shortcuts: { activated: "space-inline:2@hover" } }, generate: { minify: true } });
    await tester.assertRule(
      ["activated@data-active", "space-inline:8@data-active"],
      ":where(.space-inline\\:8\\@data-active[data-active]>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 8) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 8) * calc(1 - var(--T-space-inline-reverse)));}:where(.activated\\@data-active[data-active]:hover>:not(:last-child)){--T-space-inline-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 2) * var(--T-space-inline-reverse));margin-inline-end: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-inline-reverse)));}",
    );
  });
});
