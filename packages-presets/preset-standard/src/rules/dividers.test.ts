import { describe } from "bun:test";
import { assertProperties, assertRule } from "../../tests/testers";

const DIVIDE_COMPOSITION = "border-right-width:var(--T-divide-x-width);border-bottom-width:var(--T-divide-y-width);border-right-style:var(--T-divide-style);border-bottom-style:var(--T-divide-style);border-right-color:var(--T-divide-color);border-bottom-color:var(--T-divide-color);";
// --T-divide-color registers with universal syntax and no initial-value: a
// currentColor initial-value is not computationally independent, so the whole
// @property rule would be discarded and the variable would inherit across
// nested divide containers.
const DIVIDE_PROPERTIES = '@property --T-divide-x-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-y-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-style{syntax:"*";inherits:false;initial-value:solid;}@property --T-divide-color{syntax:"*";inherits:false;}';

describe("dividers", () => {
  assertRule("divide-y-width:2", `:where(.divide-y-width\\:2>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_COMPOSITION}}`);
  // The subject carries the condition; the children carry the border.
  assertRule("divide-y-width:2@hover", `:where(.divide-y-width\\:2\\@hover:hover>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:-2", "");
  assertRule("divide-x-width:2rpx", "");
  assertRule("divide-x-width:[-2px]", `:where(.divide-x-width\\:\\[-2px\\]>:not(:last-child)){--T-divide-x-width:-2px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:[2px_4px]", "");
  assertRule("divide-x-width:[3px]", `:where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){--T-divide-x-width:3px;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:$width", `:where(.divide-x-width\\:\\$width>:not(:last-child)){--T-divide-x-width:var(--width);${DIVIDE_COMPOSITION}}`);
  assertRule("divide-x-width:inherit", "");
  assertRule("divide-style:[wavy]", `:where(.divide-style\\:\\[wavy\\]>:not(:last-child)){--T-divide-style:wavy;${DIVIDE_COMPOSITION}}`);
  assertRule("divide-style:$style", `:where(.divide-style\\:\\$style>:not(:last-child)){--T-divide-style:var(--style);${DIVIDE_COMPOSITION}}`);
  // Slot prefixes reject CSS-wide values.
  assertRule("divide-style:inherit", "");
  assertRule("divide-style:wavy", "");
  assertRule("divide-color:teal-500", `:where(.divide-color\\:teal-500>:not(:last-child)){--T-divide-color:var(--color-teal-500);${DIVIDE_COMPOSITION}}`);
  assertRule("divide-color:inherit/50", "");
  assertRule("divide-color:inherit", "");
  assertProperties("divide-x", DIVIDE_PROPERTIES);
  assertProperties("divide-y", DIVIDE_PROPERTIES);
  assertProperties("divide-x-width:2", DIVIDE_PROPERTIES);
  assertProperties("divide-style:dashed", DIVIDE_PROPERTIES);
  assertProperties("divide-color:red", DIVIDE_PROPERTIES);
});
