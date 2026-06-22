import { describe } from "bun:test";
import { globalKeywords } from "@teacss/rule-helpers";
import { displayValues } from "../constants";
import { assertRule } from "../../tests/testers";

describe("aspect-ratio", () => {
  assertRule("aspect:square", ".aspect\\:square{aspect-ratio:1/1;}");
  assertRule("aspect:video", ".aspect\\:video{aspect-ratio:16/9;}");
  assertRule("aspect:16/9", ".aspect\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect:auto", ".aspect\\:auto{aspect-ratio:auto;}");
  assertRule("aspect:[4/3]", ".aspect\\:\\[4\\/3\\]{aspect-ratio:4/3;}");
  // full `aspect-ratio:` name (alongside the `aspect:` shorthand)
  assertRule("aspect-ratio:16/9", ".aspect-ratio\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:square", ".aspect-ratio\\:square{aspect-ratio:1/1;}");
  // single-number ratio, both (auto + ratio), css-var
  assertRule("aspect:1.5", ".aspect\\:1\\.5{aspect-ratio:1.5;}");
  assertRule("aspect:[auto_16/9]", ".aspect\\:\\[auto_16\\/9\\]{aspect-ratio:auto 16/9;}");
  assertRule("aspect:$x", ".aspect\\:\\$x{aspect-ratio:var(--x);}");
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

describe("column-span", () => {
  // W3C `none | all` + globals; `[…]`/`$var` fallback; junk rejected.
  assertRule("column-span:none", ".column-span\\:none{column-span:none;}");
  assertRule("column-span:all", ".column-span\\:all{column-span:all;}");
  assertRule("column-span:inherit", ".column-span\\:inherit{column-span:inherit;}");
  assertRule("column-span:[all]", ".column-span\\:\\[all\\]{column-span:all;}");
  assertRule("column-span:$x", ".column-span\\:\\$x{column-span:var(--x);}");
  assertRule("column-span:foo", "");
});

describe("direction", () => {
  assertRule("direction:ltr", ".direction\\:ltr{direction:ltr;}");
  assertRule("direction:rtl", ".direction\\:rtl{direction:rtl;}");
  assertRule("direction:inherit", ".direction\\:inherit{direction:inherit;}");
  assertRule("direction:foo", "");
});

describe("break-before (CSS Fragmentation L4 full value set)", () => {
  // generic
  assertRule("break-before:auto", ".break-before\\:auto{break-before:auto;}");
  assertRule("break-before:avoid", ".break-before\\:avoid{break-before:avoid;}");
  assertRule("break-before:always", ".break-before\\:always{break-before:always;}");
  assertRule("break-before:all", ".break-before\\:all{break-before:all;}");
  // page
  assertRule("break-before:avoid-page", ".break-before\\:avoid-page{break-before:avoid-page;}");
  assertRule("break-before:page", ".break-before\\:page{break-before:page;}");
  assertRule("break-before:left", ".break-before\\:left{break-before:left;}");
  assertRule("break-before:right", ".break-before\\:right{break-before:right;}");
  assertRule("break-before:recto", ".break-before\\:recto{break-before:recto;}");
  assertRule("break-before:verso", ".break-before\\:verso{break-before:verso;}");
  // column
  assertRule("break-before:avoid-column", ".break-before\\:avoid-column{break-before:avoid-column;}");
  assertRule("break-before:column", ".break-before\\:column{break-before:column;}");
  // region
  assertRule("break-before:avoid-region", ".break-before\\:avoid-region{break-before:avoid-region;}");
  assertRule("break-before:region", ".break-before\\:region{break-before:region;}");
  // global keyword
  assertRule("break-before:inherit", ".break-before\\:inherit{break-before:inherit;}");
});

describe("break-after (CSS Fragmentation L4 full value set)", () => {
  // generic
  assertRule("break-after:auto", ".break-after\\:auto{break-after:auto;}");
  assertRule("break-after:avoid", ".break-after\\:avoid{break-after:avoid;}");
  assertRule("break-after:always", ".break-after\\:always{break-after:always;}");
  assertRule("break-after:all", ".break-after\\:all{break-after:all;}");
  // page
  assertRule("break-after:avoid-page", ".break-after\\:avoid-page{break-after:avoid-page;}");
  assertRule("break-after:page", ".break-after\\:page{break-after:page;}");
  assertRule("break-after:left", ".break-after\\:left{break-after:left;}");
  assertRule("break-after:right", ".break-after\\:right{break-after:right;}");
  assertRule("break-after:recto", ".break-after\\:recto{break-after:recto;}");
  assertRule("break-after:verso", ".break-after\\:verso{break-after:verso;}");
  // column
  assertRule("break-after:avoid-column", ".break-after\\:avoid-column{break-after:avoid-column;}");
  assertRule("break-after:column", ".break-after\\:column{break-after:column;}");
  // region
  assertRule("break-after:avoid-region", ".break-after\\:avoid-region{break-after:avoid-region;}");
  assertRule("break-after:region", ".break-after\\:region{break-after:region;}");
  // global keyword
  assertRule("break-after:inherit", ".break-after\\:inherit{break-after:inherit;}");
});

describe("break-inside (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-inside:auto", ".break-inside\\:auto{break-inside:auto;}");
  assertRule("break-inside:avoid", ".break-inside\\:avoid{break-inside:avoid;}");
  assertRule("break-inside:avoid-page", ".break-inside\\:avoid-page{break-inside:avoid-page;}");
  assertRule("break-inside:avoid-column", ".break-inside\\:avoid-column{break-inside:avoid-column;}");
  assertRule("break-inside:avoid-region", ".break-inside\\:avoid-region{break-inside:avoid-region;}");
  // global keyword
  assertRule("break-inside:inherit", ".break-inside\\:inherit{break-inside:inherit;}");
  // not a break-inside value (page/column/left/right are break-before/after only) → no output
  assertRule("break-inside:page", "");
});

describe("box-decoration-break", () => {
  assertRule("box-decoration-break:slice", ".box-decoration-break\\:slice{box-decoration-break:slice;}");
  assertRule("box-decoration-break:clone", ".box-decoration-break\\:clone{box-decoration-break:clone;}");
  // `box:` shorthand
  assertRule("box:slice", ".box\\:slice{box-decoration-break:slice;}");
  assertRule("box:clone", ".box\\:clone{box-decoration-break:clone;}");
  // global keyword
  assertRule("box-decoration-break:inherit", ".box-decoration-break\\:inherit{box-decoration-break:inherit;}");
  // invalid → no output
  assertRule("box-decoration-break:foo", "");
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
  // `d:` shorthand
  assertRule("d:flex", ".d\\:flex{display:flex;}");
  assertRule("d:grid", ".d\\:grid{display:grid;}");
  assertRule("d:hidden", ".d\\:hidden{display:none;}");
  assertRule("d:inherit", ".d\\:inherit{display:inherit;}");
  // bare single-value mode — every non-global display value (`hidden`→none; `none` excluded)
  for (const v of displayValues.filter((x) => x !== "none" && !(globalKeywords as readonly string[]).includes(x))) {
    assertRule(v, `.${v}{display:${v === "hidden" ? "none" : v};}`);
  }
  // bare `none` is NOT a display utility (use `hidden`); `display:none` still works
  assertRule("none", "");
});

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

describe("isolation", () => {
  assertRule("isolation:isolate", ".isolation\\:isolate{isolation:isolate;}");
  assertRule("isolation:auto", ".isolation\\:auto{isolation:auto;}");
  assertRule("isolation:inherit", ".isolation\\:inherit{isolation:inherit;}");
  assertRule("isolation:foo", "");
  // `iso:` shorthand
  assertRule("iso:isolate", ".iso\\:isolate{isolation:isolate;}");
  assertRule("iso:auto", ".iso\\:auto{isolation:auto;}");
});

describe("object-fit / object-position (no `object:` overload — v00.01)", () => {
  // object-fit: — every fit value
  assertRule("object-fit:contain", ".object-fit\\:contain{object-fit:contain;}");
  assertRule("object-fit:cover", ".object-fit\\:cover{object-fit:cover;}");
  assertRule("object-fit:fill", ".object-fit\\:fill{object-fit:fill;}");
  assertRule("object-fit:none", ".object-fit\\:none{object-fit:none;}");
  assertRule("object-fit:scale-down", ".object-fit\\:scale-down{object-fit:scale-down;}");
  // object-fit: — every global keyword
  assertRule("object-fit:inherit", ".object-fit\\:inherit{object-fit:inherit;}");
  assertRule("object-fit:initial", ".object-fit\\:initial{object-fit:initial;}");
  assertRule("object-fit:revert", ".object-fit\\:revert{object-fit:revert;}");
  assertRule("object-fit:revert-layer", ".object-fit\\:revert-layer{object-fit:revert-layer;}");
  assertRule("object-fit:unset", ".object-fit\\:unset{object-fit:unset;}");
  // object-fit: — arbitrary / css-var; bare non-keyword → nothing
  assertRule("object-fit:[cover]", ".object-fit\\:\\[cover\\]{object-fit:cover;}");
  assertRule("object-fit:$x", ".object-fit\\:\\$x{object-fit:var(--x);}");
  assertRule("object-fit:foo", "");

  // object-position: — every placement keyword (hyphenated → space via valueMap)
  assertRule("object-position:top", ".object-position\\:top{object-position:top;}");
  assertRule("object-position:bottom", ".object-position\\:bottom{object-position:bottom;}");
  assertRule("object-position:left", ".object-position\\:left{object-position:left;}");
  assertRule("object-position:right", ".object-position\\:right{object-position:right;}");
  assertRule("object-position:center", ".object-position\\:center{object-position:center;}");
  assertRule("object-position:top-left", ".object-position\\:top-left{object-position:top left;}");
  assertRule("object-position:top-right", ".object-position\\:top-right{object-position:top right;}");
  assertRule("object-position:bottom-left", ".object-position\\:bottom-left{object-position:bottom left;}");
  assertRule("object-position:bottom-right", ".object-position\\:bottom-right{object-position:bottom right;}");
  // object-position: — arbitrary / css-var / global
  assertRule("object-position:[50%_50%]", ".object-position\\:\\[50\\%_50\\%\\]{object-position:50% 50%;}");
  assertRule("object-position:$x", ".object-position\\:\\$x{object-position:var(--x);}");
  assertRule("object-position:inherit", ".object-position\\:inherit{object-position:inherit;}");

  // `object:` overload removed — every previously-dispatched value now emits nothing
  assertRule("object:contain", "");
  assertRule("object:cover", "");
  assertRule("object:fill", "");
  assertRule("object:none", "");
  assertRule("object:scale-down", "");
  assertRule("object:top", "");
  assertRule("object:bottom", "");
  assertRule("object:left", "");
  assertRule("object:right", "");
  assertRule("object:center", "");
  assertRule("object:top-left", "");
  assertRule("object:top-right", "");
  assertRule("object:bottom-left", "");
  assertRule("object:bottom-right", "");
  assertRule("object:[50%_50%]", "");
  assertRule("object:$x", "");
  assertRule("object:inherit", "");
});

describe("overflow", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow:auto", ".overflow\\:auto{overflow:auto;}");
  assertRule("overflow:overlay", ".overflow\\:overlay{overflow:overlay;}");
  assertRule("overflow-x:scroll", ".overflow-x\\:scroll{overflow-x:scroll;}");
  assertRule("overflow-y:auto", ".overflow-y\\:auto{overflow-y:auto;}");
  // two-value shorthand + arbitrary / $x
  assertRule("overflow:[clip]", ".overflow\\:\\[clip\\]{overflow:clip;}");
  assertRule("overflow:[hidden_scroll]", ".overflow\\:\\[hidden_scroll\\]{overflow:hidden scroll;}");
  assertRule("overflow:$x", ".overflow\\:\\$x{overflow:var(--x);}");
  // -x / -y now carry the arbitrary / $x fallback too
  assertRule("overflow-x:[clip]", ".overflow-x\\:\\[clip\\]{overflow-x:clip;}");
  assertRule("overflow-y:$x", ".overflow-y\\:\\$x{overflow-y:var(--x);}");
  // global keywords on all three
  assertRule("overflow:inherit", ".overflow\\:inherit{overflow:inherit;}");
  assertRule("overflow-x:inherit", ".overflow-x\\:inherit{overflow-x:inherit;}");
  assertRule("overflow-y:initial", ".overflow-y\\:initial{overflow-y:initial;}");
  // invalid → no output
  assertRule("overflow:foo", "");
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

describe("visibility", () => {
  assertRule("visibility:visible", ".visibility\\:visible{visibility:visible;}");
  assertRule("visibility:hidden", ".visibility\\:hidden{visibility:hidden;}");
  assertRule("visibility:collapse", ".visibility\\:collapse{visibility:collapse;}");
  assertRule("visibility:inherit", ".visibility\\:inherit{visibility:inherit;}");
  // `vis:` shorthand
  assertRule("vis:hidden", ".vis\\:hidden{visibility:hidden;}");
  assertRule("vis:collapse", ".vis\\:collapse{visibility:collapse;}");
  assertRule("visibility:foo", "");
});

describe("z-index", () => {
  assertRule("z-index:10", ".z-index\\:10{z-index:10;}");
  assertRule("z:100", ".z\\:100{z-index:100;}");
  assertRule("z-index:auto", ".z-index\\:auto{z-index:auto;}");
  // bare arbitrary integers (incl. negative) — no brackets needed
  assertRule("z-index:7", ".z-index\\:7{z-index:7;}");
  assertRule("z-index:-5", ".z-index\\:-5{z-index:-5;}");
  // arbitrary / css-var / global keyword
  assertRule("z-index:[5]", ".z-index\\:\\[5\\]{z-index:5;}");
  assertRule("z:$x", ".z\\:\\$x{z-index:var(--x);}");
  assertRule("z-index:inherit", ".z-index\\:inherit{z-index:inherit;}");
  assertRule("z-index:foo", "");
});

describe("container-type / container-name (container-query definition)", () => {
  // container-type — `normal | size | inline-size` + globals; junk rejected.
  assertRule("container-type:normal", ".container-type\\:normal{container-type:normal;}");
  assertRule("container-type:size", ".container-type\\:size{container-type:size;}");
  assertRule("container-type:inline-size", ".container-type\\:inline-size{container-type:inline-size;}");
  assertRule("container-type:inherit", ".container-type\\:inherit{container-type:inherit;}");
  assertRule("container-type:foo", "");
  // container-name — `none` + a custom-ident (raw passthrough) + `[…]` / `$var` / globals.
  assertRule("container-name:none", ".container-name\\:none{container-name:none;}");
  assertRule("container-name:sidebar", ".container-name\\:sidebar{container-name:sidebar;}");
  assertRule("container-name:[a_b]", ".container-name\\:\\[a_b\\]{container-name:a b;}");
  assertRule("container-name:$x", ".container-name\\:\\$x{container-name:var(--x);}");
  assertRule("container-name:inherit", ".container-name\\:inherit{container-name:inherit;}");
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

describe("overflow-anchor / overflow-clip-margin", () => {
  assertRule("overflow-anchor:auto", ".overflow-anchor\\:auto{overflow-anchor:auto;}");
  assertRule("overflow-anchor:none", ".overflow-anchor\\:none{overflow-anchor:none;}");
  assertRule("overflow-anchor:foo", "");
  // overflow-clip-margin — bare → px; box ident passthrough; `[…]`.
  assertRule("overflow-clip-margin:5", ".overflow-clip-margin\\:5{overflow-clip-margin:5px;}");
  assertRule("overflow-clip-margin:content-box", ".overflow-clip-margin\\:content-box{overflow-clip-margin:content-box;}");
  assertRule("overflow-clip-margin:[10px]", ".overflow-clip-margin\\:\\[10px\\]{overflow-clip-margin:10px;}");
});

describe("anchor positioning (anchor-name / position-anchor / position-area)", () => {
  assertRule("anchor-name:none", ".anchor-name\\:none{anchor-name:none;}");
  assertRule("anchor-name:--btn", ".anchor-name\\:--btn{anchor-name:--btn;}");
  assertRule("position-anchor:auto", ".position-anchor\\:auto{position-anchor:auto;}");
  assertRule("position-anchor:--btn", ".position-anchor\\:--btn{position-anchor:--btn;}");
  assertRule("position-area:none", ".position-area\\:none{position-area:none;}");
  assertRule("position-area:[top_left]", ".position-area\\:\\[top_left\\]{position-area:top left;}");
});
