import { describe } from "bun:test";
import { assertMerge, assertProperties, assertRule } from "../../tests/testers";

const DIVIDE_COMPOSITION = "border-right-width:var(--T-divide-x-width);border-bottom-width:var(--T-divide-y-width);border-right-style:var(--T-divide-style);border-bottom-style:var(--T-divide-style);border-right-color:var(--T-divide-color);border-bottom-color:var(--T-divide-color);";
// --T-divide-color registers with universal syntax and no initial-value: a
// currentColor initial-value is not computationally independent, so the whole
// @property rule would be discarded and the variable would inherit across
// nested divide containers.
const DIVIDE_PROPERTIES = '@property --T-divide-x-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-y-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-style{syntax:"*";inherits:false;initial-value:solid;}@property --T-divide-color{syntax:"*";inherits:false;}';

describe("dividers", () => {
  assertRule("divide-x", `:where(.divide-x>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-y-width:2", `:where(.divide-y-width\\:2>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:[3px]", `:where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){--T-divide-x-width:3px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:-2", "");
  assertRule("divide-x-width:2rpx", "");
  assertRule("divide-x-width:[-2px]", "");
  assertRule("divide-x-width:[2px_4px]", "");
  assertRule("divide-style:dashed", `:where(.divide-style\\:dashed>:not(:last-child)){--T-divide-style:dashed;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-style:inherit", `:where(.divide-style\\:inherit>:not(:last-child)){--T-divide-style:inherit;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-color:teal-500", `:where(.divide-color\\:teal-500>:not(:last-child)){--T-divide-color:var(--color-teal-500);${DIVIDE_COMPOSITION}}`);
  assertProperties("divide-x", DIVIDE_PROPERTIES);
  assertProperties("divide-y", DIVIDE_PROPERTIES);
  assertProperties("divide-x-width:2", DIVIDE_PROPERTIES);
  assertProperties("divide-style:dashed", DIVIDE_PROPERTIES);
  assertProperties("divide-color:red", DIVIDE_PROPERTIES);

  assertMerge(["divide-x", "divide-x-width:2"], "divide-x-width:2");
  assertMerge(["divide-x-width:2", "divide-x"], "divide-x");
});
