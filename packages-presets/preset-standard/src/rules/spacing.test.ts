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
  assertRule("pis:4", ".pis\\:4{padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("pie:4", ".pie\\:4{padding-inline-end:calc(var(--spacing) * 4);}");
  assertRule("pbs:4", ".pbs\\:4{padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("pbe:4", ".pbe\\:4{padding-block-end:calc(var(--spacing) * 4);}");
  assertRule("ps:4", "");
  assertRule("pe:4", "");
  assertRule("p:0", ".p\\:0{padding:0;}");
  assertRule("p:0.5", ".p\\:0\\.5{padding:calc(var(--spacing) * 0.5);}");
  assertRule("p:1/2", ".p\\:1\\/2{padding:calc(var(--spacing) * 0.5);}");
  assertRule("p:auto", ".p\\:auto{padding:auto;}");
  assertRule("p:10px", ".p\\:10px{padding:10px;}");
  assertRule("p:1rem", ".p\\:1rem{padding:1rem;}");
  assertRule("p:[--my-var]", ".p\\:\\[--my-var\\]{padding:var(--my-var);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  assertRule("p:-4", ".p\\:-4{padding:calc(var(--spacing) * -4);}");
  assertRule("px:-1x", ".px\\:-1x{padding-inline:calc(var(--spacing-1x) * -1);}");

  assertRule("p:4!", ".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  assertRule("px:4!", ".px\\:4\\!{padding-inline:calc(var(--spacing) * 4) !important;}");

  assertRule("p:[calc(1rem_+_2px)]", ".p\\:\\[calc\\(1rem_\\+_2px\\)\\]{padding:calc(1rem + 2px);}");

  assertRule("p:$x|2px", ".p\\:\\$x\\|2px{padding:var(--x, 2px);}");
  assertRule("p:$x,2px", "");

  assertRule("p:foo", "");

  for (const narrow of ["px:8", "py:8", "pt:8", "pr:8", "pb:8", "pl:8", "pis:8", "pie:8", "pbs:8", "pbe:8"]) {
    assertMerge(["p:4", narrow], `p:4 ${narrow}`);
    assertMerge([narrow, "p:4"], "p:4");
  }
  assertMerge(["p:4", "p:8"], "p:8");
  assertMerge(["p:4!", "p:8"], "p:4!");
  assertMerge(["p:4", "p:8!"], "p:8!");
  assertMerge(["p:4@hover", "p:8"], "p:4@hover p:8");
  assertMerge(["p:4@hover", "p:8@hover"], "p:8@hover");
});

const paddingGuidanceScenarios = [
  ["p:1x", ".p\\:1x{padding:var(--spacing-1x);}"],
  ["p:2x", ".p\\:2x{padding:var(--spacing-2x);}"],
  ["p:3x", ".p\\:3x{padding:var(--spacing-3x);}"],
  ["p:4x", ".p\\:4x{padding:var(--spacing-4x);}"],
  ["p:5x", ".p\\:5x{padding:var(--spacing-5x);}"],
  ["p:6x", ".p\\:6x{padding:var(--spacing-6x);}"],
  ["p:7x", ".p\\:7x{padding:var(--spacing-7x);}"],
  ["p:8x", ".p\\:8x{padding:var(--spacing-8x);}"],
  ["p:9x", ".p\\:9x{padding:var(--spacing-9x);}"],
  ["p:0", ".p\\:0{padding:0;}"],
  ["p:0.5", ".p\\:0\\.5{padding:calc(var(--spacing) * 0.5);}"],
  ["p:1/2", ".p\\:1\\/2{padding:calc(var(--spacing) * 0.5);}"],
  ["p:10", ".p\\:10{padding:calc(var(--spacing) * 10);}"],
  ["p:10px", ".p\\:10px{padding:10px;}"],
  ["p:10pt", ".p\\:10pt{padding:10pt;}"],
  ["p:10pc", ".p\\:10pc{padding:10pc;}"],
  ["p:10in", ".p\\:10in{padding:10in;}"],
  ["p:10cm", ".p\\:10cm{padding:10cm;}"],
  ["p:10mm", ".p\\:10mm{padding:10mm;}"],
  ["p:10rpx", ".p\\:10rpx{padding:10rpx;}"],
  ["p:10%", ".p\\:10\\%{padding:10%;}"],
  ["p:10em", ".p\\:10em{padding:10em;}"],
  ["p:10rem", ".p\\:10rem{padding:10rem;}"],
  ["p:10ex", ".p\\:10ex{padding:10ex;}"],
  ["p:10rex", ".p\\:10rex{padding:10rex;}"],
  ["p:10ch", ".p\\:10ch{padding:10ch;}"],
  ["p:10rch", ".p\\:10rch{padding:10rch;}"],
  ["p:10cap", ".p\\:10cap{padding:10cap;}"],
  ["p:10rcap", ".p\\:10rcap{padding:10rcap;}"],
  ["p:10ic", ".p\\:10ic{padding:10ic;}"],
  ["p:10ric", ".p\\:10ric{padding:10ric;}"],
  ["p:10lh", ".p\\:10lh{padding:10lh;}"],
  ["p:10rlh", ".p\\:10rlh{padding:10rlh;}"],
  ["p:10vw", ".p\\:10vw{padding:10vw;}"],
  ["p:10vh", ".p\\:10vh{padding:10vh;}"],
  ["p:10vi", ".p\\:10vi{padding:10vi;}"],
  ["p:10vb", ".p\\:10vb{padding:10vb;}"],
  ["p:10vmin", ".p\\:10vmin{padding:10vmin;}"],
  ["p:10vmax", ".p\\:10vmax{padding:10vmax;}"],
  ["p:10svw", ".p\\:10svw{padding:10svw;}"],
  ["p:10svh", ".p\\:10svh{padding:10svh;}"],
  ["p:10svi", ".p\\:10svi{padding:10svi;}"],
  ["p:10svb", ".p\\:10svb{padding:10svb;}"],
  ["p:10svmin", ".p\\:10svmin{padding:10svmin;}"],
  ["p:10svmax", ".p\\:10svmax{padding:10svmax;}"],
  ["p:10lvw", ".p\\:10lvw{padding:10lvw;}"],
  ["p:10lvh", ".p\\:10lvh{padding:10lvh;}"],
  ["p:10lvi", ".p\\:10lvi{padding:10lvi;}"],
  ["p:10lvb", ".p\\:10lvb{padding:10lvb;}"],
  ["p:10lvmin", ".p\\:10lvmin{padding:10lvmin;}"],
  ["p:10lvmax", ".p\\:10lvmax{padding:10lvmax;}"],
  ["p:10dvw", ".p\\:10dvw{padding:10dvw;}"],
  ["p:10dvh", ".p\\:10dvh{padding:10dvh;}"],
  ["p:10dvi", ".p\\:10dvi{padding:10dvi;}"],
  ["p:10dvb", ".p\\:10dvb{padding:10dvb;}"],
  ["p:10dvmin", ".p\\:10dvmin{padding:10dvmin;}"],
  ["p:10dvmax", ".p\\:10dvmax{padding:10dvmax;}"],
  ["p:10cqw", ".p\\:10cqw{padding:10cqw;}"],
  ["p:10cqh", ".p\\:10cqh{padding:10cqh;}"],
  ["p:10cqi", ".p\\:10cqi{padding:10cqi;}"],
  ["p:10cqb", ".p\\:10cqb{padding:10cqb;}"],
  ["p:10cqmin", ".p\\:10cqmin{padding:10cqmin;}"],
  ["p:10cqmax", ".p\\:10cqmax{padding:10cqmax;}"],
  ["p:4!", ".p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}"],
  ["p:[--my-var]", ".p\\:\\[--my-var\\]{padding:var(--my-var);}"],
  ["p:[2px_4px]", ".p\\:\\[2px_4px\\]{padding:2px 4px;}"],
  ["p:[calc(1rem_+_2px)]", ".p\\:\\[calc\\(1rem_\\+_2px\\)\\]{padding:calc(1rem + 2px);}"],
  ["p:$value", ".p\\:\\$value{padding:var(--value);}"],
  ["p:$x|2px", ".p\\:\\$x\\|2px{padding:var(--x, 2px);}"],
] as const;

describe("padding guidance scenarios", () => {
  for (const [token, css] of paddingGuidanceScenarios) {
    assertRule(token, css);
    assertMerge(["p:1x", token], token);
  }
});

describe("margin spacing rules", () => {
  assertRule("m:4", ".m\\:4{margin:calc(var(--spacing) * 4);}");
  assertRule("mx:4", ".mx\\:4{margin-inline:calc(var(--spacing) * 4);}");
  assertRule("my:4", ".my\\:4{margin-block:calc(var(--spacing) * 4);}");
  assertRule("mt:4", ".mt\\:4{margin-top:calc(var(--spacing) * 4);}");
  assertRule("mr:4", ".mr\\:4{margin-right:calc(var(--spacing) * 4);}");
  assertRule("mb:4", ".mb\\:4{margin-bottom:calc(var(--spacing) * 4);}");
  assertRule("ml:4", ".ml\\:4{margin-left:calc(var(--spacing) * 4);}");
  assertRule("mis:4", ".mis\\:4{margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("mie:4", ".mie\\:4{margin-inline-end:calc(var(--spacing) * 4);}");
  assertRule("mbs:4", ".mbs\\:4{margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("mbe:4", ".mbe\\:4{margin-block-end:calc(var(--spacing) * 4);}");
  assertRule("ms:4", "");
  assertRule("me:4", "");
  assertRule("m:-4", ".m\\:-4{margin:calc(var(--spacing) * -4);}");
  assertRule("mx:-4", ".mx\\:-4{margin-inline:calc(var(--spacing) * -4);}");
  assertRule("mx:-1x", ".mx\\:-1x{margin-inline:calc(var(--spacing-1x) * -1);}");
  assertRule("m:0", ".m\\:0{margin:0;}");
  assertRule("m:auto", ".m\\:auto{margin:auto;}");
  assertRule("mx:auto", ".mx\\:auto{margin-inline:auto;}");
  assertRule("my:auto", ".my\\:auto{margin-block:auto;}");
  assertRule("m:4!", ".m\\:4\\!{margin:calc(var(--spacing) * 4) !important;}");
  assertRule("mx:-4!", ".mx\\:-4\\!{margin-inline:calc(var(--spacing) * -4) !important;}");
  assertRule("m:[calc(1rem_+_2px)]", ".m\\:\\[calc\\(1rem_\\+_2px\\)\\]{margin:calc(1rem + 2px);}");
  assertRule("m:$x|2px", ".m\\:\\$x\\|2px{margin:var(--x, 2px);}");
  assertRule("m:$x,2px", "");
  assertRule("m:foo", "");

  for (const narrow of ["mx:8", "my:8", "mt:8", "mr:8", "mb:8", "ml:8", "mis:8", "mie:8", "mbs:8", "mbe:8"]) {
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
  assertRule("p:1x", ".p\\:1x{padding:var(--spacing-1x);}");
  assertRule("p:2x", ".p\\:2x{padding:var(--spacing-2x);}");
  assertRule("p:3x", ".p\\:3x{padding:var(--spacing-3x);}");
  assertRule("p:4x", ".p\\:4x{padding:var(--spacing-4x);}");
  assertRule("p:5x", ".p\\:5x{padding:var(--spacing-5x);}");
  assertRule("p:6x", ".p\\:6x{padding:var(--spacing-6x);}");
  assertRule("p:7x", ".p\\:7x{padding:var(--spacing-7x);}");
  assertRule("p:8x", ".p\\:8x{padding:var(--spacing-8x);}");
  assertRule("p:9x", ".p\\:9x{padding:var(--spacing-9x);}");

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
  assertRule("space-x:4!", ":where(.space-x\\:4\\!>:not(:last-child)){--T-space-x-reverse:0 !important;margin-inline-start: calc(calc(var(--spacing) * 4) * var(--T-space-x-reverse)) !important;margin-inline-end: calc(calc(var(--spacing) * 4) * calc(1 - var(--T-space-x-reverse))) !important;}");
  assertRule("space-x:reverse!", ":where(.space-x\\:reverse\\!>:not(:last-child)){--T-space-x-reverse:1 !important;}");
  assertRule("space-x:[calc(1rem_+_2px)]", ":where(.space-x\\:\\[calc\\(1rem_\\+_2px\\)\\]>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(1rem + 2px) * var(--T-space-x-reverse));margin-inline-end: calc(calc(1rem + 2px) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:auto", "");
  assertRule("space-x:-4", ":where(.space-x\\:-4>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * -4) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * -4) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-x:-0.5", ":where(.space-x\\:-0\\.5>:not(:last-child)){--T-space-x-reverse:0;margin-inline-start: calc(calc(var(--spacing) * -0.5) * var(--T-space-x-reverse));margin-inline-end: calc(calc(var(--spacing) * -0.5) * calc(1 - var(--T-space-x-reverse)));}");
  assertRule("space-y:-1x", ":where(.space-y\\:-1x>:not(:last-child)){--T-space-y-reverse:0;margin-block-start: calc(calc(var(--spacing-1x) * -1) * var(--T-space-y-reverse));margin-block-end: calc(calc(var(--spacing-1x) * -1) * calc(1 - var(--T-space-y-reverse)));}");

  it("does not match malformed space tokens", async () => {
    expect([...(await tester.matched("space-x space-x-0 space-y-reverse space-z:4 space-x: space-x--4"))]).toEqual([]);
  });
});

describe("logical spacing directions", () => {
  assertRule("pis:4", ".pis\\:4{padding-inline-start:calc(var(--spacing) * 4);}");
  assertRule("pie:4", ".pie\\:4{padding-inline-end:calc(var(--spacing) * 4);}");
  assertRule("pbs:4", ".pbs\\:4{padding-block-start:calc(var(--spacing) * 4);}");
  assertRule("pbe:4", ".pbe\\:4{padding-block-end:calc(var(--spacing) * 4);}");
  assertRule("mis:4", ".mis\\:4{margin-inline-start:calc(var(--spacing) * 4);}");
  assertRule("mie:4", ".mie\\:4{margin-inline-end:calc(var(--spacing) * 4);}");
  assertRule("mbs:4", ".mbs\\:4{margin-block-start:calc(var(--spacing) * 4);}");
  assertRule("mbe:4", ".mbe\\:4{margin-block-end:calc(var(--spacing) * 4);}");
  assertRule("ps:4", "");
  assertRule("pe:4", "");
  assertRule("ms:4", "");
  assertRule("me:4", "");
  assertRule("pbs:0", ".pbs\\:0{padding-block-start:0;}");
  assertRule("pbs:auto", ".pbs\\:auto{padding-block-start:auto;}");
  assertRule("pbs:1x", ".pbs\\:1x{padding-block-start:var(--spacing-1x);}");
  assertRule("pbe:1x", ".pbe\\:1x{padding-block-end:var(--spacing-1x);}");
  assertRule("mbs:-4", ".mbs\\:-4{margin-block-start:calc(var(--spacing) * -4);}");
  assertRule("mbs:-1x", ".mbs\\:-1x{margin-block-start:calc(var(--spacing-1x) * -1);}");
  assertRule("mbe:auto", ".mbe\\:auto{margin-block-end:auto;}");
  assertMerge(["py:2", "pbs:4"], "py:2 pbs:4");
  assertMerge(["pbs:2", "py:4"], "py:4");
  assertMerge(["my:2", "mbe:4"], "my:2 mbe:4");
  assertMerge(["mbe:2", "my:4"], "my:4");
});

describe("legacy spacing syntax", () => {
  it("does not match compact legacy tokens", async () => {
    expect([...(await tester.matched("p4 px4 py4 pt4 m4 mx4 my4 mt4 p-4 m-4"))]).toEqual([]);
  });

  it("does not match property-side negatives (-m:4); negatives go in the value (m:-4)", async () => {
    expect([...(await tester.matched("-p:4 -m:4 -px:1x -mx:1x -mbs:4"))]).toEqual([]);
  });
});
