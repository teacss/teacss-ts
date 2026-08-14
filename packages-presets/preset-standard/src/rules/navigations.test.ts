import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("reading-flow", () => {
  assertRule("reading-flow:normal", ".reading-flow\\:normal{reading-flow:normal;}");
  assertRule("reading-flow:source-order", ".reading-flow\\:source-order{reading-flow:source-order;}");
  assertRule("reading-flow:flex-visual", ".reading-flow\\:flex-visual{reading-flow:flex-visual;}");
  assertRule("reading-flow:flex-flow", ".reading-flow\\:flex-flow{reading-flow:flex-flow;}");
  assertRule("reading-flow:grid-rows", ".reading-flow\\:grid-rows{reading-flow:grid-rows;}");
  assertRule("reading-flow:grid-columns", ".reading-flow\\:grid-columns{reading-flow:grid-columns;}");
  assertRule("reading-flow:grid-order", ".reading-flow\\:grid-order{reading-flow:grid-order;}");
  assertRule("reading-flow:$flow", ".reading-flow\\:\\$flow{reading-flow:var(--flow);}");
  assertRule("reading-flow:inherit", ".reading-flow\\:inherit{reading-flow:inherit;}");
  assertRule("reading-flow:visual", "");
  assertRule("reading-flow:[visual]", ".reading-flow\\:\\[visual\\]{reading-flow:visual;}");

  assertMerge(["reading-flow:normal", "reading-flow:grid-rows"], "reading-flow:grid-rows");
});

describe("reading-order", () => {
  assertRule("reading-order:0", ".reading-order\\:0{reading-order:0;}");
  assertRule("reading-order:3", ".reading-order\\:3{reading-order:3;}");
  assertRule("reading-order:-1", ".reading-order\\:-1{reading-order:-1;}");
  assertRule("reading-order:$order", ".reading-order\\:\\$order{reading-order:var(--order);}");
  assertRule("reading-order:inherit", ".reading-order\\:inherit{reading-order:inherit;}");
  assertRule("reading-order:1.5", "");
  assertRule("reading-order:first", "");
  assertRule("reading-order:[2]", ".reading-order\\:\\[2\\]{reading-order:2;}");
  assertRule("reading-order:[calc(1_+_1)]", ".reading-order\\:\\[calc\\(1_\\+_1\\)\\]{reading-order:calc(1 + 1);}");
  assertRule("reading-order:[1.5]", "");
  assertRule("reading-order:[1_2]", "");

  assertMerge(["reading-order:0", "reading-order:-1"], "reading-order:-1");
  assertMerge(["reading-order:0", "reading-order:[calc(1_+_1)]"], "reading-order:[calc(1_+_1)]");
});

describe("directional navigation", () => {
  assertRule("nav-up:auto", ".nav-up\\:auto{nav-up:auto;}");
  assertRule("nav-right:[#next_current]", ".nav-right\\:\\[\\#next_current\\]{nav-right:#next current;}");
  assertRule("nav-down:$target", ".nav-down\\:\\$target{nav-down:var(--target);}");
  assertRule("nav-left:inherit", ".nav-left\\:inherit{nav-left:inherit;}");
  assertRule("nav-up:[#next_root]", ".nav-up\\:\\[\\#next_root\\]{nav-up:#next root;}");
  assertRule('nav-down:[#next_"sidebar"]', '.nav-down\\:\\[\\#next_\\"sidebar\\"\\]{nav-down:#next "sidebar";}');
  assertRule("nav-up:next", "");
  assertRule("nav-up:[#next_current_root]", "");
  assertRule("nav-up:[#next_sidebar]", ".nav-up\\:\\[\\#next_sidebar\\]{nav-up:#next sidebar;}");
  assertRule("nav-up:[next_current]", ".nav-up\\:\\[next_current\\]{nav-up:next current;}");

  assertMerge(["nav-up:auto", "nav-up:[#next]"], "nav-up:[#next]");
});

describe("spatial navigation", () => {
  assertRule("spatial-nav-contain:auto", ".spatial-nav-contain\\:auto{spatial-navigation-contain:auto;}");
  assertRule("spatial-nav-contain:contain", ".spatial-nav-contain\\:contain{spatial-navigation-contain:contain;}");
  assertRule("spatial-nav-contain:$mode", ".spatial-nav-contain\\:\\$mode{spatial-navigation-contain:var(--mode);}");
  assertRule("spatial-nav-contain:inherit", ".spatial-nav-contain\\:inherit{spatial-navigation-contain:inherit;}");
  assertRule("spatial-nav-contain:none", "");
  assertRule("spatial-nav-contain:[none]", ".spatial-nav-contain\\:\\[none\\]{spatial-navigation-contain:none;}");

  assertRule("spatial-nav-action:auto", ".spatial-nav-action\\:auto{spatial-navigation-action:auto;}");
  assertRule("spatial-nav-action:focus", ".spatial-nav-action\\:focus{spatial-navigation-action:focus;}");
  assertRule("spatial-nav-action:scroll", ".spatial-nav-action\\:scroll{spatial-navigation-action:scroll;}");
  assertRule("spatial-nav-action:$action", ".spatial-nav-action\\:\\$action{spatial-navigation-action:var(--action);}");
  assertRule("spatial-nav-action:inherit", ".spatial-nav-action\\:inherit{spatial-navigation-action:inherit;}");
  assertRule("spatial-nav-action:contain", "");
  assertRule("spatial-nav-action:[contain]", ".spatial-nav-action\\:\\[contain\\]{spatial-navigation-action:contain;}");

  assertRule("spatial-nav-function:normal", ".spatial-nav-function\\:normal{spatial-navigation-function:normal;}");
  assertRule("spatial-nav-function:grid", ".spatial-nav-function\\:grid{spatial-navigation-function:grid;}");
  assertRule("spatial-nav-function:$algorithm", ".spatial-nav-function\\:\\$algorithm{spatial-navigation-function:var(--algorithm);}");
  assertRule("spatial-nav-function:inherit", ".spatial-nav-function\\:inherit{spatial-navigation-function:inherit;}");
  assertRule("spatial-nav-function:focus", "");
  assertRule("spatial-nav-function:[focus]", ".spatial-nav-function\\:\\[focus\\]{spatial-navigation-function:focus;}");

  assertRule("spatial-navigation-contain:auto", "");
  assertRule("spatial-navigation-action:auto", "");
  assertRule("spatial-navigation-function:normal", "");

  assertMerge(["spatial-nav-contain:auto", "spatial-nav-contain:contain"], "spatial-nav-contain:contain");
  assertMerge(["spatial-nav-action:auto", "spatial-nav-action:focus"], "spatial-nav-action:focus");
  assertMerge(["spatial-nav-function:normal", "spatial-nav-function:grid"], "spatial-nav-function:grid");
});

describe("screen-reader", () => {
  assertRule("sr:only", "");
  assertRule("sr:visible", "");
});
