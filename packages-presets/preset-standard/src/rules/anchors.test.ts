import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("anchors", () => {
  assertRule("anchor-name:--btn", ".anchor-name\\:--btn{anchor-name:--btn;}");
  assertRule("position-anchor:auto", ".position-anchor\\:auto{position-anchor:auto;}");
  assertRule("position-area:top", ".position-area\\:top{position-area:top;}");
  assertRule("position-vis:always", ".position-vis\\:always{position-visibility:always;}");
});
