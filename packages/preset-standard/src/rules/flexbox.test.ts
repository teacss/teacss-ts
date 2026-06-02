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
  assertRule("basis:inherit", ".basis\\:inherit{flex-basis:inherit;}");
});

describe("flex-grow / flex-shrink", () => {
  assertRule("grow:2", ".grow\\:2{flex-grow:2;}");
  assertRule("grow:[--var]", ".grow\\:\\[--var\\]{flex-grow:var(--var);}");
  assertRule("grow:inherit", ".grow\\:inherit{flex-grow:inherit;}");
  assertRule("shrink:none", ".shrink\\:none{flex-shrink:0;}");
  assertRule("shrink:2", ".shrink\\:2{flex-shrink:2;}");
});

describe("order", () => {
  assertRule("order:first", ".order\\:first{order:calc(-infinity);}");
  assertRule("order:last", ".order\\:last{order:calc(infinity);}");
  assertRule("order:none", ".order\\:none{order:0;}");
  assertRule("order:2", ".order\\:2{order:2;}");
  assertRule("order:-2", ".order\\:-2{order:-2;}");
  assertRule("order:inherit", ".order\\:inherit{order:inherit;}");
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
  assertRule("grid-area:inherit", ".grid-area\\:inherit{grid-area:inherit;}");
});

// ── Alignment ─────────────────────────────────────────────────────────────────
// One block per property: short prefix is primary, full property name is an alias.
// content/items/self of `justify`+`align` map start/end → flex-start/flex-end (align map);
// `justify-items`/`justify-self` and all `place-*` keep start/end (place map).
// Every value in the property's set is asserted, including all five global keywords.

describe("justify-content (juc)", () => {
  assertRule("juc:center", ".juc\\:center{justify-content:center;}");
  assertRule("juc:center-safe", ".juc\\:center-safe{justify-content:safe center;}");
  assertRule("juc:start", ".juc\\:start{justify-content:flex-start;}");
  assertRule("juc:end", ".juc\\:end{justify-content:flex-end;}");
  assertRule("juc:end-safe", ".juc\\:end-safe{justify-content:safe flex-end;}");
  assertRule("juc:normal", ".juc\\:normal{justify-content:normal;}");
  assertRule("juc:between", ".juc\\:between{justify-content:space-between;}");
  assertRule("juc:around", ".juc\\:around{justify-content:space-around;}");
  assertRule("juc:evenly", ".juc\\:evenly{justify-content:space-evenly;}");
  assertRule("juc:stretch", ".juc\\:stretch{justify-content:stretch;}");
  // W3C: baseline is an align-content value, not valid for justify-content.
  assertRule("juc:baseline", "");
  assertRule("juc:inherit", ".juc\\:inherit{justify-content:inherit;}");
  assertRule("juc:initial", ".juc\\:initial{justify-content:initial;}");
  assertRule("juc:revert", ".juc\\:revert{justify-content:revert;}");
  assertRule("juc:revert-layer", ".juc\\:revert-layer{justify-content:revert-layer;}");
  assertRule("juc:unset", ".juc\\:unset{justify-content:unset;}");
  // full-name alias
  assertRule("justify-content:start", ".justify-content\\:start{justify-content:flex-start;}");
  assertRule("justify-content:baseline", "");
});

describe("justify-items (jui)", () => {
  assertRule("jui:center", ".jui\\:center{justify-items:center;}");
  assertRule("jui:center-safe", ".jui\\:center-safe{justify-items:safe center;}");
  assertRule("jui:start", ".jui\\:start{justify-items:start;}");
  assertRule("jui:end", ".jui\\:end{justify-items:end;}");
  assertRule("jui:end-safe", ".jui\\:end-safe{justify-items:safe end;}");
  assertRule("jui:normal", ".jui\\:normal{justify-items:normal;}");
  assertRule("jui:stretch", ".jui\\:stretch{justify-items:stretch;}");
  assertRule("jui:inherit", ".jui\\:inherit{justify-items:inherit;}");
  assertRule("jui:initial", ".jui\\:initial{justify-items:initial;}");
  assertRule("jui:revert", ".jui\\:revert{justify-items:revert;}");
  assertRule("jui:revert-layer", ".jui\\:revert-layer{justify-items:revert-layer;}");
  assertRule("jui:unset", ".jui\\:unset{justify-items:unset;}");
  // full-name alias
  assertRule("justify-items:end-safe", ".justify-items\\:end-safe{justify-items:safe end;}");
});

describe("justify-self (jus)", () => {
  assertRule("jus:auto", ".jus\\:auto{justify-self:auto;}");
  assertRule("jus:center", ".jus\\:center{justify-self:center;}");
  assertRule("jus:center-safe", ".jus\\:center-safe{justify-self:safe center;}");
  assertRule("jus:start", ".jus\\:start{justify-self:start;}");
  assertRule("jus:end", ".jus\\:end{justify-self:end;}");
  assertRule("jus:end-safe", ".jus\\:end-safe{justify-self:safe end;}");
  assertRule("jus:stretch", ".jus\\:stretch{justify-self:stretch;}");
  assertRule("jus:inherit", ".jus\\:inherit{justify-self:inherit;}");
  assertRule("jus:initial", ".jus\\:initial{justify-self:initial;}");
  assertRule("jus:revert", ".jus\\:revert{justify-self:revert;}");
  assertRule("jus:revert-layer", ".jus\\:revert-layer{justify-self:revert-layer;}");
  assertRule("jus:unset", ".jus\\:unset{justify-self:unset;}");
  // full-name alias
  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
});

describe("align-content (alc)", () => {
  assertRule("alc:center", ".alc\\:center{align-content:center;}");
  assertRule("alc:start", ".alc\\:start{align-content:flex-start;}");
  assertRule("alc:end", ".alc\\:end{align-content:flex-end;}");
  assertRule("alc:normal", ".alc\\:normal{align-content:normal;}");
  assertRule("alc:between", ".alc\\:between{align-content:space-between;}");
  assertRule("alc:around", ".alc\\:around{align-content:space-around;}");
  assertRule("alc:evenly", ".alc\\:evenly{align-content:space-evenly;}");
  // W3C: baseline IS valid for align-content (unlike justify-content).
  assertRule("alc:baseline", ".alc\\:baseline{align-content:baseline;}");
  assertRule("alc:stretch", ".alc\\:stretch{align-content:stretch;}");
  assertRule("alc:inherit", ".alc\\:inherit{align-content:inherit;}");
  assertRule("alc:initial", ".alc\\:initial{align-content:initial;}");
  assertRule("alc:revert", ".alc\\:revert{align-content:revert;}");
  assertRule("alc:revert-layer", ".alc\\:revert-layer{align-content:revert-layer;}");
  assertRule("alc:unset", ".alc\\:unset{align-content:unset;}");
  // full-name alias
  assertRule("align-content:baseline", ".align-content\\:baseline{align-content:baseline;}");
});

describe("align-items (ali)", () => {
  assertRule("ali:center", ".ali\\:center{align-items:center;}");
  assertRule("ali:center-safe", ".ali\\:center-safe{align-items:safe center;}");
  assertRule("ali:start", ".ali\\:start{align-items:flex-start;}");
  assertRule("ali:end", ".ali\\:end{align-items:flex-end;}");
  assertRule("ali:end-safe", ".ali\\:end-safe{align-items:safe flex-end;}");
  assertRule("ali:baseline", ".ali\\:baseline{align-items:baseline;}");
  assertRule("ali:baseline-last", ".ali\\:baseline-last{align-items:last baseline;}");
  assertRule("ali:stretch", ".ali\\:stretch{align-items:stretch;}");
  assertRule("ali:inherit", ".ali\\:inherit{align-items:inherit;}");
  assertRule("ali:initial", ".ali\\:initial{align-items:initial;}");
  assertRule("ali:revert", ".ali\\:revert{align-items:revert;}");
  assertRule("ali:revert-layer", ".ali\\:revert-layer{align-items:revert-layer;}");
  assertRule("ali:unset", ".ali\\:unset{align-items:unset;}");
  // full-name alias
  assertRule("align-items:baseline-last", ".align-items\\:baseline-last{align-items:last baseline;}");
  // legacy `items:` prefix removed in favour of ali:
  assertRule("items:center", "");
});

describe("align-self (als)", () => {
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
  assertRule("als:initial", ".als\\:initial{align-self:initial;}");
  assertRule("als:revert", ".als\\:revert{align-self:revert;}");
  assertRule("als:revert-layer", ".als\\:revert-layer{align-self:revert-layer;}");
  assertRule("als:unset", ".als\\:unset{align-self:unset;}");
  // full-name alias
  assertRule("align-self:auto", ".align-self\\:auto{align-self:auto;}");
  // legacy `self:` prefix removed in favour of als:
  assertRule("self:end", "");
});

describe("place-content (plc)", () => {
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
  assertRule("plc:initial", ".plc\\:initial{place-content:initial;}");
  assertRule("plc:revert", ".plc\\:revert{place-content:revert;}");
  assertRule("plc:revert-layer", ".plc\\:revert-layer{place-content:revert-layer;}");
  assertRule("plc:unset", ".plc\\:unset{place-content:unset;}");
  // full-name alias
  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-content:baseline", "");
});

describe("place-items (pli)", () => {
  assertRule("pli:center", ".pli\\:center{place-items:center;}");
  assertRule("pli:center-safe", ".pli\\:center-safe{place-items:safe center;}");
  assertRule("pli:start", ".pli\\:start{place-items:start;}");
  assertRule("pli:end", ".pli\\:end{place-items:end;}");
  assertRule("pli:end-safe", ".pli\\:end-safe{place-items:safe end;}");
  // place-items: single `baseline` is valid (both align-items and justify-items accept it).
  assertRule("pli:baseline", ".pli\\:baseline{place-items:baseline;}");
  assertRule("pli:stretch", ".pli\\:stretch{place-items:stretch;}");
  assertRule("pli:inherit", ".pli\\:inherit{place-items:inherit;}");
  assertRule("pli:initial", ".pli\\:initial{place-items:initial;}");
  assertRule("pli:revert", ".pli\\:revert{place-items:revert;}");
  assertRule("pli:revert-layer", ".pli\\:revert-layer{place-items:revert-layer;}");
  assertRule("pli:unset", ".pli\\:unset{place-items:unset;}");
  // full-name alias
  assertRule("place-items:baseline", ".place-items\\:baseline{place-items:baseline;}");
});

describe("place-self (pls)", () => {
  assertRule("pls:auto", ".pls\\:auto{place-self:auto;}");
  assertRule("pls:center", ".pls\\:center{place-self:center;}");
  assertRule("pls:center-safe", ".pls\\:center-safe{place-self:safe center;}");
  assertRule("pls:start", ".pls\\:start{place-self:start;}");
  assertRule("pls:end", ".pls\\:end{place-self:end;}");
  assertRule("pls:end-safe", ".pls\\:end-safe{place-self:safe end;}");
  assertRule("pls:stretch", ".pls\\:stretch{place-self:stretch;}");
  assertRule("pls:inherit", ".pls\\:inherit{place-self:inherit;}");
  assertRule("pls:initial", ".pls\\:initial{place-self:initial;}");
  assertRule("pls:revert", ".pls\\:revert{place-self:revert;}");
  assertRule("pls:revert-layer", ".pls\\:revert-layer{place-self:revert-layer;}");
  assertRule("pls:unset", ".pls\\:unset{place-self:unset;}");
  // full-name alias
  assertRule("place-self:auto", ".place-self\\:auto{place-self:auto;}");
});
