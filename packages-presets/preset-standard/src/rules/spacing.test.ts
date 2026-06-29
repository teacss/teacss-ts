import { describe, expect, it } from "bun:test";
import { assertMerge, assertProperties, assertRule, tester } from "../../tests/testers";

describe("padding spacing rules", () => {
  assertRule("p:4", ".p\\:4{padding:calc(var(--spacing) * 4);}");
  assertRule("px:4", ".px\\:4{padding-inline:calc(var(--spacing) * 4);}");
  assertRule("py:4", ".py\\:4{padding-block:calc(var(--spacing) * 4);}");
  assertRule("pt:4", ".pt\\:4{padding-top:calc(var(--spacing) * 4);}");
  assertRule("pr:4", ".pr\\:4{padding-right:calc(var(--spacing) * 4);}");
  assertRule("pb:4", ".pb\\:4{padding-bottom:calc(var(--spacing) * 4);}");
  assertRule("pl:4", ".pl\\:4{padding-left:calc(var(--spacing) * 4);}");
  assertRule("ps:4", ".ps\\:4{padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("pe:4", ".pe\\:4{padding-inline-end:calc(var(--spacing) * 4);}");
  assertRule("p:0", ".p\\:0{padding:0;}");
  assertRule("p:0.5", ".p\\:0\\.5{padding:calc(var(--spacing) * 0.5);}");
  assertRule("p:1/2", ".p\\:1\\/2{padding:calc(var(--spacing) * 0.5);}");
  assertRule("p:auto", ".p\\:auto{padding:auto;}");
  assertRule("p:10px", ".p\\:10px{padding:10px;}");
  assertRule("p:1rem", ".p\\:1rem{padding:1rem;}");
  assertRule("p:[--my-var]", ".p\\:\\[--my-var\\]{padding:var(--my-var);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");
  // negatives are written in the value (v00 §值 4): `p:-4`, not `-p:4`
  assertRule("p:-4", ".p\\:-4{padding:calc(var(--spacing) * -4);}");
  assertRule("px:-1x", ".px\\:-1x{padding-inline:calc(var(--spacing-1x) * -1);}");
  // logical block directions (inline axis uses single-letter `ps`/`pe`, see above)
  assertRule("pbs:4", ".pbs\\:4{padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("pbe:4", ".pbe\\:4{padding-block-end:calc(var(--spacing) * 4);}");
  // trailing `!` → !important
  assertRule("p:4!", ".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  assertRule("px:4!", ".px\\:4\\!{padding-inline:calc(var(--spacing) * 4) !important;}");
  // arbitrary value: brackets stripped, `_` → space
  assertRule("p:[calc(1rem_+_2px)]", ".p\\:\\[calc\\(1rem_\\+_2px\\)\\]{padding:calc(1rem + 2px);}");
  // css-var with fallback
  assertRule("p:$x,2px", ".p\\:\\$x\\,2px{padding:var(--x, 2px);}");
  // invalid value → no output
  assertRule("p:foo", "");

  for (const narrow of ["px:8", "py:8", "pt:8", "pr:8", "pb:8", "pl:8", "ps:8", "pe:8", "pbs:8", "pbe:8"]) {
    assertMerge(["p:4", narrow], `p:4 ${narrow}`);
    assertMerge([narrow, "p:4"], "p:4");
  }
  assertMerge(["p:4", "p:8"], "p:8");
  assertMerge(["p:4!", "p:8"], "p:4!");
  assertMerge(["p:4", "p:8!"], "p:8!");
  assertMerge(["p:4@hover", "p:8"], "p:4@hover p:8");
  assertMerge(["p:4@hover", "p:8@hover"], "p:8@hover");
});

describe("margin spacing rules", () => {
  assertRule("m:4", ".m\\:4{margin:calc(var(--spacing) * 4);}");
  assertRule("mx:4", ".mx\\:4{margin-inline:calc(var(--spacing) * 4);}");
  assertRule("my:4", ".my\\:4{margin-block:calc(var(--spacing) * 4);}");
  assertRule("mt:4", ".mt\\:4{margin-top:calc(var(--spacing) * 4);}");
  assertRule("mr:4", ".mr\\:4{margin-right:calc(var(--spacing) * 4);}");
  assertRule("mb:4", ".mb\\:4{margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("ml:4", ".ml\\:4{margin-left:calc(var(--spacing) * 4);}");
  assertRule("ms:4", ".ms\\:4{margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("me:4", ".me\\:4{margin-inline-end:calc(var(--spacing) * 4);}");
  assertRule("m:-4", ".m\\:-4{margin:calc(var(--spacing) * -4);}");
  assertRule("mx:-4", ".mx\\:-4{margin-inline:calc(var(--spacing) * -4);}");
  assertRule("mx:-1x", ".mx\\:-1x{margin-inline:calc(var(--spacing-1x) * -1);}");
  assertRule("m:0", ".m\\:0{margin:0;}");
  assertRule("m:auto", ".m\\:auto{margin:auto;}");
  assertRule("mx:auto", ".mx\\:auto{margin-inline:auto;}");
  assertRule("my:auto", ".my\\:auto{margin-block:auto;}");
  // logical block directions (inline axis uses single-letter `ms`/`me`, see above)
  assertRule("mbs:4", ".mbs\\:4{margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("mbe:4", ".mbe\\:4{margin-block-end:calc(var(--spacing) * 4);}");
  // trailing `!` → !important (incl. negative)
  assertRule("m:4!", ".m\\:4\\!{margin:calc(var(--spacing) * 4) !important;}");
  assertRule("mx:-4!", ".mx\\:-4\\!{margin-inline:calc(var(--spacing) * -4) !important;}");
  // arbitrary value: brackets stripped, `_` → space
  assertRule("m:[calc(1rem_+_2px)]", ".m\\:\\[calc\\(1rem_\\+_2px\\)\\]{margin:calc(1rem + 2px);}");
  // css-var with fallback
  assertRule("m:$x,2px", ".m\\:\\$x\\,2px{margin:var(--x, 2px);}");
  // invalid value → no output
  assertRule("m:foo", "");

  for (const narrow of ["mx:8", "my:8", "mt:8", "mr:8", "mb:8", "ml:8", "ms:8", "me:8", "mbs:8", "mbe:8"]) {
    assertMerge(["m:4", narrow], `m:4 ${narrow}`);
    assertMerge([narrow, "m:4"], "m:4");
  }
  assertMerge(["m:4", "m:8"], "m:8");
  assertMerge(["m:4!", "m:8"], "m:4!");
  assertMerge(["m:4", "m:8!"], "m:8!");
  assertMerge(["m:4@hover", "m:8"], "m:4@hover m:8");
  assertMerge(["m:4@hover", "m:8@hover"], "m:8@hover");
});

describe("spacing theme token keys", () => {
  // positive — all 9 default spacing keys resolve to var(--spacing-Nx)
  assertRule("p:1x", ".p\\:1x{padding:var(--spacing-1x);}");
  assertRule("p:2x", ".p\\:2x{padding:var(--spacing-2x);}");
  assertRule("p:3x", ".p\\:3x{padding:var(--spacing-3x);}");
  assertRule("p:4x", ".p\\:4x{padding:var(--spacing-4x);}");
  assertRule("p:5x", ".p\\:5x{padding:var(--spacing-5x);}");
  assertRule("p:6x", ".p\\:6x{padding:var(--spacing-6x);}");
  assertRule("p:7x", ".p\\:7x{padding:var(--spacing-7x);}");
  assertRule("p:8x", ".p\\:8x{padding:var(--spacing-8x);}");
  assertRule("p:9x", ".p\\:9x{padding:var(--spacing-9x);}");

  // negative theme-token keys — value-side negative (`m:-Nx`), all 9 keys
  assertRule("m:-1x", ".m\\:-1x{margin:calc(var(--spacing-1x) * -1);}");
  assertRule("m:-2x", ".m\\:-2x{margin:calc(var(--spacing-2x) * -1);}");
  assertRule("m:-3x", ".m\\:-3x{margin:calc(var(--spacing-3x) * -1);}");
  assertRule("m:-4x", ".m\\:-4x{margin:calc(var(--spacing-4x) * -1);}");
  assertRule("m:-5x", ".m\\:-5x{margin:calc(var(--spacing-5x) * -1);}");
  assertRule("m:-6x", ".m\\:-6x{margin:calc(var(--spacing-6x) * -1);}");
  assertRule("m:-7x", ".m\\:-7x{margin:calc(var(--spacing-7x) * -1);}");
  assertRule("m:-8x", ".m\\:-8x{margin:calc(var(--spacing-8x) * -1);}");
  assertRule("m:-9x", ".m\\:-9x{margin:calc(var(--spacing-9x) * -1);}");
});

describe("space rules", () => {
  assertRule("space-x:0", ":where(.space-x\\:0>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(0 * var(--T-space-x-reverse));margin-inline-end: calc(0 * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:0.5", ":where(.space-x\\:0\\.5>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 0.5) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * 0.5) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:4", ":where(.space-x\\:4>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * 4) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-x-reverse)));}");
  assertProperties("space-x:4", '@property --T-space-x-reverse{syntax:"*";inherits:false;initial-value:0;}');
  assertRule("space-x:[--my-var]", ":where(.space-x\\:\\[--my-var\\]>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(var(--my-var) * var(--T-space-x-reverse));margin-inline-end: calc(var(--my-var) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:$my-var", ":where(.space-x\\:\\$my-var>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(var(--my-var) * var(--T-space-x-reverse));margin-inline-end: calc(var(--my-var) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:1/2", ":where(.space-y\\:1\\/2>:not(:last-child)){--T-space-y-reverse:0;margin-block-start: calc(calc(var(--spacing) * 0.5) * var(--T-space-y-reverse));margin-block-end: calc(calc(var(--spacing) * 0.5) * calc(1 - var(--T-space-y-reverse)));}");
  assertRule("space-y:1x", ":where(.space-y\\:1x>:not(:last-child)){--T-space-y-reverse:0;margin-block-start: calc(var(--spacing-1x) * var(--T-space-y-reverse));margin-block-end: calc(var(--spacing-1x) * calc(1 - var(--T-space-y-reverse)));}");
  assertProperties("space-y:1x", '@property --T-space-y-reverse{syntax:"*";inherits:false;initial-value:0;}');
  assertRule("space-y:[12px]", ":where(.space-y\\:\\[12px\\]>:not(:last-child)){--T-space-y-reverse:0;margin-block-start: calc(12px * var(--T-space-y-reverse));margin-block-end: calc(12px * calc(1 - var(--T-space-y-reverse)));}");
  assertRule("space-x:reverse", ":where(.space-x\\:reverse>:not(:last-child)){--T-space-x-reverse:1;}");
  assertProperties("space-x:reverse", '@property --T-space-x-reverse{syntax:"*";inherits:false;initial-value:0;}');
  assertRule("space-y:reverse", ":where(.space-y\\:reverse>:not(:last-child)){--T-space-y-reverse:1;}");
  // trailing `!` → !important on every emitted declaration
  assertRule("space-x:4!", ":where(.space-x\\:4\\!>:not(:last-child)){--T-space-x-reverse:0 !important;margin-inline-start: calc(calc(var(--spacing) * 4) * var(--T-space-x-reverse)) !important;margin-inline-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-x-reverse))) !important;}");
  assertRule("space-x:reverse!", ":where(.space-x\\:reverse\\!>:not(:last-child)){--T-space-x-reverse:1 !important;}");
  // arbitrary value: brackets stripped, `_` → space
  assertRule("space-x:[calc(1rem_+_2px)]", ":where(.space-x\\:\\[calc\\(1rem_\\+_2px\\)\\]>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(1rem + 2px) * var(--T-space-x-reverse));margin-inline-end: calc(calc(1rem + 2px) * calc(1 - var(--T-space-x-reverse)));}");
  // `auto` is invalid for space (would yield calc(auto * …)) → no output
  assertRule("space-x:auto", "");
  // value-side negatives (parity with margin): numeric and negative named scale key
  assertRule("space-x:-4", ":where(.space-x\\:-4>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * -4) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * -4) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:-0.5", ":where(.space-x\\:-0\\.5>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * -0.5) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * -0.5) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:-1x", ":where(.space-y\\:-1x>:not(:last-child)){--T-space-y-reverse:0;margin-block-start: calc(calc(var(--spacing-1x) * -1) * var(--T-space-y-reverse));margin-block-end: calc(calc(var(--spacing-1x) * -1) * calc(1 - var(--T-space-y-reverse)));}");

  it("does not match malformed space tokens", async () => {
    expect([...(await tester.matched("space-x space-x-0 space-y-reverse space-z:4 space-x: space-x--4"))]).toEqual([]);
  });
});

describe("block/inline axis directions", () => {
  assertRule("pbs:4", ".pbs\\:4{padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("pbe:4", ".pbe\\:4{padding-block-end:calc(var(--spacing) * 4);}");
  assertRule("mbs:4", ".mbs\\:4{margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("mbe:4", ".mbe\\:4{margin-block-end:calc(var(--spacing) * 4);}");
  // de-dup: three-letter inline `is`/`ie` removed (use single-letter `s`/`e`); only block keeps `bs`/`be`
  assertRule("pis:4", "");
  assertRule("mis:4", "");
  assertRule("pbs:0", ".pbs\\:0{padding-block-start:0;}");
  assertRule("pbs:auto", ".pbs\\:auto{padding-block-start:auto;}");
  assertRule("pbs:1x", ".pbs\\:1x{padding-block-start:var(--spacing-1x);}");
  assertRule("mbs:-4", ".mbs\\:-4{margin-block-start:calc(var(--spacing) * -4);}");
  assertRule("mbs:-1x", ".mbs\\:-1x{margin-block-start:calc(var(--spacing-1x) * -1);}");
});

describe("legacy spacing syntax", () => {
  it("does not match compact legacy tokens", async () => {
    expect([...(await tester.matched("p4 px4 py4 pt4 m4 mx4 my4 mt4 p-4 m-4"))]).toEqual([]);
  });

  it("does not match property-side negatives (-m:4); negatives go in the value (m:-4)", async () => {
    expect([...(await tester.matched("-p:4 -m:4 -px:1x -mx:1x -mbs:4"))]).toEqual([]);
  });
});
