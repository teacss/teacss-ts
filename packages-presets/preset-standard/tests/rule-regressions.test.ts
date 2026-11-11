import { describe, it } from "bun:test";
import { assertMatched, assertProperties, assertRule, testerPromise } from "./testers";

describe("sheet order around important tokens", () => {
  it("sorts an important token after its conditional siblings so they merge", async () => {
    const tester = await testerPromise;
    await tester.assertRule("p:4 p:4! p:4@hover", ".p\\:4,.p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}.p\\:4\\!{padding:calc(var(--spacing) * 4) !important;}");
  });
});

describe("math and color functions nest at most 64 levels", () => {
  const deep = (open: string, depth: number, inner = "1px", close = ")") => `${open.repeat(depth)}${inner}${close.repeat(depth)}`;
  const calcs = (depth: number) => `p:[${deep("calc(", depth)}]`;
  const parentheses = (depth: number) => `p:[calc(${deep("(", depth)})]`;
  const lightDark = (depth: number) => `text-color:${deep("light-dark(", depth, "red", ",blue)")}`;

  it("matches a value at the limit and none past it", async () => {
    const tester = await testerPromise;
    const within = ["p:[calc((1px))]", calcs(64), parentheses(63), lightDark(63)];
    const past = [calcs(65), parentheses(64), lightDark(64), parentheses(13_000), calcs(6_000), lightDark(8_000)];
    await tester.assertMatched([...within, ...past], within);
  });
});

describe("merged shorthand and longhand output", () => {
  it("preserves an explicit border edge override after merging", async () => {
    const tester = await testerPromise;
    await tester.assertRule("border:[1px_solid_red] border-t-width:4", ".border\\:\\[1px_solid_red\\]{border:1px solid red;}.border-t-width\\:4{border-top-width:4px;}");
    await tester.assertRule("border:[1px_solid_red]", ".border\\:\\[1px_solid_red\\]{border:1px solid red;}");
  });
  it("preserves directional border overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("border-x:[1px_solid_red] border-l-width:4", ".border-x\\:\\[1px_solid_red\\]{border-left:1px solid red;border-right:1px solid red;}.border-l-width\\:4{border-left-width:4px;}");
  });
  it("preserves outline width overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("outline:[1px_solid_red] outline-width:4", ".outline\\:\\[1px_solid_red\\]{outline:1px solid red;}.outline-width\\:4{outline-width:4px;}");
  });
  it("preserves border image slice overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("border-image:[linear-gradient(red,blue)_20] border-image-slice:30", ".border-image\\:\\[linear-gradient\\(red\\,blue\\)_20\\]{border-image:linear-gradient(red,blue) 20;}.border-image-slice\\:30{border-image-slice:30;}");
  });
  it("preserves transition behavior overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("transition:[opacity_1s] transition-behavior:allow-discrete", ".transition\\:\\[opacity_1s\\]{transition:opacity 1s;}.transition-behavior\\:allow-discrete{transition-behavior:allow-discrete;}");
  });
  it("preserves grid line overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("grid-column:[1/3] grid-column-start:2", ".grid-column\\:\\[1\\/3\\]{grid-column:1/3;}.grid-column-start\\:2{grid-column-start:2;}");
    await tester.assertRule("grid-area:[1/1/3/3] grid-row:[2/4]", ".grid-area\\:\\[1\\/1\\/3\\/3\\]{grid-area:1/1/3/3;}.grid-row\\:\\[2\\/4\\]{grid-row:2/4;}");
  });
  it("preserves important conditioned overrides", async () => {
    const tester = await testerPromise;
    await tester.assertRule("border:[1px_solid_red]!@hover border-t-width:4!@hover", ".border\\:\\[1px_solid_red\\]\\!\\@hover:hover{border:1px solid red !important;}.border-t-width\\:4\\!\\@hover:hover{border-top-width:4px !important;}");
  });
});

describe("logical border native component budgets", () => {
  assertRule("border-inline-width:[1px_2px]", ".border-inline-width\\:\\[1px_2px\\]{border-inline-width:1px 2px;}");
  assertRule("border-block-width:[1px_2px]", ".border-block-width\\:\\[1px_2px\\]{border-block-width:1px 2px;}");
  assertRule("border-inline-style:[solid_dashed]", ".border-inline-style\\:\\[solid_dashed\\]{border-inline-style:solid dashed;}");
  assertRule("border-block-style:[solid_dashed]", ".border-block-style\\:\\[solid_dashed\\]{border-block-style:solid dashed;}");
  assertMatched("border-inline-width:[1px_2px_3px]", []);
  assertMatched("border-x-width:[1px_2px]", []);
  assertMatched("border-s-style:[solid_dashed]", []);
});

describe("arbitrary variable expressions remain writable", () => {
  assertRule("animation-name:[var(--name)]", ".animation-name\\:\\[var\\(--name\\)\\]{animation-name:var(--name);}");
  assertRule("animation-timeline:[var(--timeline)]", ".animation-timeline\\:\\[var\\(--timeline\\)\\]{animation-timeline:var(--timeline);}");
  assertRule("transition-property:[var(--props)]", ".transition-property\\:\\[var\\(--props\\)\\]{transition-property:var(--props);}");
  assertRule("animation-name:[var(--name,fade),slide]", ".animation-name\\:\\[var\\(--name\\,fade\\)\\,slide\\]{animation-name:var(--name,fade),slide;}");
  assertRule("animation-timeline:[scroll(var(--axis))]", ".animation-timeline\\:\\[scroll\\(var\\(--axis\\)\\)\\]{animation-timeline:scroll(var(--axis));}");
});

describe("image sizes reject negative bare values but retain raw escapes", () => {
  assertMatched("bg-size:-1px", []);
  assertMatched("mask-size:-1px", []);
  assertMatched("bg-size:-4", []);
  assertMatched("mask-size:-10%", []);
  assertRule("bg-size:[-1px]", ".bg-size\\:\\[-1px\\]{background-size:-1px;}");
  assertRule("mask-size:[-1px]", ".mask-size\\:\\[-1px\\]{mask-size:-1px;}");
});

describe("border spacing axes isolate internal state", () => {
  assertProperties("border-spacing-x:20px", '@property --T-bsp-x{syntax:"*";inherits:false;}@property --T-bsp-y{syntax:"*";inherits:false;}');
  assertProperties("border-spacing-y:[3px]", '@property --T-bsp-x{syntax:"*";inherits:false;}@property --T-bsp-y{syntax:"*";inherits:false;}');
});

describe("bracket values cannot carry declaration structure", () => {
  // A `{}` block at the top level of an ordinary value would end the declaration.
  assertRule(["cursor:[hover,_*{color:red}]"], "");
  assertRule(["cursor:[{a}]"], "");
  assertRule(["cursor:[a_{b}]"], "");
  // A top-level `!` is the importance flag, which a value cannot carry.
  assertRule(["cursor:[a!important]"], "");
  assertRule(["$x:[a!important]"], "");
  assertRule(["p:$x|a!important"], "");
  assertRule(["$x:$y|a!b"], "");
  assertRule(["$x:a!important"], "");
  // An ordinary value of only whitespace declares nothing.
  assertRule(["cursor:[_]"], "");
  assertRule(["cursor:[ ]"], "");
  assertRule(["cursor:[_]!"], "");
  assertRule(["content:[string:_]"], "");
  // Inside a string, a raw `url()` or parentheses neither is structure, and a custom property may hold both a block and an empty value.
  assertRule(['cursor:["a!{"]'], '.cursor\\:\\[\\"a\\!\\{\\"\\]{cursor:"a!{";}');
  assertRule(["cursor:[url(a!b{c),_auto]"], ".cursor\\:\\[url\\(a\\!b\\{c\\)\\,_auto\\]{cursor:url(a!b{c), auto;}");
  assertRule(["cursor:[url(a!b)]"], ".cursor\\:\\[url\\(a\\!b\\)\\]{cursor:url(a!b);}");
  assertRule(["content:['a!b']"], ".content\\:\\[\\'a\\!b\\'\\]{content:'a!b';}");
  assertRule(["cursor:[fn({a})]"], ".cursor\\:\\[fn\\(\\{a\\}\\)\\]{cursor:fn({a});}");
  assertRule(["p:$x|(a!b)"], ".p\\:\\$x\\|\\(a\\!b\\){padding:var(--x, (a!b));}");
  assertRule(["$x:[a_{b}]"], ".\\$x\\:\\[a_\\{b\\}\\]{--x:a {b};}");
  assertRule(["$x:[_]"], ".\\$x\\:\\[_\\]{--x: ;}");
  // A gradient component fallback whose bracket does not decode is not read as raw text.
  assertRule(["bg-linear:$x|[{a}]"], "");
  assertRule(["bg-linear:$x|[a!b]"], "");
});
