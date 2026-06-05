import { describe } from "bun:test";
import { assertRule } from "../testers";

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
});

describe("flex-basis (basis / flex-basis)", () => {
  // basis: short prefix — theme scales, length/percentage, intrinsic keywords, globals
  assertRule("basis:1c", ".basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("basis:1x", ".basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("basis:2", ".basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("basis:auto", ".basis\\:auto{flex-basis:auto;}");
  assertRule("basis:full", ".basis\\:full{flex-basis:100%;}");
  assertRule("basis:px", ".basis\\:px{flex-basis:1px;}");
  assertRule("basis:content", ".basis\\:content{flex-basis:content;}");
  assertRule("basis:min", ".basis\\:min{flex-basis:min-content;}");
  assertRule("basis:max", ".basis\\:max{flex-basis:max-content;}");
  assertRule("basis:fit", ".basis\\:fit{flex-basis:fit-content;}");
  assertRule("basis:stretch", ".basis\\:stretch{flex-basis:stretch;}");
  assertRule("basis:$x", ".basis\\:\\$x{flex-basis:var(--x);}");
  assertRule("basis:[10px]", ".basis\\:\\[10px\\]{flex-basis:10px;}");
  assertRule("basis:inherit", ".basis\\:inherit{flex-basis:inherit;}");
  assertRule("basis:initial", ".basis\\:initial{flex-basis:initial;}");
  assertRule("basis:revert", ".basis\\:revert{flex-basis:revert;}");
  assertRule("basis:revert-layer", ".basis\\:revert-layer{flex-basis:revert-layer;}");
  assertRule("basis:unset", ".basis\\:unset{flex-basis:unset;}");
  // flex-basis: full property-name prefix (alias of basis:)
  assertRule("flex-basis:1c", ".flex-basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("flex-basis:1x", ".flex-basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("flex-basis:2", ".flex-basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("flex-basis:auto", ".flex-basis\\:auto{flex-basis:auto;}");
  assertRule("flex-basis:full", ".flex-basis\\:full{flex-basis:100%;}");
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

describe("flex-grow (flex-grow / grow)", () => {
  // grow: short prefix
  assertRule("grow:0", ".grow\\:0{flex-grow:0;}");
  assertRule("grow:1", ".grow\\:1{flex-grow:1;}");
  assertRule("grow:2", ".grow\\:2{flex-grow:2;}");
  assertRule("grow:[--var]", ".grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("grow:$x", ".grow\\:\\$x{flex-grow:var(--x);}");
  assertRule("grow:inherit", ".grow\\:inherit{flex-grow:inherit;}");
  assertRule("grow:initial", ".grow\\:initial{flex-grow:initial;}");
  assertRule("grow:revert", ".grow\\:revert{flex-grow:revert;}");
  assertRule("grow:revert-layer", ".grow\\:revert-layer{flex-grow:revert-layer;}");
  assertRule("grow:unset", ".grow\\:unset{flex-grow:unset;}");
  // flex-grow: full property-name prefix (alias of grow:)
  assertRule("flex-grow:1", ".flex-grow\\:1{flex-grow:1;}");
  assertRule("flex-grow:2", ".flex-grow\\:2{flex-grow:2;}");
  assertRule("flex-grow:[--var]", ".flex-grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("flex-grow:$x", ".flex-grow\\:\\$x{flex-grow:var(--x);}");
  assertRule("flex-grow:inherit", ".flex-grow\\:inherit{flex-grow:inherit;}");
  assertRule("flex-grow:unset", ".flex-grow\\:unset{flex-grow:unset;}");
});

describe("flex-shrink (flex-shrink / shrink)", () => {
  // shrink: short prefix
  assertRule("shrink:0", ".shrink\\:0{flex-shrink:0;}");
  assertRule("shrink:1", ".shrink\\:1{flex-shrink:1;}");
  assertRule("shrink:2", ".shrink\\:2{flex-shrink:2;}");
  assertRule("shrink:none", ".shrink\\:none{flex-shrink:0;}"); // convenience for 0
  assertRule("shrink:[--var]", ".shrink\\:\\[--var\\]{flex-shrink:var(--var);}");
  assertRule("shrink:$x", ".shrink\\:\\$x{flex-shrink:var(--x);}");
  assertRule("shrink:inherit", ".shrink\\:inherit{flex-shrink:inherit;}");
  assertRule("shrink:initial", ".shrink\\:initial{flex-shrink:initial;}");
  assertRule("shrink:revert", ".shrink\\:revert{flex-shrink:revert;}");
  assertRule("shrink:revert-layer", ".shrink\\:revert-layer{flex-shrink:revert-layer;}");
  assertRule("shrink:unset", ".shrink\\:unset{flex-shrink:unset;}");
  // flex-shrink: full property-name prefix (alias of shrink:)
  assertRule("flex-shrink:1", ".flex-shrink\\:1{flex-shrink:1;}");
  assertRule("flex-shrink:none", ".flex-shrink\\:none{flex-shrink:0;}");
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
  assertRule("column-gap:normal", "");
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
  assertRule("row-gap:normal", "");
});

describe("grid-template-columns (grid-columns / grid-template-columns)", () => {
  // grid-columns: short prefix
  assertRule("grid-columns:3", ".grid-columns\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-columns:none", ".grid-columns\\:none{grid-template-columns:none;}");
  assertRule("grid-columns:subgrid", ".grid-columns\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-columns:stretch", ".grid-columns\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-columns:[--var]", ".grid-columns\\:\\[--var\\]{grid-template-columns:var(--var);}");
  assertRule("grid-columns:$x", ".grid-columns\\:\\$x{grid-template-columns:var(--x);}");
  assertRule("grid-columns:inherit", ".grid-columns\\:inherit{grid-template-columns:inherit;}");
  assertRule("grid-columns:unset", ".grid-columns\\:unset{grid-template-columns:unset;}");
  // old `grid-cols:` abbreviation removed (column is no longer shortened to col)
  assertRule("grid-cols:3", "");
  // grid-template-columns: full property-name prefix
  assertRule("grid-template-columns:3", ".grid-template-columns\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-template-columns:none", ".grid-template-columns\\:none{grid-template-columns:none;}");
  assertRule("grid-template-columns:subgrid", ".grid-template-columns\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-template-columns:stretch", ".grid-template-columns\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-template-columns:[--var]", ".grid-template-columns\\:\\[--var\\]{grid-template-columns:var(--var);}");
  assertRule("grid-template-columns:inherit", ".grid-template-columns\\:inherit{grid-template-columns:inherit;}");
});

describe("grid-template-rows (grid-rows)", () => {
  // grid-rows: short prefix
  assertRule("grid-rows:2", ".grid-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-rows:none", ".grid-rows\\:none{grid-template-rows:none;}");
  assertRule("grid-rows:subgrid", ".grid-rows\\:subgrid{grid-template-rows:subgrid;}");
  assertRule("grid-rows:stretch", ".grid-rows\\:stretch{grid-template-rows:minmax(0, 1fr);}");
  assertRule("grid-rows:[--var]", ".grid-rows\\:\\[--var\\]{grid-template-rows:var(--var);}");
  assertRule("grid-rows:inherit", ".grid-rows\\:inherit{grid-template-rows:inherit;}");
  // grid-template-rows: full property-name prefix
  assertRule("grid-template-rows:2", ".grid-template-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-template-rows:none", ".grid-template-rows\\:none{grid-template-rows:none;}");
  assertRule("grid-template-rows:subgrid", ".grid-template-rows\\:subgrid{grid-template-rows:subgrid;}");
  assertRule("grid-template-rows:$x", ".grid-template-rows\\:\\$x{grid-template-rows:var(--x);}");
  assertRule("grid-template-rows:unset", ".grid-template-rows\\:unset{grid-template-rows:unset;}");
});

describe("grid-template (shorthand)", () => {
  // `none` + the full rows/columns/areas template via `[…]` (underscores → spaces) / `$var` / globals.
  assertRule("grid-template:none", ".grid-template\\:none{grid-template:none;}");
  assertRule("grid-template:[auto_1fr_/_repeat(2,1fr)]", ".grid-template\\:\\[auto_1fr_\\/_repeat\\(2\\,1fr\\)\\]{grid-template:auto 1fr / repeat(2,1fr);}");
  assertRule("grid-template:$x", ".grid-template\\:\\$x{grid-template:var(--x);}");
  assertRule("grid-template:inherit", ".grid-template\\:inherit{grid-template:inherit;}");
  assertRule("grid-template:foo", "");
});

describe("grid-column", () => {
  // line — integer (incl. negative), auto, css-var, global
  assertRule("grid-column:2", ".grid-column\\:2{grid-column:2;}");
  assertRule("grid-column:-2", ".grid-column\\:-2{grid-column:-2;}");
  assertRule("grid-column:auto", ".grid-column\\:auto{grid-column:auto;}");
  assertRule("grid-column:$x", ".grid-column\\:\\$x{grid-column:var(--x);}");
  assertRule("grid-column:inherit", ".grid-column\\:inherit{grid-column:inherit;}");
  // span
  assertRule("grid-column-span:2", ".grid-column-span\\:2{grid-column:span 2/span 2;}");
  assertRule("grid-column-span:full", ".grid-column-span\\:full{grid-column:1/-1;}");
  // start / end
  assertRule("grid-column-start:2", ".grid-column-start\\:2{grid-column-start:2;}");
  assertRule("grid-column-start:auto", ".grid-column-start\\:auto{grid-column-start:auto;}");
  assertRule("grid-column-end:3", ".grid-column-end\\:3{grid-column-end:3;}");
  assertRule("grid-column-end:-1", ".grid-column-end\\:-1{grid-column-end:-1;}");
  // old `grid-col` abbreviation removed (column is no longer shortened to col)
  assertRule("grid-col:2", "");
  assertRule("grid-col-span:2", "");
  assertRule("grid-col-start:2", "");
});

describe("grid-row (grid-row)", () => {
  // line — integer (incl. negative), auto, css-var, global
  assertRule("grid-row:2", ".grid-row\\:2{grid-row:2;}");
  assertRule("grid-row:-2", ".grid-row\\:-2{grid-row:-2;}");
  assertRule("grid-row:auto", ".grid-row\\:auto{grid-row:auto;}");
  assertRule("grid-row:$x", ".grid-row\\:\\$x{grid-row:var(--x);}");
  assertRule("grid-row:inherit", ".grid-row\\:inherit{grid-row:inherit;}");
  // span
  assertRule("grid-row-span:2", ".grid-row-span\\:2{grid-row:span 2/span 2;}");
  assertRule("grid-row-span:full", ".grid-row-span\\:full{grid-row:1/-1;}");
  // start / end
  assertRule("grid-row-start:2", ".grid-row-start\\:2{grid-row-start:2;}");
  assertRule("grid-row-start:auto", ".grid-row-start\\:auto{grid-row-start:auto;}");
  assertRule("grid-row-end:3", ".grid-row-end\\:3{grid-row-end:3;}");
  assertRule("grid-row-end:-1", ".grid-row-end\\:-1{grid-row-end:-1;}");
});

describe("grid-auto-flow (grid-auto-flow / auto-flow)", () => {
  // auto-flow: short prefix — W3C `[row | column] || dense`
  assertRule("auto-flow:row", ".auto-flow\\:row{grid-auto-flow:row;}");
  assertRule("auto-flow:column", ".auto-flow\\:column{grid-auto-flow:column;}");
  assertRule("auto-flow:dense", ".auto-flow\\:dense{grid-auto-flow:dense;}");
  assertRule("auto-flow:row-dense", ".auto-flow\\:row-dense{grid-auto-flow:row dense;}");
  assertRule("auto-flow:column-dense", ".auto-flow\\:column-dense{grid-auto-flow:column dense;}");
  assertRule("auto-flow:inherit", ".auto-flow\\:inherit{grid-auto-flow:inherit;}");
  assertRule("auto-flow:initial", ".auto-flow\\:initial{grid-auto-flow:initial;}");
  assertRule("auto-flow:revert", ".auto-flow\\:revert{grid-auto-flow:revert;}");
  assertRule("auto-flow:revert-layer", ".auto-flow\\:revert-layer{grid-auto-flow:revert-layer;}");
  assertRule("auto-flow:unset", ".auto-flow\\:unset{grid-auto-flow:unset;}");
  // grid-auto-flow: full property-name prefix
  assertRule("grid-auto-flow:row", ".grid-auto-flow\\:row{grid-auto-flow:row;}");
  assertRule("grid-auto-flow:column", ".grid-auto-flow\\:column{grid-auto-flow:column;}");
  assertRule("grid-auto-flow:dense", ".grid-auto-flow\\:dense{grid-auto-flow:dense;}");
  assertRule("grid-auto-flow:row-dense", ".grid-auto-flow\\:row-dense{grid-auto-flow:row dense;}");
  assertRule("grid-auto-flow:column-dense", ".grid-auto-flow\\:column-dense{grid-auto-flow:column dense;}");
  assertRule("grid-auto-flow:inherit", ".grid-auto-flow\\:inherit{grid-auto-flow:inherit;}");
});

describe("grid-auto-columns", () => {
  // W3C <track-size>: track-breadth keywords, flex, length/var/global
  assertRule("grid-auto-columns:auto", ".grid-auto-columns\\:auto{grid-auto-columns:auto;}");
  assertRule("grid-auto-columns:min", ".grid-auto-columns\\:min{grid-auto-columns:min-content;}");
  assertRule("grid-auto-columns:max", ".grid-auto-columns\\:max{grid-auto-columns:max-content;}");
  assertRule("grid-auto-columns:fr", ".grid-auto-columns\\:fr{grid-auto-columns:minmax(0,1fr);}");
  assertRule("grid-auto-columns:[200px]", ".grid-auto-columns\\:\\[200px\\]{grid-auto-columns:200px;}");
  assertRule("grid-auto-columns:$x", ".grid-auto-columns\\:\\$x{grid-auto-columns:var(--x);}");
  assertRule("grid-auto-columns:inherit", ".grid-auto-columns\\:inherit{grid-auto-columns:inherit;}");
  assertRule("grid-auto-columns:unset", ".grid-auto-columns\\:unset{grid-auto-columns:unset;}");
  // `auto-columns:` abbrev
  assertRule("auto-columns:min", ".auto-columns\\:min{grid-auto-columns:min-content;}");
  assertRule("auto-columns:[200px]", ".auto-columns\\:\\[200px\\]{grid-auto-columns:200px;}");
});

describe("grid-auto-rows", () => {
  // W3C <track-size>: track-breadth keywords, flex, length/var/global
  assertRule("grid-auto-rows:auto", ".grid-auto-rows\\:auto{grid-auto-rows:auto;}");
  assertRule("grid-auto-rows:min", ".grid-auto-rows\\:min{grid-auto-rows:min-content;}");
  assertRule("grid-auto-rows:max", ".grid-auto-rows\\:max{grid-auto-rows:max-content;}");
  assertRule("grid-auto-rows:fr", ".grid-auto-rows\\:fr{grid-auto-rows:minmax(0,1fr);}");
  assertRule("grid-auto-rows:[200px]", ".grid-auto-rows\\:\\[200px\\]{grid-auto-rows:200px;}");
  assertRule("grid-auto-rows:$x", ".grid-auto-rows\\:\\$x{grid-auto-rows:var(--x);}");
  assertRule("grid-auto-rows:inherit", ".grid-auto-rows\\:inherit{grid-auto-rows:inherit;}");
  assertRule("grid-auto-rows:unset", ".grid-auto-rows\\:unset{grid-auto-rows:unset;}");
  // `auto-rows:` abbrev
  assertRule("auto-rows:max", ".auto-rows\\:max{grid-auto-rows:max-content;}");
  assertRule("auto-rows:[1fr]", ".auto-rows\\:\\[1fr\\]{grid-auto-rows:1fr;}");
});

describe("grid-area", () => {
  assertRule("grid-area:auto", ".grid-area\\:auto{grid-area:auto;}"); // W3C: auto keyword
  assertRule("grid-area:[a]", ".grid-area\\:\\[a\\]{grid-area:a;}"); // named area via arbitrary
  assertRule("grid-area:[1/1/3/3]", ".grid-area\\:\\[1\\/1\\/3\\/3\\]{grid-area:1/1/3/3;}"); // line-based form
  assertRule("grid-area:$x", ".grid-area\\:\\$x{grid-area:var(--x);}");
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");
  assertRule("grid-area:initial", ".grid-area\\:initial{grid-area:initial;}");
  assertRule("grid-area:revert", ".grid-area\\:revert{grid-area:revert;}");
  assertRule("grid-area:revert-layer", ".grid-area\\:revert-layer{grid-area:revert-layer;}");
  assertRule("grid-area:unset", ".grid-area\\:unset{grid-area:unset;}");
});

// ── Alignment ─────────────────────────────────────────────────────────────────
// One block per property; every value is asserted for BOTH the short prefix and the
// full-name alias, including all five global keywords and negatives.
// justify-content + all align-* use the align map (start/end → flex-start/flex-end);
// justify-items/justify-self and all place-* keep start/end (place map).

describe("justify-content (juc / justify-content)", () => {
  // short prefix
  assertRule("justify-c:center", ".justify-c\\:center{justify-content:center;}");
  assertRule("justify-c:center-safe", ".justify-c\\:center-safe{justify-content:safe center;}");
  assertRule("justify-c:start", ".justify-c\\:start{justify-content:flex-start;}");
  assertRule("justify-c:end", ".justify-c\\:end{justify-content:flex-end;}");
  assertRule("justify-c:end-safe", ".justify-c\\:end-safe{justify-content:safe flex-end;}");
  assertRule("justify-c:normal", ".justify-c\\:normal{justify-content:normal;}");
  assertRule("justify-c:between", ".justify-c\\:between{justify-content:space-between;}");
  assertRule("justify-c:around", ".justify-c\\:around{justify-content:space-around;}");
  assertRule("justify-c:evenly", ".justify-c\\:evenly{justify-content:space-evenly;}");
  assertRule("justify-c:stretch", ".justify-c\\:stretch{justify-content:stretch;}");
  assertRule("justify-c:baseline", ""); // W3C: baseline is align-content-only, invalid for justify-content
  assertRule("justify-c:inherit", ".justify-c\\:inherit{justify-content:inherit;}");
  assertRule("justify-c:initial", ".justify-c\\:initial{justify-content:initial;}");
  assertRule("justify-c:revert", ".justify-c\\:revert{justify-content:revert;}");
  assertRule("justify-c:revert-layer", ".justify-c\\:revert-layer{justify-content:revert-layer;}");
  assertRule("justify-c:unset", ".justify-c\\:unset{justify-content:unset;}");
  // full-name alias
  assertRule("justify-content:center", ".justify-content\\:center{justify-content:center;}");
  assertRule("justify-content:center-safe", ".justify-content\\:center-safe{justify-content:safe center;}");
  assertRule("justify-content:start", ".justify-content\\:start{justify-content:flex-start;}");
  assertRule("justify-content:end", ".justify-content\\:end{justify-content:flex-end;}");
  assertRule("justify-content:end-safe", ".justify-content\\:end-safe{justify-content:safe flex-end;}");
  assertRule("justify-content:normal", ".justify-content\\:normal{justify-content:normal;}");
  assertRule("justify-content:between", ".justify-content\\:between{justify-content:space-between;}");
  assertRule("justify-content:around", ".justify-content\\:around{justify-content:space-around;}");
  assertRule("justify-content:evenly", ".justify-content\\:evenly{justify-content:space-evenly;}");
  assertRule("justify-content:stretch", ".justify-content\\:stretch{justify-content:stretch;}");
  assertRule("justify-content:baseline", "");
  assertRule("justify-content:inherit", ".justify-content\\:inherit{justify-content:inherit;}");
  assertRule("justify-content:initial", ".justify-content\\:initial{justify-content:initial;}");
  assertRule("justify-content:revert", ".justify-content\\:revert{justify-content:revert;}");
  assertRule("justify-content:revert-layer", ".justify-content\\:revert-layer{justify-content:revert-layer;}");
  assertRule("justify-content:unset", ".justify-content\\:unset{justify-content:unset;}");
});

describe("justify-items (jui / justify-items)", () => {
  // short prefix
  assertRule("justify-i:center", ".justify-i\\:center{justify-items:center;}");
  assertRule("justify-i:center-safe", ".justify-i\\:center-safe{justify-items:safe center;}");
  assertRule("justify-i:start", ".justify-i\\:start{justify-items:start;}");
  assertRule("justify-i:end", ".justify-i\\:end{justify-items:end;}");
  assertRule("justify-i:end-safe", ".justify-i\\:end-safe{justify-items:safe end;}");
  assertRule("justify-i:normal", ".justify-i\\:normal{justify-items:normal;}");
  assertRule("justify-i:stretch", ".justify-i\\:stretch{justify-items:stretch;}");
  assertRule("justify-i:inherit", ".justify-i\\:inherit{justify-items:inherit;}");
  assertRule("justify-i:initial", ".justify-i\\:initial{justify-items:initial;}");
  assertRule("justify-i:revert", ".justify-i\\:revert{justify-items:revert;}");
  assertRule("justify-i:revert-layer", ".justify-i\\:revert-layer{justify-items:revert-layer;}");
  assertRule("justify-i:unset", ".justify-i\\:unset{justify-items:unset;}");
  // full-name alias
  assertRule("justify-items:center", ".justify-items\\:center{justify-items:center;}");
  assertRule("justify-items:center-safe", ".justify-items\\:center-safe{justify-items:safe center;}");
  assertRule("justify-items:start", ".justify-items\\:start{justify-items:start;}");
  assertRule("justify-items:end", ".justify-items\\:end{justify-items:end;}");
  assertRule("justify-items:end-safe", ".justify-items\\:end-safe{justify-items:safe end;}");
  assertRule("justify-items:normal", ".justify-items\\:normal{justify-items:normal;}");
  assertRule("justify-items:stretch", ".justify-items\\:stretch{justify-items:stretch;}");
  assertRule("justify-items:inherit", ".justify-items\\:inherit{justify-items:inherit;}");
  assertRule("justify-items:initial", ".justify-items\\:initial{justify-items:initial;}");
  assertRule("justify-items:revert", ".justify-items\\:revert{justify-items:revert;}");
  assertRule("justify-items:revert-layer", ".justify-items\\:revert-layer{justify-items:revert-layer;}");
  assertRule("justify-items:unset", ".justify-items\\:unset{justify-items:unset;}");
});

describe("justify-self (jus / justify-self)", () => {
  // short prefix
  assertRule("justify-s:auto", ".justify-s\\:auto{justify-self:auto;}");
  assertRule("justify-s:center", ".justify-s\\:center{justify-self:center;}");
  assertRule("justify-s:center-safe", ".justify-s\\:center-safe{justify-self:safe center;}");
  assertRule("justify-s:start", ".justify-s\\:start{justify-self:start;}");
  assertRule("justify-s:end", ".justify-s\\:end{justify-self:end;}");
  assertRule("justify-s:end-safe", ".justify-s\\:end-safe{justify-self:safe end;}");
  assertRule("justify-s:stretch", ".justify-s\\:stretch{justify-self:stretch;}");
  assertRule("justify-s:inherit", ".justify-s\\:inherit{justify-self:inherit;}");
  assertRule("justify-s:initial", ".justify-s\\:initial{justify-self:initial;}");
  assertRule("justify-s:revert", ".justify-s\\:revert{justify-self:revert;}");
  assertRule("justify-s:revert-layer", ".justify-s\\:revert-layer{justify-self:revert-layer;}");
  assertRule("justify-s:unset", ".justify-s\\:unset{justify-self:unset;}");
  // full-name alias
  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
  assertRule("justify-self:center", ".justify-self\\:center{justify-self:center;}");
  assertRule("justify-self:center-safe", ".justify-self\\:center-safe{justify-self:safe center;}");
  assertRule("justify-self:start", ".justify-self\\:start{justify-self:start;}");
  assertRule("justify-self:end", ".justify-self\\:end{justify-self:end;}");
  assertRule("justify-self:end-safe", ".justify-self\\:end-safe{justify-self:safe end;}");
  assertRule("justify-self:stretch", ".justify-self\\:stretch{justify-self:stretch;}");
  assertRule("justify-self:inherit", ".justify-self\\:inherit{justify-self:inherit;}");
  assertRule("justify-self:initial", ".justify-self\\:initial{justify-self:initial;}");
  assertRule("justify-self:revert", ".justify-self\\:revert{justify-self:revert;}");
  assertRule("justify-self:revert-layer", ".justify-self\\:revert-layer{justify-self:revert-layer;}");
  assertRule("justify-self:unset", ".justify-self\\:unset{justify-self:unset;}");
});

describe("align-content (alc / align-content)", () => {
  // short prefix
  assertRule("align-c:center", ".align-c\\:center{align-content:center;}");
  assertRule("align-c:start", ".align-c\\:start{align-content:flex-start;}");
  assertRule("align-c:end", ".align-c\\:end{align-content:flex-end;}");
  assertRule("align-c:normal", ".align-c\\:normal{align-content:normal;}");
  assertRule("align-c:between", ".align-c\\:between{align-content:space-between;}");
  assertRule("align-c:around", ".align-c\\:around{align-content:space-around;}");
  assertRule("align-c:evenly", ".align-c\\:evenly{align-content:space-evenly;}");
  assertRule("align-c:baseline", ".align-c\\:baseline{align-content:baseline;}"); // W3C: baseline IS valid for align-content
  assertRule("align-c:stretch", ".align-c\\:stretch{align-content:stretch;}");
  assertRule("align-c:inherit", ".align-c\\:inherit{align-content:inherit;}");
  assertRule("align-c:initial", ".align-c\\:initial{align-content:initial;}");
  assertRule("align-c:revert", ".align-c\\:revert{align-content:revert;}");
  assertRule("align-c:revert-layer", ".align-c\\:revert-layer{align-content:revert-layer;}");
  assertRule("align-c:unset", ".align-c\\:unset{align-content:unset;}");
  // full-name alias
  assertRule("align-content:center", ".align-content\\:center{align-content:center;}");
  assertRule("align-content:start", ".align-content\\:start{align-content:flex-start;}");
  assertRule("align-content:end", ".align-content\\:end{align-content:flex-end;}");
  assertRule("align-content:normal", ".align-content\\:normal{align-content:normal;}");
  assertRule("align-content:between", ".align-content\\:between{align-content:space-between;}");
  assertRule("align-content:around", ".align-content\\:around{align-content:space-around;}");
  assertRule("align-content:evenly", ".align-content\\:evenly{align-content:space-evenly;}");
  assertRule("align-content:baseline", ".align-content\\:baseline{align-content:baseline;}");
  assertRule("align-content:stretch", ".align-content\\:stretch{align-content:stretch;}");
  assertRule("align-content:inherit", ".align-content\\:inherit{align-content:inherit;}");
  assertRule("align-content:initial", ".align-content\\:initial{align-content:initial;}");
  assertRule("align-content:revert", ".align-content\\:revert{align-content:revert;}");
  assertRule("align-content:revert-layer", ".align-content\\:revert-layer{align-content:revert-layer;}");
  assertRule("align-content:unset", ".align-content\\:unset{align-content:unset;}");
});

describe("align-items (ali / align-items)", () => {
  // short prefix
  assertRule("align-i:center", ".align-i\\:center{align-items:center;}");
  assertRule("align-i:center-safe", ".align-i\\:center-safe{align-items:safe center;}");
  assertRule("align-i:start", ".align-i\\:start{align-items:flex-start;}");
  assertRule("align-i:end", ".align-i\\:end{align-items:flex-end;}");
  assertRule("align-i:end-safe", ".align-i\\:end-safe{align-items:safe flex-end;}");
  assertRule("align-i:baseline", ".align-i\\:baseline{align-items:baseline;}");
  assertRule("align-i:baseline-last", ".align-i\\:baseline-last{align-items:last baseline;}");
  assertRule("align-i:stretch", ".align-i\\:stretch{align-items:stretch;}");
  assertRule("align-i:inherit", ".align-i\\:inherit{align-items:inherit;}");
  assertRule("align-i:initial", ".align-i\\:initial{align-items:initial;}");
  assertRule("align-i:revert", ".align-i\\:revert{align-items:revert;}");
  assertRule("align-i:revert-layer", ".align-i\\:revert-layer{align-items:revert-layer;}");
  assertRule("align-i:unset", ".align-i\\:unset{align-items:unset;}");
  // full-name alias
  assertRule("align-items:center", ".align-items\\:center{align-items:center;}");
  assertRule("align-items:center-safe", ".align-items\\:center-safe{align-items:safe center;}");
  assertRule("align-items:start", ".align-items\\:start{align-items:flex-start;}");
  assertRule("align-items:end", ".align-items\\:end{align-items:flex-end;}");
  assertRule("align-items:end-safe", ".align-items\\:end-safe{align-items:safe flex-end;}");
  assertRule("align-items:baseline", ".align-items\\:baseline{align-items:baseline;}");
  assertRule("align-items:baseline-last", ".align-items\\:baseline-last{align-items:last baseline;}");
  assertRule("align-items:stretch", ".align-items\\:stretch{align-items:stretch;}");
  assertRule("align-items:inherit", ".align-items\\:inherit{align-items:inherit;}");
  assertRule("align-items:initial", ".align-items\\:initial{align-items:initial;}");
  assertRule("align-items:revert", ".align-items\\:revert{align-items:revert;}");
  assertRule("align-items:revert-layer", ".align-items\\:revert-layer{align-items:revert-layer;}");
  assertRule("align-items:unset", ".align-items\\:unset{align-items:unset;}");
  // legacy `items:` prefix removed in favour of align-i:
  assertRule("items:center", "");
});

describe("align-self (als / align-self)", () => {
  // short prefix
  assertRule("align-s:auto", ".align-s\\:auto{align-self:auto;}");
  assertRule("align-s:center", ".align-s\\:center{align-self:center;}");
  assertRule("align-s:center-safe", ".align-s\\:center-safe{align-self:safe center;}");
  assertRule("align-s:start", ".align-s\\:start{align-self:flex-start;}");
  assertRule("align-s:end", ".align-s\\:end{align-self:flex-end;}");
  assertRule("align-s:end-safe", ".align-s\\:end-safe{align-self:safe flex-end;}");
  assertRule("align-s:baseline", ".align-s\\:baseline{align-self:baseline;}");
  assertRule("align-s:baseline-last", ".align-s\\:baseline-last{align-self:last baseline;}");
  assertRule("align-s:stretch", ".align-s\\:stretch{align-self:stretch;}");
  assertRule("align-s:inherit", ".align-s\\:inherit{align-self:inherit;}");
  assertRule("align-s:initial", ".align-s\\:initial{align-self:initial;}");
  assertRule("align-s:revert", ".align-s\\:revert{align-self:revert;}");
  assertRule("align-s:revert-layer", ".align-s\\:revert-layer{align-self:revert-layer;}");
  assertRule("align-s:unset", ".align-s\\:unset{align-self:unset;}");
  // full-name alias
  assertRule("align-self:auto", ".align-self\\:auto{align-self:auto;}");
  assertRule("align-self:center", ".align-self\\:center{align-self:center;}");
  assertRule("align-self:center-safe", ".align-self\\:center-safe{align-self:safe center;}");
  assertRule("align-self:start", ".align-self\\:start{align-self:flex-start;}");
  assertRule("align-self:end", ".align-self\\:end{align-self:flex-end;}");
  assertRule("align-self:end-safe", ".align-self\\:end-safe{align-self:safe flex-end;}");
  assertRule("align-self:baseline", ".align-self\\:baseline{align-self:baseline;}");
  assertRule("align-self:baseline-last", ".align-self\\:baseline-last{align-self:last baseline;}");
  assertRule("align-self:stretch", ".align-self\\:stretch{align-self:stretch;}");
  assertRule("align-self:inherit", ".align-self\\:inherit{align-self:inherit;}");
  assertRule("align-self:initial", ".align-self\\:initial{align-self:initial;}");
  assertRule("align-self:revert", ".align-self\\:revert{align-self:revert;}");
  assertRule("align-self:revert-layer", ".align-self\\:revert-layer{align-self:revert-layer;}");
  assertRule("align-self:unset", ".align-self\\:unset{align-self:unset;}");
  // legacy `self:` prefix removed in favour of align-s:
  assertRule("self:end", "");
});

describe("place-content (plc / place-content)", () => {
  // short prefix
  assertRule("place-c:center", ".place-c\\:center{place-content:center;}");
  assertRule("place-c:center-safe", ".place-c\\:center-safe{place-content:safe center;}");
  assertRule("place-c:start", ".place-c\\:start{place-content:start;}");
  assertRule("place-c:end", ".place-c\\:end{place-content:end;}");
  assertRule("place-c:end-safe", ".place-c\\:end-safe{place-content:safe end;}");
  assertRule("place-c:between", ".place-c\\:between{place-content:space-between;}");
  assertRule("place-c:around", ".place-c\\:around{place-content:space-around;}");
  assertRule("place-c:evenly", ".place-c\\:evenly{place-content:space-evenly;}");
  assertRule("place-c:stretch", ".place-c\\:stretch{place-content:stretch;}");
  assertRule("place-c:baseline", ""); // W3C: single baseline invalid for place-content (justify-content rejects it)
  assertRule("place-c:inherit", ".place-c\\:inherit{place-content:inherit;}");
  assertRule("place-c:initial", ".place-c\\:initial{place-content:initial;}");
  assertRule("place-c:revert", ".place-c\\:revert{place-content:revert;}");
  assertRule("place-c:revert-layer", ".place-c\\:revert-layer{place-content:revert-layer;}");
  assertRule("place-c:unset", ".place-c\\:unset{place-content:unset;}");
  // full-name alias
  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-content:center-safe", ".place-content\\:center-safe{place-content:safe center;}");
  assertRule("place-content:start", ".place-content\\:start{place-content:start;}");
  assertRule("place-content:end", ".place-content\\:end{place-content:end;}");
  assertRule("place-content:end-safe", ".place-content\\:end-safe{place-content:safe end;}");
  assertRule("place-content:between", ".place-content\\:between{place-content:space-between;}");
  assertRule("place-content:around", ".place-content\\:around{place-content:space-around;}");
  assertRule("place-content:evenly", ".place-content\\:evenly{place-content:space-evenly;}");
  assertRule("place-content:stretch", ".place-content\\:stretch{place-content:stretch;}");
  assertRule("place-content:baseline", "");
  assertRule("place-content:inherit", ".place-content\\:inherit{place-content:inherit;}");
  assertRule("place-content:initial", ".place-content\\:initial{place-content:initial;}");
  assertRule("place-content:revert", ".place-content\\:revert{place-content:revert;}");
  assertRule("place-content:revert-layer", ".place-content\\:revert-layer{place-content:revert-layer;}");
  assertRule("place-content:unset", ".place-content\\:unset{place-content:unset;}");
});

describe("place-items (pli / place-items)", () => {
  // short prefix
  assertRule("place-i:center", ".place-i\\:center{place-items:center;}");
  assertRule("place-i:center-safe", ".place-i\\:center-safe{place-items:safe center;}");
  assertRule("place-i:start", ".place-i\\:start{place-items:start;}");
  assertRule("place-i:end", ".place-i\\:end{place-items:end;}");
  assertRule("place-i:end-safe", ".place-i\\:end-safe{place-items:safe end;}");
  assertRule("place-i:baseline", ".place-i\\:baseline{place-items:baseline;}"); // valid: both longhands accept baseline
  assertRule("place-i:stretch", ".place-i\\:stretch{place-items:stretch;}");
  assertRule("place-i:inherit", ".place-i\\:inherit{place-items:inherit;}");
  assertRule("place-i:initial", ".place-i\\:initial{place-items:initial;}");
  assertRule("place-i:revert", ".place-i\\:revert{place-items:revert;}");
  assertRule("place-i:revert-layer", ".place-i\\:revert-layer{place-items:revert-layer;}");
  assertRule("place-i:unset", ".place-i\\:unset{place-items:unset;}");
  // full-name alias
  assertRule("place-items:center", ".place-items\\:center{place-items:center;}");
  assertRule("place-items:center-safe", ".place-items\\:center-safe{place-items:safe center;}");
  assertRule("place-items:start", ".place-items\\:start{place-items:start;}");
  assertRule("place-items:end", ".place-items\\:end{place-items:end;}");
  assertRule("place-items:end-safe", ".place-items\\:end-safe{place-items:safe end;}");
  assertRule("place-items:baseline", ".place-items\\:baseline{place-items:baseline;}");
  assertRule("place-items:stretch", ".place-items\\:stretch{place-items:stretch;}");
  assertRule("place-items:inherit", ".place-items\\:inherit{place-items:inherit;}");
  assertRule("place-items:initial", ".place-items\\:initial{place-items:initial;}");
  assertRule("place-items:revert", ".place-items\\:revert{place-items:revert;}");
  assertRule("place-items:revert-layer", ".place-items\\:revert-layer{place-items:revert-layer;}");
  assertRule("place-items:unset", ".place-items\\:unset{place-items:unset;}");
});

describe("place-self (pls / place-self)", () => {
  // short prefix
  assertRule("place-s:auto", ".place-s\\:auto{place-self:auto;}");
  assertRule("place-s:center", ".place-s\\:center{place-self:center;}");
  assertRule("place-s:center-safe", ".place-s\\:center-safe{place-self:safe center;}");
  assertRule("place-s:start", ".place-s\\:start{place-self:start;}");
  assertRule("place-s:end", ".place-s\\:end{place-self:end;}");
  assertRule("place-s:end-safe", ".place-s\\:end-safe{place-self:safe end;}");
  assertRule("place-s:stretch", ".place-s\\:stretch{place-self:stretch;}");
  assertRule("place-s:inherit", ".place-s\\:inherit{place-self:inherit;}");
  assertRule("place-s:initial", ".place-s\\:initial{place-self:initial;}");
  assertRule("place-s:revert", ".place-s\\:revert{place-self:revert;}");
  assertRule("place-s:revert-layer", ".place-s\\:revert-layer{place-self:revert-layer;}");
  assertRule("place-s:unset", ".place-s\\:unset{place-self:unset;}");
  // full-name alias
  assertRule("place-self:auto", ".place-self\\:auto{place-self:auto;}");
  assertRule("place-self:center", ".place-self\\:center{place-self:center;}");
  assertRule("place-self:center-safe", ".place-self\\:center-safe{place-self:safe center;}");
  assertRule("place-self:start", ".place-self\\:start{place-self:start;}");
  assertRule("place-self:end", ".place-self\\:end{place-self:end;}");
  assertRule("place-self:end-safe", ".place-self\\:end-safe{place-self:safe end;}");
  assertRule("place-self:stretch", ".place-self\\:stretch{place-self:stretch;}");
  assertRule("place-self:inherit", ".place-self\\:inherit{place-self:inherit;}");
  assertRule("place-self:initial", ".place-self\\:initial{place-self:initial;}");
  assertRule("place-self:revert", ".place-self\\:revert{place-self:revert;}");
  assertRule("place-self:revert-layer", ".place-self\\:revert-layer{place-self:revert-layer;}");
  assertRule("place-self:unset", ".place-self\\:unset{place-self:unset;}");
});
