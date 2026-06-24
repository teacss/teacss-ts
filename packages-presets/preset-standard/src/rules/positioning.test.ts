import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("float", () => {
  assertRule("float:left", ".float\\:left{float:left;}");
  assertRule("float:right", ".float\\:right{float:right;}");
  assertRule("float:none", ".float\\:none{float:none;}");
  assertRule("float:start", ".float\\:start{float:inline-start;}");
  assertRule("float:end", ".float\\:end{float:inline-end;}");
  // literal logical values (pass through) + global keyword
  assertRule("float:inline-start", ".float\\:inline-start{float:inline-start;}");
  assertRule("float:inline-end", ".float\\:inline-end{float:inline-end;}");
  assertRule("float:inherit", ".float\\:inherit{float:inherit;}");
  // invalid → no output
  assertRule("float:foo", "");
});

describe("clear", () => {
  assertRule("clear:both", ".clear\\:both{clear:both;}");
  assertRule("clear:left", ".clear\\:left{clear:left;}");
  assertRule("clear:right", ".clear\\:right{clear:right;}");
  assertRule("clear:none", ".clear\\:none{clear:none;}");
  assertRule("clear:start", ".clear\\:start{clear:inline-start;}");
  assertRule("clear:end", ".clear\\:end{clear:inline-end;}");
  // literal logical values (pass through) + global keyword
  assertRule("clear:inline-start", ".clear\\:inline-start{clear:inline-start;}");
  assertRule("clear:inline-end", ".clear\\:inline-end{clear:inline-end;}");
  assertRule("clear:inherit", ".clear\\:inherit{clear:inherit;}");
  // invalid → no output
  assertRule("clear:foo", "");
});

describe("position", () => {
  assertRule("position:static", ".position\\:static{position:static;}");
  assertRule("position:fixed", ".position\\:fixed{position:fixed;}");
  assertRule("position:absolute", ".position\\:absolute{position:absolute;}");
  assertRule("position:relative", ".position\\:relative{position:relative;}");
  assertRule("position:sticky", ".position\\:sticky{position:sticky;}");
  assertRule("position:inherit", ".position\\:inherit{position:inherit;}");
  assertRule("position:foo", "");
  // bare standalone tokens set position directly (no `position:` prefix)
  assertRule("static", ".static{position:static;}");
  assertRule("fixed", ".fixed{position:fixed;}");
  assertRule("absolute", ".absolute{position:absolute;}");
  assertRule("relative", ".relative{position:relative;}");
  assertRule("sticky", ".sticky{position:sticky;}");
});

describe("z-index", () => {
  // full CSS name `z-index:` is NOT a prefix; the canonical prefix is `z:`. The
  // removed full name emits nothing for any value (number, keyword, …).
  assertRule("z-index:10", "");
  // `z:` — bare integers (incl. negative), css-var, global keyword.
  assertRule("z:100", ".z\\:100{z-index:100;}");
  assertRule("z:-5", ".z\\:-5{z-index:-5;}");
  assertRule("z:$x", ".z\\:\\$x{z-index:var(--x);}");
  assertRule("z:inherit", ".z\\:inherit{z-index:inherit;}");
});

describe("inset edges", () => {
  // spacing scale (mirrors m:/p:)
  assertRule("top:4", ".top\\:4{top:calc(var(--spacing) * 4);}");
  assertRule("right:0", ".right\\:0{right:0;}");
  assertRule("bottom:1x", ".bottom\\:1x{bottom:var(--spacing-1x);}");
  assertRule("left:-4", ".left\\:-4{left:calc(var(--spacing) * -4);}");
  assertRule("inset:4", ".inset\\:4{inset:calc(var(--spacing) * 4);}");
  assertRule("inset-x:2", ".inset-x\\:2{left:calc(var(--spacing) * 2);right:calc(var(--spacing) * 2);}");
  assertRule("inset-y:auto", ".inset-y\\:auto{top:auto;bottom:auto;}");
  assertRule("start:4", ".start\\:4{inset-inline-start:calc(var(--spacing) * 4);}");
  assertRule("end:4", ".end\\:4{inset-inline-end:calc(var(--spacing) * 4);}");
  // fractions / full resolve to percentages (positioned-layout convention)
  assertRule("top:full", ".top\\:full{top:100%;}");
  assertRule("top:1/2", ".top\\:1\\/2{top:50%;}");
  assertRule("inset:full", ".inset\\:full{inset:100%;}");
  // arbitrary / css-var / global keyword
  assertRule("top:[10px]", ".top\\:\\[10px\\]{top:10px;}");
  assertRule("top:$x", ".top\\:\\$x{top:var(--x);}");
  assertRule("top:inherit", ".top\\:inherit{top:inherit;}");
  assertRule("top:foo", "");
});

describe("anchor positioning (anchor-name / position-anchor / position-area)", () => {
  assertRule("anchor-name:none", ".anchor-name\\:none{anchor-name:none;}");
  assertRule("anchor-name:--btn", ".anchor-name\\:--btn{anchor-name:--btn;}");
  assertRule("position-anchor:auto", ".position-anchor\\:auto{position-anchor:auto;}");
  assertRule("position-anchor:--btn", ".position-anchor\\:--btn{position-anchor:--btn;}");
  assertRule("position-area:none", ".position-area\\:none{position-area:none;}");
  assertRule("position-area:[top_left]", ".position-area\\:\\[top_left\\]{position-area:top left;}");
  // enumerated single keywords (no brackets)
  assertRule("position-area:top", ".position-area\\:top{position-area:top;}");
  assertRule("position-area:center", ".position-area\\:center{position-area:center;}");
  assertRule("position-area:span-all", ".position-area\\:span-all{position-area:span-all;}");
  assertRule("position-area:block-start", ".position-area\\:block-start{position-area:block-start;}");
  assertRule("position-area:inline-end", ".position-area\\:inline-end{position-area:inline-end;}");
  assertRule("position-area:$x", ".position-area\\:\\$x{position-area:var(--x);}");
  assertRule("position-area:inherit", ".position-area\\:inherit{position-area:inherit;}");
  // unknown bare ident no longer passes through (no blind passthrough)
  assertRule("position-area:tpo", "");
});

describe("v00.02 layouts 规范名(留短/中间名)", () => {
  assertRule("z:[5]", ".z\\:\\[5\\]{z-index:5;}");
});
