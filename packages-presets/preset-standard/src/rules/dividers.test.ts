import { describe, it } from "bun:test";
import { createTester } from "../../tests/tester";
import { assertMatched, assertProperties, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";

const DIVIDE_X = "border-right-width:var(--T-divide-x-width);border-right-style:var(--T-divide-style);border-right-color:var(--T-divide-color, currentColor);";
const DIVIDE_Y = "border-bottom-width:var(--T-divide-y-width);border-bottom-style:var(--T-divide-style);border-bottom-color:var(--T-divide-color, currentColor);";
const DIVIDE_INLINE = "border-inline-end-width:var(--T-divide-inline-width);border-inline-end-style:var(--T-divide-inline-style, var(--T-divide-style));border-inline-end-color:var(--T-divide-inline-color, var(--T-divide-color, currentColor));";
const DIVIDE_BLOCK = "border-block-end-width:var(--T-divide-block-width);border-block-end-style:var(--T-divide-block-style, var(--T-divide-style));border-block-end-color:var(--T-divide-block-color, var(--T-divide-color, currentColor));";
// --T-divide-color registers with universal syntax and no initial-value: a
// currentColor initial-value is not computationally independent, so the whole
// @property rule would be discarded and the variable would inherit across
// nested divide containers.
const DIVIDE_PROPERTIES =
  '@property --T-divide-x-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-y-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-inline-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-block-width{syntax:"<length>";inherits:false;initial-value:0px;}@property --T-divide-style{syntax:"*";inherits:false;initial-value:solid;}@property --T-divide-color{syntax:"*";inherits:false;}@property --T-divide-inline-style{syntax:"*";inherits:false;}@property --T-divide-block-style{syntax:"*";inherits:false;}@property --T-divide-inline-color{syntax:"*";inherits:false;}@property --T-divide-block-color{syntax:"*";inherits:false;}';

describe("dividers", () => {
  assertMatched("divide-x divide-y divide-x!@hover divide-y@focus", []);
  assertRule("divide-y-width:2", `:where(.divide-y-width\\:2>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  // The subject carries the condition; the children carry the border.
  assertRule("divide-y-width:2@hover", `:where(.divide-y-width\\:2\\@hover:hover>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  assertRule("divide-y-width:2@group-hover", `:where([data-css-group]:hover .divide-y-width\\:2\\@group-hover>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  assertRule("divide-y-width:2@peer-checked", `:where([data-css-peer]:checked ~ .divide-y-width\\:2\\@peer-checked>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  assertRule("divide-y-width:2@in-focus", `:where(:where(:focus) .divide-y-width\\:2\\@in-focus>:not(:last-child)){--T-divide-y-width:2px;${DIVIDE_Y}}`);
  assertRule("divide-x-width:-2", "");
  assertRule("divide-x-width:2rpx", `:where(.divide-x-width\\:2rpx>:not(:last-child)){--T-divide-x-width:2rpx;${DIVIDE_X}}`);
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

describe("logical divider ownership and conditions", () => {
  // Configurations never activate borders, including when important or conditional.
  assertRule("divide-x-width:1@::marker", `:where(.divide-x-width\\:1\\@\\:\\:marker>:not(:last-child))::marker{--T-divide-x-width:1px;${DIVIDE_X}}`);
  assertRule("divide-inline-color:transparent!@hover", ":where(.divide-inline-color\\:transparent\\!\\@hover:hover>:not(:last-child)){--T-divide-inline-color:transparent !important;}");
  assertRule("divide-block-style:none!@md", "@media (min-width: 1024px){:where(.divide-block-style\\:none\\!\\@md>:not(:last-child)){--T-divide-block-style:none !important;}}");
  assertRule("divide-color:red!", ":where(.divide-color\\:red\\!>:not(:last-child)){--T-divide-color:red !important;}");
  assertRule("divide-style:dashed!", ":where(.divide-style\\:dashed\\!>:not(:last-child)){--T-divide-style:dashed !important;}");
  assertRule(
    "divide-inline-width:2!@hover",
    ":where(.divide-inline-width\\:2\\!\\@hover:hover>:not(:last-child)){--T-divide-inline-width:2px !important;border-inline-end-width:var(--T-divide-inline-width) !important;border-inline-end-style:var(--T-divide-inline-style, var(--T-divide-style)) !important;border-inline-end-color:var(--T-divide-inline-color, var(--T-divide-color, currentColor)) !important;}",
  );
  assertRule("divide-block-width:0@md", `@media (min-width: 1024px){:where(.divide-block-width\\:0\\@md>:not(:last-child)){--T-divide-block-width:0px;${DIVIDE_BLOCK}}}`);
  assertRule(["divide-inline-width:4", "divide-block-width:0"], `:where(.divide-block-width\\:0>:not(:last-child)){--T-divide-block-width:0px;${DIVIDE_BLOCK}}:where(.divide-inline-width\\:4>:not(:last-child)){--T-divide-inline-width:4px;${DIVIDE_INLINE}}`);

  // Registered defaults and unset axis slots must survive disabled preflight,
  // conditions and important without moving the registrations into the condition.
  assertProperties("divide-inline-width:2!@hover", DIVIDE_PROPERTIES);
  assertProperties("divide-block-style:none!@md", DIVIDE_PROPERTIES);
  assertProperties("divide-inline-color:red", DIVIDE_PROPERTIES);
});

describe("conditional divider declarations follow their defaults", () => {
  assertRule(["divide-inline-width:2", "divide-inline-width:0@data-active"], `:where(.divide-inline-width\\:2>:not(:last-child)){--T-divide-inline-width:2px;${DIVIDE_INLINE}}:where(.divide-inline-width\\:0\\@data-active[data-active]>:not(:last-child)){--T-divide-inline-width:0px;${DIVIDE_INLINE}}`);
  assertRule(["divide-color:red", "divide-color:blue@data-active"], ":where(.divide-color\\:red>:not(:last-child)){--T-divide-color:red;}:where(.divide-color\\:blue\\@data-active[data-active]>:not(:last-child)){--T-divide-color:blue;}");
  assertRule(["divide-inline-style:solid", "divide-inline-style:dashed@hover"], ":where(.divide-inline-style\\:solid>:not(:last-child)){--T-divide-inline-style:solid;}:where(.divide-inline-style\\:dashed\\@hover:hover>:not(:last-child)){--T-divide-inline-style:dashed;}");
  assertRule(["divide-inline-color:red@hover", "divide-inline-color:blue@hover@data-active"], ":where(.divide-inline-color\\:red\\@hover:hover>:not(:last-child)){--T-divide-inline-color:red;}:where(.divide-inline-color\\:blue\\@hover\\@data-active:hover[data-active]>:not(:last-child)){--T-divide-inline-color:blue;}");

  it("orders nested conditional leaves while preserving same-condition authored order", async () => {
    const tester = await createTester({
      config: {
        presets: [presetStandard()],
        shortcuts: {
          inner: "divide-inline-width:0@data-active divide-inline-width:2",
          outer: "inner",
          authored: "divide-inline-width:2@data-active divide-inline-width:1@data-active",
          baseline: "divide-inline-width:4",
          active: "divide-inline-width:1",
        },
      },
      generate: { minify: true },
    });
    await tester.assertShortcut("outer", `:where(.outer>:not(:last-child)){--T-divide-inline-width:2px;${DIVIDE_INLINE}}:where(.outer[data-active]>:not(:last-child)){--T-divide-inline-width:0px;${DIVIDE_INLINE}}`);
    await tester.assertShortcut("outer@hover", `:where(.outer\\@hover:hover>:not(:last-child)){--T-divide-inline-width:2px;${DIVIDE_INLINE}}:where(.outer\\@hover:hover[data-active]>:not(:last-child)){--T-divide-inline-width:0px;${DIVIDE_INLINE}}`);
    await tester.assertShortcut("authored", `:where(.authored[data-active]>:not(:last-child)){--T-divide-inline-width:2px;${DIVIDE_INLINE}--T-divide-inline-width:1px;${DIVIDE_INLINE}}`);
    await tester.assertShortcut(["baseline", "active@data-active"], `:where(.baseline>:not(:last-child)){--T-divide-inline-width:4px;${DIVIDE_INLINE}}:where(.active\\@data-active[data-active]>:not(:last-child)){--T-divide-inline-width:1px;${DIVIDE_INLINE}}`);
  });

  it("counts a direct condition once when ordering it with combined shortcut conditions", async () => {
    const tester = await createTester({
      config: {
        presets: [presetStandard()],
        shortcutsLayer: "utilities",
        shortcuts: { activated: "divide-inline-width:0@hover" },
      },
      generate: { minify: true },
    });
    await tester.assertRule(
      ["activated@data-active", "divide-inline-width:1@data-active"],
      `:where(.divide-inline-width\\:1\\@data-active[data-active]>:not(:last-child)){--T-divide-inline-width:1px;${DIVIDE_INLINE}}:where(.activated\\@data-active[data-active]:hover>:not(:last-child)){--T-divide-inline-width:0px;${DIVIDE_INLINE}}`,
    );
  });
});

describe("logical divider value grammar", () => {
  assertRule("divide-inline-width:$width", `:where(.divide-inline-width\\:\\$width>:not(:last-child)){--T-divide-inline-width:var(--width);${DIVIDE_INLINE}}`);
  assertRule("divide-block-width:[-2px]", `:where(.divide-block-width\\:\\[-2px\\]>:not(:last-child)){--T-divide-block-width:-2px;${DIVIDE_BLOCK}}`);
  assertRule("divide-inline-color:$color", ":where(.divide-inline-color\\:\\$color>:not(:last-child)){--T-divide-inline-color:var(--color);}");
  assertRule("divide-block-style:$style", ":where(.divide-block-style\\:\\$style>:not(:last-child)){--T-divide-block-style:var(--style);}");
  // Preserve the existing arbitrary-value escape, not just the keyword grammar.
  assertRule("divide-inline-style:[wavy]", ":where(.divide-inline-style\\:\\[wavy\\]>:not(:last-child)){--T-divide-inline-style:wavy;}");
  assertMatched("divide-inline-width:-2 divide-block-width:-2rpx divide-inline-width:px divide-block-width:[2px_4px] divide-inline-width:inherit divide-block-color:inherit divide-inline-color:inherit/50 divide-inline-style:inherit divide-block-style:wavy divide-inline-style:[]", []);
});

describe("canonical divide width order", () => {
  assertRule(["divide-x-width:2", "divide-x-width:1"], `:where(.divide-x-width\\:1>:not(:last-child)){--T-divide-x-width:1px;${DIVIDE_X}}:where(.divide-x-width\\:2>:not(:last-child)){--T-divide-x-width:2px;${DIVIDE_X}}`);
  // x and inline may map to the same physical edge. The explicit zero remains
  // a border declaration, and input order does not change canonical CSS order.
  assertRule(["divide-inline-width:4", "divide-x-width:0"], `:where(.divide-inline-width\\:4>:not(:last-child)){--T-divide-inline-width:4px;${DIVIDE_INLINE}}:where(.divide-x-width\\:0>:not(:last-child)){--T-divide-x-width:0px;${DIVIDE_X}}`);
  assertRule(["divide-x-width:0", "divide-inline-width:4"], `:where(.divide-inline-width\\:4>:not(:last-child)){--T-divide-inline-width:4px;${DIVIDE_INLINE}}:where(.divide-x-width\\:0>:not(:last-child)){--T-divide-x-width:0px;${DIVIDE_X}}`);
  assertRule(["divide-inline-width:2@hover", "divide-inline-width:1@hover"], `:where(.divide-inline-width\\:1\\@hover:hover>:not(:last-child)){--T-divide-inline-width:1px;${DIVIDE_INLINE}}:where(.divide-inline-width\\:2\\@hover:hover>:not(:last-child)){--T-divide-inline-width:2px;${DIVIDE_INLINE}}`);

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

describe("rpx is a length wherever a length is accepted", () => {
  assertRule("divide-inline-width:2rpx", `:where(.divide-inline-width\\:2rpx>:not(:last-child)){--T-divide-inline-width:2rpx;${DIVIDE_INLINE}}`);
  assertRule("divide-y-width:-2rpx", "");
});
