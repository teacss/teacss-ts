import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

describe("overflows", () => {
  assertRule("overflow:hidden", ".overflow\\:hidden{overflow:hidden;}");
  assertRule("overflow-clip-mx:5", ".overflow-clip-mx\\:5{overflow-clip-margin-inline:5px;}");
  assertRule("text-overflow:truncate", ".text-overflow\\:truncate{text-overflow:ellipsis;}");
  assertRule("line-clamp:3", ".line-clamp\\:3{-webkit-line-clamp:3;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;}");
});
