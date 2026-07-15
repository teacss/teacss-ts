import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("container-type / container-name (container-query definition)", () => {
  assertRule("container-type:normal", ".container-type\\:normal{container-type:normal;}");
  assertRule("container-type:size", ".container-type\\:size{container-type:size;}");
  assertRule("container-type:inline-size", ".container-type\\:inline-size{container-type:inline-size;}");
  assertRule("container-type:scroll-state", ".container-type\\:scroll-state{container-type:scroll-state;}");
  assertRule("container-type:[inline-size_scroll-state]", ".container-type\\:\\[inline-size_scroll-state\\]{container-type:inline-size scroll-state;}");
  assertRule("container-type:inherit", ".container-type\\:inherit{container-type:inherit;}");
  assertRule("container-type:foo", "");
  assertMerge(["container-type:size", "container-type:scroll-state"], "container-type:scroll-state");
  assertMerge(["container-type:size", "container-type:$type"], "container-type:$type");
  assertMerge(["container-type:size", "container-type:[inline-size_scroll-state]"], "container-type:[inline-size_scroll-state]");
  assertMerge(["container-type:size", "container-type:foo"], "container-type:size container-type:foo");

  assertRule("container-name:none", ".container-name\\:none{container-name:none;}");
  assertRule("container-name:sidebar", ".container-name\\:sidebar{container-name:sidebar;}");
  assertRule("container-name:[a_b]", ".container-name\\:\\[a_b\\]{container-name:a b;}");
  assertRule("container-name:$x", ".container-name\\:\\$x{container-name:var(--x);}");
  assertRule("container-name:inherit", ".container-name\\:inherit{container-name:inherit;}");
  assertRule("container-name:123", "");
  assertRule("container-name:[sidebar_123]", "");
  assertRule("container-name:default", "");
  assertMerge(["container-name:sidebar", "container-name:123"], "container-name:sidebar container-name:123");
});

describe("content-visibility (content-visibility / content-vis)", () => {
  assertRule("content-vis:visible", ".content-vis\\:visible{content-visibility:visible;}");
  assertRule("content-vis:auto", ".content-vis\\:auto{content-visibility:auto;}");
  assertRule("content-vis:hidden", ".content-vis\\:hidden{content-visibility:hidden;}");
  assertRule("content-vis:[auto]", ".content-vis\\:\\[auto\\]{content-visibility:auto;}");
  assertRule("content-vis:$x", ".content-vis\\:\\$x{content-visibility:var(--x);}");
  assertRule("content-vis:inherit", ".content-vis\\:inherit{content-visibility:inherit;}");
  assertRule("content-vis:foo", "");
  assertMerge(["content-vis:auto", "content-vis:foo"], "content-vis:auto content-vis:foo");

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
  assertRule("contain:foo", "");
  assertMerge(["contain:strict", "contain:[layout_paint]"], "contain:[layout_paint]");
  assertMerge(["contain:strict", "contain:foo"], "contain:strict contain:foo");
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
  assertMerge(["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]"], "min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]");
  assertMerge(["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:none"], "min-intrinsic-sizing:legacy min-intrinsic-sizing:none");
});

describe("intrinsic size interpolation", () => {
  assertRule("interpolate-size:numeric-only", ".interpolate-size\\:numeric-only{interpolate-size:numeric-only;}");
  assertRule("interpolate-size:allow-keywords", ".interpolate-size\\:allow-keywords{interpolate-size:allow-keywords;}");
  assertRule("interpolate-size:$mode", ".interpolate-size\\:\\$mode{interpolate-size:var(--mode);}");
  assertRule("interpolate-size:inherit", ".interpolate-size\\:inherit{interpolate-size:inherit;}");
  assertRule("interpolate-size:auto", "");

  assertMerge(["interpolate-size:numeric-only", "interpolate-size:allow-keywords"], "interpolate-size:allow-keywords");
  assertMerge(["interpolate-size:numeric-only", "interpolate-size:$mode"], "interpolate-size:$mode");
  assertMerge(["interpolate-size:numeric-only", "interpolate-size:auto"], "interpolate-size:numeric-only interpolate-size:auto");
});

describe("contain-intrinsic-w / -h / -a-size / -c-size", () => {
  assertRule("contain-intrinsic-size:none", "");

  assertRule("contain-intrinsic-w:none", ".contain-intrinsic-w\\:none{contain-intrinsic-width:none;}");
  assertRule("contain-intrinsic-w:1c", ".contain-intrinsic-w\\:1c{contain-intrinsic-width:var(--container-1c);}");
  assertRule("contain-intrinsic-w:4x", ".contain-intrinsic-w\\:4x{contain-intrinsic-width:var(--spacing-4x);}");
  assertRule("contain-intrinsic-w:300", ".contain-intrinsic-w\\:300{contain-intrinsic-width:300px;}");
  assertRule("contain-intrinsic-w:[auto_300px]", ".contain-intrinsic-w\\:\\[auto_300px\\]{contain-intrinsic-width:auto 300px;}");
  assertRule("contain-intrinsic-w:$x", ".contain-intrinsic-w\\:\\$x{contain-intrinsic-width:var(--x);}");
  assertRule("contain-intrinsic-w:inherit", ".contain-intrinsic-w\\:inherit{contain-intrinsic-width:inherit;}");
  assertRule("contain-intrinsic-w:-1", "");
  assertRule("contain-intrinsic-w:[-1px]", "");
  assertRule("contain-intrinsic-w:[auto_-1px]", "");
  assertRule("contain-intrinsic-w:[1px_2px]", "");

  assertRule("contain-intrinsic-h:none", ".contain-intrinsic-h\\:none{contain-intrinsic-height:none;}");
  assertRule("contain-intrinsic-h:1c", ".contain-intrinsic-h\\:1c{contain-intrinsic-height:var(--container-1c);}");
  assertRule("contain-intrinsic-h:4x", ".contain-intrinsic-h\\:4x{contain-intrinsic-height:var(--spacing-4x);}");
  assertRule("contain-intrinsic-h:200", ".contain-intrinsic-h\\:200{contain-intrinsic-height:200px;}");
  assertRule("contain-intrinsic-h:[auto_200px]", ".contain-intrinsic-h\\:\\[auto_200px\\]{contain-intrinsic-height:auto 200px;}");
  assertRule("contain-intrinsic-h:$x", ".contain-intrinsic-h\\:\\$x{contain-intrinsic-height:var(--x);}");
  assertRule("contain-intrinsic-h:inherit", ".contain-intrinsic-h\\:inherit{contain-intrinsic-height:inherit;}");

  assertRule("contain-intrinsic-c-size:none", ".contain-intrinsic-c-size\\:none{contain-intrinsic-block-size:none;}");
  assertRule("contain-intrinsic-c-size:2c", ".contain-intrinsic-c-size\\:2c{contain-intrinsic-block-size:var(--container-2c);}");
  assertRule("contain-intrinsic-c-size:3x", ".contain-intrinsic-c-size\\:3x{contain-intrinsic-block-size:var(--spacing-3x);}");
  assertRule("contain-intrinsic-c-size:100", ".contain-intrinsic-c-size\\:100{contain-intrinsic-block-size:100px;}");
  assertRule("contain-intrinsic-c-size:[auto_100px]", ".contain-intrinsic-c-size\\:\\[auto_100px\\]{contain-intrinsic-block-size:auto 100px;}");
  assertRule("contain-intrinsic-c-size:$x", ".contain-intrinsic-c-size\\:\\$x{contain-intrinsic-block-size:var(--x);}");
  assertRule("contain-intrinsic-c-size:inherit", ".contain-intrinsic-c-size\\:inherit{contain-intrinsic-block-size:inherit;}");

  assertRule("contain-intrinsic-a-size:none", ".contain-intrinsic-a-size\\:none{contain-intrinsic-inline-size:none;}");
  assertRule("contain-intrinsic-a-size:2c", ".contain-intrinsic-a-size\\:2c{contain-intrinsic-inline-size:var(--container-2c);}");
  assertRule("contain-intrinsic-a-size:3x", ".contain-intrinsic-a-size\\:3x{contain-intrinsic-inline-size:var(--spacing-3x);}");
  assertRule("contain-intrinsic-a-size:50", ".contain-intrinsic-a-size\\:50{contain-intrinsic-inline-size:50px;}");
  assertRule("contain-intrinsic-a-size:[auto_50px]", ".contain-intrinsic-a-size\\:\\[auto_50px\\]{contain-intrinsic-inline-size:auto 50px;}");
  assertRule("contain-intrinsic-a-size:$x", ".contain-intrinsic-a-size\\:\\$x{contain-intrinsic-inline-size:var(--x);}");
  assertRule("contain-intrinsic-a-size:inherit", ".contain-intrinsic-a-size\\:inherit{contain-intrinsic-inline-size:inherit;}");

  assertRule("contain-intrinsic-x-size:50", "");

  assertRule("contain-intrinsic-inline-size:50", "");

  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-w:8"], "contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-w:-1"], "contain-intrinsic-w:4 contain-intrinsic-w:-1");
  assertMerge(["contain-intrinsic-h:4", "contain-intrinsic-h:8"], "contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-a-size:4", "contain-intrinsic-a-size:8"], "contain-intrinsic-a-size:8");
  assertMerge(["contain-intrinsic-c-size:4", "contain-intrinsic-c-size:8"], "contain-intrinsic-c-size:8");
  assertMerge(["contain-intrinsic-a-size:4", "contain-intrinsic-w:8"], "contain-intrinsic-a-size:4 contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:8", "contain-intrinsic-a-size:4"], "contain-intrinsic-w:8 contain-intrinsic-a-size:4");
  assertMerge(["contain-intrinsic-c-size:4", "contain-intrinsic-h:8"], "contain-intrinsic-c-size:4 contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-h:8", "contain-intrinsic-c-size:4"], "contain-intrinsic-h:8 contain-intrinsic-c-size:4");
  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-h:8"], "contain-intrinsic-w:4 contain-intrinsic-h:8");
});
