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

  assertRule("container-name:none", ".container-name\\:none{container-name:none;}");
  assertRule("container-name:sidebar", ".container-name\\:sidebar{container-name:sidebar;}");
  assertRule("container-name:\\66oo", ".container-name\\:\\\\66oo{container-name:\\66oo;}");
  assertRule("container-name:[a_b]", ".container-name\\:\\[a_b\\]{container-name:a b;}");
  assertRule("container-name:$x", ".container-name\\:\\$x{container-name:var(--x);}");
  assertRule("container-name:inherit", ".container-name\\:inherit{container-name:inherit;}");
  assertRule("container-name:123", "");
  // Raw escape hatch: structural checks only; ident validation binds bare
  // spellings only, and a lone bracketed dashed ident decodes to var().
  assertRule("container-name:[sidebar_123]", ".container-name\\:\\[sidebar_123\\]{container-name:sidebar 123;}");
  assertRule("container-name:[var(--n)]", ".container-name\\:\\[var\\(--n\\)\\]{container-name:var(--n);}");
  assertRule("container-name:[--card]", ".container-name\\:\\[--card\\]{container-name:var(--card);}");
  assertRule("container-name:[main_var(--n)]", ".container-name\\:\\[main_var\\(--n\\)\\]{container-name:main var(--n);}");
  assertRule("container-name:default", "");

  // css-contain-3 also reserves the query combinators, case-insensitively.
  assertRule("container-name:and", "");
  assertRule("container-name:or", "");
  assertRule("container-name:not", "");
  assertRule("container-name:AND", "");
  assertRule("container-name:Or", "");
  assertRule("container-name:NoT", "");
  assertRule("container-name:NONE", "");
  assertRule("container-name:[card_and]", ".container-name\\:\\[card_and\\]{container-name:card and;}");
  // The reserved-name check still binds the bare spelling; a bare underscore
  // is part of the ident, not a separator.
  assertRule("container-name:and", "");
  assertRule("container-name:[and_card]", ".container-name\\:\\[and_card\\]{container-name:and card;}");
  assertRule("container-name:android", ".container-name\\:android{container-name:android;}");
  assertRule("container-name:nothing", ".container-name\\:nothing{container-name:nothing;}");
});

describe("content-visibility (content-visibility / content-vis)", () => {
  assertRule("content-vis:visible", ".content-vis\\:visible{content-visibility:visible;}");
  assertRule("content-vis:auto", ".content-vis\\:auto{content-visibility:auto;}");
  assertRule("content-vis:hidden", ".content-vis\\:hidden{content-visibility:hidden;}");
  assertRule("content-vis:[auto]", ".content-vis\\:\\[auto\\]{content-visibility:auto;}");
  assertRule("content-vis:$x", ".content-vis\\:\\$x{content-visibility:var(--x);}");
  assertRule("content-vis:inherit", ".content-vis\\:inherit{content-visibility:inherit;}");
  assertRule("content-vis:foo", "");

  assertRule("content-visibility:visible", "");
});

describe("contain", () => {
  assertRule("contain:inherit", ".contain\\:inherit{contain:inherit;}");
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
});

describe("intrinsic size interpolation", () => {
  assertRule("interpolate-size:numeric-only", ".interpolate-size\\:numeric-only{interpolate-size:numeric-only;}");
  assertRule("interpolate-size:allow-keywords", ".interpolate-size\\:allow-keywords{interpolate-size:allow-keywords;}");
  assertRule("interpolate-size:$mode", ".interpolate-size\\:\\$mode{interpolate-size:var(--mode);}");
  assertRule("interpolate-size:inherit", ".interpolate-size\\:inherit{interpolate-size:inherit;}");
  assertRule("interpolate-size:auto", "");

  assertMerge(["interpolate-size:numeric-only", "interpolate-size:allow-keywords"], "interpolate-size:allow-keywords");
  assertMerge(["interpolate-size:numeric-only", "interpolate-size:$mode"], "interpolate-size:$mode");
});

describe("contain-intrinsic-w / -h / -inline-size / -block-size", () => {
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

  assertRule("contain-intrinsic-block-size:none", ".contain-intrinsic-block-size\\:none{contain-intrinsic-block-size:none;}");
  assertRule("contain-intrinsic-block-size:2c", ".contain-intrinsic-block-size\\:2c{contain-intrinsic-block-size:var(--container-2c);}");
  assertRule("contain-intrinsic-block-size:3x", ".contain-intrinsic-block-size\\:3x{contain-intrinsic-block-size:var(--spacing-3x);}");
  assertRule("contain-intrinsic-block-size:100", ".contain-intrinsic-block-size\\:100{contain-intrinsic-block-size:100px;}");
  assertRule("contain-intrinsic-block-size:[auto_100px]", ".contain-intrinsic-block-size\\:\\[auto_100px\\]{contain-intrinsic-block-size:auto 100px;}");
  assertRule("contain-intrinsic-block-size:$x", ".contain-intrinsic-block-size\\:\\$x{contain-intrinsic-block-size:var(--x);}");
  assertRule("contain-intrinsic-block-size:inherit", ".contain-intrinsic-block-size\\:inherit{contain-intrinsic-block-size:inherit;}");

  assertRule("contain-intrinsic-inline-size:none", ".contain-intrinsic-inline-size\\:none{contain-intrinsic-inline-size:none;}");
  assertRule("contain-intrinsic-inline-size:2c", ".contain-intrinsic-inline-size\\:2c{contain-intrinsic-inline-size:var(--container-2c);}");
  assertRule("contain-intrinsic-inline-size:3x", ".contain-intrinsic-inline-size\\:3x{contain-intrinsic-inline-size:var(--spacing-3x);}");
  assertRule("contain-intrinsic-inline-size:50", ".contain-intrinsic-inline-size\\:50{contain-intrinsic-inline-size:50px;}");
  assertRule("contain-intrinsic-inline-size:[auto_50px]", ".contain-intrinsic-inline-size\\:\\[auto_50px\\]{contain-intrinsic-inline-size:auto 50px;}");
  assertRule("contain-intrinsic-inline-size:$x", ".contain-intrinsic-inline-size\\:\\$x{contain-intrinsic-inline-size:var(--x);}");
  assertRule("contain-intrinsic-inline-size:inherit", ".contain-intrinsic-inline-size\\:inherit{contain-intrinsic-inline-size:inherit;}");

  assertRule("contain-intrinsic-x-size:50", "");

  assertRule("contain-intrinsic-a-size:50", "");
  assertRule("contain-intrinsic-c-size:50", "");

  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-w:8"], "contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-h:4", "contain-intrinsic-h:8"], "contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-inline-size:4", "contain-intrinsic-inline-size:8"], "contain-intrinsic-inline-size:8");
  assertMerge(["contain-intrinsic-block-size:4", "contain-intrinsic-block-size:8"], "contain-intrinsic-block-size:8");
  assertMerge(["contain-intrinsic-inline-size:4", "contain-intrinsic-w:8"], "contain-intrinsic-inline-size:4 contain-intrinsic-w:8");
  assertMerge(["contain-intrinsic-w:8", "contain-intrinsic-inline-size:4"], "contain-intrinsic-w:8 contain-intrinsic-inline-size:4");
  assertMerge(["contain-intrinsic-block-size:4", "contain-intrinsic-h:8"], "contain-intrinsic-block-size:4 contain-intrinsic-h:8");
  assertMerge(["contain-intrinsic-h:8", "contain-intrinsic-block-size:4"], "contain-intrinsic-h:8 contain-intrinsic-block-size:4");
  assertMerge(["contain-intrinsic-w:4", "contain-intrinsic-h:8"], "contain-intrinsic-w:4 contain-intrinsic-h:8");
});
