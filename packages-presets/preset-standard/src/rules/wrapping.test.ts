import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("wrapping", () => {
  assertRule("shape-outside:margin-box", ".shape-outside\\:margin-box{shape-outside:margin-box;}");
  assertRule("border-boundary:display", ".border-boundary\\:display{border-boundary:display;}");
  assertRule("wrap-flow:both", ".wrap-flow\\:both{wrap-flow:both;}");
  assertRule("wrap-through:none", ".wrap-through\\:none{wrap-through:none;}");
});
