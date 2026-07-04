import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("dividers", () => {
  assertRule("divide-x", ":where(.divide-x>:not(:last-child)){border-left-width:1px;border-right-width:1px;}");
  assertRule("divide-y-width:2", ":where(.divide-y-width\\:2>:not(:last-child)){border-top-width:2px;border-bottom-width:2px;}");
  assertRule("divide-style:dashed", ":where(.divide-style\\:dashed>:not(:last-child)){border-style:dashed;}");
});
