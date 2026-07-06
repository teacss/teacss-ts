import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("flex shorthand", () => {
  assertRule("flex:1", ".flex\\:1{flex:1 1 0%;}");
  assertRule("flex:auto", ".flex\\:auto{flex:1 1 auto;}");
  assertRule("flex:initial", ".flex\\:initial{flex:0 1 auto;}");
  assertRule("flex:none", ".flex\\:none{flex:none;}");
  assertRule("flex:2", ".flex\\:2{flex:2;}");
  assertRule("flex:[4]", ".flex\\:\\[4\\]{flex:4;}");

  assertRule("flex:[2_2_0%]", ".flex\\:\\[2_2_0\\%\\]{flex:2 2 0%;}");
  assertRule("flex:$x", ".flex\\:\\$x{flex:var(--x);}");
  assertRule("flex:inherit", ".flex\\:inherit{flex:inherit;}");
  assertRule("flex:foo", "");
});

describe("flex-direction", () => {
  assertRule("flex-direction:row", ".flex-direction\\:row{flex-direction:row;}");
  assertRule("flex-direction:row-reverse", ".flex-direction\\:row-reverse{flex-direction:row-reverse;}");
  assertRule("flex-direction:column", ".flex-direction\\:column{flex-direction:column;}");
  assertRule("flex-direction:column-reverse", ".flex-direction\\:column-reverse{flex-direction:column-reverse;}");

  assertRule("flex-row", ".flex-row{flex-direction:row;}");
  assertRule("flex-row-reverse", ".flex-row-reverse{flex-direction:row-reverse;}");
  assertRule("flex-column", ".flex-column{flex-direction:column;}");
  assertRule("flex-column-reverse", ".flex-column-reverse{flex-direction:column-reverse;}");

  assertRule("flex:row", "");

  assertMerge(["flex-direction:row", "flex-direction:column"], "flex-direction:column");
  assertMerge(["flex-row", "flex-column"], "flex-column");
  assertMerge(["flex-row", "flex-direction:column"], "flex-direction:column");
  assertMerge(["flex-direction:row", "flex-column"], "flex-column");
  assertMerge(["flex-row!", "flex-column"], "flex-row!");
  assertMerge(["flex-row@hover", "flex-column"], "flex-row@hover flex-column");
  assertMerge(["flex-row@hover", "flex-column@hover"], "flex-column@hover");
});

describe("flex-wrap", () => {
  assertRule("flex-wrap:wrap", ".flex-wrap\\:wrap{flex-wrap:wrap;}");
  assertRule("flex-wrap:nowrap", ".flex-wrap\\:nowrap{flex-wrap:nowrap;}");
  assertRule("flex-wrap:wrap-reverse", ".flex-wrap\\:wrap-reverse{flex-wrap:wrap-reverse;}");

  assertRule("flex-wrap", ".flex-wrap{flex-wrap:wrap;}");
  assertRule("flex-nowrap", ".flex-nowrap{flex-wrap:nowrap;}");
  assertRule("flex-wrap-reverse", ".flex-wrap-reverse{flex-wrap:wrap-reverse;}");

  assertRule("flex:wrap", "");

  assertMerge(["flex-wrap:wrap", "flex-wrap:nowrap"], "flex-wrap:nowrap");
  assertMerge(["flex-wrap", "flex-nowrap"], "flex-nowrap");
  assertMerge(["flex-wrap", "flex-wrap:nowrap"], "flex-wrap:nowrap");
  assertMerge(["flex-nowrap", "flex-wrap:wrap"], "flex-wrap:wrap");
  assertMerge(["flex-wrap!", "flex-nowrap"], "flex-wrap!");
  assertMerge(["flex-wrap@hover", "flex-nowrap"], "flex-wrap@hover flex-nowrap");
  assertMerge(["flex-wrap@hover", "flex-nowrap@hover"], "flex-nowrap@hover");
});

describe("flex-basis (flex-basis)", () => {
  assertRule("basis:2", "");

  assertRule("flex-basis:1c", ".flex-basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("flex-basis:1x", ".flex-basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("flex-basis:2", ".flex-basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("flex-basis:auto", ".flex-basis\\:auto{flex-basis:auto;}");
  assertRule("flex-basis:full", ".flex-basis\\:full{flex-basis:100%;}");
  assertRule("flex-basis:1/2", ".flex-basis\\:1\\/2{flex-basis:calc(var(--spacing) * 0.5);}");
  assertRule("flex-basis:px", ".flex-basis\\:px{flex-basis:1px;}");
  assertRule("flex-basis:content", ".flex-basis\\:content{flex-basis:content;}");
  assertRule("flex-basis:min", ".flex-basis\\:min{flex-basis:min-content;}");
  assertRule("flex-basis:max", ".flex-basis\\:max{flex-basis:max-content;}");
  assertRule("flex-basis:fit", ".flex-basis\\:fit{flex-basis:fit-content;}");
  assertRule("flex-basis:stretch", ".flex-basis\\:stretch{flex-basis:stretch;}");
  assertRule("flex-basis:$x", ".flex-basis\\:\\$x{flex-basis:var(--x);}");
  assertRule("flex-basis:[10px]", ".flex-basis\\:\\[10px\\]{flex-basis:10px;}");
  assertRule("flex-basis:inherit", ".flex-basis\\:inherit{flex-basis:inherit;}");
  assertRule("flex-basis:unset", ".flex-basis\\:unset{flex-basis:unset;}");
});

describe("flex-grow (flex-grow)", () => {
  assertRule("grow:1", "");

  assertRule("flex-grow:0", ".flex-grow\\:0{flex-grow:0;}");
  assertRule("flex-grow:1", ".flex-grow\\:1{flex-grow:1;}");
  assertRule("flex-grow:2", ".flex-grow\\:2{flex-grow:2;}");
  assertRule("flex-grow:[--var]", ".flex-grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("flex-grow:$x", ".flex-grow\\:\\$x{flex-grow:var(--x);}");
  assertRule("flex-grow:inherit", ".flex-grow\\:inherit{flex-grow:inherit;}");
  assertRule("flex-grow:unset", ".flex-grow\\:unset{flex-grow:unset;}");
});

describe("flex-shrink (flex-shrink)", () => {
  assertRule("shrink:1", "");

  assertRule("flex-shrink:0", ".flex-shrink\\:0{flex-shrink:0;}");
  assertRule("flex-shrink:1", ".flex-shrink\\:1{flex-shrink:1;}");
  assertRule("flex-shrink:none", ".flex-shrink\\:none{flex-shrink:0;}");
  assertRule("flex-shrink:[--var]", ".flex-shrink\\:\\[--var\\]{flex-shrink:var(--var);}");
  assertRule("flex-shrink:$x", ".flex-shrink\\:\\$x{flex-shrink:var(--x);}");
  assertRule("flex-shrink:inherit", ".flex-shrink\\:inherit{flex-shrink:inherit;}");
  assertRule("flex-shrink:unset", ".flex-shrink\\:unset{flex-shrink:unset;}");
});

describe("order", () => {
  assertRule("order:first", ".order\\:first{order:calc(-infinity);}");
  assertRule("order:last", ".order\\:last{order:calc(infinity);}");
  assertRule("order:none", ".order\\:none{order:0;}");

  assertRule("order:0", ".order\\:0{order:0;}");
  assertRule("order:1", ".order\\:1{order:1;}");
  assertRule("order:2", ".order\\:2{order:2;}");
  assertRule("order:-2", ".order\\:-2{order:-2;}");

  assertRule("order:[3]", ".order\\:\\[3\\]{order:3;}");
  assertRule("order:$x", ".order\\:\\$x{order:var(--x);}");

  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
  assertRule("order:initial", ".order\\:initial{order:initial;}");
  assertRule("order:revert", ".order\\:revert{order:revert;}");
  assertRule("order:revert-layer", ".order\\:revert-layer{order:revert-layer;}");
  assertRule("order:unset", ".order\\:unset{order:unset;}");
});
