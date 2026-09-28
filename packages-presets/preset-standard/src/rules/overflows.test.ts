import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("overflow", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow:auto", ".overflow\\:auto{overflow:auto;}");
  assertRule("overflow:overlay", "");
  assertRule("overflow-x:overlay", "");
  assertRule("overflow-y:overlay", "");
  assertRule("overflow-inline:overlay", "");
  assertRule("overflow-block:overlay", "");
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
  assertRule("overflow-inline:foo", "");

  // The logical axes spell the property out; the direction codes used by the
  // positional `overflow-clip-m-*` family are not accepted here.
  assertRule("overflow-a:auto", "");
  assertRule("overflow-c:clip", "");
  assertRule("overflow-a:[hidden]", "");
  assertRule("overflow-c:$x", "");
  assertRule("overflow-a:inherit", "");
  assertRule("overflow-c:unset", "");

  assertMerge(["overflow:hidden", "overflow-x:scroll"], "overflow:hidden overflow-x:scroll");
  assertMerge(["overflow-x:scroll", "overflow:hidden"], "overflow:hidden");
  assertMerge(["overflow:hidden", "overflow-block:clip"], "overflow:hidden overflow-block:clip");
  assertMerge(["overflow-block:clip", "overflow:hidden"], "overflow:hidden");
  assertMerge(["overflow:hidden", "overflow:auto"], "overflow:auto");
  assertMerge(["overflow-x:hidden", "overflow-x:scroll"], "overflow-x:scroll");
  assertMerge(["overflow-block:hidden", "overflow-block:clip"], "overflow-block:clip");
  assertMerge(["overflow-inline:hidden", "overflow-inline:clip"], "overflow-inline:clip");
  assertMerge(["overflow:hidden", "overflow-inline:clip"], "overflow:hidden overflow-inline:clip");
  assertMerge(["overflow-inline:clip", "overflow:hidden"], "overflow:hidden");
  assertMerge(["overflow:hidden!", "overflow-x:scroll"], "overflow:hidden!");
  assertMerge(["overflow-x:scroll", "overflow:hidden!"], "overflow:hidden!");
  assertMerge(["overflow:hidden@hover", "overflow-x:scroll"], "overflow:hidden@hover overflow-x:scroll");
  assertMerge(["overflow-x:scroll@hover", "overflow:hidden@hover"], "overflow:hidden@hover");
});

describe("overflow-anchor / overflow-clip-m", () => {
  assertRule("overflow-anchor:auto", ".overflow-anchor\\:auto{overflow-anchor:auto;}");
  assertRule("overflow-anchor:none", ".overflow-anchor\\:none{overflow-anchor:none;}");
  assertRule("overflow-anchor:foo", "");
  assertRule("overflow-clip-m:5", ".overflow-clip-m\\:5{overflow-clip-margin:5px;}");
  assertRule("overflow-clip-m:content-box", ".overflow-clip-m\\:content-box{overflow-clip-margin:content-box;}");
  assertRule("overflow-clip-m:[10px]", ".overflow-clip-m\\:\\[10px\\]{overflow-clip-margin:10px;}");
  assertRule("overflow-clip-m:0", ".overflow-clip-m\\:0{overflow-clip-margin:0px;}");
  assertRule("overflow-clip-m:-5", "");
  assertRule("overflow-clip-m:[-2px]", "");
  assertRule("overflow-clip-m:[content-box_-2px]", "");
  assertRule("overflow-clip-m:[-2px_content-box]", "");
  assertRule("overflow-clip-m-t:-5", "");
  assertRule("overflow-clip-m-x:[-2px]", "");
  // Math functions keep CSS's computed-value clamping behavior.
  assertRule("overflow-clip-m:[calc(-2px)]", ".overflow-clip-m\\:\\[calc\\(-2px\\)\\]{overflow-clip-margin:calc(-2px);}");
  assertRule("overflow-clip-m:[content-box_10px]", ".overflow-clip-m\\:\\[content-box_10px\\]{overflow-clip-margin:content-box 10px;}");
  assertRule("overflow-clip-m:foo", "");
  assertRule("overflow-clip-m:2rpx", "");
  assertRule("overflow-clip-m:[1px_2px]", "");
  assertRule("overflow-clip-m-x:5", ".overflow-clip-m-x\\:5{overflow-clip-margin-left:5px;overflow-clip-margin-right:5px;}");
  assertRule("overflow-clip-m-y:2", ".overflow-clip-m-y\\:2{overflow-clip-margin-top:2px;overflow-clip-margin-bottom:2px;}");
  assertRule("overflow-clip-m-inline:5", ".overflow-clip-m-inline\\:5{overflow-clip-margin-inline:5px;}");
  assertRule("overflow-clip-m-block:2", ".overflow-clip-m-block\\:2{overflow-clip-margin-block:2px;}");
  assertRule("overflow-clip-m-u:content-box", ".overflow-clip-m-u\\:content-box{overflow-clip-margin-block-start:content-box;}");
  assertRule("overflow-clip-m-e:[1rem]", ".overflow-clip-m-e\\:\\[1rem\\]{overflow-clip-margin-inline-end:1rem;}");
  assertRule("overflow-clip-m-s:5", ".overflow-clip-m-s\\:5{overflow-clip-margin-inline-start:5px;}");
  assertRule("overflow-clip-m-n:inherit", ".overflow-clip-m-n\\:inherit{overflow-clip-margin-block-end:inherit;}");
  assertRule("overflow-clip-m-d:inherit", "");
  assertRule("overflow-clip-m-t:$m", ".overflow-clip-m-t\\:\\$m{overflow-clip-margin-top:var(--m);}");
  assertRule("overflow-clip-m-l:inherit", ".overflow-clip-m-l\\:inherit{overflow-clip-margin-left:inherit;}");
  assertRule("overflow-clip-margin:5", "");
  assertRule("overflow-mx:5", "");
  assertRule("overflow-ms:5", "");
  assertRule("overflow-m-x:5", "");

  assertMerge(["overflow-clip-m:4", "overflow-clip-m-x:8"], "overflow-clip-m:4 overflow-clip-m-x:8");
  assertMerge(["overflow-clip-m-x:8", "overflow-clip-m:4"], "overflow-clip-m:4");
  assertMerge(["overflow-clip-m-x:4", "overflow-clip-m-l:8"], "overflow-clip-m-x:4 overflow-clip-m-l:8");
  assertMerge(["overflow-clip-m-l:8", "overflow-clip-m-x:4"], "overflow-clip-m-x:4");
  assertMerge(["overflow-clip-m-inline:4", "overflow-clip-m-e:8"], "overflow-clip-m-inline:4 overflow-clip-m-e:8");
  assertMerge(["overflow-clip-m-e:8", "overflow-clip-m-inline:4"], "overflow-clip-m-inline:4");

  assertRule(["overflow-clip-m:4", "overflow-clip-m-x:8", "overflow-clip-m-l:12"], ".overflow-clip-m\\:4{overflow-clip-margin:4px;}.overflow-clip-m-x\\:8{overflow-clip-margin-left:8px;overflow-clip-margin-right:8px;}.overflow-clip-m-l\\:12{overflow-clip-margin-left:12px;}");
  assertRule(["overflow-clip-m-l:12", "overflow-clip-m-x:8", "overflow-clip-m:4"], ".overflow-clip-m\\:4{overflow-clip-margin:4px;}.overflow-clip-m-x\\:8{overflow-clip-margin-left:8px;overflow-clip-margin-right:8px;}.overflow-clip-m-l\\:12{overflow-clip-margin-left:12px;}");
});

describe("text-overflow", () => {
  assertRule("text-overflow:clip", ".text-overflow\\:clip{text-overflow:clip;}");
  assertRule("text-overflow:ellipsis", ".text-overflow\\:ellipsis{text-overflow:ellipsis;}");
  assertRule("text-overflow:truncate", "");
  assertRule("text-truncate", "");
  assertRule("text:clip", "");
  assertRule("text-overflow:$x", ".text-overflow\\:\\$x{text-overflow:var(--x);}");
  assertRule("text-overflow:inherit", ".text-overflow\\:inherit{text-overflow:inherit;}");
  assertRule("text-overflow:unset", ".text-overflow\\:unset{text-overflow:unset;}");

  assertMerge(["text-overflow:clip", "text-overflow:ellipsis"], "text-overflow:ellipsis");
});

describe("line-clamp", () => {
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:none", "");

  assertRule("line-c:3", "");
  assertRule("line-clamp:[5]", ".line-clamp\\:\\[5\\]{-webkit-line-clamp:5;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x", ".line-clamp\\:\\$x{-webkit-line-clamp:var(--x);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:$x|3", ".line-clamp\\:\\$x\\|3{-webkit-line-clamp:var(--x, 3);overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
  assertRule("line-clamp:0", "");
  assertRule("line-clamp:[0]", "");
  assertRule("line-clamp:[foo]", "");

  assertMerge(["line-clamp:2", "overflow:visible"], "line-clamp:2 overflow:visible");
  assertMerge(["overflow:visible", "line-clamp:2"], "line-clamp:2");
  assertMerge(["line-clamp:2", "d:block"], "line-clamp:2 d:block");
  assertMerge(["d:block", "line-clamp:2"], "line-clamp:2");
  assertMerge(["line-clamp:2", "line-clamp:3"], "line-clamp:3");
  assertMerge(["line-clamp:2!", "overflow:visible"], "line-clamp:2!");
  assertMerge(["overflow:visible", "line-clamp:2!"], "line-clamp:2!");
  assertMerge(["line-clamp:2@hover", "overflow:visible"], "line-clamp:2@hover overflow:visible");
  assertMerge(["overflow:visible@hover", "line-clamp:2@hover"], "line-clamp:2@hover");
});

describe("properties not provided without Chromium support", () => {
  assertRule("block-ellipsis:auto", "");
  assertRule("continue:auto", "");
  assertRule("max-lines:3", "");
});
