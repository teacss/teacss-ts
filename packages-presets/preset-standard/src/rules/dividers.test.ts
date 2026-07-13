import { describe } from "bun:test";
import { assertMerge, assertProperties, assertRule } from "../../tests/testers";

const DIVIDE_COMPOSITION = "border-inline-end-width:var(--T-divide-x-width);border-block-end-width:var(--T-divide-y-width);border-inline-end-style:var(--T-divide-style);border-block-end-style:var(--T-divide-style);border-inline-end-color:var(--T-divide-color);border-block-end-color:var(--T-divide-color);";
const DIVIDE_PROPERTIES =
  '@property --T-divide-color{syntax:"<color>";inherits:false;initial-value:currentColor;}@property --T-divide-style{syntax:"*";inherits:false;initial-value:solid;}@property --T-divide-x-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-y-width{syntax:"<length>";inherits:false;initial-value:0px;}';

describe("dividers", () => {
  assertRule("divide-x", `:where(.divide-x>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-y-width:2", `:where(.divide-y-width\\:2>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:[3px]", `:where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){--T-divide-x-width:3px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:-2", "");
  assertRule("divide-x-width:2rpx", "");
  assertRule("divide-x-width:[-2px]", "");
  assertRule("divide-x-width:[2px_4px]", "");
  assertRule("divide-style:dashed", `:where(.divide-style\\:dashed>:not(:last-child)){--T-divide-style:dashed;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-color:teal-500", `:where(.divide-color\\:teal-500>:not(:last-child)){--T-divide-color:var(--color-teal-500);${DIVIDE_COMPOSITION}}`);
  assertProperties("divide-x", DIVIDE_PROPERTIES);

  assertMerge(["divide-x", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-x-width:2", "divide-x"], "divide-x");
  assertMerge(["divide-x-width:2", "divide-x-width:-1"], "divide-x-width:2 divide-x-width:-1");
  assertMerge(["divide-y-width:[-1px]", "divide-y-width:2"], "divide-y-width:[-1px] divide-y-width:2");
});
