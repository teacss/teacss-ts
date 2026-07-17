import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

describe("flex shorthand", () => {
  assertRule("flex:1", ".flex\\:1{flex:1 1 0%;}");
  assertRule("flex:auto", ".flex\\:auto{flex:1 1 auto;}");
  assertRule("flex:initial", ".flex\\:initial{flex:0 1 auto;}");
  assertRule("flex:none", ".flex\\:none{flex:0 0 auto;}");
  assertRule("flex:2", ".flex\\:2{flex:2 1 0%;}");
  assertRule("flex:+2", ".flex\\:\\+2{flex:+2 1 0%;}");
  assertRule("flex:1e2", ".flex\\:1e2{flex:1e2 1 0%;}");

  assertRule("flex:[4]", ".flex\\:\\[4\\]{flex:4;}");
  assertRule("flex:[2_2_0%]", ".flex\\:\\[2_2_0\\%\\]{flex:2 2 0%;}");
  assertRule("flex:$x", ".flex\\:\\$x{flex:var(--x);}");
  assertRule("flex:inherit", ".flex\\:inherit{flex:inherit;}");
  assertRule("flex:unset", ".flex\\:unset{flex:unset;}");
  assertRule("flex:-1", "");
  assertRule("flex:[-1_1_auto]", "");
  assertRule("flex:foo", "");
});

describe("flex-direction", () => {
  assertRule("flex-direction:row", ".flex-direction\\:row{flex-direction:row;}");
  assertRule("flex-direction:row-reverse", ".flex-direction\\:row-reverse{flex-direction:row-reverse;}");
  assertRule("flex-direction:column", ".flex-direction\\:column{flex-direction:column;}");
  assertRule("flex-direction:column-reverse", ".flex-direction\\:column-reverse{flex-direction:column-reverse;}");
  assertRule("flex-direction:inherit", ".flex-direction\\:inherit{flex-direction:inherit;}");

  assertRule("flex-row", "");
  assertRule("flex-row-reverse", "");
  assertRule("flex-column", "");
  assertRule("flex-column-reverse", "");

  assertRule("flex:row", "");

  assertMerge(["flex-direction:row", "flex-direction:column"], "flex-direction:column");
});

describe("flex-wrap", () => {
  assertRule("flex-wrap:wrap", ".flex-wrap\\:wrap{flex-wrap:wrap;}");
  assertRule("flex-wrap:nowrap", ".flex-wrap\\:nowrap{flex-wrap:nowrap;}");
  assertRule("flex-wrap:wrap-reverse", ".flex-wrap\\:wrap-reverse{flex-wrap:wrap-reverse;}");
  assertRule("flex-wrap:inherit", ".flex-wrap\\:inherit{flex-wrap:inherit;}");

  assertRule("flex-wrap", "");
  assertRule("flex-nowrap", "");
  assertRule("flex-wrap-reverse", "");

  assertRule("flex:wrap", "");

  assertMerge(["flex-wrap:wrap", "flex-wrap:nowrap"], "flex-wrap:nowrap");
  assertMerge(["flex-wrap:wrap!", "flex-wrap:nowrap"], "flex-wrap:wrap!");
  assertMerge(["flex-wrap:wrap@hover", "flex-wrap:nowrap"], "flex-wrap:wrap@hover flex-wrap:nowrap");
  assertMerge(["flex-wrap:wrap@hover", "flex-wrap:nowrap@hover"], "flex-wrap:nowrap@hover");
});

describe("flex-basis (flex-basis)", () => {
  assertRule("basis:2", "");

  assertRule("flex-basis:1c", ".flex-basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("flex-basis:1x", ".flex-basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("flex-basis:2", ".flex-basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("flex-basis:auto", ".flex-basis\\:auto{flex-basis:auto;}");
  assertRule("flex-basis:a", "");
  assertRule("flex-basis:full", ".flex-basis\\:full{flex-basis:100%;}");
  assertRule("flex-basis:1/2", ".flex-basis\\:1\\/2{flex-basis:50%;}");
  assertRule("flex-basis:2/3", ".flex-basis\\:2\\/3{flex-basis:66.6666666667%;}");
  assertRule("flex-basis:px", ".flex-basis\\:px{flex-basis:1px;}");
  assertRule("flex-basis:content", ".flex-basis\\:content{flex-basis:content;}");
  assertRule("flex-basis:min", ".flex-basis\\:min{flex-basis:min-content;}");
  assertRule("flex-basis:max", ".flex-basis\\:max{flex-basis:max-content;}");
  assertRule("flex-basis:fit", ".flex-basis\\:fit{flex-basis:fit-content;}");
  assertRule("flex-basis:stretch", ".flex-basis\\:stretch{flex-basis:stretch;}");
  assertRule("flex-basis:contain", ".flex-basis\\:contain{flex-basis:contain;}");
  assertRule("flex-basis:$x", ".flex-basis\\:\\$x{flex-basis:var(--x);}");
  assertRule("flex-basis:[10px]", ".flex-basis\\:\\[10px\\]{flex-basis:10px;}");
  assertRule("flex-basis:inherit", ".flex-basis\\:inherit{flex-basis:inherit;}");
  assertRule("flex-basis:unset", ".flex-basis\\:unset{flex-basis:unset;}");
  assertRule("flex-basis:-1", "");
  assertRule("flex-basis:-10px", "");
  assertRule("flex-basis:1/-2", "");
  assertRule("flex-basis:[-2px]", "");
  assertRule("flex-basis:[calc(-2px)]", ".flex-basis\\:\\[calc\\(-2px\\)\\]{flex-basis:calc(-2px);}");
  assertRule("flex-basis:[NONE]", "");
});

describe("flex-grow (flex-grow)", () => {
  assertRule("grow:1", "");

  assertRule("flex-grow:0", ".flex-grow\\:0{flex-grow:0;}");
  assertRule("flex-grow:1", ".flex-grow\\:1{flex-grow:1;}");
  assertRule("flex-grow:2", ".flex-grow\\:2{flex-grow:2;}");
  assertRule("flex-grow:+2", ".flex-grow\\:\\+2{flex-grow:+2;}");
  assertRule("flex-grow:1e2", ".flex-grow\\:1e2{flex-grow:1e2;}");
  assertRule("flex-grow:[1e2]", ".flex-grow\\:\\[1e2\\]{flex-grow:1e2;}");
  assertRule("flex-grow:[--var]", ".flex-grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("flex-grow:$x", ".flex-grow\\:\\$x{flex-grow:var(--x);}");
  assertRule("flex-grow:inherit", ".flex-grow\\:inherit{flex-grow:inherit;}");
  assertRule("flex-grow:unset", ".flex-grow\\:unset{flex-grow:unset;}");
  assertRule("flex-grow:-1", "");
  assertRule("flex-grow:[-1]", "");
  assertRule("flex-grow:[calc(-1)]", ".flex-grow\\:\\[calc\\(-1\\)\\]{flex-grow:calc(-1);}");
  assertRule("flex-grow:[INHERIT]", ".flex-grow\\:\\[INHERIT\\]{flex-grow:INHERIT;}");
});

describe("flex-shrink (flex-shrink)", () => {
  assertRule("shrink:1", "");

  assertRule("flex-shrink:0", ".flex-shrink\\:0{flex-shrink:0;}");
  assertRule("flex-shrink:1", ".flex-shrink\\:1{flex-shrink:1;}");
  assertRule("flex-shrink:none", "");
  assertRule("flex-shrink:[--var]", ".flex-shrink\\:\\[--var\\]{flex-shrink:var(--var);}");
  assertRule("flex-shrink:$x", ".flex-shrink\\:\\$x{flex-shrink:var(--x);}");
  assertRule("flex-shrink:inherit", ".flex-shrink\\:inherit{flex-shrink:inherit;}");
  assertRule("flex-shrink:unset", ".flex-shrink\\:unset{flex-shrink:unset;}");
  assertRule("flex-shrink:-1", "");
  assertRule("flex-shrink:[-1]", "");
  assertRule("flex-shrink:[UNSET]", ".flex-shrink\\:\\[UNSET\\]{flex-shrink:UNSET;}");
});

describe("order", () => {
  assertRule("order:first", ".order\\:first{order:calc(-infinity);}");
  assertRule("order:last", ".order\\:last{order:calc(infinity);}");
  assertRule("order:none", "");

  assertRule("order:0", ".order\\:0{order:0;}");
  assertRule("order:1", ".order\\:1{order:1;}");
  assertRule("order:2", ".order\\:2{order:2;}");
  assertRule("order:-2", ".order\\:-2{order:-2;}");
  assertRule("order:+2", ".order\\:\\+2{order:+2;}");

  assertRule("order:[3]", ".order\\:\\[3\\]{order:3;}");
  assertRule("order:[+2]", ".order\\:\\[\\+2\\]{order:+2;}");
  assertRule("order:$x", ".order\\:\\$x{order:var(--x);}");

  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
  assertRule("order:initial", ".order\\:initial{order:initial;}");
  assertRule("order:revert", ".order\\:revert{order:revert;}");
  assertRule("order:revert-layer", ".order\\:revert-layer{order:revert-layer;}");
  assertRule("order:unset", ".order\\:unset{order:unset;}");
  assertRule("order:1.5", "");
  assertRule("order:[1.5]", "");
  assertRule("order:[INHERIT]", ".order\\:\\[INHERIT\\]{order:INHERIT;}");
});

describe("flex-basis reserved value precedence", () => {
  it("keeps grammar keywords stable when a custom container theme reuses their names", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { container: { auto: "777px", none: "888px", contain: "999px", full: "1000px" } },
    });

    const automatic = await generator.generate("flex-basis:auto", { minify: true, preflights: false });
    const none = await generator.generate("flex-basis:none", { minify: true, preflights: false });
    const contained = await generator.generate("flex-basis:contain", { minify: true, preflights: false });
    const full = await generator.generate("flex-basis:full", { minify: true, preflights: false });

    expect(automatic.getLayer("utilities")).toEqual(".flex-basis\\:auto{flex-basis:auto;}");
    expect(none.getLayer("utilities")).toEqual("");
    expect(contained.getLayer("utilities")).toEqual(".flex-basis\\:contain{flex-basis:contain;}");
    expect(full.getLayer("utilities")).toEqual(".flex-basis\\:full{flex-basis:100%;}");
  });
});
