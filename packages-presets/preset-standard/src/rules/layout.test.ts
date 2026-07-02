import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("aspect-ratio", () => {
  assertRule("aspect:square", "");

  assertRule("aspect-ratio:16/9", ".aspect-ratio\\:16\\/9{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:square", ".aspect-ratio\\:square{aspect-ratio:1/1;}");
  assertRule("aspect-ratio:video", ".aspect-ratio\\:video{aspect-ratio:16/9;}");
  assertRule("aspect-ratio:$x", ".aspect-ratio\\:\\$x{aspect-ratio:var(--x);}");
});

describe("columns", () => {
  assertRule("columns:auto", ".columns\\:auto{columns:auto;}");

  assertRule("columns:1c", ".columns\\:1c{columns:var(--container-1c);}");
  assertRule("columns:3c", ".columns\\:3c{columns:var(--container-3c);}");

  assertRule("columns:3", ".columns\\:3{columns:3;}");
  assertRule("columns:[2]", ".columns\\:\\[2\\]{columns:2;}");
  assertRule("columns:$x", ".columns\\:\\$x{columns:var(--x);}");

  assertRule("columns:[200px_3]", ".columns\\:\\[200px_3\\]{columns:200px 3;}");

  assertRule("columns:inherit", ".columns\\:inherit{columns:inherit;}");
  assertRule("columns:3!", ".columns\\:3\\!{columns:3 !important;}");

  assertRule("columns:foo", "");
});

describe("multicol longhands", () => {
  assertRule("column-count:auto", ".column-count\\:auto{column-count:auto;}");
  assertRule("column-count:3", ".column-count\\:3{column-count:3;}");
  assertRule("column-count:$cols", ".column-count\\:\\$cols{column-count:var(--cols);}");
  assertRule("column-count:inherit", ".column-count\\:inherit{column-count:inherit;}");
  assertRule("column-count:0", "");
  assertRule("column-count:-1", "");
  assertRule("column-count:1.5", "");

  assertRule("column-width:auto", ".column-width\\:auto{column-width:auto;}");
  assertRule("column-width:12", ".column-width\\:12{column-width:12px;}");
  assertRule("column-width:1c", ".column-width\\:1c{column-width:var(--container-1c);}");
  assertRule("column-width:[20ch]", ".column-width\\:\\[20ch\\]{column-width:20ch;}");
  assertRule("column-width:$measure", ".column-width\\:\\$measure{column-width:var(--measure);}");
  assertRule("column-width:inherit", ".column-width\\:inherit{column-width:inherit;}");
  assertRule("column-width:-1", "");

  assertRule("column-fill:auto", ".column-fill\\:auto{column-fill:auto;}");
  assertRule("column-fill:balance", ".column-fill\\:balance{column-fill:balance;}");
  assertRule("column-fill:balance-all", ".column-fill\\:balance-all{column-fill:balance-all;}");
  assertRule("column-fill:$fill", ".column-fill\\:\\$fill{column-fill:var(--fill);}");
  assertRule("column-fill:inherit", ".column-fill\\:inherit{column-fill:inherit;}");
  assertRule("column-fill:even", "");

  assertMerge(["columns:3", "column-count:2"], "columns:3 column-count:2");
  assertMerge(["column-count:2", "columns:3"], "columns:3");
  assertMerge(["columns:3", "column-width:20"], "columns:3 column-width:20");
  assertMerge(["column-width:20", "columns:3"], "columns:3");
  assertMerge(["column-count:2", "column-count:4"], "column-count:4");
  assertMerge(["column-width:20", "column-width:30"], "column-width:30");
});

describe("column-span", () => {
  assertRule("column-span:none", ".column-span\\:none{column-span:none;}");
  assertRule("column-span:all", ".column-span\\:all{column-span:all;}");
  assertRule("column-span:inherit", ".column-span\\:inherit{column-span:inherit;}");
  assertRule("column-span:[all]", ".column-span\\:\\[all\\]{column-span:all;}");
  assertRule("column-span:$x", ".column-span\\:\\$x{column-span:var(--x);}");
  assertRule("column-span:foo", "");
});

describe("break-before (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-before:auto", ".break-before\\:auto{break-before:auto;}");
  assertRule("break-before:avoid", ".break-before\\:avoid{break-before:avoid;}");
  assertRule("break-before:always", ".break-before\\:always{break-before:always;}");
  assertRule("break-before:all", ".break-before\\:all{break-before:all;}");

  assertRule("break-before:avoid-page", ".break-before\\:avoid-page{break-before:avoid-page;}");
  assertRule("break-before:page", ".break-before\\:page{break-before:page;}");
  assertRule("break-before:left", ".break-before\\:left{break-before:left;}");
  assertRule("break-before:right", ".break-before\\:right{break-before:right;}");
  assertRule("break-before:recto", ".break-before\\:recto{break-before:recto;}");
  assertRule("break-before:verso", ".break-before\\:verso{break-before:verso;}");

  assertRule("break-before:avoid-column", ".break-before\\:avoid-column{break-before:avoid-column;}");
  assertRule("break-before:column", ".break-before\\:column{break-before:column;}");

  assertRule("break-before:avoid-region", ".break-before\\:avoid-region{break-before:avoid-region;}");
  assertRule("break-before:region", ".break-before\\:region{break-before:region;}");

  assertRule("break-before:inherit", ".break-before\\:inherit{break-before:inherit;}");
});

describe("break-after (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-after:auto", ".break-after\\:auto{break-after:auto;}");
  assertRule("break-after:avoid", ".break-after\\:avoid{break-after:avoid;}");
  assertRule("break-after:always", ".break-after\\:always{break-after:always;}");
  assertRule("break-after:all", ".break-after\\:all{break-after:all;}");

  assertRule("break-after:avoid-page", ".break-after\\:avoid-page{break-after:avoid-page;}");
  assertRule("break-after:page", ".break-after\\:page{break-after:page;}");
  assertRule("break-after:left", ".break-after\\:left{break-after:left;}");
  assertRule("break-after:right", ".break-after\\:right{break-after:right;}");
  assertRule("break-after:recto", ".break-after\\:recto{break-after:recto;}");
  assertRule("break-after:verso", ".break-after\\:verso{break-after:verso;}");

  assertRule("break-after:avoid-column", ".break-after\\:avoid-column{break-after:avoid-column;}");
  assertRule("break-after:column", ".break-after\\:column{break-after:column;}");

  assertRule("break-after:avoid-region", ".break-after\\:avoid-region{break-after:avoid-region;}");
  assertRule("break-after:region", ".break-after\\:region{break-after:region;}");

  assertRule("break-after:inherit", ".break-after\\:inherit{break-after:inherit;}");
});

describe("break-inside (CSS Fragmentation L4 full value set)", () => {
  assertRule("break-inside:auto", ".break-inside\\:auto{break-inside:auto;}");
  assertRule("break-inside:avoid", ".break-inside\\:avoid{break-inside:avoid;}");
  assertRule("break-inside:avoid-page", ".break-inside\\:avoid-page{break-inside:avoid-page;}");
  assertRule("break-inside:avoid-column", ".break-inside\\:avoid-column{break-inside:avoid-column;}");
  assertRule("break-inside:avoid-region", ".break-inside\\:avoid-region{break-inside:avoid-region;}");

  assertRule("break-inside:inherit", ".break-inside\\:inherit{break-inside:inherit;}");

  assertRule("break-inside:page", "");
});

describe("page (CSS Paged Media named page)", () => {
  assertRule("page:auto", ".page\\:auto{page:auto;}");
  assertRule("page:invoice", ".page\\:invoice{page:invoice;}");
  assertRule("page:-appendix", ".page\\:-appendix{page:-appendix;}");
  assertRule("page:--print-page", ".page\\:--print-page{page:--print-page;}");
  assertRule("page:[narrow]", ".page\\:\\[narrow\\]{page:narrow;}");
  assertRule("page:$page", ".page\\:\\$page{page:var(--page);}");
  assertRule("page:inherit", ".page\\:inherit{page:inherit;}");
  assertRule("page:123", "");
  assertRule("page:chapter()", "");

  assertMerge(["page:invoice", "page:appendix"], "page:appendix");
});

describe("margin-trim", () => {
  assertRule("margin-trim:none", ".margin-trim\\:none{margin-trim:none;}");
  assertRule("margin-trim:block", ".margin-trim\\:block{margin-trim:block;}");
  assertRule("margin-trim:inline", ".margin-trim\\:inline{margin-trim:inline;}");
  assertRule("margin-trim:block-start", ".margin-trim\\:block-start{margin-trim:block-start;}");
  assertRule("margin-trim:inline-end", ".margin-trim\\:inline-end{margin-trim:inline-end;}");
  assertRule("margin-trim:[block_inline]", ".margin-trim\\:\\[block_inline\\]{margin-trim:block inline;}");
  assertRule("margin-trim:$trim", ".margin-trim\\:\\$trim{margin-trim:var(--trim);}");
  assertRule("margin-trim:inherit", ".margin-trim\\:inherit{margin-trim:inherit;}");
  assertRule("margin-trim:both", "");

  assertMerge(["margin-trim:block", "margin-trim:inline"], "margin-trim:inline");
});

describe("pagination line controls and cascade reset", () => {
  assertRule("orphans:2", ".orphans\\:2{orphans:2;}");
  assertRule("orphans:$lines", ".orphans\\:\\$lines{orphans:var(--lines);}");
  assertRule("orphans:inherit", ".orphans\\:inherit{orphans:inherit;}");
  assertRule("orphans:0", "");
  assertRule("orphans:-1", "");
  assertRule("orphans:1.5", "");

  assertRule("widows:3", ".widows\\:3{widows:3;}");
  assertRule("widows:$lines", ".widows\\:\\$lines{widows:var(--lines);}");
  assertRule("widows:inherit", ".widows\\:inherit{widows:inherit;}");
  assertRule("widows:0", "");
  assertRule("widows:-1", "");
  assertRule("widows:1.5", "");

  assertRule("all:initial", ".all\\:initial{all:initial;}");
  assertRule("all:inherit", ".all\\:inherit{all:inherit;}");
  assertRule("all:unset", ".all\\:unset{all:unset;}");
  assertRule("all:revert", ".all\\:revert{all:revert;}");
  assertRule("all:revert-layer", ".all\\:revert-layer{all:revert-layer;}");
  assertRule("all:$reset", ".all\\:\\$reset{all:var(--reset);}");
  assertRule("all:none", "");

  assertMerge(["orphans:2", "orphans:4"], "orphans:4");
  assertMerge(["widows:2", "widows:4"], "widows:4");
  assertMerge(["all:initial", "all:unset"], "all:unset");
});

describe("object-fit / object-position (no `object:` overload — v00.01)", () => {
  assertRule("object-fit:contain", ".object-fit\\:contain{object-fit:contain;}");
  assertRule("object-fit:cover", ".object-fit\\:cover{object-fit:cover;}");
  assertRule("object-fit:fill", ".object-fit\\:fill{object-fit:fill;}");
  assertRule("object-fit:none", ".object-fit\\:none{object-fit:none;}");
  assertRule("object-fit:scale-down", ".object-fit\\:scale-down{object-fit:scale-down;}");

  assertRule("object-fit:inherit", ".object-fit\\:inherit{object-fit:inherit;}");
  assertRule("object-fit:initial", ".object-fit\\:initial{object-fit:initial;}");
  assertRule("object-fit:revert", ".object-fit\\:revert{object-fit:revert;}");
  assertRule("object-fit:revert-layer", ".object-fit\\:revert-layer{object-fit:revert-layer;}");
  assertRule("object-fit:unset", ".object-fit\\:unset{object-fit:unset;}");

  assertRule("object-fit:[cover]", ".object-fit\\:\\[cover\\]{object-fit:cover;}");
  assertRule("object-fit:$x", ".object-fit\\:\\$x{object-fit:var(--x);}");
  assertRule("object-fit:foo", "");

  assertRule("object-position:top", ".object-position\\:top{object-position:top;}");
  assertRule("object-position:bottom", ".object-position\\:bottom{object-position:bottom;}");
  assertRule("object-position:left", ".object-position\\:left{object-position:left;}");
  assertRule("object-position:right", ".object-position\\:right{object-position:right;}");
  assertRule("object-position:center", ".object-position\\:center{object-position:center;}");
  assertRule("object-position:top-left", ".object-position\\:top-left{object-position:top left;}");
  assertRule("object-position:top-right", ".object-position\\:top-right{object-position:top right;}");
  assertRule("object-position:bottom-left", ".object-position\\:bottom-left{object-position:bottom left;}");
  assertRule("object-position:bottom-right", ".object-position\\:bottom-right{object-position:bottom right;}");

  assertRule("object-position:[50%_50%]", ".object-position\\:\\[50\\%_50\\%\\]{object-position:50% 50%;}");
  assertRule("object-position:$x", ".object-position\\:\\$x{object-position:var(--x);}");
  assertRule("object-position:inherit", ".object-position\\:inherit{object-position:inherit;}");

  assertRule("object:cover", "");
});

describe("overflow", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow:auto", ".overflow\\:auto{overflow:auto;}");
  assertRule("overflow:overlay", ".overflow\\:overlay{overflow:overlay;}");
  assertRule("overflow-x:scroll", ".overflow-x\\:scroll{overflow-x:scroll;}");
  assertRule("overflow-y:auto", ".overflow-y\\:auto{overflow-y:auto;}");
  assertRule("overflow-block:clip", ".overflow-block\\:clip{overflow-block:clip;}");
  assertRule("overflow-inline:auto", ".overflow-inline\\:auto{overflow-inline:auto;}");

  assertRule("overflow:[clip]", ".overflow\\:\\[clip\\]{overflow:clip;}");
  assertRule("overflow:[hidden_scroll]", ".overflow\\:\\[hidden_scroll\\]{overflow:hidden scroll;}");
  assertRule("overflow:$x", ".overflow\\:\\$x{overflow:var(--x);}");

  assertRule("overflow-x:[clip]", ".overflow-x\\:\\[clip\\]{overflow-x:clip;}");
  assertRule("overflow-y:$x", ".overflow-y\\:\\$x{overflow-y:var(--x);}");
  assertRule("overflow-block:[hidden]", ".overflow-block\\:\\[hidden\\]{overflow-block:hidden;}");
  assertRule("overflow-inline:$x", ".overflow-inline\\:\\$x{overflow-inline:var(--x);}");

  assertRule("overflow:inherit", ".overflow\\:inherit{overflow:inherit;}");
  assertRule("overflow-x:inherit", ".overflow-x\\:inherit{overflow-x:inherit;}");
  assertRule("overflow-y:initial", ".overflow-y\\:initial{overflow-y:initial;}");
  assertRule("overflow-block:inherit", ".overflow-block\\:inherit{overflow-block:inherit;}");
  assertRule("overflow-inline:unset", ".overflow-inline\\:unset{overflow-inline:unset;}");

  assertRule("overflow:foo", "");
  assertRule("overflow-block:foo", "");

  for (const narrow of ["overflow-x:scroll", "overflow-y:auto", "overflow-block:clip", "overflow-inline:auto"]) {
    assertMerge(["overflow:hidden", narrow], `overflow:hidden ${narrow}`);
    assertMerge([narrow, "overflow:hidden"], "overflow:hidden");
  }
  assertMerge(["overflow:hidden", "overflow:auto"], "overflow:auto");
  assertMerge(["overflow-x:hidden", "overflow-x:scroll"], "overflow-x:scroll");
  assertMerge(["overflow-block:hidden", "overflow-block:clip"], "overflow-block:clip");
  assertMerge(["overflow:hidden!", "overflow-x:scroll"], "overflow:hidden!");
  assertMerge(["overflow-x:scroll", "overflow:hidden!"], "overflow:hidden!");
  assertMerge(["overflow:hidden@hover", "overflow-x:scroll"], "overflow:hidden@hover overflow-x:scroll");
  assertMerge(["overflow-x:scroll@hover", "overflow:hidden@hover"], "overflow:hidden@hover");
});

describe("overflow-anchor / overflow-clip-margin", () => {
  assertRule("overflow-anchor:auto", ".overflow-anchor\\:auto{overflow-anchor:auto;}");
  assertRule("overflow-anchor:none", ".overflow-anchor\\:none{overflow-anchor:none;}");
  assertRule("overflow-anchor:foo", "");
  assertRule("overflow-clip-margin:5", ".overflow-clip-margin\\:5{overflow-clip-margin:5px;}");
  assertRule("overflow-clip-margin:content-box", ".overflow-clip-margin\\:content-box{overflow-clip-margin:content-box;}");
  assertRule("overflow-clip-margin:[10px]", ".overflow-clip-margin\\:\\[10px\\]{overflow-clip-margin:10px;}");
  assertRule("overflow-clip-mx:5", ".overflow-clip-mx\\:5{overflow-clip-margin-inline:5px;}");
  assertRule("overflow-clip-my:2", ".overflow-clip-my\\:2{overflow-clip-margin-block:2px;}");
  assertRule("overflow-clip-mbs:content-box", ".overflow-clip-mbs\\:content-box{overflow-clip-margin-block-start:content-box;}");
  assertRule("overflow-clip-mie:[1rem]", ".overflow-clip-mie\\:\\[1rem\\]{overflow-clip-margin-inline-end:1rem;}");
  assertRule("overflow-clip-mt:$m", ".overflow-clip-mt\\:\\$m{overflow-clip-margin-top:var(--m);}");
  assertRule("overflow-clip-ml:inherit", ".overflow-clip-ml\\:inherit{overflow-clip-margin-left:inherit;}");

  assertMerge(["overflow-clip-margin:4", "overflow-clip-mx:8"], "overflow-clip-margin:4 overflow-clip-mx:8");
  assertMerge(["overflow-clip-mx:8", "overflow-clip-margin:4"], "overflow-clip-margin:4");
  assertMerge(["overflow-clip-mx:4", "overflow-clip-ml:8"], "overflow-clip-mx:4 overflow-clip-ml:8");
  assertMerge(["overflow-clip-ml:8", "overflow-clip-mx:4"], "overflow-clip-mx:4");
});

describe("v00.52 overflow suppression longhands", () => {
  assertRule("block-ellipsis:no-ellipsis", ".block-ellipsis\\:no-ellipsis{block-ellipsis:no-ellipsis;}");
  assertRule("block-ellipsis:auto", ".block-ellipsis\\:auto{block-ellipsis:auto;}");
  assertRule("block-ellipsis:[quoted:more]", '.block-ellipsis\\:\\[quoted\\:more\\]{block-ellipsis:"more";}');
  assertRule("block-ellipsis:$label", ".block-ellipsis\\:\\$label{block-ellipsis:var(--label);}");
  assertRule("block-ellipsis:inherit", ".block-ellipsis\\:inherit{block-ellipsis:inherit;}");
  assertRule("block-ellipsis:none", "");

  assertRule("continue:auto", ".continue\\:auto{continue:auto;}");
  assertRule("continue:discard", ".continue\\:discard{continue:discard;}");
  assertRule("continue:collapse", ".continue\\:collapse{continue:collapse;}");
  assertRule("continue:$mode", ".continue\\:\\$mode{continue:var(--mode);}");
  assertRule("continue:inherit", ".continue\\:inherit{continue:inherit;}");
  assertRule("continue:fragments", "");

  assertRule("max-lines:none", ".max-lines\\:none{max-lines:none;}");
  assertRule("max-lines:3", ".max-lines\\:3{max-lines:3;}");
  assertRule("max-lines:$lines", ".max-lines\\:\\$lines{max-lines:var(--lines);}");
  assertRule("max-lines:inherit", ".max-lines\\:inherit{max-lines:inherit;}");
  assertRule("max-lines:0", "");
  assertRule("max-lines:-1", "");
  assertRule("max-lines:1.5", "");
});

describe("shape-outside", () => {
  assertRule("shape-outside:none", ".shape-outside\\:none{shape-outside:none;}");
  assertRule("shape-outside:margin-box", ".shape-outside\\:margin-box{shape-outside:margin-box;}");
  assertRule("shape-outside:border-box", ".shape-outside\\:border-box{shape-outside:border-box;}");
  assertRule("shape-outside:padding-box", ".shape-outside\\:padding-box{shape-outside:padding-box;}");
  assertRule("shape-outside:content-box", ".shape-outside\\:content-box{shape-outside:content-box;}");
  assertRule("shape-outside:[circle(50%)]", ".shape-outside\\:\\[circle\\(50\\%\\)\\]{shape-outside:circle(50%);}");
  assertRule("shape-outside:[url(mask.png)]", ".shape-outside\\:\\[url\\(mask\\.png\\)\\]{shape-outside:url(mask.png);}");
  assertRule("shape-outside:$s", ".shape-outside\\:\\$s{shape-outside:var(--s);}");
  assertRule("shape-outside:inherit", ".shape-outside\\:inherit{shape-outside:inherit;}");
  assertRule("shape-outside:initial", ".shape-outside\\:initial{shape-outside:initial;}");
  assertRule("shape-outside:revert", ".shape-outside\\:revert{shape-outside:revert;}");
  assertRule("shape-outside:revert-layer", ".shape-outside\\:revert-layer{shape-outside:revert-layer;}");
  assertRule("shape-outside:unset", ".shape-outside\\:unset{shape-outside:unset;}");
});

describe("shape-inside", () => {
  assertRule("shape-inside:auto", ".shape-inside\\:auto{shape-inside:auto;}");
  assertRule("shape-inside:outside-shape", ".shape-inside\\:outside-shape{shape-inside:outside-shape;}");
  assertRule("shape-inside:display", ".shape-inside\\:display{shape-inside:display;}");
  assertRule("shape-inside:margin-box", ".shape-inside\\:margin-box{shape-inside:margin-box;}");
  assertRule("shape-inside:border-box", ".shape-inside\\:border-box{shape-inside:border-box;}");
  assertRule("shape-inside:padding-box", ".shape-inside\\:padding-box{shape-inside:padding-box;}");
  assertRule("shape-inside:content-box", ".shape-inside\\:content-box{shape-inside:content-box;}");
  assertRule("shape-inside:[circle(50%)]", ".shape-inside\\:\\[circle\\(50\\%\\)\\]{shape-inside:circle(50%);}");
  assertRule("shape-inside:[circle(50%)_border-box]", ".shape-inside\\:\\[circle\\(50\\%\\)_border-box\\]{shape-inside:circle(50%) border-box;}");
  assertRule("shape-inside:[url(mask.png)]", ".shape-inside\\:\\[url\\(mask\\.png\\)\\]{shape-inside:url(mask.png);}");
  assertRule("shape-inside:$s", ".shape-inside\\:\\$s{shape-inside:var(--s);}");
  assertRule("shape-inside:inherit", ".shape-inside\\:inherit{shape-inside:inherit;}");
  assertRule("shape-inside:none", "");
  assertRule("shape-inside:foo", "");

  assertMerge(["shape-inside:auto", "shape-inside:display"], "shape-inside:display");
});

describe("shape-margin", () => {
  assertRule("shape-margin:8", ".shape-margin\\:8{shape-margin:2rem;}");
  assertRule("shape-margin:1rem", ".shape-margin\\:1rem{shape-margin:1rem;}");
  assertRule("shape-margin:10%", ".shape-margin\\:10\\%{shape-margin:10%;}");
  assertRule("shape-margin:[2px]", ".shape-margin\\:\\[2px\\]{shape-margin:2px;}");
  assertRule("shape-margin:$m", ".shape-margin\\:\\$m{shape-margin:var(--m);}");
  assertRule("shape-margin:inherit", ".shape-margin\\:inherit{shape-margin:inherit;}");
  assertRule("shape-margin:initial", ".shape-margin\\:initial{shape-margin:initial;}");
  assertRule("shape-margin:revert", ".shape-margin\\:revert{shape-margin:revert;}");
  assertRule("shape-margin:revert-layer", ".shape-margin\\:revert-layer{shape-margin:revert-layer;}");
  assertRule("shape-margin:unset", ".shape-margin\\:unset{shape-margin:unset;}");
});

describe("shape-image-threshold", () => {
  assertRule("shape-image-threshold:0", ".shape-image-threshold\\:0{shape-image-threshold:0;}");
  assertRule("shape-image-threshold:0.5", ".shape-image-threshold\\:0\\.5{shape-image-threshold:0.5;}");
  assertRule("shape-image-threshold:1", ".shape-image-threshold\\:1{shape-image-threshold:1;}");
  assertRule("shape-image-threshold:50%", ".shape-image-threshold\\:50\\%{shape-image-threshold:50%;}");
  assertRule("shape-image-threshold:[0.5]", ".shape-image-threshold\\:\\[0\\.5\\]{shape-image-threshold:0.5;}");
  assertRule("shape-image-threshold:$t", ".shape-image-threshold\\:\\$t{shape-image-threshold:var(--t);}");
  assertRule("shape-image-threshold:inherit", ".shape-image-threshold\\:inherit{shape-image-threshold:inherit;}");
  assertRule("shape-image-threshold:initial", ".shape-image-threshold\\:initial{shape-image-threshold:initial;}");
  assertRule("shape-image-threshold:revert", ".shape-image-threshold\\:revert{shape-image-threshold:revert;}");
  assertRule("shape-image-threshold:revert-layer", ".shape-image-threshold\\:revert-layer{shape-image-threshold:revert-layer;}");
  assertRule("shape-image-threshold:unset", ".shape-image-threshold\\:unset{shape-image-threshold:unset;}");
});

describe("border-boundary", () => {
  assertRule("border-boundary:none", ".border-boundary\\:none{border-boundary:none;}");
  assertRule("border-boundary:parent", ".border-boundary\\:parent{border-boundary:parent;}");
  assertRule("border-boundary:display", ".border-boundary\\:display{border-boundary:display;}");
  assertRule("border-boundary:$mode", ".border-boundary\\:\\$mode{border-boundary:var(--mode);}");
  assertRule("border-boundary:inherit", ".border-boundary\\:inherit{border-boundary:inherit;}");
  assertRule("border-boundary:[display]", ".border-boundary\\:\\[display\\]{border-boundary:display;}");
  assertRule("border-boundary:auto", "");

  assertMerge(["border-boundary:none", "border-boundary:display"], "border-boundary:display");
});

describe("CSS Exclusions wrap controls", () => {
  assertRule("wrap-flow:auto", ".wrap-flow\\:auto{wrap-flow:auto;}");
  assertRule("wrap-flow:both", ".wrap-flow\\:both{wrap-flow:both;}");
  assertRule("wrap-flow:start", ".wrap-flow\\:start{wrap-flow:start;}");
  assertRule("wrap-flow:end", ".wrap-flow\\:end{wrap-flow:end;}");
  assertRule("wrap-flow:minimum", ".wrap-flow\\:minimum{wrap-flow:minimum;}");
  assertRule("wrap-flow:maximum", ".wrap-flow\\:maximum{wrap-flow:maximum;}");
  assertRule("wrap-flow:clear", ".wrap-flow\\:clear{wrap-flow:clear;}");
  assertRule("wrap-flow:$flow", ".wrap-flow\\:\\$flow{wrap-flow:var(--flow);}");
  assertRule("wrap-flow:inherit", ".wrap-flow\\:inherit{wrap-flow:inherit;}");
  assertRule("wrap-flow:[both]", ".wrap-flow\\:\\[both\\]{wrap-flow:both;}");
  assertRule("wrap-flow:none", "");

  assertRule("wrap-through:wrap", ".wrap-through\\:wrap{wrap-through:wrap;}");
  assertRule("wrap-through:none", ".wrap-through\\:none{wrap-through:none;}");
  assertRule("wrap-through:$mode", ".wrap-through\\:\\$mode{wrap-through:var(--mode);}");
  assertRule("wrap-through:inherit", ".wrap-through\\:inherit{wrap-through:inherit;}");
  assertRule("wrap-through:[none]", ".wrap-through\\:\\[none\\]{wrap-through:none;}");
  assertRule("wrap-through:auto", "");

  assertMerge(["wrap-flow:both", "wrap-flow:clear"], "wrap-flow:clear");
  assertMerge(["wrap-through:wrap", "wrap-through:none"], "wrap-through:none");
});
