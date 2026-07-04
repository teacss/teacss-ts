import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:initial", ".forced-color-adjust\\:initial{forced-color-adjust:initial;}");
  assertRule("forced-color-adjust:revert", ".forced-color-adjust\\:revert{forced-color-adjust:revert;}");
  assertRule("forced-color-adjust:revert-layer", ".forced-color-adjust\\:revert-layer{forced-color-adjust:revert-layer;}");
  assertRule("forced-color-adjust:unset", ".forced-color-adjust\\:unset{forced-color-adjust:unset;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
  assertRule("forced-color-adjust:preserve-parent-color", ".forced-color-adjust\\:preserve-parent-color{forced-color-adjust:preserve-parent-color;}");
  assertRule("forced-color-adjust:inherit!", ".forced-color-adjust\\:inherit\\!{forced-color-adjust:inherit !important;}");
  assertRule("forced-color-adjust:initial!", ".forced-color-adjust\\:initial\\!{forced-color-adjust:initial !important;}");
  assertRule("forced-color-adjust:revert!", ".forced-color-adjust\\:revert\\!{forced-color-adjust:revert !important;}");
  assertRule("forced-color-adjust:revert-layer!", ".forced-color-adjust\\:revert-layer\\!{forced-color-adjust:revert-layer !important;}");
  assertRule("forced-color-adjust:unset!", ".forced-color-adjust\\:unset\\!{forced-color-adjust:unset !important;}");
  assertRule("forced-color-adjust:auto!", ".forced-color-adjust\\:auto\\!{forced-color-adjust:auto !important;}");
  assertRule("forced-color-adjust:none!", ".forced-color-adjust\\:none\\!{forced-color-adjust:none !important;}");
  assertRule("forced-color-adjust:preserve-parent-color!", ".forced-color-adjust\\:preserve-parent-color\\!{forced-color-adjust:preserve-parent-color !important;}");

  assertMerge(["forced-color-adjust:inherit", "forced-color-adjust:initial"], "forced-color-adjust:initial");
  assertMerge(["forced-color-adjust:initial", "forced-color-adjust:revert"], "forced-color-adjust:revert");
  assertMerge(["forced-color-adjust:revert", "forced-color-adjust:revert-layer"], "forced-color-adjust:revert-layer");
  assertMerge(["forced-color-adjust:revert-layer", "forced-color-adjust:unset"], "forced-color-adjust:unset");
  assertMerge(["forced-color-adjust:unset", "forced-color-adjust:auto"], "forced-color-adjust:auto");
  assertMerge(["forced-color-adjust:auto", "forced-color-adjust:none"], "forced-color-adjust:none");
  assertMerge(["forced-color-adjust:none", "forced-color-adjust:preserve-parent-color"], "forced-color-adjust:preserve-parent-color");
  assertMerge(["forced-color-adjust:preserve-parent-color", "forced-color-adjust:inherit"], "forced-color-adjust:inherit");
  assertMerge(["forced-color-adjust:auto!", "forced-color-adjust:none"], "forced-color-adjust:auto!");
  assertMerge(["forced-color-adjust:auto", "forced-color-adjust:none!"], "forced-color-adjust:none!");
  assertMerge(["forced-color-adjust:auto!", "forced-color-adjust:none!"], "forced-color-adjust:none!");
  assertMerge(["forced-color-adjust:auto@hover", "forced-color-adjust:none"], "forced-color-adjust:auto@hover forced-color-adjust:none");
  assertMerge(["forced-color-adjust:auto@hover", "forced-color-adjust:none@hover"], "forced-color-adjust:none@hover");
  assertMerge(["forced-color-adjust:none", "sr:only"], "forced-color-adjust:none sr:only");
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
