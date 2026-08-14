import { describe } from "bun:test";
import { assertMerge, assertRule, assertShortcut } from "../../tests/testers";

describe("screen-reader visibility shortcuts", () => {
  assertShortcut("sr-only", ".sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0;}");
  assertShortcut("sr-visible", ".sr-visible{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");
  assertShortcut("sr-only!", ".sr-only\\!{position:absolute !important;width:1px !important;height:1px !important;padding:0 !important;margin:-1px !important;overflow:hidden !important;clip:rect(0,0,0,0) !important;white-space:nowrap !important;border-width:0 !important;}");
  assertShortcut("sr-visible@focus", ".sr-visible\\@focus:focus{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal;}");

  assertRule("sr:only", "");
  assertRule("sr:visible", "");

  assertMerge(["sr-only", "sr-visible"], "sr-visible");
  assertMerge(["sr-visible", "sr-only"], "sr-only");
  assertMerge(["sr-only!", "sr-visible"], "sr-only!");
  assertMerge(["sr-only@focus", "sr-visible"], "sr-only@focus sr-visible");
  assertMerge(["sr-only@focus", "sr-visible@focus"], "sr-visible@focus");
  assertMerge(["sr-only", "w:4"], "sr-only w:4");
  assertMerge(["w:4", "sr-only"], "w:4 sr-only");
});
