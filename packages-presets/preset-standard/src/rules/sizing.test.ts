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
  assertRule("inline-size:auto", ".inline-size\\:auto{inline-size:auto;}");
  assertRule("inline-size:full", ".inline-size\\:full{inline-size:100%;}");
  assertRule("inline-size:1c", ".inline-size\\:1c{inline-size:var(--container-1c);}");
  assertRule("inline-size:4", ".inline-size\\:4{inline-size:calc(var(--spacing) * 4);}");
  assertRule("inline-size:screen", ".inline-size\\:screen{inline-size:100vw;}");
  assertRule("inline-size:fit", ".inline-size\\:fit{inline-size:fit-content;}");
  assertRule("inline-size:[2px]", ".inline-size\\:\\[2px\\]{inline-size:2px;}");
  assertRule("inline-size:$x|2px", ".inline-size\\:\\$x\\|2px{inline-size:var(--x, 2px);}");
  assertRule("inline-size:inherit", ".inline-size\\:inherit{inline-size:inherit;}");
  assertRule("inline-size:4!", ".inline-size\\:4\\!{inline-size:calc(var(--spacing) * 4) !important;}");
  assertRule("inline-size:none", "");

  assertRule("min-inline-size:4", ".min-inline-size\\:4{min-inline-size:calc(var(--spacing) * 4);}");
  assertRule("min-inline-size:none", "");
  assertRule("max-inline-size:9c", ".max-inline-size\\:9c{max-inline-size:var(--container-9c);}");
  assertRule("max-inline-size:none", ".max-inline-size\\:none{max-inline-size:none;}");

  assertRule("x-size:4", "");
  assertRule("min-x-size:4", "");
  assertRule("max-x-size:none", "");
});

describe("logical block-size rules", () => {
  assertRule("block-size:auto", ".block-size\\:auto{block-size:auto;}");
  assertRule("block-size:full", ".block-size\\:full{block-size:100%;}");
  assertRule("block-size:1c", ".block-size\\:1c{block-size:var(--container-1c);}");
  assertRule("block-size:4", ".block-size\\:4{block-size:calc(var(--spacing) * 4);}");
  assertRule("block-size:screen", ".block-size\\:screen{block-size:100vh;}");
  assertRule("block-size:dvh", ".block-size\\:dvh{block-size:100dvh;}");
  assertRule("block-size:fit", ".block-size\\:fit{block-size:fit-content;}");
  assertRule("block-size:[2px]", ".block-size\\:\\[2px\\]{block-size:2px;}");
  assertRule("block-size:$x|2px", ".block-size\\:\\$x\\|2px{block-size:var(--x, 2px);}");
  assertRule("block-size:inherit", ".block-size\\:inherit{block-size:inherit;}");
  assertRule("block-size:none", "");

  assertRule("min-block-size:4", ".min-block-size\\:4{min-block-size:calc(var(--spacing) * 4);}");
  assertRule("min-block-size:none", "");
  assertRule("max-block-size:full", ".max-block-size\\:full{max-block-size:100%;}");
  assertRule("max-block-size:none", ".max-block-size\\:none{max-block-size:none;}");

  assertRule("y-size:4", "");
  assertRule("min-y-size:4", "");
  assertRule("max-y-size:none", "");
});

describe("sizing merge behavior", () => {
  assertMerge(["w:4", "w:8"], "w:8");
  assertMerge(["h:4", "h:8"], "h:8");
  assertMerge(["min-w:4", "min-w:8"], "min-w:8");
  assertMerge(["min-h:4", "min-h:8"], "min-h:8");
  assertMerge(["max-w:4", "max-w:8"], "max-w:8");
  assertMerge(["max-h:4", "max-h:8"], "max-h:8");

  assertMerge(["inline-size:4", "w:8"], "w:8");
  assertMerge(["w:8", "inline-size:4"], "inline-size:4");
  assertMerge(["block-size:4", "h:8"], "h:8");
  assertMerge(["h:8", "block-size:4"], "block-size:4");
  assertMerge(["min-inline-size:4", "min-w:8"], "min-w:8");
  assertMerge(["min-w:8", "min-inline-size:4"], "min-inline-size:4");
  assertMerge(["min-block-size:4", "min-h:8"], "min-h:8");
  assertMerge(["min-h:8", "min-block-size:4"], "min-block-size:4");
  assertMerge(["max-inline-size:9c", "max-w:8"], "max-w:8");
  assertMerge(["max-w:8", "max-inline-size:9c"], "max-inline-size:9c");
  assertMerge(["max-block-size:full", "max-h:8"], "max-h:8");
  assertMerge(["max-h:8", "max-block-size:full"], "max-block-size:full");

  assertMerge(["inline-size:4!", "w:8"], "inline-size:4!");
  assertMerge(["inline-size:4@hover", "w:8"], "inline-size:4@hover w:8");
  assertMerge(["w:8@hover", "inline-size:4@hover"], "inline-size:4@hover");
});

describe("intrinsic sizing controls", () => {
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
