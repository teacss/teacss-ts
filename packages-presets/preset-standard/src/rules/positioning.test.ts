import { describe } from "bun:test";
import { globalKeywords } from "@teacss/rule-helpers";
import { assertMerge, assertRule } from "../../tests/testers";
import { displayValues } from "../constants";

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

  assertMerge(["position:static", "position:relative"], "position:relative");
  assertMerge(["absolute", "relative"], "relative");
  assertMerge(["position:static", "absolute"], "absolute");
  assertMerge(["absolute", "position:relative"], "position:relative");
  assertMerge(["absolute!", "relative"], "absolute!");
  assertMerge(["absolute", "relative!"], "relative!");
  assertMerge(["absolute@hover", "relative"], "absolute@hover relative");
  assertMerge(["absolute@hover", "relative@hover"], "relative@hover");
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

  for (const narrow of ["inset-x:8", "inset-y:8", "top:8", "right:8", "bottom:8", "left:8", "start:8", "end:8"]) {
    assertMerge(["inset:4", narrow], `inset:4 ${narrow}`);
    assertMerge([narrow, "inset:4"], "inset:4");
  }
  assertMerge(["inset-x:4", "left:8"], "inset-x:4 left:8");
  assertMerge(["left:8", "inset-x:4"], "inset-x:4");
  assertMerge(["inset-y:4", "top:8"], "inset-y:4 top:8");
  assertMerge(["top:8", "inset-y:4"], "inset-y:4");
  assertMerge(["inset:4", "inset:8"], "inset:8");
  assertMerge(["inset:4!", "top:8"], "inset:4!");
  assertMerge(["top:8", "inset:4!"], "inset:4!");
  assertMerge(["inset:4@hover", "top:8"], "inset:4@hover top:8");
  assertMerge(["top:8@hover", "inset:4@hover"], "inset:4@hover");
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

describe("box-decoration-break", () => {
  // neither the full CSS name `box-decoration-break:` nor the old `box:` shorthand
  // is a prefix — only `box-decoration:` is (see the v00.02 block). Both removed
  // forms emit nothing for any value.
  assertRule("box-decoration-break:slice", "");
  assertRule("box:slice", "");
});

describe("box-sizing", () => {
  // aliases
  assertRule("box-sizing:border", ".box-sizing\\:border{box-sizing:border-box;}");
  assertRule("box-sizing:content", ".box-sizing\\:content{box-sizing:content-box;}");
  // canonical W3C values (pass through)
  assertRule("box-sizing:border-box", ".box-sizing\\:border-box{box-sizing:border-box;}");
  assertRule("box-sizing:content-box", ".box-sizing\\:content-box{box-sizing:content-box;}");
  // global keyword
  assertRule("box-sizing:inherit", ".box-sizing\\:inherit{box-sizing:inherit;}");
  // invalid → no output
  assertRule("box-sizing:foo", "");
  // bare `border-box` / `content-box` set box-sizing directly (no prefix)
  assertRule("border-box", ".border-box{box-sizing:border-box;}");
  assertRule("content-box", ".content-box{box-sizing:content-box;}");

  assertMerge(["box-sizing:border", "box-sizing:content"], "box-sizing:content");
  assertMerge(["border-box", "content-box"], "content-box");
  assertMerge(["border-box", "box-sizing:content"], "box-sizing:content");
  assertMerge(["box-sizing:border", "content-box"], "content-box");
  assertMerge(["border-box!", "content-box"], "border-box!");
  assertMerge(["border-box@hover", "content-box"], "border-box@hover content-box");
  assertMerge(["border-box@hover", "content-box@hover"], "content-box@hover");
});

describe("display", () => {
  assertRule("display:flex", ".display\\:flex{display:flex;}");
  assertRule("display:inline-block", ".display\\:inline-block{display:inline-block;}");
  assertRule("display:grid", ".display\\:grid{display:grid;}");
  assertRule("display:contents", ".display\\:contents{display:contents;}");
  // `hidden` alias -> none
  assertRule("display:hidden", ".display\\:hidden{display:none;}");
  assertRule("display:none", ".display\\:none{display:none;}");
  // display-inside / ruby family (CSS Display L3)
  assertRule("display:flow", ".display\\:flow{display:flow;}");
  assertRule("display:ruby", ".display\\:ruby{display:ruby;}");
  assertRule("display:ruby-text", ".display\\:ruby-text{display:ruby-text;}");
  assertRule("display:ruby-base-container", ".display\\:ruby-base-container{display:ruby-base-container;}");
  // global keyword + two-value syntax + arbitrary fallback
  assertRule("display:inherit", ".display\\:inherit{display:inherit;}");
  assertRule("display:[inline_flow-root]", ".display\\:\\[inline_flow-root\\]{display:inline flow-root;}");
  assertRule("display:[grid]", ".display\\:\\[grid\\]{display:grid;}");
  // invalid → no output
  assertRule("display:foo", "");
  // `d:` shorthand removed — the prefix is gone, so any value emits nothing.
  assertRule("d:flex", "");
  // bare single-value mode — every non-global display value (`hidden`→none; `none` excluded)
  for (const v of displayValues.filter((x) => x !== "none" && !(globalKeywords as readonly string[]).includes(x))) {
    assertRule(v, `.${v}{display:${v === "hidden" ? "none" : v};}`);
  }
  // bare `none` is NOT a display utility (use `hidden`); `display:none` still works
  assertRule("none", "");

  assertMerge(["display:flex", "display:grid"], "display:grid");
  assertMerge(["flex", "hidden"], "hidden");
  assertMerge(["display:block", "hidden"], "hidden");
  assertMerge(["hidden", "display:flex"], "display:flex");
  assertMerge(["flex!", "hidden"], "flex!");
  assertMerge(["flex", "hidden!"], "hidden!");
  assertMerge(["flex@hover", "hidden"], "flex@hover hidden");
  assertMerge(["flex@hover", "hidden@hover"], "hidden@hover");
});

describe("visibility", () => {
  // full CSS name `visibility:` is NOT a prefix (collides with the `:visible`-style
  // tokens); the canonical prefix is `vis:`. The removed full name emits nothing.
  assertRule("visibility:visible", "");
  // `vis:` shorthand
  assertRule("vis:visible", ".vis\\:visible{visibility:visible;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
  assertRule("vis:collapse", ".vis\\:collapse{visibility:collapse;}");
  // `vis:` static enum carries the global keywords; there is no `[…]`/`$var` fallback.
  assertRule("vis:inherit", ".vis\\:inherit{visibility:inherit;}");
  assertRule("vis:$x", "");
  // bare values: `visible` / `invisible`(→hidden) / `collapse`. `invisible` is the
  // bare-only alias for `visibility:hidden`, since bare `hidden` already means `display:none`.
  assertRule("visible", ".visible{visibility:visible;}");
  assertRule("invisible", ".invisible{visibility:hidden;}");
  assertRule("collapse", ".collapse{visibility:collapse;}");
  // no bare `hidden` for visibility — `hidden` stays `display:none`.
  assertRule("hidden", ".hidden{display:none;}");

  assertMerge(["vis:visible", "vis:hidden"], "vis:hidden");
  assertMerge(["visible", "invisible"], "invisible");
  assertMerge(["visible", "vis:hidden"], "vis:hidden");
  assertMerge(["vis:visible", "collapse"], "collapse");
  assertMerge(["visible!", "invisible"], "visible!");
  assertMerge(["visible@hover", "invisible"], "visible@hover invisible");
  assertMerge(["visible@hover", "invisible@hover"], "invisible@hover");
});

describe("v00.02 layouts 规范名(留短/中间名)", () => {
  assertRule("box-decoration:slice", ".box-decoration\\:slice{box-decoration-break:slice;}");
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
});
