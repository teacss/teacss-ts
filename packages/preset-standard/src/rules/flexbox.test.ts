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

describe("flex-direction / flex-wrap", () => {
  assertRule("flex:row", ".flex\\:row{flex-direction:row;}");
  assertRule("flex:row-reverse", ".flex\\:row-reverse{flex-direction:row-reverse;}");
  assertRule("flex:column", ".flex\\:column{flex-direction:column;}");
  assertRule("flex:column-reverse", ".flex\\:column-reverse{flex-direction:column-reverse;}");
  assertRule("flex:wrap", ".flex\\:wrap{flex-wrap:wrap;}");
  assertRule("flex:nowrap", ".flex\\:nowrap{flex-wrap:nowrap;}");
  assertRule("flex:wrap-reverse", ".flex\\:wrap-reverse{flex-wrap:wrap-reverse;}");
});

describe("flex-basis", () => {
  assertRule("basis:2", ".basis\\:2{flex-basis:calc(var(--spacing) * 2);}");
  assertRule("basis:1x", ".basis\\:1x{flex-basis:var(--spacing-1x);}");
  assertRule("basis:1c", ".basis\\:1c{flex-basis:var(--container-1c);}");
  assertRule("basis:auto", ".basis\\:auto{flex-basis:auto;}");
  assertRule("basis:full", ".basis\\:full{flex-basis:100%;}");
  assertRule("basis:px", ".basis\\:px{flex-basis:1px;}");
});

describe("flex-grow / flex-shrink", () => {
  assertRule("grow:2", ".grow\\:2{flex-grow:2;}");
  assertRule("grow:[--var]", ".grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("shrink:none", ".shrink\\:none{flex-shrink:0;}");
  assertRule("shrink:2", ".shrink\\:2{flex-shrink:2;}");
});

describe("order", () => {
  assertRule("order:first", ".order\\:first{order:calc(-infinity);}");
  assertRule("order:last", ".order\\:last{order:calc(infinity);}");
  assertRule("order:none", ".order\\:none{order:0;}");
  assertRule("order:2", ".order\\:2{order:2;}");
  assertRule("order:-2", ".order\\:-2{order:-2;}");
});

describe("gap", () => {
  assertRule("gap:2", ".gap\\:2{gap:calc(var(--spacing) * 2);}");
  assertRule("gap:1x", ".gap\\:1x{gap:var(--spacing-1x);}");
  assertRule("gap:[2]", ".gap\\:\\[2\\]{gap:2;}");
  assertRule("gap-x:2", ".gap-x\\:2{column-gap:calc(var(--spacing) * 2);}");
  assertRule("gap-y:4", ".gap-y\\:4{row-gap:calc(var(--spacing) * 4);}");
});

describe("grid templates", () => {
  assertRule("grid-cols:3", ".grid-cols\\:3{grid-template-columns:repeat(3,minmax(0,1fr));}");
  assertRule("grid-rows:2", ".grid-rows\\:2{grid-template-rows:repeat(2,minmax(0,1fr));}");
  assertRule("grid-cols:none", ".grid-cols\\:none{grid-template-columns:none;}");
  assertRule("grid-cols:subgrid", ".grid-cols\\:subgrid{grid-template-columns:subgrid;}");
  assertRule("grid-cols:stretch", ".grid-cols\\:stretch{grid-template-columns:minmax(0, 1fr);}");
  assertRule("grid-cols:[--var]", ".grid-cols\\:\\[--var\\]{grid-template-columns:var(--var);}");
});

describe("grid-column / grid-row", () => {
  assertRule("grid-col:2", ".grid-col\\:2{grid-column:2;}");
  assertRule("grid-col:auto", ".grid-col\\:auto{grid-column:auto;}");
  assertRule("grid-col-span:2", ".grid-col-span\\:2{grid-column:span 2/span 2;}");
  assertRule("grid-col-span:full", ".grid-col-span\\:full{grid-column:1/-1;}");
  assertRule("grid-col-start:2", ".grid-col-start\\:2{grid-column-start:2;}");
  assertRule("grid-row-end:3", ".grid-row-end\\:3{grid-row-end:3;}");
  assertRule("grid-row:auto", ".grid-row\\:auto{grid-row:auto;}");
});

describe("grid-auto-flow / grid-auto-cols/rows", () => {
  assertRule("grid-flow:row", ".grid-flow\\:row{grid-auto-flow:row;}");
  assertRule("grid-flow:row-dense", ".grid-flow\\:row-dense{grid-auto-flow:row dense;}");
  assertRule("grid-auto-cols:min", ".grid-auto-cols\\:min{grid-auto-columns:min-content;}");
  assertRule("grid-auto-rows:max", ".grid-auto-rows\\:max{grid-auto-rows:max-content;}");
});

describe("grid-area", () => {
  assertRule("grid-area:[a]", ".grid-area\\:\\[a\\]{grid-area:a;}");
});

describe("justify / align / place", () => {
  assertRule("align-content:between", ".align-content\\:between{align-content:space-between;}");
  assertRule("items:center", ".items\\:center{align-items:center;}");
  assertRule("items:start", ".items\\:start{align-items:flex-start;}");
  assertRule("self:end", ".self\\:end{align-self:flex-end;}");
  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-items:center", ".place-items\\:center{place-items:center;}");
  assertRule("place-self:start", ".place-self\\:start{place-self:start;}");
});

// justify-content uses the flexbox align map: start/end → flex-start/flex-end.
describe("justify-content (align map)", () => {
  assertRule("justify:center", ".justify\\:center{justify-content:center;}");
  assertRule("justify:start", ".justify\\:start{justify-content:flex-start;}");
  assertRule("justify:end", ".justify\\:end{justify-content:flex-end;}");
  assertRule("justify:normal", ".justify\\:normal{justify-content:normal;}");
  assertRule("justify:between", ".justify\\:between{justify-content:space-between;}");
  assertRule("justify:around", ".justify\\:around{justify-content:space-around;}");
  assertRule("justify:evenly", ".justify\\:evenly{justify-content:space-evenly;}");
  assertRule("justify:stretch", ".justify\\:stretch{justify-content:stretch;}");
  assertRule("justify:center-safe", ".justify\\:center-safe{justify-content:safe center;}");
  assertRule("justify:end-safe", ".justify\\:end-safe{justify-content:safe flex-end;}");
  // W3C: baseline is an align-content value, not valid for justify-content.
  assertRule("justify:baseline", "");
  assertRule("justify:inherit", ".justify\\:inherit{justify-content:inherit;}");
  assertRule("justify:unset", ".justify\\:unset{justify-content:unset;}");
});

// justify-items / justify-self use the place map: start/end stay start/end (grid axis).
describe("justify-items / justify-self (place map)", () => {
  assertRule("justify-items:start", ".justify-items\\:start{justify-items:start;}");
  assertRule("justify-items:end", ".justify-items\\:end{justify-items:end;}");
  assertRule("justify-items:center", ".justify-items\\:center{justify-items:center;}");
  assertRule("justify-items:center-safe", ".justify-items\\:center-safe{justify-items:safe center;}");
  assertRule("justify-items:end-safe", ".justify-items\\:end-safe{justify-items:safe end;}");
  assertRule("justify-items:normal", ".justify-items\\:normal{justify-items:normal;}");
  assertRule("justify-items:stretch", ".justify-items\\:stretch{justify-items:stretch;}");
  assertRule("justify-items:inherit", ".justify-items\\:inherit{justify-items:inherit;}");

  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
  assertRule("justify-self:start", ".justify-self\\:start{justify-self:start;}");
  assertRule("justify-self:end", ".justify-self\\:end{justify-self:end;}");
  assertRule("justify-self:center", ".justify-self\\:center{justify-self:center;}");
  assertRule("justify-self:center-safe", ".justify-self\\:center-safe{justify-self:safe center;}");
  assertRule("justify-self:end-safe", ".justify-self\\:end-safe{justify-self:safe end;}");
  assertRule("justify-self:stretch", ".justify-self\\:stretch{justify-self:stretch;}");
  assertRule("justify-self:inherit", ".justify-self\\:inherit{justify-self:inherit;}");
});

describe("W3C: global keywords", () => {
  assertRule("grow:inherit", ".grow\\:inherit{flex-grow:inherit;}");
  assertRule("basis:inherit", ".basis\\:inherit{flex-basis:inherit;}");
  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");
  assertRule("justify:inherit", ".justify\\:inherit{justify-content:inherit;}");
  assertRule("items:inherit", ".items\\:inherit{align-items:inherit;}");
  assertRule("place-content:inherit", ".place-content\\:inherit{place-content:inherit;}");
});
