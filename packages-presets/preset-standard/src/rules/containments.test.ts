import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("container-type / container-name (container-query definition)", () => {
  assertRule("container-type:normal", ".container-type\\:normal{container-type:normal;}");
  assertRule("container-type:size", ".container-type\\:size{container-type:size;}");
  assertRule("container-type:inline-size", ".container-type\\:inline-size{container-type:inline-size;}");
  assertRule("container-type:inherit", ".container-type\\:inherit{container-type:inherit;}");
  assertRule("container-type:foo", "");

  assertRule("container-name:none", ".container-name\\:none{container-name:none;}");
  assertRule("container-name:sidebar", ".container-name\\:sidebar{container-name:sidebar;}");
  assertRule("container-name:[a_b]", ".container-name\\:\\[a_b\\]{container-name:a b;}");
  assertRule("container-name:$x", ".container-name\\:\\$x{container-name:var(--x);}");
  assertRule("container-name:inherit", ".container-name\\:inherit{container-name:inherit;}");
});

describe("content-visibility (content-visibility / content-vis)", () => {
  assertRule("content-vis:visible", ".content-vis\\:visible{content-visibility:visible;}");
  assertRule("content-vis:auto", ".content-vis\\:auto{content-visibility:auto;}");
  assertRule("content-vis:hidden", ".content-vis\\:hidden{content-visibility:hidden;}");
  assertRule("content-vis:[auto]", ".content-vis\\:\\[auto\\]{content-visibility:auto;}");
  assertRule("content-vis:$x", ".content-vis\\:\\$x{content-visibility:var(--x);}");
  assertRule("content-vis:inherit", ".content-vis\\:inherit{content-visibility:inherit;}");

  assertRule("content-visibility:visible", "");
});

describe("contain", () => {
  assertRule("contain:inherit", ".contain\\:inherit{contain:inherit;}");
  assertRule("contain:initial", ".contain\\:initial{contain:initial;}");
  assertRule("contain:revert", ".contain\\:revert{contain:revert;}");
  assertRule("contain:revert-layer", ".contain\\:revert-layer{contain:revert-layer;}");
  assertRule("contain:unset", ".contain\\:unset{contain:unset;}");
  assertRule("contain:none", ".contain\\:none{contain:none;}");
  assertRule("contain:strict", ".contain\\:strict{contain:strict;}");
  assertRule("contain:content", ".contain\\:content{contain:content;}");
  assertRule("contain:size", ".contain\\:size{contain:size;}");
  assertRule("contain:inline-size", ".contain\\:inline-size{contain:inline-size;}");
  assertRule("contain:layout", ".contain\\:layout{contain:layout;}");
  assertRule("contain:style", ".contain\\:style{contain:style;}");
  assertRule("contain:paint", ".contain\\:paint{contain:paint;}");

  assertRule("contain:[layout_paint]", ".contain\\:\\[layout_paint\\]{contain:layout paint;}");
  assertRule("contain:$x", ".contain\\:\\$x{contain:var(--x);}");
});

describe("min-intrinsic-sizing", () => {
  assertRule("min-intrinsic-sizing:legacy", ".min-intrinsic-sizing\\:legacy{min-intrinsic-sizing:legacy;}");
  assertRule("min-intrinsic-sizing:zero-if-scroll", ".min-intrinsic-sizing\\:zero-if-scroll{min-intrinsic-sizing:zero-if-scroll;}");
  assertRule("min-intrinsic-sizing:zero-if-extrinsic", ".min-intrinsic-sizing\\:zero-if-extrinsic{min-intrinsic-sizing:zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]", ".min-intrinsic-sizing\\:\\[zero-if-scroll_zero-if-extrinsic\\]{min-intrinsic-sizing:zero-if-scroll zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:$size", ".min-intrinsic-sizing\\:\\$size{min-intrinsic-sizing:var(--size);}");
  assertRule("min-intrinsic-sizing:inherit", ".min-intrinsic-sizing\\:inherit{min-intrinsic-sizing:inherit;}");
  assertRule("min-intrinsic-sizing:none", "");

  assertMerge(["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll"], "min-intrinsic-sizing:zero-if-scroll");
});

describe("intrinsic size interpolation", () => {
  assertRule("interpolate-size:numeric-only", ".interpolate-size\\:numeric-only{interpolate-size:numeric-only;}");
  assertRule("interpolate-size:allow-keywords", ".interpolate-size\\:allow-keywords{interpolate-size:allow-keywords;}");
  assertRule("interpolate-size:$mode", ".interpolate-size\\:\\$mode{interpolate-size:var(--mode);}");
  assertRule("interpolate-size:inherit", ".interpolate-size\\:inherit{interpolate-size:inherit;}");
  assertRule("interpolate-size:auto", "");

  assertMerge(["interpolate-size:numeric-only", "interpolate-size:allow-keywords"], "interpolate-size:allow-keywords");
});

describe("contain-intrinsic-size / -w / -h / -y-size / -x-size", () => {
  assertRule("contain-intrinsic-size:none", ".contain-intrinsic-size\\:none{contain-intrinsic-size:none;}");

  assertRule("contain-intrinsic-size:300", ".contain-intrinsic-size\\:300{contain-intrinsic-size:300px;}");

  assertRule("contain-intrinsic-size:300px", ".contain-intrinsic-size\\:300px{contain-intrinsic-size:300px;}");

  assertRule("contain-intrinsic-size:[auto_300px]", ".contain-intrinsic-size\\:\\[auto_300px\\]{contain-intrinsic-size:auto 300px;}");

  assertRule("contain-intrinsic-size:$x", ".contain-intrinsic-size\\:\\$x{contain-intrinsic-size:var(--x);}");

  assertRule("contain-intrinsic-size:inherit", ".contain-intrinsic-size\\:inherit{contain-intrinsic-size:inherit;}");
  assertRule("contain-intrinsic-size:initial", ".contain-intrinsic-size\\:initial{contain-intrinsic-size:initial;}");
  assertRule("contain-intrinsic-size:revert", ".contain-intrinsic-size\\:revert{contain-intrinsic-size:revert;}");
  assertRule("contain-intrinsic-size:revert-layer", ".contain-intrinsic-size\\:revert-layer{contain-intrinsic-size:revert-layer;}");
  assertRule("contain-intrinsic-size:unset", ".contain-intrinsic-size\\:unset{contain-intrinsic-size:unset;}");

  assertRule("contain-intrinsic-w:none", ".contain-intrinsic-w\\:none{contain-intrinsic-width:none;}");
  assertRule("contain-intrinsic-w:300", ".contain-intrinsic-w\\:300{contain-intrinsic-width:300px;}");
  assertRule("contain-intrinsic-w:[auto_300px]", ".contain-intrinsic-w\\:\\[auto_300px\\]{contain-intrinsic-width:auto 300px;}");
  assertRule("contain-intrinsic-w:$x", ".contain-intrinsic-w\\:\\$x{contain-intrinsic-width:var(--x);}");
  assertRule("contain-intrinsic-w:inherit", ".contain-intrinsic-w\\:inherit{contain-intrinsic-width:inherit;}");

  assertRule("contain-intrinsic-h:none", ".contain-intrinsic-h\\:none{contain-intrinsic-height:none;}");
  assertRule("contain-intrinsic-h:200", ".contain-intrinsic-h\\:200{contain-intrinsic-height:200px;}");
  assertRule("contain-intrinsic-h:[auto_200px]", ".contain-intrinsic-h\\:\\[auto_200px\\]{contain-intrinsic-height:auto 200px;}");
  assertRule("contain-intrinsic-h:$x", ".contain-intrinsic-h\\:\\$x{contain-intrinsic-height:var(--x);}");
  assertRule("contain-intrinsic-h:inherit", ".contain-intrinsic-h\\:inherit{contain-intrinsic-height:inherit;}");

  assertRule("contain-intrinsic-y-size:none", ".contain-intrinsic-y-size\\:none{contain-intrinsic-block-size:none;}");
  assertRule("contain-intrinsic-y-size:100", ".contain-intrinsic-y-size\\:100{contain-intrinsic-block-size:100px;}");
  assertRule("contain-intrinsic-y-size:[auto_100px]", ".contain-intrinsic-y-size\\:\\[auto_100px\\]{contain-intrinsic-block-size:auto 100px;}");
  assertRule("contain-intrinsic-y-size:$x", ".contain-intrinsic-y-size\\:\\$x{contain-intrinsic-block-size:var(--x);}");
  assertRule("contain-intrinsic-y-size:inherit", ".contain-intrinsic-y-size\\:inherit{contain-intrinsic-block-size:inherit;}");

  assertRule("contain-intrinsic-x-size:none", ".contain-intrinsic-x-size\\:none{contain-intrinsic-inline-size:none;}");
  assertRule("contain-intrinsic-x-size:50", ".contain-intrinsic-x-size\\:50{contain-intrinsic-inline-size:50px;}");
  assertRule("contain-intrinsic-x-size:[auto_50px]", ".contain-intrinsic-x-size\\:\\[auto_50px\\]{contain-intrinsic-inline-size:auto 50px;}");
  assertRule("contain-intrinsic-x-size:$x", ".contain-intrinsic-x-size\\:\\$x{contain-intrinsic-inline-size:var(--x);}");
  assertRule("contain-intrinsic-x-size:inherit", ".contain-intrinsic-x-size\\:inherit{contain-intrinsic-inline-size:inherit;}");

  assertRule("contain-intrinsic-width:300", "");
  assertRule("contain-intrinsic-height:200", "");
  assertRule("contain-intrinsic-block-size:100", "");
  assertRule("contain-intrinsic-inline-size:50", "");

  assertMerge(["contain-intrinsic-size:4", "contain-intrinsic-w:8"], "contain-intrinsic-size:4 contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:8", "contain-intrinsic-size:4"], "contain-intrinsic-size:4");
  assertMerge(["contain-intrinsic-size:4", "contain-intrinsic-h:8"], "contain-intrinsic-size:4 contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-h:8", "contain-intrinsic-size:4"], "contain-intrinsic-size:4");
  assertMerge(["contain-intrinsic-size:4", "contain-intrinsic-x-size:8"], "contain-intrinsic-size:4 contain-intrinsic-x-size:8");
  assertMerge(["contain-intrinsic-x-size:8", "contain-intrinsic-size:4"], "contain-intrinsic-size:4");
  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-w:8"], "contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-h:4", "contain-intrinsic-h:8"], "contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-x-size:4", "contain-intrinsic-w:8"], "contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:8", "contain-intrinsic-x-size:4"], "contain-intrinsic-x-size:4");
  assertMerge(["contain-intrinsic-y-size:4", "contain-intrinsic-h:8"], "contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-h:8", "contain-intrinsic-y-size:4"], "contain-intrinsic-y-size:4");
  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-h:8"], "contain-intrinsic-w:4 contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-size:4!", "contain-intrinsic-w:8"], "contain-intrinsic-size:4!");
  assertMerge(["contain-intrinsic-w:8", "contain-intrinsic-size:4!"], "contain-intrinsic-size:4!");
  assertMerge(["contain-intrinsic-size:4@hover", "contain-intrinsic-w:8"], "contain-intrinsic-size:4@hover contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:8@hover", "contain-intrinsic-size:4@hover"], "contain-intrinsic-size:4@hover");
});
