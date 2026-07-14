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
  assertRule("reading-flow:[visual]", "");

  assertMerge(["reading-flow:normal", "reading-flow:grid-rows"], "reading-flow:grid-rows");
  assertMerge(["reading-flow:normal", "reading-flow:[visual]"], "reading-flow:normal reading-flow:[visual]");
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
  assertMerge(["reading-order:0", "reading-order:[1.5]"], "reading-order:0 reading-order:[1.5]");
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
  assertRule("nav-up:[#next_sidebar]", "");
  assertRule("nav-up:[next_current]", "");

  assertMerge(["nav-up:auto", "nav-up:[#next]"], "nav-up:[#next]");
  assertMerge(["nav-up:auto", "nav-up:[#next_current_root]"], "nav-up:auto nav-up:[#next_current_root]");
});

describe("spatial navigation", () => {
  assertRule("spatial-nav-contain:auto", ".spatial-nav-contain\\:auto{spatial-navigation-contain:auto;}");
  assertRule("spatial-nav-contain:contain", ".spatial-nav-contain\\:contain{spatial-navigation-contain:contain;}");
  assertRule("spatial-nav-contain:$mode", ".spatial-nav-contain\\:\\$mode{spatial-navigation-contain:var(--mode);}");
  assertRule("spatial-nav-contain:inherit", ".spatial-nav-contain\\:inherit{spatial-navigation-contain:inherit;}");
  assertRule("spatial-nav-contain:none", "");
  assertRule("spatial-nav-contain:[none]", "");

  assertRule("spatial-nav-action:auto", ".spatial-nav-action\\:auto{spatial-navigation-action:auto;}");
  assertRule("spatial-nav-action:focus", ".spatial-nav-action\\:focus{spatial-navigation-action:focus;}");
  assertRule("spatial-nav-action:scroll", ".spatial-nav-action\\:scroll{spatial-navigation-action:scroll;}");
  assertRule("spatial-nav-action:$action", ".spatial-nav-action\\:\\$action{spatial-navigation-action:var(--action);}");
  assertRule("spatial-nav-action:inherit", ".spatial-nav-action\\:inherit{spatial-navigation-action:inherit;}");
  assertRule("spatial-nav-action:contain", "");
  assertRule("spatial-nav-action:[contain]", "");

  assertRule("spatial-nav-function:normal", ".spatial-nav-function\\:normal{spatial-navigation-function:normal;}");
  assertRule("spatial-nav-function:grid", ".spatial-nav-function\\:grid{spatial-navigation-function:grid;}");
  assertRule("spatial-nav-function:$algorithm", ".spatial-nav-function\\:\\$algorithm{spatial-navigation-function:var(--algorithm);}");
  assertRule("spatial-nav-function:inherit", ".spatial-nav-function\\:inherit{spatial-navigation-function:inherit;}");
  assertRule("spatial-nav-function:focus", "");
  assertRule("spatial-nav-function:[focus]", "");

  assertRule("spatial-navigation-contain:auto", "");
  assertRule("spatial-navigation-action:auto", "");
  assertRule("spatial-navigation-function:normal", "");

  assertMerge(["spatial-nav-contain:auto", "spatial-nav-contain:contain"], "spatial-nav-contain:contain");
  assertMerge(["spatial-nav-action:auto", "spatial-nav-action:focus"], "spatial-nav-action:focus");
  assertMerge(["spatial-nav-function:normal", "spatial-nav-function:grid"], "spatial-nav-function:grid");
  assertMerge(["spatial-nav-action:auto", "spatial-nav-action:[contain]"], "spatial-nav-action:auto spatial-nav-action:[contain]");
});

describe("screen-reader", () => {
  assertRule("sr:only", ".sr\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("sr:visible", ".sr\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  assertRule("sr:only!", ".sr\\:only\\!{position:absolute !important;width:1px !important;height:1px !important;padding:0 !important;margin:-1px !important;overflow:hidden !important;clip:rect(0,0,0,0) !important;white-space:nowrap !important;border-width:0 !important;}");
  assertRule("sr:visible!", ".sr\\:visible\\!{position:static !important;width:auto !important;height:auto !important;padding:0 !important;margin:0 !important;overflow:visible !important;clip:auto !important;white-space:normal !important;}");

  assertMerge(["sr:only", "sr:visible"], "sr:visible");
  assertMerge(["sr:visible", "sr:only"], "sr:only");
  assertMerge(["sr:only!", "sr:visible"], "sr:only!");
  assertMerge(["sr:visible!", "sr:only"], "sr:visible!");
  assertMerge(["sr:only", "sr:visible!"], "sr:visible!");
  assertMerge(["sr:visible", "sr:only!"], "sr:only!");
  assertMerge(["sr:only!", "sr:visible!"], "sr:visible!");
  assertMerge(["sr:visible!", "sr:only!"], "sr:only!");
  assertMerge(["sr:only@hover", "sr:visible"], "sr:only@hover sr:visible");
  assertMerge(["sr:only@hover", "sr:visible@hover"], "sr:visible@hover");
  assertMerge(["sr:only", "position:absolute", "w:4", "h:4", "p:4", "m:4", "overflow:auto", "white-space:normal", "border-width:2"], "sr:only position:absolute w:4 h:4 p:4 m:4 overflow:auto white-space:normal border-width:2");
  assertMerge(["position:absolute", "w:4", "h:4", "p:4", "m:4", "overflow:auto", "white-space:normal", "border-width:2", "sr:only"], "sr:only");
  assertMerge(["sr:visible", "position:relative", "w:4", "h:4", "p:4", "m:4", "overflow:hidden", "white-space:nowrap", "border-width:2"], "sr:visible position:relative w:4 h:4 p:4 m:4 overflow:hidden white-space:nowrap border-width:2");
  assertMerge(["position:relative", "w:4", "h:4", "p:4", "m:4", "overflow:hidden", "white-space:nowrap", "border-width:2", "sr:visible"], "sr:visible");
  assertMerge(["w:4!", "sr:only"], "w:4! sr:only");
  assertMerge(["w:4", "sr:only!"], "sr:only!");
  assertMerge(["w:4@hover", "sr:only"], "w:4@hover sr:only");
  assertMerge(["w:4@hover", "sr:only@hover"], "sr:only@hover");
  assertMerge(["sr:only@hover", "w:4@hover"], "sr:only@hover w:4@hover");
});
