import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("overflow", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow:auto", ".overflow\\:auto{overflow:auto;}");
  assertRule("overflow:overlay", ".overflow\\:overlay{overflow:overlay;}");
  assertRule("overflow-x:scroll", ".overflow-x\\:scroll{overflow-x:scroll;}");
  assertRule("overflow-y:auto", ".overflow-y\\:auto{overflow-y:auto;}");
  assertRule("overflow-c:clip", ".overflow-c\\:clip{overflow-block:clip;}");
  assertRule("overflow-a:auto", ".overflow-a\\:auto{overflow-inline:auto;}");

  assertRule("overflow:[clip]", ".overflow\\:\\[clip\\]{overflow:clip;}");
  assertRule("overflow:[hidden_scroll]", ".overflow\\:\\[hidden_scroll\\]{overflow:hidden scroll;}");
  assertRule("overflow:$x", ".overflow\\:\\$x{overflow:var(--x);}");

  assertRule("overflow-x:[clip]", ".overflow-x\\:\\[clip\\]{overflow-x:clip;}");
  assertRule("overflow-y:$x", ".overflow-y\\:\\$x{overflow-y:var(--x);}");
  assertRule("overflow-c:[hidden]", ".overflow-c\\:\\[hidden\\]{overflow-block:hidden;}");
  assertRule("overflow-a:$x", ".overflow-a\\:\\$x{overflow-inline:var(--x);}");

  assertRule("overflow:inherit", ".overflow\\:inherit{overflow:inherit;}");
  assertRule("overflow-x:inherit", ".overflow-x\\:inherit{overflow-x:inherit;}");
  assertRule("overflow-y:initial", ".overflow-y\\:initial{overflow-y:initial;}");
  assertRule("overflow-c:inherit", ".overflow-c\\:inherit{overflow-block:inherit;}");
  assertRule("overflow-a:unset", ".overflow-a\\:unset{overflow-inline:unset;}");

  assertRule("overflow:foo", "");
  assertRule("overflow-c:foo", "");
  assertRule("overflow-block:clip", "");
  assertRule("overflow-inline:auto", "");

  assertMerge(["overflow:hidden", "overflow-x:scroll"], "overflow:hidden overflow-x:scroll");
  assertMerge(["overflow-x:scroll", "overflow:hidden"], "overflow:hidden");
  assertMerge(["overflow:hidden", "overflow-c:clip"], "overflow:hidden overflow-c:clip");
  assertMerge(["overflow-c:clip", "overflow:hidden"], "overflow:hidden");
  assertMerge(["overflow:hidden", "overflow:auto"], "overflow:auto");
  assertMerge(["overflow-x:hidden", "overflow-x:scroll"], "overflow-x:scroll");
  assertMerge(["overflow-c:hidden", "overflow-c:clip"], "overflow-c:clip");
  assertMerge(["overflow:hidden!", "overflow-x:scroll"], "overflow:hidden!");
  assertMerge(["overflow-x:scroll", "overflow:hidden!"], "overflow:hidden!");
  assertMerge(["overflow:hidden@hover", "overflow-x:scroll"], "overflow:hidden@hover overflow-x:scroll");
  assertMerge(["overflow-x:scroll@hover", "overflow:hidden@hover"], "overflow:hidden@hover");
});

describe("overflow-anchor / overflow-m", () => {
  assertRule("overflow-anchor:auto", ".overflow-anchor\\:auto{overflow-anchor:auto;}");
  assertRule("overflow-anchor:none", ".overflow-anchor\\:none{overflow-anchor:none;}");
  assertRule("overflow-anchor:foo", "");
  assertRule("overflow-m:5", ".overflow-m\\:5{overflow-clip-margin:5px;}");
  assertRule("overflow-m:content-box", ".overflow-m\\:content-box{overflow-clip-margin:content-box;}");
  assertRule("overflow-m:[10px]", ".overflow-m\\:\\[10px\\]{overflow-clip-margin:10px;}");
  assertRule("overflow-m-x:5", ".overflow-m-x\\:5{overflow-clip-margin-left:5px;overflow-clip-margin-right:5px;}");
  assertRule("overflow-m-y:2", ".overflow-m-y\\:2{overflow-clip-margin-top:2px;overflow-clip-margin-bottom:2px;}");
  assertRule("overflow-m-a:5", ".overflow-m-a\\:5{overflow-clip-margin-inline:5px;}");
  assertRule("overflow-m-c:2", ".overflow-m-c\\:2{overflow-clip-margin-block:2px;}");
  assertRule("overflow-m-u:content-box", ".overflow-m-u\\:content-box{overflow-clip-margin-block-start:content-box;}");
  assertRule("overflow-m-e:[1rem]", ".overflow-m-e\\:\\[1rem\\]{overflow-clip-margin-inline-end:1rem;}");
  assertRule("overflow-m-s:5", ".overflow-m-s\\:5{overflow-clip-margin-inline-start:5px;}");
  assertRule("overflow-m-d:inherit", ".overflow-m-d\\:inherit{overflow-clip-margin-block-end:inherit;}");
  assertRule("overflow-m-t:$m", ".overflow-m-t\\:\\$m{overflow-clip-margin-top:var(--m);}");
  assertRule("overflow-m-l:inherit", ".overflow-m-l\\:inherit{overflow-clip-margin-left:inherit;}");
  assertRule("overflow-clip-margin:5", "");
  assertRule("overflow-mx:5", "");
  assertRule("overflow-ms:5", "");
  assertRule("overflow-clip-m:5", "");
  assertRule("overflow-clip-m-x:5", "");

  assertMerge(["overflow-m:4", "overflow-m-x:8"], "overflow-m:4 overflow-m-x:8");
  assertMerge(["overflow-m-x:8", "overflow-m:4"], "overflow-m:4");
  assertMerge(["overflow-m-x:4", "overflow-m-l:8"], "overflow-m-x:4 overflow-m-l:8");
  assertMerge(["overflow-m-l:8", "overflow-m-x:4"], "overflow-m-x:4");
  assertMerge(["overflow-m-a:4", "overflow-m-e:8"], "overflow-m-a:4 overflow-m-e:8");
  assertMerge(["overflow-m-e:8", "overflow-m-a:4"], "overflow-m-a:4");
});

describe("text-overflow", () => {
  assertRule("text-overflow:clip", ".text-overflow\\:clip{text-overflow:clip;}");
  assertRule("text-overflow:ellipsis", ".text-overflow\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text-overflow:truncate", ".text-overflow\\:truncate{text-overflow:ellipsis;}");
  assertRule("text:clip", "");
  assertRule("text-overflow:$x", ".text-overflow\\:\\$x{text-overflow:var(--x);}");
  assertRule("text-overflow:inherit", ".text-overflow\\:inherit{text-overflow:inherit;}");
  assertRule("text-overflow:unset", ".text-overflow\\:unset{text-overflow:unset;}");

  assertMerge(["text-overflow:clip", "text-overflow:ellipsis"], "text-overflow:ellipsis");
  assertMerge(["text-overflow:clip!", "text-overflow:ellipsis"], "text-overflow:clip!");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis"], "text-overflow:clip@hover text-overflow:ellipsis");
  assertMerge(["text-overflow:clip@hover", "text-overflow:ellipsis@hover"], "text-overflow:ellipsis@hover");
});

describe("text-truncate", () => {
  assertRule("text-truncate", ".text-truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}");

  assertMerge(["text-truncate", "overflow:visible"], "text-truncate overflow:visible");
  assertMerge(["overflow:visible", "text-truncate"], "text-truncate");
  assertMerge(["text-truncate", "text-overflow:clip"], "text-truncate text-overflow:clip");
  assertMerge(["text-overflow:clip", "text-truncate"], "text-truncate");
  assertMerge(["text-truncate", "white-space:normal"], "text-truncate white-space:normal");
  assertMerge(["white-space:normal", "text-truncate"], "text-truncate");
  assertMerge(["text-truncate!", "overflow:visible"], "text-truncate!");
  assertMerge(["overflow:visible", "text-truncate!"], "text-truncate!");
  assertMerge(["text-truncate@hover", "overflow:visible"], "text-truncate@hover overflow:visible");
  assertMerge(["overflow:visible@hover", "text-truncate@hover"], "text-truncate@hover");
});

describe("line-clamp", () => {
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", ".line-clamp\\:none{-webkit-line-clamp:unset;overflow:visible;display:block;-webkit-box-orient:horizontal;}");

  assertRule("line-c:3", "");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x|3", ".line-clamp\\:\\$x\\|3{-webkit-line-clamp:var(--x, 3);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");

  assertMerge(["line-clamp:2", "overflow:visible"], "line-clamp:2 overflow:visible");
  assertMerge(["overflow:visible", "line-clamp:2"], "line-clamp:2");
  assertMerge(["line-clamp:2", "display:block"], "line-clamp:2 display:block");
  assertMerge(["display:block", "line-clamp:2"], "line-clamp:2");
  assertMerge(["line-clamp:2", "line-clamp:3"], "line-clamp:3");
  assertMerge(["line-clamp:2!", "overflow:visible"], "line-clamp:2!");
  assertMerge(["overflow:visible", "line-clamp:2!"], "line-clamp:2!");
  assertMerge(["line-clamp:2@hover", "overflow:visible"], "line-clamp:2@hover overflow:visible");
  assertMerge(["overflow:visible@hover", "line-clamp:2@hover"], "line-clamp:2@hover");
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
