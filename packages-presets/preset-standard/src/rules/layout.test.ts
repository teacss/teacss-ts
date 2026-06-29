import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("aspect-ratio", () => {
  // `aspect:` shorthand removed → nothing for any value (use full `aspect-ratio:`)
  assertRule("aspect:square", "");
  // full `aspect-ratio:` name
  assertRule("aspect-ratio:16/9", ".aspect-ratio\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:square", ".aspect-ratio\\:square{aspect-ratio:1/1;}");
  assertRule("aspect-ratio:video", ".aspect-ratio\\:video{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:$x", ".aspect-ratio\\:\\$x{aspect-ratio:var(--x);}");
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

  // `object:` overload removed (v00.01) — the prefix is gone, so ANY value emits nothing.
  assertRule("object:cover", "");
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

  for (const narrow of ["overflow-x:scroll", "overflow-y:auto"]) {
    assertMerge(["overflow:hidden", narrow], `overflow:hidden ${narrow}`);
    assertMerge([narrow, "overflow:hidden"], "overflow:hidden");
  }
  assertMerge(["overflow:hidden", "overflow:auto"], "overflow:auto");
  assertMerge(["overflow-x:hidden", "overflow-x:scroll"], "overflow-x:scroll");
  assertMerge(["overflow:hidden!", "overflow-x:scroll"], "overflow:hidden!");
  assertMerge(["overflow-x:scroll", "overflow:hidden!"], "overflow:hidden!");
  assertMerge(["overflow:hidden@hover", "overflow-x:scroll"], "overflow:hidden@hover overflow-x:scroll");
  assertMerge(["overflow-x:scroll@hover", "overflow:hidden@hover"], "overflow:hidden@hover");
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

describe("shape-outside", () => {
  // shape-box keywords + none (enum)
  assertRule("shape-outside:none", ".shape-outside\\:none{shape-outside:none;}");
  assertRule("shape-outside:margin-box", ".shape-outside\\:margin-box{shape-outside:margin-box;}");
  assertRule("shape-outside:border-box", ".shape-outside\\:border-box{shape-outside:border-box;}");
  assertRule("shape-outside:padding-box", ".shape-outside\\:padding-box{shape-outside:padding-box;}");
  assertRule("shape-outside:content-box", ".shape-outside\\:content-box{shape-outside:content-box;}");
  // basic-shape / image via [...]
  assertRule("shape-outside:[circle(50%)]", ".shape-outside\\:\\[circle\\(50\\%\\)\\]{shape-outside:circle(50%);}");
  assertRule("shape-outside:[url(mask.png)]", ".shape-outside\\:\\[url\\(mask\\.png\\)\\]{shape-outside:url(mask.png);}");
  // $var
  assertRule("shape-outside:$s", ".shape-outside\\:\\$s{shape-outside:var(--s);}");
  // globals
  assertRule("shape-outside:inherit", ".shape-outside\\:inherit{shape-outside:inherit;}");
  assertRule("shape-outside:initial", ".shape-outside\\:initial{shape-outside:initial;}");
  assertRule("shape-outside:revert", ".shape-outside\\:revert{shape-outside:revert;}");
  assertRule("shape-outside:revert-layer", ".shape-outside\\:revert-layer{shape-outside:revert-layer;}");
  assertRule("shape-outside:unset", ".shape-outside\\:unset{shape-outside:unset;}");
});

describe("shape-margin", () => {
  // bare number → rem (spacing scale)
  assertRule("shape-margin:8", ".shape-margin\\:8{shape-margin:2rem;}");
  // explicit length passthrough
  assertRule("shape-margin:1rem", ".shape-margin\\:1rem{shape-margin:1rem;}");
  // percentage
  assertRule("shape-margin:10%", ".shape-margin\\:10\\%{shape-margin:10%;}");
  // arbitrary
  assertRule("shape-margin:[2px]", ".shape-margin\\:\\[2px\\]{shape-margin:2px;}");
  // $var
  assertRule("shape-margin:$m", ".shape-margin\\:\\$m{shape-margin:var(--m);}");
  // globals
  assertRule("shape-margin:inherit", ".shape-margin\\:inherit{shape-margin:inherit;}");
  assertRule("shape-margin:initial", ".shape-margin\\:initial{shape-margin:initial;}");
  assertRule("shape-margin:revert", ".shape-margin\\:revert{shape-margin:revert;}");
  assertRule("shape-margin:revert-layer", ".shape-margin\\:revert-layer{shape-margin:revert-layer;}");
  assertRule("shape-margin:unset", ".shape-margin\\:unset{shape-margin:unset;}");
});

describe("shape-image-threshold", () => {
  // number passthrough (alpha cutoff 0..1)
  assertRule("shape-image-threshold:0", ".shape-image-threshold\\:0{shape-image-threshold:0;}");
  assertRule("shape-image-threshold:0.5", ".shape-image-threshold\\:0\\.5{shape-image-threshold:0.5;}");
  assertRule("shape-image-threshold:1", ".shape-image-threshold\\:1{shape-image-threshold:1;}");
  // percentage passthrough
  assertRule("shape-image-threshold:50%", ".shape-image-threshold\\:50\\%{shape-image-threshold:50%;}");
  // arbitrary
  assertRule("shape-image-threshold:[0.5]", ".shape-image-threshold\\:\\[0\\.5\\]{shape-image-threshold:0.5;}");
  // $var
  assertRule("shape-image-threshold:$t", ".shape-image-threshold\\:\\$t{shape-image-threshold:var(--t);}");
  // globals
  assertRule("shape-image-threshold:inherit", ".shape-image-threshold\\:inherit{shape-image-threshold:inherit;}");
  assertRule("shape-image-threshold:initial", ".shape-image-threshold\\:initial{shape-image-threshold:initial;}");
  assertRule("shape-image-threshold:revert", ".shape-image-threshold\\:revert{shape-image-threshold:revert;}");
  assertRule("shape-image-threshold:revert-layer", ".shape-image-threshold\\:revert-layer{shape-image-threshold:revert-layer;}");
  assertRule("shape-image-threshold:unset", ".shape-image-threshold\\:unset{shape-image-threshold:unset;}");
});
