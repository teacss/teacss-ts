import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("flex shorthand", () => {
  assertRule("flex:1", ".flex\\:1{flex:1 1 0%;}");
  assertRule("flex:auto", ".flex\\:auto{flex:1 1 auto;}");
  assertRule("flex:initial", ".flex\\:initial{flex:0 1 auto;}");
  assertRule("flex:none", ".flex\\:none{flex:none;}");
  assertRule("flex:2", ".flex\\:2{flex:2;}");
  assertRule("flex:[4]", ".flex\\:\\[4\\]{flex:4;}");
  // full three-value shorthand via arbitrary, css-var, global keyword
  assertRule("flex:[2_2_0%]", ".flex\\:\\[2_2_0\\%\\]{flex:2 2 0%;}");
  assertRule("flex:$x", ".flex\\:\\$x{flex:var(--x);}");
  assertRule("flex:inherit", ".flex\\:inherit{flex:inherit;}");
  assertRule("flex:foo", "");
});

describe("flex-direction", () => {
  // colon syntax, full property name
  assertRule("flex-direction:row", ".flex-direction\\:row{flex-direction:row;}");
  assertRule("flex-direction:row-reverse", ".flex-direction\\:row-reverse{flex-direction:row-reverse;}");
  assertRule("flex-direction:column", ".flex-direction\\:column{flex-direction:column;}");
  assertRule("flex-direction:column-reverse", ".flex-direction\\:column-reverse{flex-direction:column-reverse;}");
  // bare convenience shortcuts
  assertRule("flex-row", ".flex-row{flex-direction:row;}");
  assertRule("flex-row-reverse", ".flex-row-reverse{flex-direction:row-reverse;}");
  assertRule("flex-column", ".flex-column{flex-direction:column;}");
  assertRule("flex-column-reverse", ".flex-column-reverse{flex-direction:column-reverse;}");
  // old `flex:row` colon form removed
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
  // colon syntax, full property name
  assertRule("flex-wrap:wrap", ".flex-wrap\\:wrap{flex-wrap:wrap;}");
  assertRule("flex-wrap:nowrap", ".flex-wrap\\:nowrap{flex-wrap:nowrap;}");
  assertRule("flex-wrap:wrap-reverse", ".flex-wrap\\:wrap-reverse{flex-wrap:wrap-reverse;}");
  // bare convenience shortcuts
  assertRule("flex-wrap", ".flex-wrap{flex-wrap:wrap;}");
  assertRule("flex-nowrap", ".flex-nowrap{flex-wrap:nowrap;}");
  assertRule("flex-wrap-reverse", ".flex-wrap-reverse{flex-wrap:wrap-reverse;}");
  // old `flex:wrap` colon form removed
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
  // `basis:` short prefix is removed — yields nothing for any value (length or keyword)
  assertRule("basis:2", "");
  // flex-basis: full property-name prefix
  assertRule("flex-basis:1c", ".flex-basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("flex-basis:1x", ".flex-basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("flex-basis:2", ".flex-basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("flex-basis:auto", ".flex-basis\\:auto{flex-basis:auto;}");
  assertRule("flex-basis:full", ".flex-basis\\:full{flex-basis:100%;}");
  assertRule("flex-basis:1/2", ".flex-basis\\:1\\/2{flex-basis:calc(var(--spacing) * 0.5);}"); // `1/2` resolves on the spacing scale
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
  // `grow:` short prefix is removed — yields nothing for any value (number or arbitrary)
  assertRule("grow:1", "");
  // flex-grow: full property-name prefix
  assertRule("flex-grow:0", ".flex-grow\\:0{flex-grow:0;}");
  assertRule("flex-grow:1", ".flex-grow\\:1{flex-grow:1;}");
  assertRule("flex-grow:2", ".flex-grow\\:2{flex-grow:2;}");
  assertRule("flex-grow:[--var]", ".flex-grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("flex-grow:$x", ".flex-grow\\:\\$x{flex-grow:var(--x);}");
  assertRule("flex-grow:inherit", ".flex-grow\\:inherit{flex-grow:inherit;}");
  assertRule("flex-grow:unset", ".flex-grow\\:unset{flex-grow:unset;}");
});

describe("flex-shrink (flex-shrink)", () => {
  // `shrink:` short prefix is removed — yields nothing for any value (number or `none`)
  assertRule("shrink:1", "");
  // flex-shrink: full property-name prefix
  assertRule("flex-shrink:0", ".flex-shrink\\:0{flex-shrink:0;}");
  assertRule("flex-shrink:1", ".flex-shrink\\:1{flex-shrink:1;}");
  assertRule("flex-shrink:none", ".flex-shrink\\:none{flex-shrink:0;}"); // `none` is a convenience for 0
  assertRule("flex-shrink:[--var]", ".flex-shrink\\:\\[--var\\]{flex-shrink:var(--var);}");
  assertRule("flex-shrink:$x", ".flex-shrink\\:\\$x{flex-shrink:var(--x);}");
  assertRule("flex-shrink:inherit", ".flex-shrink\\:inherit{flex-shrink:inherit;}");
  assertRule("flex-shrink:unset", ".flex-shrink\\:unset{flex-shrink:unset;}");
});

describe("order", () => {
  // convenience keywords
  assertRule("order:first", ".order\\:first{order:calc(-infinity);}");
  assertRule("order:last", ".order\\:last{order:calc(infinity);}");
  assertRule("order:none", ".order\\:none{order:0;}");
  // <integer> (W3C value): zero, positive, negative
  assertRule("order:0", ".order\\:0{order:0;}");
  assertRule("order:1", ".order\\:1{order:1;}");
  assertRule("order:2", ".order\\:2{order:2;}");
  assertRule("order:-2", ".order\\:-2{order:-2;}");
  // arbitrary / css-var
  assertRule("order:[3]", ".order\\:\\[3\\]{order:3;}");
  assertRule("order:$x", ".order\\:\\$x{order:var(--x);}");
  // global keywords
  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
  assertRule("order:initial", ".order\\:initial{order:initial;}");
  assertRule("order:revert", ".order\\:revert{order:revert;}");
  assertRule("order:revert-layer", ".order\\:revert-layer{order:revert-layer;}");
  assertRule("order:unset", ".order\\:unset{order:unset;}");
});

describe("gap", () => {
  assertRule("gap:2", ".gap\\:2{gap:calc(var(--spacing) * 2);}");
  assertRule("gap:1x", ".gap\\:1x{gap:var(--spacing-1x);}");
  assertRule("gap:[2]", ".gap\\:\\[2\\]{gap:2;}");
  assertRule("gap:[10px]", ".gap\\:\\[10px\\]{gap:10px;}");
  assertRule("gap:normal", ".gap\\:normal{gap:normal;}"); // W3C: normal is the initial value
  assertRule("gap:$x", ".gap\\:\\$x{gap:var(--x);}");
  assertRule("gap:inherit", ".gap\\:inherit{gap:inherit;}");
  assertRule("gap:initial", ".gap\\:initial{gap:initial;}");
  assertRule("gap:revert", ".gap\\:revert{gap:revert;}");
  assertRule("gap:revert-layer", ".gap\\:revert-layer{gap:revert-layer;}");
  assertRule("gap:unset", ".gap\\:unset{gap:unset;}");

  for (const narrow of ["gap-x:8", "gap-y:8"]) {
    assertMerge(["gap:4", narrow], `gap:4 ${narrow}`);
    assertMerge([narrow, "gap:4"], "gap:4");
  }
  assertMerge(["gap:4", "gap:8"], "gap:8");
  assertMerge(["gap:4!", "gap-x:8"], "gap:4!");
  assertMerge(["gap-x:8", "gap:4!"], "gap:4!");
  assertMerge(["gap:4@hover", "gap-x:8"], "gap:4@hover gap-x:8");
  assertMerge(["gap-x:8@hover", "gap:4@hover"], "gap:4@hover");
});

describe("column-gap (gap-x only)", () => {
  assertRule("gap-x:2", ".gap-x\\:2{column-gap:calc(var(--spacing) * 2);}");
  assertRule("gap-x:1x", ".gap-x\\:1x{column-gap:var(--spacing-1x);}");
  assertRule("gap-x:[10px]", ".gap-x\\:\\[10px\\]{column-gap:10px;}");
  assertRule("gap-x:normal", ".gap-x\\:normal{column-gap:normal;}");
  assertRule("gap-x:$x", ".gap-x\\:\\$x{column-gap:var(--x);}");
  assertRule("gap-x:inherit", ".gap-x\\:inherit{column-gap:inherit;}");
  assertRule("gap-x:unset", ".gap-x\\:unset{column-gap:unset;}");
  // the `column-gap:` full-name form was removed (the `column` prefix is reserved for grid).
  assertRule("column-gap:2", "");

  assertMerge(["gap-x:2", "gap-x:4"], "gap-x:4");
  assertMerge(["gap-x:2!", "gap-x:4"], "gap-x:2!");
  assertMerge(["gap-x:2@hover", "gap-x:4"], "gap-x:2@hover gap-x:4");
  assertMerge(["gap-x:2@hover", "gap-x:4@hover"], "gap-x:4@hover");
});

describe("row-gap (gap-y only)", () => {
  assertRule("gap-y:4", ".gap-y\\:4{row-gap:calc(var(--spacing) * 4);}");
  assertRule("gap-y:1x", ".gap-y\\:1x{row-gap:var(--spacing-1x);}");
  assertRule("gap-y:[10px]", ".gap-y\\:\\[10px\\]{row-gap:10px;}");
  assertRule("gap-y:normal", ".gap-y\\:normal{row-gap:normal;}");
  assertRule("gap-y:$x", ".gap-y\\:\\$x{row-gap:var(--x);}");
  assertRule("gap-y:inherit", ".gap-y\\:inherit{row-gap:inherit;}");
  assertRule("gap-y:unset", ".gap-y\\:unset{row-gap:unset;}");
  // the `row-gap:` full-name form was removed (the `row` prefix is reserved for grid).
  assertRule("row-gap:4", "");

  assertMerge(["gap-y:2", "gap-y:4"], "gap-y:4");
  assertMerge(["gap-y:2!", "gap-y:4"], "gap-y:2!");
  assertMerge(["gap-y:2@hover", "gap-y:4"], "gap-y:2@hover gap-y:4");
  assertMerge(["gap-y:2@hover", "gap-y:4@hover"], "gap-y:4@hover");
});
