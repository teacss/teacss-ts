import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("aspect-ratio", () => {
  assertRule("aspect:square", ".aspect\\:square{aspect-ratio:1/1;}");
  assertRule("aspect:video", ".aspect\\:video{aspect-ratio:16/9;}");
  assertRule("aspect:16/9", ".aspect\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect:auto", ".aspect\\:auto{aspect-ratio:auto;}");
  assertRule("aspect:[4/3]", ".aspect\\:\\[4\\/3\\]{aspect-ratio:4/3;}");
});

describe("columns", () => {
  assertRule("columns:auto", ".columns\\:auto{columns:auto;}");
  // container keys consume theme.container -> var(--container-Nc)
  assertRule("columns:1c", ".columns\\:1c{columns:var(--container-1c);}");
  assertRule("columns:3c", ".columns\\:3c{columns:var(--container-3c);}");
  // column count, arbitrary, css-var
  assertRule("columns:3", ".columns\\:3{columns:3;}");
  assertRule("columns:[2]", ".columns\\:\\[2\\]{columns:2;}");
  assertRule("columns:$x", ".columns\\:\\$x{columns:var(--x);}");
  // combined width + count (shorthand) via arbitrary, `_` → space
  assertRule("columns:[200px_3]", ".columns\\:\\[200px_3\\]{columns:200px 3;}");
  // global keyword + trailing `!` (!important)
  assertRule("columns:inherit", ".columns\\:inherit{columns:inherit;}");
  assertRule("columns:3!", ".columns\\:3\\!{columns:3 !important;}");
  // invalid value → no output
  assertRule("columns:foo", "");
});

describe("break-before / break-after / break-inside", () => {
  assertRule("break-before:page", ".break-before\\:page{break-before:page;}");
  assertRule("break-before:column", ".break-before\\:column{break-before:column;}");
  assertRule("break-after:avoid", ".break-after\\:avoid{break-after:avoid;}");
  assertRule("break-inside:avoid", ".break-inside\\:avoid{break-inside:avoid;}");
  assertRule("break-inside:avoid-page", ".break-inside\\:avoid-page{break-inside:avoid-page;}");
});

describe("box-decoration-break", () => {
  assertRule("box-decoration-break:slice", ".box-decoration-break\\:slice{box-decoration-break:slice;}");
  assertRule("box-decoration:clone", ".box-decoration\\:clone{box-decoration-break:clone;}");
});

describe("box-sizing", () => {
  assertRule("box-sizing:border", ".box-sizing\\:border{box-sizing:border-box;}");
  assertRule("box-sizing:content", ".box-sizing\\:content{box-sizing:content-box;}");
});

describe("display", () => {
  assertRule("display:flex", ".display\\:flex{display:flex;}");
  assertRule("display:inline-block", ".display\\:inline-block{display:inline-block;}");
  assertRule("display:grid", ".display\\:grid{display:grid;}");
  assertRule("display:contents", ".display\\:contents{display:contents;}");
  // `hidden` alias -> none
  assertRule("display:hidden", ".display\\:hidden{display:none;}");
  assertRule("display:none", ".display\\:none{display:none;}");
  // fallback
  assertRule("display:[grid]", ".display\\:\\[grid\\]{display:grid;}");
});

describe("float", () => {
  assertRule("float:left", ".float\\:left{float:left;}");
  assertRule("float:right", ".float\\:right{float:right;}");
  assertRule("float:none", ".float\\:none{float:none;}");
  assertRule("float:start", ".float\\:start{float:inline-start;}");
  assertRule("float:end", ".float\\:end{float:inline-end;}");
});

describe("clear", () => {
  assertRule("clear:both", ".clear\\:both{clear:both;}");
  assertRule("clear:left", ".clear\\:left{clear:left;}");
  assertRule("clear:start", ".clear\\:start{clear:inline-start;}");
  assertRule("clear:end", ".clear\\:end{clear:inline-end;}");
});

describe("isolation", () => {
  assertRule("isolation:isolate", ".isolation\\:isolate{isolation:isolate;}");
  assertRule("isolation:auto", ".isolation\\:auto{isolation:auto;}");
});

describe("object-fit / object-position", () => {
  assertRule("object-fit:cover", ".object-fit\\:cover{object-fit:cover;}");
  assertRule("object:contain", ".object\\:contain{object-fit:contain;}");
  assertRule("object-position:center", ".object-position\\:center{object-position:center;}");
  assertRule("object-position:top-left", ".object-position\\:top-left{object-position:top left;}");
  assertRule("object-position:[50%_50%]", ".object-position\\:\\[50\\%_50\\%\\]{object-position:50% 50%;}");
});

describe("overflow", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow:auto", ".overflow\\:auto{overflow:auto;}");
  assertRule("overflow-x:scroll", ".overflow-x\\:scroll{overflow-x:scroll;}");
  assertRule("overflow-y:auto", ".overflow-y\\:auto{overflow-y:auto;}");
  assertRule("overflow:[clip]", ".overflow\\:\\[clip\\]{overflow:clip;}");
});

describe("position", () => {
  assertRule("position:absolute", ".position\\:absolute{position:absolute;}");
  assertRule("position:relative", ".position\\:relative{position:relative;}");
  assertRule("position:sticky", ".position\\:sticky{position:sticky;}");
});

describe("visibility", () => {
  assertRule("visibility:visible", ".visibility\\:visible{visibility:visible;}");
  assertRule("visibility:hidden", ".visibility\\:hidden{visibility:hidden;}");
  assertRule("visibility:collapse", ".visibility\\:collapse{visibility:collapse;}");
});

describe("z-index", () => {
  assertRule("z-index:10", ".z-index\\:10{z-index:10;}");
  assertRule("z:100", ".z\\:100{z-index:100;}");
  assertRule("z-index:auto", ".z-index\\:auto{z-index:auto;}");
  assertRule("z-index:[5]", ".z-index\\:\\[5\\]{z-index:5;}");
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
  assertRule("top:full", ".top\\:full{top:calc(var(--spacing) * 1);}");
  assertRule("top:[10px]", ".top\\:\\[10px\\]{top:10px;}");
});
