import { describe } from "bun:test";
import { assertRule } from "../testers";

// Assert `<prefix>:<value>` → expected CSS for every prefix (short form + full-name alias),
// so the alias is covered exhaustively alongside the short form.
// `decl` is the declaration body (e.g. "justify-content:center;"), or null when the value is invalid.
function eachPrefix(prefixes: readonly string[], cases: ReadonlyArray<readonly [string, string | null]>) {
  for (const [value, decl] of cases) {
    for (const prefix of prefixes) {
      assertRule(`${prefix}:${value}`, decl === null ? "" : `.${prefix}\\:${value}{${decl}}`);
    }
  }
}

// The five CSS-wide keywords, which every alignment property accepts and passes through verbatim.
const globals = (prop: string): ReadonlyArray<readonly [string, string]> =>
  (["inherit", "initial", "revert", "revert-layer", "unset"] as const).map((g) => [g, `${prop}:${g};`]);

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
// One block per property; every value is asserted for BOTH the short prefix and the
// full-name alias (via eachPrefix), including all five global keywords and negatives.
// justify-content + all align-* use the align map (start/end → flex-start/flex-end);
// justify-items/justify-self and all place-* keep start/end (place map).

describe("justify-content (juc / justify-content)", () => {
  eachPrefix(["juc", "justify-content"], [
    ["center", "justify-content:center;"],
    ["center-safe", "justify-content:safe center;"],
    ["start", "justify-content:flex-start;"],
    ["end", "justify-content:flex-end;"],
    ["end-safe", "justify-content:safe flex-end;"],
    ["normal", "justify-content:normal;"],
    ["between", "justify-content:space-between;"],
    ["around", "justify-content:space-around;"],
    ["evenly", "justify-content:space-evenly;"],
    ["stretch", "justify-content:stretch;"],
    ["baseline", null], // W3C: baseline is an align-content value, invalid for justify-content
    ...globals("justify-content"),
  ]);
});

describe("justify-items (jui / justify-items)", () => {
  eachPrefix(["jui", "justify-items"], [
    ["center", "justify-items:center;"],
    ["center-safe", "justify-items:safe center;"],
    ["start", "justify-items:start;"],
    ["end", "justify-items:end;"],
    ["end-safe", "justify-items:safe end;"],
    ["normal", "justify-items:normal;"],
    ["stretch", "justify-items:stretch;"],
    ...globals("justify-items"),
  ]);
});

describe("justify-self (jus / justify-self)", () => {
  eachPrefix(["jus", "justify-self"], [
    ["auto", "justify-self:auto;"],
    ["center", "justify-self:center;"],
    ["center-safe", "justify-self:safe center;"],
    ["start", "justify-self:start;"],
    ["end", "justify-self:end;"],
    ["end-safe", "justify-self:safe end;"],
    ["stretch", "justify-self:stretch;"],
    ...globals("justify-self"),
  ]);
});

describe("align-content (alc / align-content)", () => {
  eachPrefix(["alc", "align-content"], [
    ["center", "align-content:center;"],
    ["start", "align-content:flex-start;"],
    ["end", "align-content:flex-end;"],
    ["normal", "align-content:normal;"],
    ["between", "align-content:space-between;"],
    ["around", "align-content:space-around;"],
    ["evenly", "align-content:space-evenly;"],
    ["baseline", "align-content:baseline;"], // W3C: baseline IS valid for align-content
    ["stretch", "align-content:stretch;"],
    ...globals("align-content"),
  ]);
});

describe("align-items (ali / align-items)", () => {
  eachPrefix(["ali", "align-items"], [
    ["center", "align-items:center;"],
    ["center-safe", "align-items:safe center;"],
    ["start", "align-items:flex-start;"],
    ["end", "align-items:flex-end;"],
    ["end-safe", "align-items:safe flex-end;"],
    ["baseline", "align-items:baseline;"],
    ["baseline-last", "align-items:last baseline;"],
    ["stretch", "align-items:stretch;"],
    ...globals("align-items"),
  ]);
  // legacy `items:` prefix removed in favour of ali:
  assertRule("items:center", "");
});

describe("align-self (als / align-self)", () => {
  eachPrefix(["als", "align-self"], [
    ["auto", "align-self:auto;"],
    ["center", "align-self:center;"],
    ["center-safe", "align-self:safe center;"],
    ["start", "align-self:flex-start;"],
    ["end", "align-self:flex-end;"],
    ["end-safe", "align-self:safe flex-end;"],
    ["baseline", "align-self:baseline;"],
    ["baseline-last", "align-self:last baseline;"],
    ["stretch", "align-self:stretch;"],
    ...globals("align-self"),
  ]);
  // legacy `self:` prefix removed in favour of als:
  assertRule("self:end", "");
});

describe("place-content (plc / place-content)", () => {
  eachPrefix(["plc", "place-content"], [
    ["center", "place-content:center;"],
    ["center-safe", "place-content:safe center;"],
    ["start", "place-content:start;"],
    ["end", "place-content:end;"],
    ["end-safe", "place-content:safe end;"],
    ["between", "place-content:space-between;"],
    ["around", "place-content:space-around;"],
    ["evenly", "place-content:space-evenly;"],
    ["stretch", "place-content:stretch;"],
    ["baseline", null], // W3C: single baseline invalid for place-content (justify-content rejects it)
    ...globals("place-content"),
  ]);
});

describe("place-items (pli / place-items)", () => {
  eachPrefix(["pli", "place-items"], [
    ["center", "place-items:center;"],
    ["center-safe", "place-items:safe center;"],
    ["start", "place-items:start;"],
    ["end", "place-items:end;"],
    ["end-safe", "place-items:safe end;"],
    ["baseline", "place-items:baseline;"], // valid: both align-items and justify-items accept it
    ["stretch", "place-items:stretch;"],
    ...globals("place-items"),
  ]);
});

describe("place-self (pls / place-self)", () => {
  eachPrefix(["pls", "place-self"], [
    ["auto", "place-self:auto;"],
    ["center", "place-self:center;"],
    ["center-safe", "place-self:safe center;"],
    ["start", "place-self:start;"],
    ["end", "place-self:end;"],
    ["end-safe", "place-self:safe end;"],
    ["stretch", "place-self:stretch;"],
    ...globals("place-self"),
  ]);
});
