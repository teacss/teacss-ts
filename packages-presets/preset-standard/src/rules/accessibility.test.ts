import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("forced-color-adjust", () => {
  assertRule("forced-color-adjust:inherit", ".forced-color-adjust\\:inherit{forced-color-adjust:inherit;}");
  assertRule("forced-color-adjust:initial", ".forced-color-adjust\\:initial{forced-color-adjust:initial;}");
  assertRule("forced-color-adjust:revert", ".forced-color-adjust\\:revert{forced-color-adjust:revert;}");
  assertRule("forced-color-adjust:revert-layer", ".forced-color-adjust\\:revert-layer{forced-color-adjust:revert-layer;}");
  assertRule("forced-color-adjust:unset", ".forced-color-adjust\\:unset{forced-color-adjust:unset;}");
  assertRule("forced-color-adjust:auto", ".forced-color-adjust\\:auto{forced-color-adjust:auto;}");
  assertRule("forced-color-adjust:none", ".forced-color-adjust\\:none{forced-color-adjust:none;}");
  assertRule("forced-color-adjust:preserve-parent-color", ".forced-color-adjust\\:preserve-parent-color{forced-color-adjust:preserve-parent-color;}");
});

describe("screen reader", () => {
  assertRule("screen-reader:only", ".screen-reader\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("screen-reader:visible", ".screen-reader\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  assertRule("sr:only", ".sr\\:only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertRule("sr:visible", ".sr\\:visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  // trailing `!` → !important on every declaration in the group
  assertRule("sr:only!", ".sr\\:only\\!{position:absolute !important;width:1px !important;height:1px !important;padding:0 !important;margin:-1px !important;overflow:hidden !important;clip:rect(0,0,0,0) !important;white-space:nowrap !important;border-width:0 !important;}");
  // only `only` / `visible` are valid → anything else produces nothing
  assertRule("screen-reader:foo", "");
  assertRule("sr:auto", "");
});
