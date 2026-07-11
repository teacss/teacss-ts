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

  assertMerge(["reading-order:0", "reading-order:-1"], "reading-order:-1");
});

describe("directional navigation", () => {
  assertRule("nav-up:auto", ".nav-up\\:auto{nav-up:auto;}");
  assertRule("nav-right:[#next_current]", ".nav-right\\:\\[\\#next_current\\]{nav-right:#next current;}");
  assertRule("nav-down:$target", ".nav-down\\:\\$target{nav-down:var(--target);}");
  assertRule("nav-left:inherit", ".nav-left\\:inherit{nav-left:inherit;}");
  assertRule("nav-up:next", "");

  assertMerge(["nav-up:auto", "nav-up:[#next]"], "nav-up:[#next]");
});

describe("spatial navigation", () => {
  assertRule("spatial-navigation-contain:auto", ".spatial-navigation-contain\\:auto{spatial-navigation-contain:auto;}");
  assertRule("spatial-navigation-contain:contain", ".spatial-navigation-contain\\:contain{spatial-navigation-contain:contain;}");
  assertRule("spatial-navigation-contain:$mode", ".spatial-navigation-contain\\:\\$mode{spatial-navigation-contain:var(--mode);}");
  assertRule("spatial-navigation-contain:inherit", ".spatial-navigation-contain\\:inherit{spatial-navigation-contain:inherit;}");
  assertRule("spatial-navigation-contain:none", "");

  assertRule("spatial-navigation-action:auto", ".spatial-navigation-action\\:auto{spatial-navigation-action:auto;}");
  assertRule("spatial-navigation-action:focus", ".spatial-navigation-action\\:focus{spatial-navigation-action:focus;}");
  assertRule("spatial-navigation-action:scroll", ".spatial-navigation-action\\:scroll{spatial-navigation-action:scroll;}");
  assertRule("spatial-navigation-action:$action", ".spatial-navigation-action\\:\\$action{spatial-navigation-action:var(--action);}");
  assertRule("spatial-navigation-action:inherit", ".spatial-navigation-action\\:inherit{spatial-navigation-action:inherit;}");
  assertRule("spatial-navigation-action:contain", "");

  assertRule("spatial-navigation-function:normal", ".spatial-navigation-function\\:normal{spatial-navigation-function:normal;}");
  assertRule("spatial-navigation-function:grid", ".spatial-navigation-function\\:grid{spatial-navigation-function:grid;}");
  assertRule("spatial-navigation-function:$algorithm", ".spatial-navigation-function\\:\\$algorithm{spatial-navigation-function:var(--algorithm);}");
  assertRule("spatial-navigation-function:inherit", ".spatial-navigation-function\\:inherit{spatial-navigation-function:inherit;}");
  assertRule("spatial-navigation-function:focus", "");

  assertMerge(["spatial-navigation-contain:auto", "spatial-navigation-contain:contain"], "spatial-navigation-contain:contain");
  assertMerge(["spatial-navigation-action:auto", "spatial-navigation-action:focus"], "spatial-navigation-action:focus");
  assertMerge(["spatial-navigation-function:normal", "spatial-navigation-function:grid"], "spatial-navigation-function:grid");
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
  assertMerge(["sr:only", "absolute", "w:4", "h:4", "p:4", "m:4", "overflow:auto", "white-space:normal", "border-width:2"], "sr:only absolute w:4 h:4 p:4 m:4 overflow:auto white-space:normal border-width:2");
  assertMerge(["absolute", "w:4", "h:4", "p:4", "m:4", "overflow:auto", "white-space:normal", "border-width:2", "sr:only"], "sr:only");
  assertMerge(["sr:visible", "relative", "w:4", "h:4", "p:4", "m:4", "overflow:hidden", "white-space:nowrap", "border-width:2"], "sr:visible relative w:4 h:4 p:4 m:4 overflow:hidden white-space:nowrap border-width:2");
  assertMerge(["relative", "w:4", "h:4", "p:4", "m:4", "overflow:hidden", "white-space:nowrap", "border-width:2", "sr:visible"], "sr:visible");
  assertMerge(["w:4!", "sr:only"], "w:4! sr:only");
  assertMerge(["w:4", "sr:only!"], "sr:only!");
  assertMerge(["w:4@hover", "sr:only"], "w:4@hover sr:only");
  assertMerge(["w:4@hover", "sr:only@hover"], "sr:only@hover");
  assertMerge(["sr:only@hover", "w:4@hover"], "sr:only@hover w:4@hover");
});
