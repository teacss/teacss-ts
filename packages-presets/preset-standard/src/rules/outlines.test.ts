import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("outlines", () => {
  assertRule("outline", ".outline{outline-width:1px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-width:2", ".outline-width\\:2{outline-width:2px;outline-style:var(--T-outline-style, solid);}");
  assertRule("outline-color:blue-500", ".outline-color\\:blue-500{outline-color:var(--color-blue-500);}");
});
