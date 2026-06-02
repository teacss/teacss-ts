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

// juc = justify-content; uses the flexbox align map: start/end → flex-start/flex-end.
describe("juc — justify-content (align map)", () => {
  assertRule("juc:center", ".juc\\:center{justify-content:center;}");
  assertRule("juc:start", ".juc\\:start{justify-content:flex-start;}");
  assertRule("juc:end", ".juc\\:end{justify-content:flex-end;}");
  assertRule("juc:normal", ".juc\\:normal{justify-content:normal;}");
  assertRule("juc:between", ".juc\\:between{justify-content:space-between;}");
  assertRule("juc:around", ".juc\\:around{justify-content:space-around;}");
  assertRule("juc:evenly", ".juc\\:evenly{justify-content:space-evenly;}");
  assertRule("juc:stretch", ".juc\\:stretch{justify-content:stretch;}");
  assertRule("juc:center-safe", ".juc\\:center-safe{justify-content:safe center;}");
  assertRule("juc:end-safe", ".juc\\:end-safe{justify-content:safe flex-end;}");
  // W3C: baseline is an align-content value, not valid for justify-content.
  assertRule("juc:baseline", "");
  assertRule("juc:inherit", ".juc\\:inherit{justify-content:inherit;}");
  assertRule("juc:unset", ".juc\\:unset{justify-content:unset;}");
});

// jui = justify-items, jus = justify-self; both use the place map: start/end stay start/end.
describe("jui / jus — justify-items / justify-self (place map)", () => {
  assertRule("jui:start", ".jui\\:start{justify-items:start;}");
  assertRule("jui:end", ".jui\\:end{justify-items:end;}");
  assertRule("jui:center", ".jui\\:center{justify-items:center;}");
  assertRule("jui:center-safe", ".jui\\:center-safe{justify-items:safe center;}");
  assertRule("jui:end-safe", ".jui\\:end-safe{justify-items:safe end;}");
  assertRule("jui:normal", ".jui\\:normal{justify-items:normal;}");
  assertRule("jui:stretch", ".jui\\:stretch{justify-items:stretch;}");
  assertRule("jui:inherit", ".jui\\:inherit{justify-items:inherit;}");

  assertRule("jus:auto", ".jus\\:auto{justify-self:auto;}");
  assertRule("jus:start", ".jus\\:start{justify-self:start;}");
  assertRule("jus:end", ".jus\\:end{justify-self:end;}");
  assertRule("jus:center", ".jus\\:center{justify-self:center;}");
  assertRule("jus:center-safe", ".jus\\:center-safe{justify-self:safe center;}");
  assertRule("jus:end-safe", ".jus\\:end-safe{justify-self:safe end;}");
  assertRule("jus:stretch", ".jus\\:stretch{justify-self:stretch;}");
  assertRule("jus:inherit", ".jus\\:inherit{justify-self:inherit;}");
});

// Full property-name prefixes are kept as aliases of the short forms.
describe("justify-* full-name aliases", () => {
  assertRule("justify-content:center", ".justify-content\\:center{justify-content:center;}");
  assertRule("justify-content:start", ".justify-content\\:start{justify-content:flex-start;}");
  assertRule("justify-content:between", ".justify-content\\:between{justify-content:space-between;}");
  assertRule("justify-content:baseline", "");
  assertRule("justify-items:start", ".justify-items\\:start{justify-items:start;}");
  assertRule("justify-items:end-safe", ".justify-items\\:end-safe{justify-items:safe end;}");
  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
  assertRule("justify-self:center", ".justify-self\\:center{justify-self:center;}");
});

// alc/ali/als = align-content/items/self; all use the flexbox align map: start/end → flex-start/flex-end.
describe("alc — align-content (align map)", () => {
  assertRule("alc:center", ".alc\\:center{align-content:center;}");
  assertRule("alc:start", ".alc\\:start{align-content:flex-start;}");
  assertRule("alc:end", ".alc\\:end{align-content:flex-end;}");
  assertRule("alc:normal", ".alc\\:normal{align-content:normal;}");
  assertRule("alc:between", ".alc\\:between{align-content:space-between;}");
  assertRule("alc:around", ".alc\\:around{align-content:space-around;}");
  assertRule("alc:evenly", ".alc\\:evenly{align-content:space-evenly;}");
  assertRule("alc:baseline", ".alc\\:baseline{align-content:baseline;}");
  assertRule("alc:stretch", ".alc\\:stretch{align-content:stretch;}");
  assertRule("alc:inherit", ".alc\\:inherit{align-content:inherit;}");
});

describe("ali — align-items (align map)", () => {
  assertRule("ali:center", ".ali\\:center{align-items:center;}");
  assertRule("ali:center-safe", ".ali\\:center-safe{align-items:safe center;}");
  assertRule("ali:start", ".ali\\:start{align-items:flex-start;}");
  assertRule("ali:end", ".ali\\:end{align-items:flex-end;}");
  assertRule("ali:end-safe", ".ali\\:end-safe{align-items:safe flex-end;}");
  assertRule("ali:baseline", ".ali\\:baseline{align-items:baseline;}");
  assertRule("ali:baseline-last", ".ali\\:baseline-last{align-items:last baseline;}");
  assertRule("ali:stretch", ".ali\\:stretch{align-items:stretch;}");
  assertRule("ali:inherit", ".ali\\:inherit{align-items:inherit;}");
});

describe("als — align-self (align map)", () => {
  assertRule("als:auto", ".als\\:auto{align-self:auto;}");
  assertRule("als:center", ".als\\:center{align-self:center;}");
  assertRule("als:center-safe", ".als\\:center-safe{align-self:safe center;}");
  assertRule("als:start", ".als\\:start{align-self:flex-start;}");
  assertRule("als:end", ".als\\:end{align-self:flex-end;}");
  assertRule("als:end-safe", ".als\\:end-safe{align-self:safe flex-end;}");
  assertRule("als:baseline", ".als\\:baseline{align-self:baseline;}");
  assertRule("als:baseline-last", ".als\\:baseline-last{align-self:last baseline;}");
  assertRule("als:stretch", ".als\\:stretch{align-self:stretch;}");
  assertRule("als:inherit", ".als\\:inherit{align-self:inherit;}");
});

// Full property-name prefixes are kept as aliases of the short forms.
describe("align-* full-name aliases", () => {
  assertRule("align-content:between", ".align-content\\:between{align-content:space-between;}");
  assertRule("align-content:baseline", ".align-content\\:baseline{align-content:baseline;}");
  assertRule("align-items:start", ".align-items\\:start{align-items:flex-start;}");
  assertRule("align-items:baseline-last", ".align-items\\:baseline-last{align-items:last baseline;}");
  assertRule("align-self:auto", ".align-self\\:auto{align-self:auto;}");
  assertRule("align-self:center-safe", ".align-self\\:center-safe{align-self:safe center;}");
});

// Legacy tailwind-style `items:` / `self:` are removed in favour of ali: / als:.
describe("align legacy prefixes removed", () => {
  assertRule("items:center", "");
  assertRule("self:end", "");
});

// plc/pli/pls = place-content/items/self; all use the place map: start/end stay start/end.
describe("plc — place-content (place map)", () => {
  assertRule("plc:center", ".plc\\:center{place-content:center;}");
  assertRule("plc:center-safe", ".plc\\:center-safe{place-content:safe center;}");
  assertRule("plc:start", ".plc\\:start{place-content:start;}");
  assertRule("plc:end", ".plc\\:end{place-content:end;}");
  assertRule("plc:end-safe", ".plc\\:end-safe{place-content:safe end;}");
  assertRule("plc:between", ".plc\\:between{place-content:space-between;}");
  assertRule("plc:around", ".plc\\:around{place-content:space-around;}");
  assertRule("plc:evenly", ".plc\\:evenly{place-content:space-evenly;}");
  assertRule("plc:stretch", ".plc\\:stretch{place-content:stretch;}");
  // W3C: single `baseline` is invalid for place-content (justify-content rejects it).
  assertRule("plc:baseline", "");
  assertRule("plc:inherit", ".plc\\:inherit{place-content:inherit;}");
});

describe("pli — place-items (place map)", () => {
  assertRule("pli:center", ".pli\\:center{place-items:center;}");
  assertRule("pli:center-safe", ".pli\\:center-safe{place-items:safe center;}");
  assertRule("pli:start", ".pli\\:start{place-items:start;}");
  assertRule("pli:end", ".pli\\:end{place-items:end;}");
  assertRule("pli:end-safe", ".pli\\:end-safe{place-items:safe end;}");
  // place-items: single `baseline` is valid (both align-items and justify-items accept it).
  assertRule("pli:baseline", ".pli\\:baseline{place-items:baseline;}");
  assertRule("pli:stretch", ".pli\\:stretch{place-items:stretch;}");
  assertRule("pli:inherit", ".pli\\:inherit{place-items:inherit;}");
});

describe("pls — place-self (place map)", () => {
  assertRule("pls:auto", ".pls\\:auto{place-self:auto;}");
  assertRule("pls:center", ".pls\\:center{place-self:center;}");
  assertRule("pls:center-safe", ".pls\\:center-safe{place-self:safe center;}");
  assertRule("pls:start", ".pls\\:start{place-self:start;}");
  assertRule("pls:end", ".pls\\:end{place-self:end;}");
  assertRule("pls:end-safe", ".pls\\:end-safe{place-self:safe end;}");
  assertRule("pls:stretch", ".pls\\:stretch{place-self:stretch;}");
  assertRule("pls:inherit", ".pls\\:inherit{place-self:inherit;}");
});

// Full property-name prefixes are kept as aliases of the short forms.
describe("place-* full-name aliases", () => {
  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-content:baseline", "");
  assertRule("place-items:baseline", ".place-items\\:baseline{place-items:baseline;}");
  assertRule("place-self:auto", ".place-self\\:auto{place-self:auto;}");
});

describe("W3C: global keywords", () => {
  assertRule("grow:inherit", ".grow\\:inherit{flex-grow:inherit;}");
  assertRule("basis:inherit", ".basis\\:inherit{flex-basis:inherit;}");
  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");
  assertRule("juc:inherit", ".juc\\:inherit{justify-content:inherit;}");
  assertRule("ali:inherit", ".ali\\:inherit{align-items:inherit;}");
  assertRule("place-content:inherit", ".place-content\\:inherit{place-content:inherit;}");
});
