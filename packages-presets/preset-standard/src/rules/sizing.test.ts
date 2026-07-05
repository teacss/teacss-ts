import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("width sizing rules", () => {
  assertRule("w:auto", ".w\\:auto{width:auto;}");
  assertRule("w:full", ".w\\:full{width:100%;}");
  assertRule("w:1c", ".w\\:1c{width:var(--container-1c);}");
  assertRule("w:1x", ".w\\:1x{width:var(--spacing-1x);}");
  assertRule("w:4", ".w\\:4{width:calc(var(--spacing) * 4);}");
  assertRule("w:0.5", ".w\\:0\\.5{width:calc(var(--spacing) * 0.5);}");
  assertRule("w:1/2", ".w\\:1\\/2{width:50%;}");
  assertRule("w:px", ".w\\:px{width:1px;}");
  assertRule("w:screen", ".w\\:screen{width:100vw;}");
  assertRule("w:dvw", ".w\\:dvw{width:100dvw;}");
  assertRule("w:min", ".w\\:min{width:min-content;}");
  assertRule("w:max", ".w\\:max{width:max-content;}");
  assertRule("w:fit", ".w\\:fit{width:fit-content;}");
  assertRule("w:stretch", ".w\\:stretch{width:stretch;}");
  assertRule("w:[2px]", ".w\\:\\[2px\\]{width:2px;}");
  assertRule("w:[calc(100%_-_2rem)]", ".w\\:\\[calc\\(100\\%_-_2rem\\)\\]{width:calc(100% - 2rem);}");
  assertRule("w:$x", ".w\\:\\$x{width:var(--x);}");
  assertRule("w:$x|2px", ".w\\:\\$x\\|2px{width:var(--x, 2px);}");
  assertRule("w:inherit", ".w\\:inherit{width:inherit;}");
  assertRule("w:4!", ".w\\:4\\!{width:calc(var(--spacing) * 4) !important;}");
  assertRule("w:none", "");
  assertRule("w:$x,2px", "");
  assertRule("w:foo", "");
});

describe("width clamp sizing rules", () => {
  assertRule("min-w:auto", ".min-w\\:auto{min-width:auto;}");
  assertRule("min-w:full", ".min-w\\:full{min-width:100%;}");
  assertRule("min-w:1c", ".min-w\\:1c{min-width:var(--container-1c);}");
  assertRule("min-w:4", ".min-w\\:4{min-width:calc(var(--spacing) * 4);}");
  assertRule("min-w:[calc(100%_-_2rem)]", ".min-w\\:\\[calc\\(100\\%_-_2rem\\)\\]{min-width:calc(100% - 2rem);}");
  assertRule("min-w:none", "");

  assertRule("max-w:auto", ".max-w\\:auto{max-width:auto;}");
  assertRule("max-w:full", ".max-w\\:full{max-width:100%;}");
  assertRule("max-w:9c", ".max-w\\:9c{max-width:var(--container-9c);}");
  assertRule("max-w:fit", ".max-w\\:fit{max-width:fit-content;}");
  assertRule("max-w:none", ".max-w\\:none{max-width:none;}");
  assertRule("max-w:$x|2px", ".max-w\\:\\$x\\|2px{max-width:var(--x, 2px);}");
});

describe("height sizing rules", () => {
  assertRule("h:auto", ".h\\:auto{height:auto;}");
  assertRule("h:full", ".h\\:full{height:100%;}");
  assertRule("h:1c", ".h\\:1c{height:var(--container-1c);}");
  assertRule("h:1x", ".h\\:1x{height:var(--spacing-1x);}");
  assertRule("h:4", ".h\\:4{height:calc(var(--spacing) * 4);}");
  assertRule("h:screen", ".h\\:screen{height:100vh;}");
  assertRule("h:dvh", ".h\\:dvh{height:100dvh;}");
  assertRule("h:min", ".h\\:min{height:min-content;}");
  assertRule("h:max", ".h\\:max{height:max-content;}");
  assertRule("h:fit", ".h\\:fit{height:fit-content;}");
  assertRule("h:stretch", ".h\\:stretch{height:stretch;}");
  assertRule("h:[2px]", ".h\\:\\[2px\\]{height:2px;}");
  assertRule("h:$x", ".h\\:\\$x{height:var(--x);}");
  assertRule("h:inherit", ".h\\:inherit{height:inherit;}");
  assertRule("h:none", "");

  assertRule("min-h:0", ".min-h\\:0{min-height:calc(var(--spacing) * 0);}");
  assertRule("min-h:1/2", ".min-h\\:1\\/2{min-height:50%;}");
  assertRule("min-h:none", "");
  assertRule("max-h:full", ".max-h\\:full{max-height:100%;}");
  assertRule("max-h:none", ".max-h\\:none{max-height:none;}");
});

describe("logical inline-size rules", () => {
  assertRule("x-size:auto", ".x-size\\:auto{inline-size:auto;}");
  assertRule("x-size:full", ".x-size\\:full{inline-size:100%;}");
  assertRule("x-size:1c", ".x-size\\:1c{inline-size:var(--container-1c);}");
  assertRule("x-size:4", ".x-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("x-size:screen", ".x-size\\:screen{inline-size:100vw;}");
  assertRule("x-size:fit", ".x-size\\:fit{inline-size:fit-content;}");
  assertRule("x-size:[2px]", ".x-size\\:\\[2px\\]{inline-size:2px;}");
  assertRule("x-size:$x|2px", ".x-size\\:\\$x\\|2px{inline-size:var(--x, 2px);}");
  assertRule("x-size:inherit", ".x-size\\:inherit{inline-size:inherit;}");
  assertRule("x-size:4!", ".x-size\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("x-size:none", "");

  assertRule("min-x-size:4", ".min-x-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-x-size:none", "");
  assertRule("max-x-size:9c", ".max-x-size\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-x-size:none", ".max-x-size\\:none{max-inline-size:none;}");
});

describe("logical block-size rules", () => {
  assertRule("y-size:auto", ".y-size\\:auto{block-size:auto;}");
  assertRule("y-size:full", ".y-size\\:full{block-size:100%;}");
  assertRule("y-size:1c", ".y-size\\:1c{block-size:var(--container-1c);}");
  assertRule("y-size:4", ".y-size\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("y-size:screen", ".y-size\\:screen{block-size:100vh;}");
  assertRule("y-size:dvh", ".y-size\\:dvh{block-size:100dvh;}");
  assertRule("y-size:fit", ".y-size\\:fit{block-size:fit-content;}");
  assertRule("y-size:[2px]", ".y-size\\:\\[2px\\]{block-size:2px;}");
  assertRule("y-size:$x|2px", ".y-size\\:\\$x\\|2px{block-size:var(--x, 2px);}");
  assertRule("y-size:inherit", ".y-size\\:inherit{block-size:inherit;}");
  assertRule("y-size:none", "");

  assertRule("min-y-size:4", ".min-y-size\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-y-size:none", "");
  assertRule("max-y-size:full", ".max-y-size\\:full{max-block-size:100%;}");
  assertRule("max-y-size:none", ".max-y-size\\:none{max-block-size:none;}");
});

describe("removed sizing tokens", () => {
  assertRule("inline-size:4", "");
  assertRule("block-size:4", "");
  assertRule("min-inline-size:4", "");
  assertRule("max-inline-size:4", "");
  assertRule("min-block-size:4", "");
  assertRule("max-block-size:4", "");
  assertRule("square:4", "");
  assertRule("square:1c", "");
  assertRule("square:full", "");
  assertRule("square:auto", "");
  assertRule("square:screen", "");
  assertRule("min-square:4", "");
  assertRule("max-square:9c", "");
  assertRule("max-square:none", "");
  assertRule("size:4", "");
  assertRule("min-size:4", "");
  assertRule("max-size:9c", "");
});

describe("sizing merge behavior", () => {
  assertMerge(["w:4", "w:8"], "w:8");
  assertMerge(["h:4", "h:8"], "h:8");
  assertMerge(["min-w:4", "min-w:8"], "min-w:8");
  assertMerge(["min-h:4", "min-h:8"], "min-h:8");
  assertMerge(["max-w:4", "max-w:8"], "max-w:8");
  assertMerge(["max-h:4", "max-h:8"], "max-h:8");

  assertMerge(["x-size:4", "w:8"], "w:8");
  assertMerge(["w:8", "x-size:4"], "x-size:4");
  assertMerge(["y-size:4", "h:8"], "h:8");
  assertMerge(["h:8", "y-size:4"], "y-size:4");
  assertMerge(["min-x-size:4", "min-w:8"], "min-w:8");
  assertMerge(["min-w:8", "min-x-size:4"], "min-x-size:4");
  assertMerge(["min-y-size:4", "min-h:8"], "min-h:8");
  assertMerge(["min-h:8", "min-y-size:4"], "min-y-size:4");
  assertMerge(["max-x-size:9c", "max-w:8"], "max-w:8");
  assertMerge(["max-w:8", "max-x-size:9c"], "max-x-size:9c");
  assertMerge(["max-y-size:full", "max-h:8"], "max-h:8");
  assertMerge(["max-h:8", "max-y-size:full"], "max-y-size:full");

  assertMerge(["x-size:4!", "w:8"], "x-size:4!");
  assertMerge(["x-size:4@hover", "w:8"], "x-size:4@hover w:8");
  assertMerge(["w:8@hover", "x-size:4@hover"], "x-size:4@hover");
});

describe("v00.52 intrinsic sizing controls", () => {
  assertRule("min-intrinsic-sizing:legacy", ".min-intrinsic-sizing\\:legacy{min-intrinsic-sizing:legacy;}");
  assertRule("min-intrinsic-sizing:zero-if-scroll", ".min-intrinsic-sizing\\:zero-if-scroll{min-intrinsic-sizing:zero-if-scroll;}");
  assertRule("min-intrinsic-sizing:zero-if-extrinsic", ".min-intrinsic-sizing\\:zero-if-extrinsic{min-intrinsic-sizing:zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]", ".min-intrinsic-sizing\\:\\[zero-if-scroll_zero-if-extrinsic\\]{min-intrinsic-sizing:zero-if-scroll zero-if-extrinsic;}");
  assertRule("min-intrinsic-sizing:$size", ".min-intrinsic-sizing\\:\\$size{min-intrinsic-sizing:var(--size);}");
  assertRule("min-intrinsic-sizing:inherit", ".min-intrinsic-sizing\\:inherit{min-intrinsic-sizing:inherit;}");
  assertRule("min-intrinsic-sizing:none", "");

  assertRule("interpolate-size:numeric-only", ".interpolate-size\\:numeric-only{interpolate-size:numeric-only;}");
  assertRule("interpolate-size:allow-keywords", ".interpolate-size\\:allow-keywords{interpolate-size:allow-keywords;}");
  assertRule("interpolate-size:$mode", ".interpolate-size\\:\\$mode{interpolate-size:var(--mode);}");
  assertRule("interpolate-size:inherit", ".interpolate-size\\:inherit{interpolate-size:inherit;}");
  assertRule("interpolate-size:auto", "");

  assertMerge(["min-intrinsic-sizing:legacy", "min-intrinsic-sizing:zero-if-scroll"], "min-intrinsic-sizing:zero-if-scroll");
  assertMerge(["interpolate-size:numeric-only", "interpolate-size:allow-keywords"], "interpolate-size:allow-keywords");
});
