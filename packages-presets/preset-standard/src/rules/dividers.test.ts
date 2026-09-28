import { describe, it } from "bun:test";
import { createTester } from "../../tests/tester";
import { assertMatched, assertMerge, assertProperties, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

const DIVIDE_X = "border-right-width:var(--T-divide-x-width);border-right-style:var(--T-divide-style);border-right-color:var(--T-divide-color, currentColor);";
const DIVIDE_Y = "border-bottom-width:var(--T-divide-y-width);border-bottom-style:var(--T-divide-style);border-bottom-color:var(--T-divide-color, currentColor);";
// --T-divide-color registers with universal syntax and no initial-value: a
// currentColor initial-value is not computationally independent, so the whole
// @property rule would be discarded and the variable would inherit across
// nested divide containers.
const DIVIDE_PROPERTIES =
  '@property --T-divide-x-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-y-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-inline-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-block-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-style{syntax:"*";inherits:false;initial-value:solid;}@property --T-divide-color{syntax:"*";inherits:false;}@property --T-divide-inline-style{syntax:"*";inherits:false;}@property --T-divide-block-style{syntax:"*";inherits:false;}@property --T-divide-inline-color{syntax:"*";inherits:false;}@property --T-divide-block-color{syntax:"*";inherits:false;}';

describe("dividers", () => {
  assertMatched("divide-x divide-y divide-x!@hover divide-y@focus", []);
  assertMerge(["divide-x", "divide-x-width:2"], "divide-x divide-x-width:2");
  assertMerge(["divide-y-width:2", "divide-y"], "divide-y-width:2 divide-y");
  assertMerge(["divide-x-width:1!@hover@focus", "divide-x-width:2!@focus@hover"], "divide-x-width:1!@hover@focus divide-x-width:2!@focus@hover");
  assertRule("divide-y-width:2", `:where(.divide-y-width\\:2>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  // The subject carries the condition; the children carry the border.
  assertRule("divide-y-width:2@hover", `:where(.divide-y-width\\:2\\@hover:hover>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  assertRule("divide-x-width:-2", "");
  assertRule("divide-x-width:2rpx", "");
  assertRule("divide-x-width:[-2px]", `:where(.divide-x-width\\:\\[-2px\\]>:not(:last-child)){--T-divide-x-width:-2px;${DIVIDE_X}}`);
  assertRule("divide-x-width:[2px_4px]", "");
  assertRule("divide-x-width:[3px]", `:where(.divide-x-width\\:\\[3px\\]>:not(:last-child)){--T-divide-x-width:3px;${DIVIDE_X}}`);
  assertRule("divide-x-width:$width", `:where(.divide-x-width\\:\\$width>:not(:last-child)){--T-divide-x-width:var(--width);${DIVIDE_X}}`);
  assertRule("divide-x-width:inherit", "");
  assertRule("divide-style:[wavy]", `:where(.divide-style\\:\\[wavy\\]>:not(:last-child)){--T-divide-style:wavy;}`);
  assertRule("divide-style:$style", `:where(.divide-style\\:\\$style>:not(:last-child)){--T-divide-style:var(--style);}`);
  // Slot prefixes reject CSS-wide values.
  assertRule("divide-style:inherit", "");
  assertRule("divide-style:wavy", "");
  assertRule("divide-color:teal-500", `:where(.divide-color\\:teal-500>:not(:last-child)){--T-divide-color:var(--color-teal-500);}`);
  assertRule("divide-color:inherit/50", "");
  assertRule("divide-color:inherit", "");
  assertProperties("divide-x-width:1", DIVIDE_PROPERTIES);
  assertProperties("divide-y-width:1", DIVIDE_PROPERTIES);
  assertProperties("divide-x-width:2", DIVIDE_PROPERTIES);
  assertProperties("divide-style:dashed", DIVIDE_PROPERTIES);
  assertProperties("divide-color:red", DIVIDE_PROPERTIES);
});

describe("canonical divide width order", () => {
  assertRule(["divide-x-width:2", "divide-x-width:1"], `:where(.divide-x-width\\:1>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_X}}:where(.divide-x-width\\:2>:not(:last-child)){--T-divide-x-width:2px;${DIVIDE_X}}`);

  it("preserves authored width order inside shortcut bodies", async () => {
    const tester = await createTester({
      config: {
        presets: [presetStandard()],
        shortcuts: {
          "thin-to-thick": "divide-x-width:1 divide-x-width:2",
          "thick-to-thin": "divide-x-width:2 divide-x-width:1",
        },
      },
      generate: { minify: true },
    });
    await tester.assertShortcut("thin-to-thick", `:where(.thin-to-thick>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_X}--T-divide-x-width:2px;${DIVIDE_X}}`);
    await tester.assertShortcut("thick-to-thin", `:where(.thick-to-thin>:not(:last-child)){--T-divide-x-width:2px;${DIVIDE_X}--T-divide-x-width:1px;${DIVIDE_X}}`);
  });
});
